/**
 * The exam and comparison pages: /exams, /exams/<slug> and /<comparison>.
 * One typed entry per page in content/pages/, registered in
 * content/pages/index.ts. Everything that lists or links these pages — the
 * /exams hub, the footer, related links, the sitemap, llms.txt — reads the
 * helpers below, so a draft can't leak into any of them.
 *
 * Publishing gate:
 *   status "draft"      → rendered (so it can be reviewed on a preview) but
 *                         noindex, follow; never listed or linked anywhere.
 *                         Its TODO(founder) notes show in `next dev` only.
 *   status "published"  → indexable, in the sitemap with lastmod = lastReviewed.
 * Only a person flips a page to "published", after checking every fact in it.
 *
 * validateSeoPages() runs from generateStaticParams, so a broken entry fails
 * `next build`. scripts/seo-check.mts imports the same content files and
 * checks the rendered pages against them.
 */

import type { FaqItem } from "@/lib/content";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { withoutTodo } from "@/lib/todo";
import { SEO_PAGES } from "@/content/pages";

export type SeoPageKind = "exam-hub" | "exam" | "comparison";

export type SeoSource = {
  label: string;
  /** The exam body's, university's or competitor's own page. */
  url: string;
  /** ISO date someone last read the page and checked the claim against it. */
  checkedOn: string;
};

export type SeoSection = {
  heading: string;
  /** Paragraphs, in order. */
  body: string[];
  /** A bulleted list after the paragraphs. */
  list?: string[];
  /** A day-by-day plan after the paragraphs. */
  days?: { label: string; text: string }[];
  /** List the published exam pages under the paragraphs (never a draft). */
  examLinks?: boolean;
  /** A comparison table (comparison pages only). */
  table?: {
    competitor: string;
    rows: { label: string; socrate: string; them: string; source?: string }[];
  };
};

export type SeoPage = {
  /** kebab-case, ascii, no slashes. The path comes from `kind` (seoPagePath). */
  slug: string;
  kind: SeoPageKind;
  status: "draft" | "published";
  /** Footer, hub and related-link label. */
  label: string;
  /** ≤ 37 characters: the " — Socrate (socrate.in)" suffix makes it ≤ 60. */
  title: string;
  /** 120–160 characters. */
  description: string;
  h1: string;
  /** The first paragraph: a self-contained, quotable 2–3 sentence answer. */
  intro: string;
  sections: SeoSection[];
  /** Rendered as plain text on the page, and marked up as FAQPage only then. */
  faqs?: FaqItem[];
  /** Official sources for every exam or competitor fact on the page. */
  sources?: SeoSource[];
  /** ISO date a person last reviewed the whole page. */
  lastReviewed: string;
  /** Slugs of related pages; drafts among them are dropped when linking. */
  related: string[];
  /** One study-tool page this page links to (exam pages). */
  tool?: { label: string; href: string };
};

export const TITLE_MAX = 37;
export const DESCRIPTION_MIN = 120;
export const DESCRIPTION_MAX = 160;
export const EXAM_MIN_WORDS = 700;

/**
 * Old paths of renamed pages, 308-redirected to the new ones by
 * next.config.ts. Add an entry whenever a slug changes; never reuse an old one.
 */
export { SEO_REDIRECTS } from "@/content/pages/redirects";

export function seoPagePath(page: Pick<SeoPage, "kind" | "slug">): string {
  if (page.kind === "exam-hub") return "/exams";
  if (page.kind === "exam") return `/exams/${page.slug}`;
  return `/${page.slug}`;
}

export const isPublished = (page: SeoPage) => page.status === "published";

export function seoPages(kind: SeoPageKind): SeoPage[] {
  return SEO_PAGES.filter((page) => page.kind === kind);
}

export function publishedSeoPages(kind: SeoPageKind): SeoPage[] {
  return seoPages(kind).filter(isPublished);
}

export function getSeoPage(kind: SeoPageKind, slug: string): SeoPage | undefined {
  return SEO_PAGES.find((page) => page.kind === kind && page.slug === slug);
}

export function getExamHub(): SeoPage {
  const hub = seoPages("exam-hub")[0];
  if (!hub) throw new Error("content/pages: no exam-hub entry.");
  return hub;
}

/** The hub is indexable only while it is published and lists at least one published exam page. */
export function examHubIndexable(): boolean {
  return isPublished(getExamHub()) && publishedSeoPages("exam").length > 0;
}

/**
 * Related links that may be rendered: published content-model pages and
 * indexable study-tool / comparison pages (lib/landing-pages.ts). Drafts are
 * dropped, so publishing a page is what makes it appear here.
 */
export type RelatedLink = { label: string; href: string; kind: SeoPageKind | "tool" };

export function relatedLinks(page: SeoPage): RelatedLink[] {
  return page.related.flatMap((slug): RelatedLink[] => {
    const match = SEO_PAGES.find((other) => other.slug === slug && other.kind !== "exam-hub");
    if (match) return isPublished(match) ? [{ label: match.label, href: seoPagePath(match), kind: match.kind }] : [];
    const landing = LANDING_PAGES.find((other) => other.slug === slug);
    return landing?.index ? [{ label: landing.label, href: `/${landing.slug}`, kind: "tool" as const }] : [];
  });
}

const relatedExists = (slug: string, pages: SeoPage[]) =>
  pages.some((other) => other.slug === slug) || LANDING_PAGES.some((other) => other.slug === slug);

