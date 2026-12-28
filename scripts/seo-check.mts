/**
 * scripts/seo-check.mts — checks what crawlers get from a production build.
 *
 *   npm run build && npm run start -- -p 3020
 *   SEO_BASE_URL=http://localhost:3020 npm run seo:check [-- --lighthouse] [-- --pricing-baseline]
 *
 * Or in one go (build, start, check, stop): npm run seo:ci
 *
 * Reads the raw HTML (no JavaScript runs) of every URL in the generated
 * sitemap, every exam / comparison page in content/pages (drafts included),
 * plus /robots.txt, /llms.txt and URLs that must 404, and fails on:
 *
 *  Pages     a status other than 200; not exactly one <h1>; a title over 60
 *            characters, or one that doesn't end "— Socrate (socrate.in)"
 *            (the home page carries the brand line, /pricing is pinned);
 *            a description outside 120–160 characters or ending mid-word;
 *            a duplicate title, description or H1; a canonical / og:url that
 *            isn't the sitemap URL; og:title / og:description that don't
 *            match the page (left on the site defaults); og:site_name;
 *            missing Twitter / robots tags.
 *  Schema    JSON-LD that doesn't parse; schema.org types outside the ones
 *            this site uses, or Review / AggregateRating / Course / Event /
 *            Product anywhere; required properties per type; more than one
 *            Organization node; null or empty sameAs / price / founder; FAQ
 *            questions or answers in markup but not on the page; prices in
 *            markup but not on the page; the Organization's alternateName
 *            and disambiguatingDescription.
 *  Text      "Loading plans"; placeholders (TODO, Lorem, undefined, null,
 *            NaN, ₹null); "Socrates" outside the disambiguation sentence;
 *            "official" on an exam or comparison page; "TODO(founder)" anywhere
 *            in the HTML, drafts included; an upload claim that is no longer
 *            true ("PDF only", "DOCX in progress", "any size", "3 PDFs":
 *            lib/stale-claims.ts) in the text, markup or metadata, or in
 *            llms.txt; an unfilled {placeholder} (lib/placeholders.ts) in the
 *            text, alt text, labels, metadata or markup of any page, drafts
 *            and sign-in pages included, or in llms.txt and the sitemap;
 *            while SITE.chatCitesPages is false, any claim that chat answers
 *            or quiz explanations cite a page or section
 *            (lib/citation-claims.ts), on a published page or in llms.txt.
 *  Content   (content/pages) drafts: noindex, out of the sitemap and
 *            llms.txt, linked from no crawled page; published pages:
 *            indexable, in the sitemap with lastmod = lastReviewed; no rupee
 *            amount, plan name or plan limit on these pages (or in the
 *            section they add to /notebooklm-alternative).
 *  Blog      a draft post (lib/blog.ts): the same gate as a content page.
 *  Links     broken internal links (from every crawled page, footer
 *            included), sitemap URLs no page links to, renamed-page
 *            redirects that aren't a 308 to the new path.
 *  Round 3   the home page's eight body links (label, target, 200; a page set
 *            back to draft must lose its link); /notebooklm-alternative's
 *            title, H1, description and column label; breadcrumbs on
 *            /features; sitemap lastmod is a content date, never a build time;
 *            no tracked browser profile, cookie jar, saved logins or .env.
 *  Uploads   /faq answers how many files the Free plan takes, on the page and
 *            in its markup; /faq, llms.txt, the home page and both comparison
 *            pages state the types, size and formats in progress from SITE.uploads.
 *  Crawl     /robots.txt groups, /llms.txt (first line, definition,
 *            disambiguation, every sitemap URL), unknown URLs → 404.
 *
 * --pricing-baseline also checks that pricing is untouched by this branch:
 * `git diff` against SEO_PRICING_BASE_REF (default main) shows no change to
 * the pricing / plans / checkout files or to the plan keys of site.config.ts,
 * and the rendered /pricing <title>, description, <main> (plan cards, prices,
 * badges, buttons, the Offer JSON-LD) equal docs/pricing-snapshot-before.html,
 * apart from the shared site description (SITE.brandLine) in its JSON-LD.
 * It's opt-in: the snapshot belongs to one branch, and a later, deliberate
 * pricing change would rightly differ from it.
 *
 * --lighthouse also runs mobile Lighthouse (npx lighthouse@12.6.1, needs
 * Chrome) on /, /pricing and /pdf-to-quiz and prints the scores and every
 * failing accessibility audit. With SEO_LH_BASELINE pointing at a JSON file
 * of { "/": 86, … } performance scores, a drop of more than 3 points fails.
 *
 * No dependencies: Node ≥ 22.18 runs this TypeScript directly.
 */

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { citationClaims } from "../lib/citation-claims.ts";
import { unfilledPlaceholders } from "../lib/placeholders.ts";
import { staleClaims } from "../lib/stale-claims.ts";
import { SITE as CONFIG } from "../site.config.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = (process.env.SEO_BASE_URL ?? "http://localhost:3020").replace(/\/$/, "");
const SITE = (process.env.SEO_SITE_URL ?? "https://www.socrate.in").replace(/\/$/, "");
const BAD_PATHS = ["/this-page-does-not-exist-seo-check", "/exams/this-exam-does-not-exist-seo-check"];
const AI_BOTS = [
  "OAI-SearchBot", "GPTBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User",
  "ClaudeBot", "Claude-SearchBot", "Claude-User", "Google-Extended", "Applebot-Extended", "Bingbot",
];

