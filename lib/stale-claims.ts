/**
 * Upload claims the site used to make that are no longer true. No published
 * page, its markup, or llms.txt may carry one: scripts/seo-check.mts fails on
 * any match. (Notes *export* to DOCX is a different feature, "on the way".)
 */
const STALE_CLAIMS: [RegExp, string][] = [
  [/\bPDFs?[ -]only\b/i, "PDF only"],
  [/\bDOCX\b[^.;]{0,60}\bin progress\b/i, "DOCX in progress"],
  [/\bany size\b/i, "any size"],
  [/\b(3|three)\s+(free\s+)?PDFs\b/i, "3 PDFs"],
];

export function staleClaims(text: string): string[] {
  return STALE_CLAIMS.filter(([pattern]) => pattern.test(text)).map(([, claim]) => claim);
}
