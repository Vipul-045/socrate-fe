// lib/launch-spots.ts
//
// The launch offer's spot counter on the Pro card, as the backend reports
// it (GET /api/offers/launch-free → { enabled, cap, claimed, remaining,
// endsAt }). Every number shown comes from that answer: one that is
// missing, malformed or doesn't add up hides the block rather than show a
// figure we can't vouch for.
//
// No imports, so `node --test` can load it as is (lib/launch-spots.test.mts).

export const LAUNCH_SPOTS_ENDPOINT = "/api/offers/launch-free";
export const LAUNCH_SPOTS_POLL_MS = 30_000;

/** "Filling fast" from this many spots left. */
export const FILLING_FAST_AT = 20;
/** "Last N spots" from this many spots left. */
export const LAST_SPOTS_AT = 5;

export interface LaunchSpots {
  cap: number;
  claimed: number;
  remaining: number;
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
  const { enabled, cap, claimed, remaining, endsAt } = body;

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

  return { cap, claimed, remaining };
}

export interface LaunchSpotsCopy {
  label: string;
  headline: string;
  claimed: string;
  /** "Last N spots" from LAST_SPOTS_AT, "Filling fast" from FILLING_FAST_AT, else null. */
  urgency: string | null;
  left: string;
  /** Claimed share, 0–100. */
  percent: number;
}

export function launchSpotsCopy({ cap, claimed, remaining }: LaunchSpots): LaunchSpotsCopy {
  let urgency: string | null = null;
  if (remaining <= LAST_SPOTS_AT) urgency = remaining === 1 ? "Last 1 spot" : `Last ${remaining} spots`;
  else if (remaining <= FILLING_FAST_AT) urgency = "Filling fast";

  return {
    label: "Launch offer",
    headline: `First ${cap} sign-ups get Pro free`,
    claimed: `${claimed} of ${cap} spots claimed`,
    urgency,
    left: `${remaining} left`,
    percent: Math.min(100, Math.max(0, (claimed / cap) * 100)),
  };
}