const BRAND = "Socrate (socrate.in)";
const TITLE_SUFFIX = ` — ${BRAND}`;
const HOME_TITLE = "Socrate — study platform for college students (socrate.in)";
const DISAMBIGUATION =
  "Socrate is a study platform for college students at socrate.in. It is not related to the philosopher Socrates or to other products named Socrate.";
const LLMS_DISAMBIGUATION = "Not related to the philosopher Socrates or to other products named Socrate.";
/** Out of scope for the brand-suffix change: reported, never failed. */
const PINNED = new Set(["/pricing"]);
const TODO_MARKER = "TODO(founder)";
const TITLE_MAX = 60;
const DESCRIPTION_MIN = 120;
const DESCRIPTION_MAX = 160;

/** The home page's body links: [text, target]. lib/home-links.ts renders them. */
const HOME_LINKS = [
  ["Chat with a PDF", "/chat-with-pdf"],
  ["Make a quiz from a PDF", "/pdf-to-quiz"],
  ["Make study notes from a PDF", "/notes-from-pdf"],
  ["Make flashcards from a PDF", "/pdf-to-flashcards"],
  ["GATE revision from your own PDFs", "/exams/gate-revision-from-pdfs"],
  ["See all exam guides", "/exams"],
  ["Compare with Knowt", "/socrate-vs-knowt"],
  ["Compare with NotebookLM", "/notebooklm-alternative"],
] as const;

/** The schema.org types this site emits. Anything else is a mistake or a fake trust signal. */
const ALLOWED_TYPES = new Set([
  "Organization", "WebSite", "WebApplication", "WebPage", "AboutPage", "CollectionPage", "Article", "BlogPosting",
  "BreadcrumbList", "ListItem", "FAQPage", "Question", "Answer", "ImageObject", "ContactPoint", "Offer",
  "UnitPriceSpecification", "QuantitativeValue", "Person", "PostalAddress",
]);
const FORBIDDEN_TYPES = new Set(["Review", "AggregateRating", "Course", "Event", "Product"]);
const REQUIRED: Record<string, string[]> = {
  Organization: ["name", "url", "logo"],
  WebSite: ["name", "url"],
  WebApplication: ["name", "url", "applicationCategory"],
  WebPage: ["url", "name"],
  AboutPage: ["url", "name"],
  CollectionPage: ["url", "name"],
  Article: ["headline", "url", "datePublished", "author", "publisher", "image"],
  BlogPosting: ["headline", "url", "datePublished", "author", "publisher", "image"],
  BreadcrumbList: ["itemListElement"],
  ListItem: ["position", "name"],
  FAQPage: ["mainEntity"],
  Question: ["name", "acceptedAnswer"],
  Answer: ["text"],
  Offer: ["price", "priceCurrency"],
};

const failures: string[] = [];
const warnings: string[] = [];
const fail = (where: string, what: string) => failures.push(`${where}: ${what}`);
const warn = (where: string, what: string) => warnings.push(`${where}: ${what}`);

/* ─── HTML helpers ─── */

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function decode(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&([a-z]+);/gi, (match, name) => ENTITIES[name.toLowerCase()] ?? match);
}

function textOf(html: string): string {
  return decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

const visibleText = (html: string) => textOf(html.match(/<body[\s\S]*<\/body>/i)?.[0] ?? html);
const mainHtml = (html: string) => html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? "";

function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i"));
  return m ? decode(m[1]) : null;
}

function meta(html: string, key: string): string | null {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    if (attr(tag, "name") === key || attr(tag, "property") === key) return attr(tag, "content");
  }
  return null;
}

function canonical(html: string): string | null {
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    if (attr(tag, "rel") === "canonical") return attr(tag, "href");
  }
  return null;
}

const titleOf = (html: string) => decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? "");
const h1Of = (html: string) => textOf(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "");

function internalLinks(html: string): string[] {
  const links: string[] = [];
  for (const tag of html.match(/<a\b[^>]*>/gi) ?? []) {
    const href = attr(tag, "href");
    if (href && href.startsWith("/") && !href.startsWith("//")) links.push(href.split("#")[0] || "/");
  }
  return links;
}

const jsonLdBlocks = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((m) => m[1]);

/** Every node in a JSON-LD document, depth first. */
function nodes(value: unknown, out: Record<string, unknown>[] = []): Record<string, unknown>[] {
  if (Array.isArray(value)) value.forEach((v) => nodes(v, out));
  else if (value && typeof value === "object") {
    out.push(value as Record<string, unknown>);
    Object.values(value).forEach((v) => nodes(v, out));
  }
  return out;
}

const typeOf = (node: Record<string, unknown>) => [node["@type"]].flat().filter(Boolean).map(String);
const norm = (s: string) => decode(s).replace(/\s+/g, " ").trim();

async function get(path: string) {
  const res = await fetch(BASE + path, { redirect: "manual" });
  return { status: res.status, type: res.headers.get("content-type") ?? "", location: res.headers.get("location"), body: await res.text() };
}

/* ─── Content model (content/pages) ─── */

type ContentPage = {
  slug: string;
  kind: "exam-hub" | "exam" | "comparison";
  status: "draft" | "published";
  title: string;
  h1: string;
  lastReviewed: string;
};
const contentDir = join(ROOT, "content/pages");
const CONTENT: ContentPage[] = [];
for (const file of readdirSync(contentDir).filter((f) => f.endsWith(".ts") && f !== "index.ts" && f !== "redirects.ts")) {
  CONTENT.push((await import(pathToFileURL(join(contentDir, file)).href)).default as ContentPage);
}
const { SEO_REDIRECTS } = (await import(pathToFileURL(join(contentDir, "redirects.ts")).href)) as {
  SEO_REDIRECTS: { from: string; to: string }[];
};
const { LANDING_PAGES } = (await import(pathToFileURL(join(ROOT, "lib/landing-pages.ts")).href)) as {
  LANDING_PAGES: { slug: string; index: boolean; lastReviewed: string }[];
};
const contentPath = (page: ContentPage) =>
  page.kind === "exam-hub" ? "/exams" : page.kind === "exam" ? `/exams/${page.slug}` : `/${page.slug}`;
