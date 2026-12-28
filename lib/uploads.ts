import { SITE } from "@/site.config";

/**
 * How the site words what can be uploaded. The facts are SITE.uploads in
 * site.config.ts; every page, the FAQ (and its markup) and llms.txt use the
 * phrases below, so a new file type is one edit there.
 *
 * Content files (content/pages, lib/landing-pages.ts) can't import values, so
 * they write a {token} and withUploadFacts() fills it in.
 */

const { supported, inProgress, maxFileMB } = SITE.uploads;

function list(items: readonly string[], joiner: "and" | "or"): string {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${joiner} ${items[items.length - 1]}`;
}

const names = supported.map((type) => type.name);

/** "PDF and Word" */
export const UPLOAD_TYPES = list(names, "and");
/** "PDF or Word" */
export const UPLOAD_TYPE = list(names, "or");
/** "PDF and Word files up to 100 MB each" */
export const UPLOADS = `${UPLOAD_TYPES} files up to ${maxFileMB} MB each`;
/** "PowerPoint and EPUB support is in progress" */
export const UPLOADS_IN_PROGRESS = `${list(inProgress, "and")} support is in progress`;
/** "Page citations apply to PDFs" */
export const PAGE_CITATIONS = `Page citations apply to ${list(
  supported.filter((type) => type.pageCitations).map((type) => `${type.name}s`),
  "and",
)}`;
/** ["PDFs", "Word files"] */
export const UPLOAD_TAGS: readonly string[] = names.map((name) => (name === "PDF" ? "PDFs" : `${name} files`));

const TOKENS: Record<string, string> = {
  "{upload types}": UPLOAD_TYPES,
  "{upload type}": UPLOAD_TYPE,
  "{uploads}": UPLOADS,
  "{uploads in progress}": UPLOADS_IN_PROGRESS,
  "{page citations}": PAGE_CITATIONS,
};

/** A content entry with its upload tokens filled in, in every string it holds. */
export function withUploadFacts<T>(value: T): T {
  if (typeof value === "string") {
    return value.replace(/\{[a-z ]+\}/g, (token) => TOKENS[token] ?? token) as T;
  }
  if (Array.isArray(value)) return value.map((item) => withUploadFacts(item)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withUploadFacts(item)])) as T;
  }
  return value;
}
