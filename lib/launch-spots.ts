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