const CONTENT_PATHS = new Set(CONTENT.map(contentPath));
const registry = readFileSync(join(contentDir, "index.ts"), "utf8");
for (const page of CONTENT) {
  if (!registry.includes(`"./${page.kind === "exam-hub" ? "exams" : page.slug}"`)) fail(contentPath(page), "content file isn't registered in content/pages/index.ts");
}

/** The pricing rule for content pages, as lib/seo-pages.ts enforces it at build time. */
function pricingProblems(text: string): string[] {
  const out: string[] = [];
  if (/₹|\bRs\.?\s?\d|\bINR\s?\d/i.test(text)) out.push("a rupee amount");
  if (/\b(free|week|pro|premium|plus)\s+plan\b/i.test(text)) out.push("a plan name");
  if (/\b\d+\s+(quizzes|quiz|flashcards?|decks?|practice exams?|exams?|uploads?|questions)\s+(a|per|each)\s+(day|week|month)\b/i.test(text)) {
    out.push("a plan limit");
  }
  return out;
}

/** Everything a page says: text, alt text and labels, title and metadata, JSON-LD. */
function allCopy(html: string): string {
  const tags = html.replace(/<script[\s\S]*?<\/script>/gi, " ").match(/<[a-z][^>]*>/gi) ?? [];
  const attributes = tags.flatMap((tag) => ["content", "alt", "aria-label", "title", "placeholder"].map((name) => attr(tag, name) ?? ""));
  return [visibleText(html), titleOf(html), ...attributes, ...jsonLdBlocks(html)].join("\n");
}

function checkPlaceholders(path: string, html: string) {
  for (const token of unfilledPlaceholders(allCopy(html))) fail(path, `unfilled placeholder ${token}`);
}

/** A page's copy as separate blocks (paragraph, cell, list item, heading, meta tag, JSON-LD string). */
function copyBlocks(html: string): string[] {
  const body = (html.match(/<body[\s\S]*<\/body>/i)?.[0] ?? html).replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, " ");
  const text = body
    .split(/<\/?(?:p|li|ul|ol|h[1-6]|td|th|tr|table|div|section|article|header|footer|main|nav|dl|dt|dd|figure|figcaption|details|summary|button|label|blockquote|br)\b[^>]*>/i)
    .map(textOf);
  const tags = html.replace(/<script[\s\S]*?<\/script>/gi, " ").match(/<[a-z][^>]*>/gi) ?? [];
  const attributes = tags.flatMap((tag) => ["content", "alt", "aria-label", "title"].map((name) => attr(tag, name) ?? ""));
  const strings = (value: unknown): string[] =>
    typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];
  const markup = jsonLdBlocks(html).flatMap((block) => {
    try {
      return strings(JSON.parse(block));
    } catch {
      return []; // reported by the schema check
    }
  });
  return [...new Set([titleOf(html), ...text, ...attributes, ...markup])].filter(Boolean);
}

/** Until the app's chat cites pages, nothing published may say it does. */
function checkCitationClaims(path: string, blocks: string[]) {
  if (CONFIG.chatCitesPages) return;
  const claims = new Set(blocks.flatMap(citationClaims));
  for (const claim of claims) fail(path, `says answers cite a page while SITE.chatCitesPages is false: "${claim}"`);
}

/* ─── Pages ─── */

type Seen = { titles: Map<string, string>; descriptions: Map<string, string>; h1s: Map<string, string> };

