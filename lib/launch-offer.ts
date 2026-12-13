// lib/launch-offer.ts
//
// The launch offer — free Pro for the first 50 students — as the backend
// reports it (GET /api/offers/launch-free). The counter is only ever shown
// from an answer that passes `parseOfferState`: anything missing, odd or
// inconsistent is treated as no answer, and the page hides the offer rather
// than show a number it can't vouch for.

import { api } from "./Api";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKENDBASEURL || "http://localhost:3000";
const SERVER_TIMEOUT_MS = 3000;
/** How often /pricing is rebuilt with fresh numbers, and how often an open tab re-reads them. */
export const OFFER_REVALIDATE_SECONDS = 30;
export const OFFER_POLL_MS = 45_000;

/** The `offer` value the app's links use: socrate.in/pricing?offer=launch_free. */
export const OFFER_PARAM = "launch_free";

export interface OfferState {
  /** Claims are open and a spot is left. */
  enabled: boolean;
  cap: number;
  claimed: number;
  remaining: number;
  endsAt: string | null;
  days: number;
}

export type IneligibleReason =
  | "ALREADY_CLAIMED"
  | "ACCOUNT_RESTRICTED"
  | "NO_EMAIL"
  | "EMAIL_NOT_VERIFIED"
  | "HAS_ACTIVE_PLAN"
  | "HAD_PAID_PLAN"
  | "DUPLICATE_ACCOUNT";

export interface OfferClaim {
  status: "claimed" | "revoked";
  claimedAt: string | null;
  endsAt: string | null;
  days: number;
}

/** For a signed-in reader: whether they can claim, and their own claim. */
export interface ReaderOffer {
  eligible: boolean;
  reason?: IneligibleReason;
  message?: string;
  claim?: OfferClaim;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const isCount = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0;

/** The public counter, or null for anything that isn't a consistent answer. */
export function parseOfferState(body: unknown): OfferState | null {
  if (!isRecord(body) || body.success === false) return null;
  const { enabled, cap, claimed, remaining, endsAt, days } = body;
  if (typeof enabled !== "boolean" || !isCount(cap) || !isCount(claimed) || !isCount(remaining) || !isCount(days) || days < 1) return null;
  // The numbers must agree with each other, or none of them is shown.
  if (remaining !== Math.max(0, cap - claimed)) return null;
  if (enabled && (cap === 0 || remaining === 0)) return null;
  if (endsAt !== null && (typeof endsAt !== "string" || Number.isNaN(Date.parse(endsAt)))) return null;
  return { enabled, cap, claimed, remaining, endsAt: (endsAt as string | null) ?? null, days };
}

const REASONS: IneligibleReason[] = [
  "ALREADY_CLAIMED",
  "ACCOUNT_RESTRICTED",
  "NO_EMAIL",
  "EMAIL_NOT_VERIFIED",
  "HAS_ACTIVE_PLAN",
  "HAD_PAID_PLAN",
  "DUPLICATE_ACCOUNT",
];

function parseClaim(v: unknown): OfferClaim | undefined {
  if (!isRecord(v) || (v.status !== "claimed" && v.status !== "revoked")) return undefined;
  return {
    status: v.status,
    claimedAt: typeof v.claimedAt === "string" ? v.claimedAt : null,
    endsAt: typeof v.endsAt === "string" ? v.endsAt : null,
    days: isCount(v.days) ? v.days : 30,
  };
}

/** The signed-in part of the answer, or null when there is none (signed out). */
export function parseReaderOffer(body: unknown): ReaderOffer | null {
  if (!isRecord(body) || typeof body.eligible !== "boolean") return null;
  const reason = REASONS.includes(body.reason as IneligibleReason) ? (body.reason as IneligibleReason) : undefined;
  return {
    eligible: body.eligible,
    ...(reason ? { reason } : {}),
    ...(typeof body.message === "string" ? { message: body.message } : {}),
    ...(parseClaim(body.claim) ? { claim: parseClaim(body.claim) } : {}),
  };
}

/** Said when the backend gave no message of its own. */
export const REASON_COPY: Record<IneligibleReason, string> = {
  ALREADY_CLAIMED: "You've already used the launch offer on this account.",
  ACCOUNT_RESTRICTED: "This account can't use offers right now. Please contact support.",
  NO_EMAIL: "Add an email address to your account to claim the offer.",
  EMAIL_NOT_VERIFIED: "Verify your email address first, then come back to claim it.",
  HAS_ACTIVE_PLAN: "You already have a paid plan running, so the free offer isn't available.",
  HAD_PAID_PLAN: "The free launch offer is for students new to Pro, and this account has had a paid plan before.",
  DUPLICATE_ACCOUNT: "The launch offer has already been used with this email address on another account.",
};

/**
 * For the server render of /pricing: the counter as of the last rebuild (at
 * most OFFER_REVALIDATE_SECONDS old). Null when the backend can't be reached
 * — the page then loads it in the browser.
 */
export async function getOfferStateForPage(): Promise<OfferState | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/offers/launch-free`, {
      signal: AbortSignal.timeout(SERVER_TIMEOUT_MS),
      next: { revalidate: OFFER_REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    return parseOfferState(await res.json());
  } catch {
    return null;
  }
}

/** In the browser, with the session: the counter, and this reader's eligibility. */
export async function fetchOffer(): Promise<{ state: OfferState; reader: ReaderOffer | null }> {
  const body = await api.get<unknown>("/api/offers/launch-free", { cache: "no-store" });
  const state = parseOfferState(body);
  if (!state) throw new Error("The offer answer didn't add up");
  return { state, reader: parseReaderOffer(body) };
}

export type ClaimCode = "OFFER_FULL" | "OFFER_ENDED" | "NOT_ELIGIBLE" | "ALREADY_CLAIMED" | "CLAIM_IN_PROGRESS" | "CLAIM_FAILED" | "RATE_LIMITED";

export interface ClaimAnswer {
  ok: boolean;
  code?: ClaimCode | string;
  reason?: IneligibleReason;
  message?: string;
  claim?: OfferClaim;
  /** The counter as it stood after the claim, when the backend sent it. */
  state: OfferState | null;
}

export function readClaimAnswer(body: unknown, ok: boolean): ClaimAnswer {
  const b = isRecord(body) ? body : {};
  return {
    ok,
    code: typeof b.code === "string" ? b.code : undefined,
    reason: REASONS.includes(b.reason as IneligibleReason) ? (b.reason as IneligibleReason) : undefined,
    message: typeof b.message === "string" ? b.message : undefined,
    claim: parseClaim(b.claim),
    state: parseOfferState(b.offer),
  };
}
