/**
 * Content writes facts as {tokens} ("{upload types}", "{plan prices}") that
 * are filled in at render time (lib/uploads.ts, components/site/landing-page.tsx).
 * One left in braces is a fact nobody filled in: scripts/seo-check.mts fails
 * on any it finds in a page, its metadata, its markup or llms.txt.
 */
const PLACEHOLDER = /\$?\{{1,2}\s*[A-Za-z][\w .-]*\}{1,2}/g;

export function unfilledPlaceholders(text: string): string[] {
  return [...new Set(text.match(PLACEHOLDER) ?? [])];
}