async function checkPage(path: string, sitemapUrl: string, seen: Seen) {
  const { status, body: html } = await get(path);
  if (status !== 200) return fail(path, `status ${status}`);
  const text = visibleText(html);
  const pinned = PINNED.has(path);
  if (html.includes(TODO_MARKER)) fail(path, `${TODO_MARKER} in the HTML`);

  const h1s = html.match(/<h1[\s>]/gi)?.length ?? 0;
  if (h1s !== 1) fail(path, `${h1s} <h1> elements`);
  const h1 = h1Of(html);
  if (h1 && seen.h1s.has(h1)) fail(path, `H1 duplicates ${seen.h1s.get(h1)}`);
  seen.h1s.set(h1, path);

  const title = titleOf(html);
  if (!title) fail(path, "no <title>");
  else {
    if (title.length > TITLE_MAX) (pinned ? warn : fail)(path, `title is ${title.length} characters: "${title}"`);
    if (path === "/") {
      if (title !== HOME_TITLE) fail(path, `home title "${title}" isn't the brand line "${HOME_TITLE}"`);
    } else if (!pinned && !title.endsWith(TITLE_SUFFIX)) {
      fail(path, `title "${title}" doesn't end with "${TITLE_SUFFIX}"`);
    }
    if (seen.titles.has(title)) fail(path, `title duplicates ${seen.titles.get(title)}`);
    seen.titles.set(title, path);
  }

  const description = meta(html, "description");
  if (!description) fail(path, "no meta description");
  else {
    const n = description.length;
    if (n < DESCRIPTION_MIN || n > DESCRIPTION_MAX) (pinned ? warn : fail)(path, `description is ${n} characters (${DESCRIPTION_MIN}–${DESCRIPTION_MAX})`);
    if (/(…|\.\.\.)$/.test(description) || !/[.!?)]$/.test(description)) fail(path, `description looks truncated: "…${description.slice(-30)}"`);
    if (seen.descriptions.has(description)) fail(path, `description duplicates ${seen.descriptions.get(description)}`);
    seen.descriptions.set(description, path);
  }

  const canon = canonical(html);
  if (canon !== sitemapUrl) fail(path, `canonical ${canon} ≠ sitemap ${sitemapUrl}`);
  if (canon && (/\?/.test(canon) || (canon !== SITE && canon.endsWith("/")))) fail(path, `canonical ${canon} has a query string or trailing slash`);

  const ogUrl = meta(html, "og:url");
  if (ogUrl !== sitemapUrl) fail(path, `og:url ${ogUrl} ≠ ${sitemapUrl}`);
  for (const key of ["og:title", "og:description", "og:image", "og:image:alt"]) if (!meta(html, key)) fail(path, `no ${key}`);
  if (title && meta(html, "og:title") !== title) fail(path, `og:title "${meta(html, "og:title")}" ≠ <title>`);
  if (description && meta(html, "og:description") !== description) fail(path, "og:description ≠ meta description (left on a default?)");
  if (description && meta(html, "twitter:description") !== description) fail(path, "twitter:description ≠ meta description");
  const siteName = meta(html, "og:site_name");
  if (siteName !== (pinned ? "Socrate" : BRAND)) fail(path, `og:site_name "${siteName}"`);
  if (meta(html, "twitter:card") !== "summary_large_image") fail(path, "twitter:card isn't summary_large_image");
  const robots = meta(html, "robots") ?? "";
  if (!/\bindex\b/.test(robots) || !/\bfollow\b/.test(robots) || /noindex/.test(robots)) fail(path, `robots "${robots}"`);
  if (!/<html[^>]*\slang="en"/.test(html)) fail(path, 'no lang="en" on <html>');
  if (/hreflang=/i.test(html)) fail(path, "hreflang on a single-language site");

  // Structured data.
  const all: Record<string, unknown>[] = [];
  for (const block of jsonLdBlocks(html)) {
    try {
      nodes(JSON.parse(block), all);
    } catch {
      fail(path, "a JSON-LD block doesn't parse");
    }
  }
  for (const node of all) {
    for (const type of typeOf(node)) {
      if (FORBIDDEN_TYPES.has(type)) fail(path, `JSON-LD type ${type} isn't allowed`);
      else if (!ALLOWED_TYPES.has(type)) fail(path, `JSON-LD type ${type} isn't one this site uses`);
      // Nodes that only reference another by @id carry no properties of their own.
      if (Object.keys(node).some((k) => k !== "@id" && k !== "@type")) {
        for (const key of REQUIRED[type] ?? []) if (!(key in node)) fail(path, `JSON-LD ${type} has no ${key}`);
      }
    }
    if (typeOf(node).includes("BreadcrumbList")) {
      const items = (node.itemListElement as Record<string, unknown>[]) ?? [];
      items.forEach((item, i) => {
        if (item.position !== i + 1) fail(path, `breadcrumb ${i + 1} has position ${item.position}`);
      });
      const last = items.at(-1);
      if (last && last.item !== sitemapUrl) fail(path, `breadcrumb ends at ${last.item}, not this page`);
    }
  }
  const organizations = all.filter((n) => typeOf(n).includes("Organization") && n.name);
  if (organizations.length > 1) fail(path, `${organizations.length} Organization nodes`);
  const org = organizations[0];
  if (!org) fail(path, "no Organization node");
  else {
    const alt = [org.alternateName].flat();
    for (const name of ["Socrate study platform", "socrate.in"]) if (!alt.includes(name)) fail(path, `Organization alternateName lacks "${name}"`);
    if (org.disambiguatingDescription !== DISAMBIGUATION) fail(path, "Organization disambiguatingDescription isn't the agreed sentence");
  }
  for (const node of all) {
    for (const key of ["sameAs", "price", "founder"]) {
      if (!(key in node)) continue;
      const values = [node[key]].flat();
      if (values.length === 0 || values.some((v) => v === null || v === "")) fail(path, `JSON-LD ${key} has an empty value`);
    }
  }

  // FAQ questions and answers in markup must be on the page, word for word.
  for (const node of all.filter((n) => typeOf(n).includes("Question"))) {
    const question = norm(String(node.name ?? ""));
    if (!text.includes(question)) fail(path, `FAQ question not on the page: "${question.slice(0, 60)}…"`);
  }
  for (const node of all.filter((n) => typeOf(n).includes("Answer"))) {
    const answer = norm(String(node.text ?? ""));
    if (!text.includes(answer)) fail(path, `FAQ answer not on the page: "${answer.slice(0, 60)}…"`);
  }

  // Offers in markup must be on the page, name and price.
  const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 0 });
  const offers = all.filter((n) => typeOf(n).includes("Offer"));
  if (path === "/pricing") {
    if (offers.length === 0) fail(path, "no Offer in structured data");
    for (const offer of offers) {
      const price = inr.format(Number(offer.price));
      if (!text.includes(String(offer.name))) fail(path, `plan "${offer.name}" not in the HTML`);
      if (!text.includes(price)) fail(path, `price ${price} (${offer.name}) not in the HTML`);
    }
    if (/Loading plans/i.test(html)) fail(path, '"Loading plans" is in the HTML');
  }

  const placeholder = text.match(/\bTODO\b|\bLorem\b|\bundefined\b|\bnull\b|\bNaN\b|₹null/);
  if (placeholder) {
    const i = placeholder.index ?? 0;
    fail(path, `placeholder "${placeholder[0]}" in visible text: …${text.slice(Math.max(0, i - 40), i + 40)}…`);
  }
  checkPlaceholders(path, html);
  checkCitationClaims(path, copyBlocks(html));
  for (const claim of staleClaims([text, ...jsonLdBlocks(html), title, description, meta(html, "og:image:alt")].join("\n"))) {
    fail(path, `says "${claim}", which is no longer true (lib/stale-claims.ts)`);
  }
  if (/\bSocrates\b/.test(text.replaceAll(DISAMBIGUATION, "").replaceAll(LLMS_DISAMBIGUATION, ""))) {
    fail(path, '"Socrates" in visible text outside the disambiguation sentence');
  }
  if (CONTENT_PATHS.has(path) && /\bofficial\b/i.test(textOf(mainHtml(html)))) {
    fail(path, '"official" on an exam or comparison page (it can read as an affiliation claim)');
  }

  return internalLinks(html);
}

