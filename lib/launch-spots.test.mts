// Unit tests for the launch-spots copy rules and hidden states.
// Run: npm test (node --test; Node strips the types itself).

import { test } from "node:test";
import assert from "node:assert/strict";

import { launchCodeCopy, launchPillCopy, launchSeats, launchSpotsCopy, readLaunchSpots, readOfferAnswer } from "./launch-spots.ts";

const NOW = Date.parse("2026-12-13T12:00:00Z");
const answer = (over: Record<string, unknown> = {}) => ({
  enabled: true,
  cap: 50,
  claimed: 12,
  remaining: 38,
  endsAt: "2026-12-31T00:00:00Z",
  days: 30,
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
  assert.equal(copy.left, "38 left");
  assert.deepEqual(copy.headline, ["100%", "off"]);
  assert.deepEqual(copy.subline, ["Pro free for 30 days,", "for the first 50 sign-ups."]);
  assert.equal(copy.claimed, "12 of 50 claimed");
  assert.equal(copy.announcement, "12 of 50 claimed, 38 left.");
  assert.deepEqual(launchSpotsCopy(spots(0, 100)).subline, ["Pro free for 30 days,", "for the first 100 sign-ups."]);
});

test("the length of the free Pro comes from the API, or isn't mentioned", () => {
  const s = readLaunchSpots(answer({ days: 14 }), NOW);
  assert.ok(s);
  assert.equal(launchSpotsCopy(s).subline[0], "Pro free for 14 days,");
  const none = readLaunchSpots(answer({ days: undefined }), NOW);
  assert.ok(none);
  assert.equal(none.days, null);
  assert.deepEqual(launchSpotsCopy(none).subline, ["Pro free", "for the first 50 sign-ups."]);
});

test("no urgency above 20 left", () => {
  assert.equal(launchSpotsCopy(spots(29)).urgency, null); // 21 left
  assert.equal(launchSpotsCopy(spots(0)).urgency, null);
});

test('"Filling fast" from 20 left down to 6', () => {
  assert.equal(launchSpotsCopy(spots(30)).urgency, "Filling fast"); // 20 left
  assert.equal(launchSpotsCopy(spots(44)).urgency, "Filling fast"); // 6 left
  assert.equal(launchSpotsCopy(spots(30)).announcement, "30 of 50 claimed, 20 left. Filling fast.");
});

test('"Last {remaining} spots" from 5 left, in place of "Filling fast"', () => {
  assert.equal(launchSpotsCopy(spots(45)).urgency, "Last 5 spots");
  assert.equal(launchSpotsCopy(spots(46)).urgency, "Last 4 spots");
  assert.equal(launchSpotsCopy(spots(48)).urgency, "Last 2 spots");
  assert.equal(launchSpotsCopy(spots(49)).urgency, "Last 1 spot");
  assert.equal(launchSpotsCopy(spots(49)).left, "1 left");
});

test("seats: one per spot up to 100, in proportion above", () => {
  assert.deepEqual(launchSeats(spots(12)), { total: 50, filled: 12 });
  assert.deepEqual(launchSeats(spots(46)), { total: 50, filled: 46 });
  assert.deepEqual(launchSeats(spots(7, 100)), { total: 100, filled: 7 });
  assert.deepEqual(launchSeats(spots(250, 1000)), { total: 50, filled: 12 });
  assert.deepEqual(launchSeats(spots(999, 1000)), { total: 50, filled: 49 });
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
    answer({ days: 0 }),
    answer({ days: "30" }),
    answer({ days: 7.5 }),
  ]) {
    assert.equal(readLaunchSpots(body, NOW), null, JSON.stringify(body));
  }
});

test("pill: copy, short copy and accessible name, every number from the API", () => {
  const copy = launchPillCopy(spots(12));
  assert.equal(copy.tag, "Launch offer");
  assert.equal(copy.tagShort, "Launch");
  assert.equal(copy.text, "Pro free for the first 50 students");
  assert.equal(copy.textShort, "Pro free · 38 of 50 left");
  assert.equal(copy.left, "38 left");
  assert.equal(copy.label, "Launch offer: Pro free for the first 50 students, 38 spots left. See pricing.");
  assert.equal(launchPillCopy(spots(49)).label, "Launch offer: Pro free for the first 50 students, 1 spot left. See pricing.");
  assert.equal(launchPillCopy(spots(10, 100)).text, "Pro free for the first 100 students");
  assert.equal(launchPillCopy(spots(10, 100)).textShort, "Pro free · 90 of 100 left");
});

test("pill: the pulsing dot from 20 left", () => {
  assert.equal(launchPillCopy(spots(29)).urgent, false); // 21 left
  assert.equal(launchPillCopy(spots(30)).urgent, true); // 20 left
  assert.equal(launchPillCopy(spots(49)).urgent, true);
});

test("pill: the 10-block meter, scaled and rounded down", () => {
  assert.deepEqual(launchPillCopy(spots(0)).meter, { total: 10, filled: 0 });
  assert.deepEqual(launchPillCopy(spots(12)).meter, { total: 10, filled: 2 });
  assert.deepEqual(launchPillCopy(spots(46)).meter, { total: 10, filled: 9 });
  assert.deepEqual(launchPillCopy(spots(49)).meter, { total: 10, filled: 9 }); // never full while a spot is open
  assert.deepEqual(launchPillCopy(spots(50, 100)).meter, { total: 10, filled: 5 });
});

test("answers: numbers, a deliberate no, or nothing usable", () => {
  assert.equal(readOfferAnswer(answer(), NOW).kind, "shown");
  // Off, full, ended: the offer hides even with the flag on.
  assert.equal(readOfferAnswer(answer({ enabled: false }), NOW).kind, "off");
  assert.equal(readOfferAnswer({ enabled: false }, NOW).kind, "off");
  assert.equal(readOfferAnswer(answer({ claimed: 50, remaining: 0 }), NOW).kind, "off");
  assert.equal(readOfferAnswer(answer({ endsAt: "2026-12-01T00:00:00Z" }), NOW).kind, "off");
  // Nothing usable: shown without numbers (when the flag is on).
  for (const body of [null, undefined, "Not Found", {}, { message: "Cannot GET" }, answer({ remaining: 37 }), answer({ cap: "50" }), answer({ endsAt: "nope" })]) {
    assert.equal(readOfferAnswer(body, NOW).kind, "unknown", JSON.stringify(body));
  }
});

test("without numbers: copy says no number at all", () => {
  const copy = launchCodeCopy("EARLYUSERS100");
  assert.equal(copy.text, "Pro free with code EARLYUSERS100");
  assert.equal(copy.textShort, "Pro free · EARLYUSERS100");
  assert.equal(copy.tag, "Launch offer");
  assert.equal(copy.tagShort, "Launch");
  assert.equal(copy.label, "Launch offer: Pro free with code EARLYUSERS100. See pricing.");
  assert.deepEqual(copy.headline, ["100%", "off"]);
  assert.equal(copy.subline, "Pro free for early users");
  // No count, cap, "left" or "claimed" anywhere (the code's own digits aside).
  const words = [copy.tag, copy.tagShort, copy.text.replace("EARLYUSERS100", ""), copy.textShort.replace("EARLYUSERS100", ""), copy.label.replace("EARLYUSERS100", ""), copy.eyebrow, ...copy.headline, copy.subline].join(" ");
  assert.doesNotMatch(words.replace("100%", ""), /\d|left|claimed/);
});
