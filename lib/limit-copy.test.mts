// The wording of plan limits, shared by /pricing and the checkout.
import { test } from "node:test";
import assert from "node:assert/strict";

import { countedLimit, isLimitKey, limitLine } from "./limit-copy.ts";

test("pricing: count and daily cap", () => {
  assert.equal(limitLine("quiz_generation", 300, 15), "300 quizzes (up to 15 a day)");
  assert.equal(limitLine("flashcard_generation", 300, 15), "300 flashcard decks (up to 15 a day)");
  assert.equal(limitLine("exam_generation", 90, 5), "90 practice exams (up to 5 a day)");
  assert.equal(limitLine("quiz_generation", 10, null), "10 quizzes");
  // A cap no lower than the limit says nothing.
  assert.equal(limitLine("exam_generation", 10, 10), "10 practice exams");
});

test("checkout: with the period", () => {
  assert.equal(limitLine("quiz_generation", 300, 15, "month"), "300 quizzes per month (up to 15 a day)");
  assert.equal(limitLine("exam_generation", 20, 5, "7 days"), "20 practice exams per 7 days (up to 5 a day)");
});

test("singular, and keys", () => {
  assert.equal(countedLimit("exam_generation", 1), "1 practice exam");
  assert.equal(isLimitKey("quiz_generation"), true);
  assert.equal(isLimitKey("video_transcription"), false);
});