/* ─── Run ─── */

const { status: sitemapStatus, body: sitemapXml } = await get("/sitemap.xml");
if (sitemapStatus !== 200) {
  console.error(`/sitemap.xml: status ${sitemapStatus} — is the production build running at ${BASE}?`);
  process.exit(1);
}
const sitemapEntries = [...sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  url: decode(m[1].match(/<loc>([^<]+)<\/loc>/)?.[1] ?? "").trim(),
  lastmod: m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim() ?? null,
}));
const sitemapUrls = sitemapEntries.map((e) => e.url);
const pathOf = (url: string) => (url === SITE ? "/" : url.startsWith(SITE) ? url.slice(SITE.length) : null);

const seen: Seen = { titles: new Map(), descriptions: new Map(), h1s: new Map() };
const linkedFrom = new Map<string, Set<string>>();
const results: { path: string; ok: boolean }[] = [];
const record = (from: string, links: string[]) => {
  for (const link of links) {
    if (!linkedFrom.has(link)) linkedFrom.set(link, new Set());
    linkedFrom.get(link)!.add(from);
  }
};

for (const url of sitemapUrls) {
  const path = pathOf(url);
  if (!path) {
    fail(url, `sitemap URL isn't on ${SITE}`);
    continue;
  }
  if (url.includes("?")) fail(url, "sitemap URL has a query string");
  if (path.startsWith("/api/") || path.startsWith("/login")) fail(url, "sitemap lists a non-page URL");
  const before = failures.length;
  record(path, (await checkPage(path, url, seen)) ?? []);
  results.push({ path, ok: failures.length === before });
}

// Content pages: the publishing gate, and no pricing in their copy.
const { body: llms } = await get("/llms.txt");
const { body: homeHtml } = await get("/");
const homeFooter = homeHtml.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] ?? "";
const hubMain = mainHtml((await get("/exams")).body);
const draftPaths: string[] = [];
for (const page of CONTENT) {
  const path = contentPath(page);
  const url = path === "/" ? SITE : SITE + path;
  const entry = sitemapEntries.find((e) => e.url === url);
  const { status, body: html } = await get(path);
  if (status !== 200) {
    fail(path, `content page answers ${status}`);
    continue;
  }
  const robots = meta(html, "robots") ?? "";
  const main = textOf(mainHtml(html));
  if (html.includes(TODO_MARKER)) fail(path, `${TODO_MARKER} in the HTML`);
  if (!entry) checkPlaceholders(path, html); // the sitemap's pages are checked above
  for (const what of pricingProblems(main)) fail(path, `contains ${what}; content pages link to /pricing instead`);
  if (page.kind === "exam" && !/Home[\s\S]*Exams/.test(JSON.stringify(jsonLdBlocks(html)))) fail(path, "breadcrumbs aren't Home › Exams › page");
  const expectedType = page.kind === "comparison" ? "Article" : page.kind === "exam-hub" ? "CollectionPage" : "WebPage";
  if (!jsonLdBlocks(html).some((b) => b.includes(`"@type":"${expectedType}"`))) fail(path, `no ${expectedType} JSON-LD`);

  if (page.status === "draft" || (page.kind === "exam-hub" && !entry)) {
    // A hub with no published exam pages behaves like a draft.
    draftPaths.push(path);
    if (!/noindex/.test(robots) || !/\bfollow\b/.test(robots)) fail(path, `draft isn't "noindex, follow" (robots "${robots}")`);
    if (entry) fail(path, "draft is in the sitemap");
    if (llms.includes(`(${url})`)) fail(path, "draft is in llms.txt");
  } else {
    if (/noindex/.test(robots)) fail(path, "published page is noindex");
    if (!entry) fail(path, "published page isn't in the sitemap");
    else if (page.kind !== "exam-hub" && entry.lastmod?.slice(0, 10) !== page.lastReviewed) {
      fail(path, `sitemap lastmod ${entry.lastmod} ≠ lastReviewed ${page.lastReviewed}`);
    }
    if (page.kind === "exam") {
      if (!hubMain.includes(`href="${path}"`)) fail(path, "published exam page isn't listed on /exams");
      if (!homeFooter.includes(`href="${path}"`)) fail(path, "published exam page isn't in the footer");
      if (!llms.includes(`(${url})`)) fail(path, "published exam page isn't in llms.txt");
    }
  }
}
// Blog posts: the same gate.
const { POSTS } = (await import(pathToFileURL(join(ROOT, "lib/blog.ts")).href)) as { POSTS: { slug: string; status: "draft" | "published" }[] };
for (const { slug, status: state } of POSTS) {
  const path = `/blog/${slug}`;
  const inSitemap = sitemapUrls.includes(SITE + path);
  if (state === "published") {
    if (!inSitemap) fail(path, "published post isn't in the sitemap");
    continue;
  }
  draftPaths.push(path);
  const { body: html } = await get(path);
  if (!/noindex/.test(meta(html, "robots") ?? "")) fail(path, "draft post isn't noindex");
  if (inSitemap) fail(path, "draft post is in the sitemap");
  if (llms.includes(path)) fail(path, "draft post is in llms.txt");
  checkPlaceholders(path, html);
}
// Drafts are linked from no crawled page — hub, footer, related links, other pages.
for (const path of draftPaths) {
  const from = [...(linkedFrom.get(path) ?? [])];
  if (from.length > 0) fail(path, `draft is linked from ${from.join(", ")}`);
}
// The section this branch adds to /notebooklm-alternative: no prices in it.
{
  const { body: html } = await get("/notebooklm-alternative");
  const section = html.match(/Built for Indian college exams[\s\S]*?<\/section>/)?.[0] ?? "";
  if (!section) fail("/notebooklm-alternative", 'no "Built for Indian college exams" section');
  for (const what of pricingProblems(textOf(section))) fail("/notebooklm-alternative", `exam section contains ${what}`);
  if (section && !section.includes('href="/pricing"')) fail("/notebooklm-alternative", "exam section doesn't link to /pricing");
}

