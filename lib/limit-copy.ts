// lib/limit-copy.ts
//
// How a plan's generation limits are written, wherever they're shown:
// /pricing (lib/plans.ts) and the checkout. "300 quizzes (up to 15 a day)".
// No imports, so it's safe in the browser and in `node --test`.

export type LimitKey = "quiz_generation" | "flashcard_generation" | "exam_generation";

export const LIMIT_NOUNS: Record<LimitKey, [string, string]> = {
  quiz_generation: ["quiz", "quizzes"],
  flashcard_generation: ["flashcard deck", "flashcard decks"],
  exam_generation: ["practice exam", "practice exams"],
};

export const isLimitKey = (key: string): key is LimitKey => key in LIMIT_NOUNS;

/** "300 quizzes", "1 practice exam". */
export function countedLimit(key: LimitKey, n: number): string {
  return `${n} ${n === 1 ? LIMIT_NOUNS[key][0] : LIMIT_NOUNS[key][1]}`;
}

/**
 * "300 quizzes (up to 15 a day)"; with `period`, "300 quizzes per month (up
 * to 15 a day)". A daily cap only when it is lower than the limit itself.
 */
export function limitLine(key: LimitKey, limit: number, dailyLimit: number | null | undefined, period?: string): string {
  const daily = typeof dailyLimit === "number" && dailyLimit < limit ? ` (up to ${dailyLimit} a day)` : "";
  return `${countedLimit(key, limit)}${period ? ` per ${period}` : ""}${daily}`;
}