/** The page with its TODO(founder) notes cut out: what a draft shows outside `next dev`. */
export function withoutTodos(page: SeoPage): SeoPage {
  const lines = (items: string[]) => items.map(withoutTodo).filter(Boolean);
  return {
    ...page,
    intro: withoutTodo(page.intro),
    sections: page.sections.map((section) => ({
      ...section,
      body: lines(section.body),
      ...(section.list && { list: lines(section.list) }),
      ...(section.table && {
        table: {
          ...section.table,
          rows: section.table.rows.map((row) => ({ ...row, them: withoutTodo(row.them) || "Not confirmed yet" })),
        },
      }),
    })),
    faqs: page.faqs?.map((faq) => ({ ...faq, a: withoutTodo(faq.a) })).filter((faq) => faq.a),
  };
}

/** Every word of body copy a reader gets: intro, sections and FAQ. */
export function pageText(page: SeoPage): string {
  return [
    page.intro,
    ...page.sections.flatMap((section) => [
      section.heading,
      ...section.body,
      ...(section.list ?? []),
      ...(section.days ?? []).map((day) => `${day.label} ${day.text}`),
      ...(section.table?.rows ?? []).map((row) => `${row.label} ${row.socrate} ${row.them}`),
    ]),
    ...(page.faqs ?? []).flatMap((faq) => [faq.q, faq.a]),
  ].join(" ");
}

export const wordCount = (text: string) => text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

/**
 * Pricing stays on /pricing: no rupee amounts, plan names or plan limits in
 * these pages. Plan names are matched as "<name> plan" so ordinary words
 * ("free to start") don't trip it.
 */
const PRICING_PATTERNS: [RegExp, string][] = [
  [/₹|\bRs\.?\s?\d|\bINR\s?\d/i, "a rupee amount"],
  [/\b(free|week|pro|premium|plus)\s+plan\b/i, "a plan name"],
  [/\b\d+\s+(quizzes|quiz|flashcards?|decks?|practice exams?|exams?|uploads?|questions)\s+(a|per|each)\s+(day|week|month)\b/i, "a plan limit"],
];

export function pricingProblems(text: string): string[] {
  return PRICING_PATTERNS.filter(([pattern]) => pattern.test(text)).map(([, what]) => what);
}

/**
 * Throws, listing every problem, when the content can't be published as it
 * stands. Called from generateStaticParams so `next build` fails.
 */
export function validateSeoPages(pages: SeoPage[] = SEO_PAGES): void {
  const problems: string[] = [];
  const seen = { title: new Map<string, string>(), description: new Map<string, string>(), h1: new Map<string, string>() };
  const paths = new Set<string>();

  for (const page of pages) {
    const where = seoPagePath(page);
    const p = (what: string) => problems.push(`${where}: ${what}`);

    if (paths.has(where)) p("two entries share this path");
    paths.add(where);
    if (page.kind !== "exam-hub" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(page.slug)) p(`slug "${page.slug}" isn't kebab-case ascii`);
    if (page.title.length > TITLE_MAX) p(`title is ${page.title.length} characters (max ${TITLE_MAX} before the suffix)`);
    if (page.description.length < DESCRIPTION_MIN || page.description.length > DESCRIPTION_MAX) {
      p(`description is ${page.description.length} characters (${DESCRIPTION_MIN}–${DESCRIPTION_MAX})`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(page.lastReviewed)) p("lastReviewed isn't an ISO date");
    for (const slug of page.related) {
      if (!relatedExists(slug, pages)) p(`related slug "${slug}" doesn't exist`);
    }
    for (const source of page.sources ?? []) {
      if (!/^https:\/\//.test(source.url)) p(`source ${source.url} isn't https`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(source.checkedOn)) p(`source ${source.url} has no checkedOn date`);
    }
    const text = `${page.title} ${page.description} ${page.h1} ${pageText(page)}`;
    for (const what of pricingProblems(text)) p(`contains ${what}; link to /pricing instead`);

    if (page.status !== "published") continue;

    // Published pages only.
    for (const key of ["title", "description", "h1"] as const) {
      const other = seen[key].get(page[key]);
      if (other) p(`${key} duplicates ${other}`);
      seen[key].set(page[key], where);
    }
    if (/TODO/.test(text) || /TODO/.test(JSON.stringify(page.sources ?? []))) p("published with a TODO(founder) left in it");
    if (/\bLorem\b/i.test(text)) p("published with placeholder text");
    if (/\bofficial\b/i.test(text)) p('published with the word "official" (it can read as an affiliation claim)');
    if (/\bSocrates\b/.test(text)) p('published with "Socrates"');
    if (page.kind === "exam") {
      const words = wordCount(pageText(page));
      if (words < EXAM_MIN_WORDS) p(`${words} words of body copy (min ${EXAM_MIN_WORDS})`);
      const faqs = page.faqs?.length ?? 0;
      if (faqs < 4 || faqs > 6) p(`${faqs} FAQs (4–6)`);
      if (!page.sources || page.sources.length === 0) p("no sources for its exam facts");
      if (!page.tool) p("no study-tool link");
    }
    if (page.kind === "comparison" && (!page.sources || page.sources.length === 0)) p("no sources for its competitor claims");
  }

  if (problems.length > 0) throw new Error(`content/pages:\n  - ${problems.join("\n  - ")}`);
}