// The home page's links to its key pages, in the body rather than the footer.
{
  const anchors = [...mainHtml(homeHtml).matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)].map(([tag]) => ({ href: attr(tag, "href"), label: textOf(tag) }));
  for (const [label, path] of HOME_LINKS) {
    const linked = anchors.some((a) => a.href === path && a.label === label);
    if (sitemapUrls.includes(SITE + path)) {
      if (!linked) fail("/", `no "${label}" link to ${path} in the page body`);
      const { status } = await get(path);
      if (status !== 200) fail("/", `"${label}" links to ${path}, which answers ${status}`);
    } else if (anchors.some((a) => a.href === path)) {
      fail("/", `links to ${path}, which isn't an indexable page`);
    } else warn("/", `"${label}" isn't shown: ${path} isn't an indexable page`);
  }
}

// /notebooklm-alternative: the current product name, and a title that hasn't moved.
{
  const { body: html } = await get("/notebooklm-alternative");
  const expect = (what: string, got: string | null, want: string) => {
    if (got !== want) fail("/notebooklm-alternative", `${what} is "${got}", expected "${want}"`);
  };
  expect("title", titleOf(html), `NotebookLM Alternative for Students${TITLE_SUFFIX}`);
  expect("H1", h1Of(html), "NotebookLM (now Gemini Notebook) alternative for college students");
  expect(
    "description",
    meta(html, "description"),
    "NotebookLM is now Gemini Notebook. See how it compares with Socrate for college exams: quizzes, timed practice exams, file types and price in rupees.",
  );
  if (!/<th\b[^>]*>NotebookLM \(Gemini Notebook\)<\/th>/.test(html)) fail("/notebooklm-alternative", 'no "NotebookLM (Gemini Notebook)" column in the table');
}

if (!jsonLdBlocks((await get("/features")).body).some((block) => block.includes('"BreadcrumbList"'))) fail("/features", "no BreadcrumbList JSON-LD");

// What can be uploaded: one set of facts (SITE.uploads), the same everywhere.
{
  const { supported, inProgress, maxFileMB } = CONFIG.uploads;
  const and = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);
  const uploads = `${and(supported.map((type) => type.name))} files up to ${maxFileMB} MB each`;
  const progress = `${and([...inProgress])} support is in progress`;
  for (const path of ["/", "/faq", "/llms.txt", "/features", "/socrate-vs-knowt", "/notebooklm-alternative"]) {
    const { body } = await get(path);
    const text = path === "/llms.txt" ? body : visibleText(body);
    for (const phrase of [uploads, progress]) if (!text.includes(phrase)) fail(path, `doesn't say "${phrase}"`);
  }
  // That the answer is also on the page, word for word, is checked for every FAQ above.
  const question = "How many PDFs or Word files can I upload on the Free plan?";
  const opening = `There's no fixed limit on the number of files, and each one can be up to ${maxFileMB} MB. The Free plan includes `;
  const faqs = jsonLdBlocks((await get("/faq")).body).flatMap((block) => nodes(JSON.parse(block))).filter((node) => typeOf(node).includes("Question"));
  const answer = (faqs.find((node) => node.name === question)?.acceptedAnswer as { text?: string } | undefined)?.text;
  if (!answer?.startsWith(opening)) fail("/faq", `no "${question}" in the FAQ markup, or its answer changed: "${answer}"`);
}

// lastmod is a content date (YYYY-MM-DD). A build time would carry a clock time.
for (const { url, lastmod } of sitemapEntries) {
  if (lastmod && !/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) fail(url, `sitemap lastmod ${lastmod} isn't a plain date`);
}
for (const page of LANDING_PAGES.filter((entry) => entry.index)) {
  const lastmod = sitemapEntries.find((entry) => entry.url === `${SITE}/${page.slug}`)?.lastmod;
  if (lastmod !== page.lastReviewed) fail(`/${page.slug}`, `sitemap lastmod ${lastmod} ≠ lastReviewed ${page.lastReviewed}`);
}

