// Unit tests for the unfilled {placeholder} check seo-check runs on every page.
// Run: npm test (node --test; Node strips the types itself).

import { test } from "node:test";
import assert from "node:assert/strict";

import { unfilledPlaceholders } from "./placeholders.ts";

test("content tokens and template leftovers are caught, once each", () => {
  assert.deepEqual(unfilledPlaceholders("your own {upload types} files, {upload types}"), ["{upload types}"]);
  assert.deepEqual(unfilledPlaceholders("{uploads}; {uploads in progress}"), ["{uploads}", "{uploads in progress}"]);
  assert.deepEqual(unfilledPlaceholders("Free: {free allowance}. Paid: {plan prices}"), ["{free allowance}", "{plan prices}"]);
  assert.deepEqual(unfilledPlaceholders("Hi {{name}}, from ${plan.name}"), ["{{name}}", "${plan.name}"]);
});

test("ordinary copy and JSON pass", () => {
  assert.deepEqual(unfilledPlaceholders("PDF and Word files up to 100 MB each."), []);
  assert.deepEqual(unfilledPlaceholders('{"@type":"Offer","price":"99"}'), []);
  assert.deepEqual(unfilledPlaceholders("the set {1, 2, 3}"), []);
});
