// Unit tests for the launch-spots copy rules and hidden states.
// Run: npm test (node --test; Node strips the types itself).

import { test } from "node:test";
import assert from "node:assert/strict";

import { launchSpotsCopy, readLaunchSpots } from "./launch-spots.ts";

const NOW = Date.parse("2026-12-13T12:00:00Z");
const answer = (over: Record<string, unknown> = {}) => ({
  enabled: true,
  cap: 50,
  claimed: 12,
  remaining: 38,
  endsAt: "2026-12-31T00:00:00Z",
  ...over,
});
const spots = (claimed: number, cap = 50) => {
  const s = readLaunchSpots(answer({ cap, claimed, remaining: cap - claimed }), NOW);
  assert.ok(s, `expected ${claimed}/${cap} to be shown`);
  return s;
};

test("a valid answer is shown, with every number from the API", () => {
  const copy = launchSpotsCopy(spots(12));
  assert.equal(copy.label, "Launch offer");
  assert.equal(copy.headline, "First 50 sign-ups get Pro free");
  assert.equal(copy.claimed, "12 of 50 spots claimed");
  assert.equal(copy.left, "38 left");
  assert.equal(copy.percent, 24);
  assert.equal(launchSpotsCopy(spots(0, 100)).headline, "First 100 sign-ups get Pro free");
});

test("no urgency above 20 left", () => {
  assert.equal(launchSpotsCopy(spots(29)).urgency, null); // 21 left
  assert.equal(launchSpotsCopy(spots(0)).urgency, null);
});

test('"Filling fast" from 20 left down to 6', () => {
  assert.equal(launchSpotsCopy(spots(30)).urgency, "Filling fast"); // 20 left
  assert.equal(launchSpotsCopy(spots(44)).urgency, "Filling fast"); // 6 left
});

test('"Last {remaining} spots" from 5 left, in place of "Filling fast"', () => {
  assert.equal(launchSpotsCopy(spots(45)).urgency, "Last 5 spots");
  assert.equal(launchSpotsCopy(spots(48)).urgency, "Last 2 spots");
  assert.equal(launchSpotsCopy(spots(49)).urgency, "Last 1 spot");
  assert.equal(launchSpotsCopy(spots(49)).left, "1 left");
});

test("hidden: offer off, full, or ended", () => {
  assert.equal(readLaunchSpots(answer({ enabled: false }), NOW), null);
  assert.equal(readLaunchSpots(answer({ claimed: 50, remaining: 0 }), NOW), null);
  assert.equal(readLaunchSpots(answer({ endsAt: "2026-12-01T00:00:00Z" }), NOW), null);
  assert.equal(readLaunchSpots(answer({ endsAt: new Date(NOW).toISOString() }), NOW), null);
});

test("shown with no end date", () => {
  assert.ok(readLaunchSpots(answer({ endsAt: null }), NOW));
  assert.ok(readLaunchSpots(answer({ endsAt: undefined }), NOW));
});

test("hidden: missing or invalid numbers", () => {
  for (const body of [
    null,
    undefined,
    "oops",
    [],
    {},
    answer({ enabled: "true" }),
    answer({ cap: undefined }),
    answer({ claimed: null }),
    answer({ remaining: "38" }),
    answer({ cap: 0, claimed: 0, remaining: 0 }),
    answer({ claimed: 12.5 }),
    answer({ claimed: -1, remaining: 51 }),
    answer({ cap: Number.NaN }),
    answer({ claimed: 60, remaining: 0 }),
    answer({ remaining: 37 }), // doesn't add up
    answer({ endsAt: "not a date" }),
    answer({ endsAt: 1767139200000 }),
  ]) {
    assert.equal(readLaunchSpots(body, NOW), null, JSON.stringify(body));
  }
});