// This repo is public: nothing private may be tracked. .env.example holds names, not values.
for (const file of execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8" }).split("\0")) {
  if (/chrome-prof|Cookies|Login Data|\.env/.test(file) && file !== ".env.example") fail(file, "is tracked in git; this repo is public");
}

// Internal links resolve, and every sitemap page is linked from another page.
for (const link of linkedFrom.keys()) {
  const { status } = await get(link);
  if (status !== 200) fail(link, `linked from ${[...linkedFrom.get(link)!].join(", ")} but answers ${status}`);
}
for (const url of sitemapUrls) {
  const path = pathOf(url);
  if (!path || path === "/") continue;
  const from = [...(linkedFrom.get(path) ?? [])].filter((p) => p !== path);
  if (from.length === 0) fail(path, "in the sitemap but no page links to it");
}

// Renamed pages: a 308 to the new path.
for (const { from, to } of SEO_REDIRECTS) {
  const { status, location } = await get(from);
  if (status !== 308 || !location?.endsWith(to)) fail(from, `expected 308 → ${to}, got ${status} → ${location}`);
}

// Built pages outside the sitemap: nothing left in {braces} there either.
for (const path of ["/login", "/checkout", "/reset-password", "/verify-email", BAD_PATHS[0]]) checkPlaceholders(path, (await get(path)).body);
for (const token of unfilledPlaceholders(sitemapXml)) fail("/sitemap.xml", `unfilled placeholder ${token}`);

// Real 404s, kept out of the index.
for (const bad of BAD_PATHS) {
  const { status, body } = await get(bad);
  if (status !== 404) fail(bad, `status ${status}, expected 404`);
  if (!/noindex/i.test(meta(body, "robots") ?? "")) fail(bad, "404 page isn't noindex");
}

// robots.txt
{
  const { status, body } = await get("/robots.txt");
  if (status !== 200) fail("/robots.txt", `status ${status}`);
  if (!body.includes(`Sitemap: ${SITE}/sitemap.xml`)) fail("/robots.txt", "no Sitemap line for the www sitemap");
  const groups = body.split(/\n(?=User-Agent:)/i);
  for (const bot of ["*", ...AI_BOTS]) {
    const group = groups.find((g) => new RegExp(`^User-Agent: ${bot.replace("*", "\\*")}\\s*$`, "im").test(g));
    if (!group) {
      if (bot !== "*") fail("/robots.txt", `no group for ${bot}`);
      continue;
    }
    if (/^Disallow: \/\s*$/im.test(group)) fail("/robots.txt", `${bot} is disallowed from /`);
  }
}

// llms.txt
{
  const { status, type, body } = await get("/llms.txt");
  if (status !== 200) fail("/llms.txt", `status ${status}`);
  if (!/^text\/plain;\s*charset=utf-8/i.test(type)) fail("/llms.txt", `content-type ${type}`);
  const lines = body.split("\n");
  if (lines[0] !== `# ${BRAND}`) fail("/llms.txt", `first line is "${lines[0]}", not "# ${BRAND}"`);
  if (!lines[2]?.startsWith("> Socrate (socrate.in) is a study platform for college students")) fail("/llms.txt", "no one-sentence definition after the title");
  if (lines[4] !== LLMS_DISAMBIGUATION) fail("/llms.txt", "no disambiguation line after the definition");
  if (/\bnull\b|\bundefined\b|NaN|₹null|TODO/.test(body)) fail("/llms.txt", "placeholder text");
  for (const claim of staleClaims(body)) fail("/llms.txt", `says "${claim}", which is no longer true (lib/stale-claims.ts)`);
  for (const token of unfilledPlaceholders(body)) fail("/llms.txt", `unfilled placeholder ${token}`);
  checkCitationClaims("/llms.txt", body.split("\n"));
  for (const url of sitemapUrls) if (!body.includes(`(${url})`)) fail("/llms.txt", `doesn't list ${url}`);
}

/* ─── Pricing untouched (--pricing-baseline) ─── */

