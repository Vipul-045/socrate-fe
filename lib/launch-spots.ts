// lib/launch-spots.ts
//
// The launch offer's spot counter on the Pro card, as the backend reports
// it (GET /api/offers/launch-free → { enabled, cap, claimed, remaining,
// endsAt, days? }). Every number shown comes from that answer: one that is
// missing, malformed or doesn't add up hides the block rather than show a
// figure we can't vouch for. `days` (how long the free Pro lasts) is
// optional; without it the subline simply doesn't mention a length.
//
// No imports, so `node --test` can load it as is (lib/launch-spots.test.mts).

export const LAUNCH_SPOTS_ENDPOINT = "/api/offers/launch-free";
export const LAUNCH_SPOTS_POLL_MS = 30_000;

/** "Filling fast" from this many spots left. */
export const FILLING_FAST_AT = 20;
/** "Last N spots" from this many spots left. */
export const LAST_SPOTS_AT = 5;
/** Up to this cap, one seat per spot; above it, this many seats in proportion. */
export const MAX_SEATS = 100;
export const SCALED_SEATS = 50;

export interface LaunchSpots {
  cap: number;
  claimed: number;
  remaining: number;
  /** Length of the free Pro, when the backend says. */
  days: number | null;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const isCount = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0;

/**
 * The counter to show, or null when the block should not render: an
 * answer that is invalid or inconsistent, the offer switched off, no spots
 * left, or past its end date.
 */
export function readLaunchSpots(body: unknown, now: number = Date.now()): LaunchSpots | null {
  if (!isRecord(body)) return null;
  const { enabled, cap, claimed, remaining, endsAt, days } = body;

  if (enabled !== true) return null;
  if (!isCount(cap) || !isCount(claimed) || !isCount(remaining)) return null;
  if (cap === 0 || claimed > cap || remaining !== cap - claimed) return null;
  if (remaining === 0) return null;

  // No end date is allowed (the offer runs until it's full); a bad one isn't.
  if (endsAt !== null && endsAt !== undefined) {
    if (typeof endsAt !== "string") return null;
    const ends = Date.parse(endsAt);
    if (Number.isNaN(ends) || ends <= now) return null;
  }

  // Likewise `days`: absent is fine, present but wrong is not.
  if (days !== null && days !== undefined && !(isCount(days) && days >= 1)) return null;

  return { cap, claimed, remaining, days: (days as number | null | undefined) ?? null };
}

export interface LaunchSpotsCopy {
  label: string;
  /** "{remaining} left", shown in the pill. */
  left: string;
  /** The headline, in two parts: "100%" and "off". */
  headline: [string, string];
  /** The subline, as two deliberate lines. */
  subline: [string, string];
  /** "{claimed} of {cap} claimed". */
  claimed: string;
  /** "Last N spots" from LAST_SPOTS_AT, "Filling fast" from FILLING_FAST_AT, else null. */
  urgency: string | null;
  /** For the polite live region: everything above in one sentence. */
  announcement: string;
}

export function launchSpotsCopy({ cap, claimed, remaining, days }: LaunchSpots): LaunchSpotsCopy {
  let urgency: string | null = null;
  if (remaining <= LAST_SPOTS_AT) urgency = remaining === 1 ? "Last 1 spot" : `Last ${remaining} spots`;
  else if (remaining <= FILLING_FAST_AT) urgency = "Filling fast";

  const left = `${remaining} left`;
  const claimedText = `${claimed} of ${cap} claimed`;

  return {
    label: "Launch offer",
    left,
    headline: ["100%", "off"],
    subline: [days ? `Pro free for ${days} ${days === 1 ? "day" : "days"},` : "Pro free", `for the first ${cap} sign-ups.`],
    claimed: claimedText,
    urgency,
    announcement: `${claimedText}, ${left}.${urgency ? ` ${urgency}.` : ""}`,
  };
}

/** How many seats to draw, and how many of them are claimed. */
export function launchSeats({ cap, claimed }: Pick<LaunchSpots, "cap" | "claimed">): { total: number; filled: number } {
  if (cap <= MAX_SEATS) return { total: cap, filled: claimed };
  // A seat only counts as claimed when it's fully claimed, so a nearly
  // full offer never looks full.
  return { total: SCALED_SEATS, filled: Math.floor((claimed / cap) * SCALED_SEATS) };
}

/* ─── The landing page's pill ─── */

/** Blocks in the pill's seat meter. */
export const PILL_SEATS = 10;

export interface LaunchPillCopy {
  /** The cream tag: "Launch offer" from 640px, "Launch" below. */
  tag: string;
  tagShort: string;
  /** "Pro free for the first 50 students" (from 640px). */
  text: string;
  /** "Pro free · 38 of 50 left" (below 640px). */
  textShort: string;
  /** "38 left", after the seat meter. */
  left: string;
  /** The link's accessible name. */
  label: string;
  /** From FILLING_FAST_AT left: the pulsing dot before "{remaining} left". */
  urgent: boolean;
  /** Claimed seats out of PILL_SEATS. */
  meter: { total: number; filled: number };
}

export function launchPillCopy({ cap, claimed, remaining }: LaunchSpots): LaunchPillCopy {
  const spots = remaining === 1 ? "1 spot" : `${remaining} spots`;
  return {
    tag: "Launch offer",
    tagShort: "Launch",
    text: `Pro free for the first ${cap} students`,
    textShort: `Pro free · ${remaining} of ${cap} left`,
    left: `${remaining} left`,
    label: `Launch offer: Pro free for the first ${cap} students, ${spots} left. See pricing.`,
    urgent: remaining <= FILLING_FAST_AT,
    // Rounded down: while any spot is open the meter never looks full.
    meter: { total: PILL_SEATS, filled: Math.min(PILL_SEATS, Math.floor((claimed / cap) * PILL_SEATS)) },
  };
}

/* ─── With or without the counter ───
   The endpoint's answer, read three ways: numbers to show ("shown"), a
   deliberate no — off, full, ended ("off") — or nothing usable ("unknown":
   no endpoint, an error, an answer that doesn't add up). With the site's
   flag on (lib/offers.ts), "unknown" shows the offer without numbers. */

export type OfferAnswer = { kind: "shown"; spots: LaunchSpots } | { kind: "off" } | { kind: "unknown" };

export function readOfferAnswer(body: unknown, now: number = Date.now()): OfferAnswer {
  const spots = readLaunchSpots(body, now);
  if (spots) return { kind: "shown", spots };
  if (!isRecord(body)) return { kind: "unknown" };
  if (body.enabled === false) return { kind: "off" };
  const { cap, claimed, remaining, endsAt } = body;
  // Full: only when the numbers say so consistently.
  if (isCount(cap) && isCount(claimed) && isCount(remaining) && cap > 0 && claimed === cap && remaining === 0) return { kind: "off" };
  // Ended: only with a real date in the past.
  if (typeof endsAt === "string" && !Number.isNaN(Date.parse(endsAt)) && Date.parse(endsAt) <= now) return { kind: "off" };
  return { kind: "unknown" };
}

export interface LaunchCodeCopy {
  /** Pill: "Launch offer" tag (from 640px), "Launch" below. */
  tag: string;
  tagShort: string;
  /** Pill: "Pro free with code EARLYUSERS100". */
  text: string;
  /** Pill under 640px: "Pro free · EARLYUSERS100". */
  textShort: string;
  /** Pill's accessible name. */
  label: string;
  /** Panel: eyebrow, headline and subline. */
  eyebrow: string;
  headline: [string, string];
  subline: string;
}

/** The offer with no numbers: everything said comes from the code alone. */
export function launchCodeCopy(code: string): LaunchCodeCopy {
  return {
    tag: "Launch offer",
    tagShort: "Launch",
    text: `Pro free with code ${code}`,
    textShort: `Pro free · ${code}`,
    label: `Launch offer: Pro free with code ${code}. See pricing.`,
    eyebrow: "Launch offer",
    headline: ["100%", "off"],
    subline: "Pro free for early users",
  };
}