if (process.argv.includes("--pricing-baseline")) {
  const baseRef = process.env.SEO_PRICING_BASE_REF ?? "main";
  const PROTECTED = [
    /^app\/pricing\//, /^components\/landing\/pricing\//, /^components\/site\/pricing\//, /^components\/site\/launch-offer-pill\.tsx$/,
    /^app\/checkout\//, /^components\/checkout\//, /^app\/api\/payments\//,
    /^lib\/(plans|pricing|offers|launch-spots|limit-copy|coupon-copy|payment)\.(ts|test\.mts)$/,
  ];
  const git = (...args: string[]) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" });
  // Committed and uncommitted changes since the merge base with the base branch.
  const changed = new Set(
    [git("diff", "--name-only", `${baseRef}...HEAD`), git("diff", "--name-only", "HEAD")]
      .join("\n")
      .split("\n")
      .filter(Boolean),
  );
  // One approved exception, pinned to the exact file contents (git blob):
  // the founder approved a touch-target fix to the launch pill (40px → 44px
  // tall under 768px, hero-polish, 2026-12-16). Its text, link, code and
  // aria-label are unchanged. Any other edit to the file changes the hash
  // and fails as before.
  const APPROVED: Record<string, string> = {
    "components/site/launch-offer-pill.tsx": "2010704de27792f2553290ce0b820249caec05fb",
  };
  const approved = (file: string) => {
    try {
      return APPROVED[file] === git("hash-object", file).trim();
    } catch {
      return false;
    }
  };
  for (const file of changed) {
    if (PROTECTED.some((re) => re.test(file)) && !approved(file)) fail(file, `pricing / plans / checkout file changed against ${baseRef}`);
  }
  // site.config.ts may change, but not its plan keys. The site description may
  // too: /pricing repeats it in its JSON-LD, so the snapshot is read with the
  // new sentence in place of the old one, and everything else must be equal.
  let withDescription = (html: string) => html;
  if (changed.has("site.config.ts")) {
    const dir = mkdtempSync(join(tmpdir(), "seo-check-config-"));
    const before = join(dir, "before.ts");
    writeFileSync(before, git("show", `${baseRef}:site.config.ts`));
    const pick = (site: Record<string, unknown>) =>
      JSON.stringify(["publicPlanIds", "featuredPlanId", "launchOfferCoupon", "fallbackPlans", "planTaglines", "pricingNotes"].map((k) => site[k]));
    const old = (await import(pathToFileURL(before).href)).SITE;
    const now = (await import(pathToFileURL(join(ROOT, "site.config.ts")).href)).SITE;
    if (pick(old) !== pick(now)) fail("site.config.ts", `plan keys differ from ${baseRef}`);
    withDescription = (html) => html.replaceAll(old.brandLine, now.brandLine);
  }
  // The rendered page equals the snapshot taken from the base branch.
  const snapshot = readFileSync(join(ROOT, "docs/pricing-snapshot-before.html"), "utf8");
  const { body: live } = await get("/pricing");
  const compare = (what: string, a: string, b: string) => {
    if (a === b) return;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    fail("/pricing", `${what} differs from docs/pricing-snapshot-before.html at …${b.slice(Math.max(0, i - 60), i + 60)}… (now …${a.slice(Math.max(0, i - 60), i + 60)}…)`);
  };
  compare("<title>", titleOf(live), titleOf(snapshot));
  compare("meta description", meta(live, "description") ?? "", meta(snapshot, "description") ?? "");
  for (const key of ["og:title", "og:description", "og:site_name", "twitter:title"]) compare(key, meta(live, key) ?? "", meta(snapshot, key) ?? "");
  compare("<main> (plan cards, prices, badges, buttons, Offer JSON-LD)", mainHtml(live), withDescription(mainHtml(snapshot)));
  // Shared markup outside <main> (header, footer, the site-wide Organization node) may differ; report it.
  const outside = (html: string) => textOf(html.replace(mainHtml(html), ""));
  if (outside(live) !== outside(snapshot)) warn("/pricing", "shared header/footer text differs from the snapshot (expected: footer links, brand line)");
  const siteGraph = (html: string) => jsonLdBlocks(html).find((b) => b.includes('"@type":"Organization"')) ?? "";
  if (siteGraph(live) !== siteGraph(snapshot)) warn("/pricing", "site-wide Organization/WebSite JSON-LD differs from the snapshot (expected: alternateName, disambiguatingDescription)");
}

/* ─── Lighthouse (optional) ─── */

if (process.argv.includes("--lighthouse")) {
  const baseline: Record<string, number> = process.env.SEO_LH_BASELINE
    ? JSON.parse(readFileSync(process.env.SEO_LH_BASELINE, "utf8"))
    : {};
  const dir = mkdtempSync(join(tmpdir(), "seo-check-lh-"));
  for (const path of ["/", "/pricing", "/pdf-to-quiz"]) {
    const out = join(dir, `${path.replace(/\W/g, "_") || "home"}.json`);
    const args = [
      "-y", "lighthouse@12.6.1", BASE + path, "--form-factor=mobile",
      "--only-categories=performance,accessibility,seo,best-practices",
      "--chrome-flags=--headless=new", "--output=json", `--output-path=${out}`, "--quiet",
    ];
    // Windows has npx.cmd, not npx, and Node only runs .cmd files through a
    // shell — so there, quote any argument with a space in it.
    if (process.platform === "win32") {
      execFileSync("npx.cmd", args.map((arg) => (/\s/.test(arg) ? `"${arg}"` : arg)), { stdio: "inherit", shell: true });
    } else {
      execFileSync("npx", args, { stdio: "inherit" });
    }
    const report = JSON.parse(readFileSync(out, "utf8"));
    const score = (key: string) => Math.round(report.categories[key].score * 100);
    const perf = score("performance");
    const a11y = score("accessibility");
    console.log(`lighthouse ${path}: performance ${perf}, accessibility ${a11y}, SEO ${score("seo")}, best practices ${score("best-practices")}`);
    if (path in baseline && perf < baseline[path] - 3) fail(path, `Lighthouse performance ${perf}, baseline ${baseline[path]}`);
    if (a11y < 100) {
      for (const ref of report.categories.accessibility.auditRefs) {
        const audit = report.audits[ref.id];
        if (audit.score !== null && audit.score < 1) warn(path, `accessibility audit "${ref.id}" fails: ${audit.title}`);
      }
    }
  }
}

/* ─── Report ─── */

for (const { path, ok } of results) console.log(`${ok ? "ok  " : "FAIL"} ${path}`);
for (const page of CONTENT) console.log(`${page.status === "published" ? "pub " : "draft"} ${contentPath(page)}`);
console.log(
  `\n${sitemapUrls.length} sitemap URLs, ${CONTENT.length} content pages and ${POSTS.length} posts (${draftPaths.length} not indexable), ${linkedFrom.size} internal links checked, plus /robots.txt, /llms.txt, ${SEO_REDIRECTS.length} redirects and ${BAD_PATHS.length} 404s.`,
);
if (warnings.length) console.log(`\nWarnings:\n  ${warnings.join("\n  ")}`);
if (failures.length) {
  console.log(`\nFailures:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log("\nAll SEO checks passed.");
