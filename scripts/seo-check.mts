/**
 * scripts/seo-check.mts — checks what crawlers get from a production build.
 *
 *   npm run build && npm run start -- -p 3020
 *   SEO_BASE_URL=http://localhost:3020 npm run seo:check [-- --lighthouse]
 *
 * Reads the raw HTML (no JavaScript runs) of every URL in the generated
 * sitemap, plus /robots.txt, /llms.txt and a URL that must 404, and fails on:
 * a status other than 200, not exactly one <h1>, a missing / duplicate /
 * over-long title or description, a canonical that isn't the sitemap URL,
 * missing Open Graph / Twitter / robots tags, unparseable JSON-LD, more than
 * one Organization node, null or empty sameAs / price / founder, FAQ answers
 * in markup but not on the page, prices in markup but not on the page,
 * "Loading plans", placeholder text (TODO, undefined, null, NaN, ₹null),
 * broken internal links and sitemap URLs no page links to.
 *
 * --lighthouse also runs mobile Lighthouse (npx lighthouse@12.6.1, needs
 * Chrome) on /, /pricing and /pdf-to-quiz and prints the scores and every
 * failing accessibility audit. With SEO_LH_BASELINE pointing at a JSON file
 * of { "/": 86, … } performance scores, a drop of more than 3 points fails.
 *
 * No dependencies: Node ≥ 22.18 runs this TypeScript directly.
 */

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = (process.env.SEO_BASE_URL ?? "http://localhost:3020").replace(/\/$/, "");
const SITE = (process.env.SEO_SITE_URL ?? "https://www.socrate.in").replace(/\/$/, "");
const BAD_PATH = "/this-page-does-not-exist-seo-check";
const AI_BOTS = [
  "OAI-SearchBot", "GPTBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User",
  "ClaudeBot", "Claude-SearchBot", "Claude-User", "Google-Extended", "Applebot-Extended", "Bingbot",
];
/**
 * /about's description is the brand line word for word, by decision; it runs
 * past 155 characters, so its length is a warning there, not a failure.
 */
const DESCRIPTION_LENGTH_EXEMPT = new Set(["/about"]);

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

function visibleText(html: string): string {
  const body = html.match(/<body[\s\S]*<\/body>/i)?.[0] ?? html;
  return decode(
    body
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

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

function internalLinks(html: string): string[] {
  const links: string[] = [];
  for (const tag of html.match(/<a\b[^>]*>/gi) ?? []) {
    const href = attr(tag, "href");
    if (href && href.startsWith("/") && !href.startsWith("//")) links.push(href.split("#")[0] || "/");
  }
  return links;
}

/** Every node in a JSON-LD document, depth first. */
function nodes(value: unknown, out: Record<string, unknown>[] = []): Record<string, unknown>[] {
  if (Array.isArray(value)) value.forEach((v) => nodes(v, out));
  else if (value && typeof value === "object") {
    out.push(value as Record<string, unknown>);
    Object.values(value).forEach((v) => nodes(v, out));
  }
  return out;
}

const typeOf = (node: Record<string, unknown>) => [node["@type"]].flat().map(String);

async function get(path: string) {
  const res = await fetch(BASE + path, { redirect: "manual" });
  return { status: res.status, type: res.headers.get("content-type") ?? "", body: await res.text() };
}

/* ─── Pages ─── */

async function checkPage(path: string, sitemapUrl: string, titles: Map<string, string>, descriptions: Map<string, string>) {
  const { status, body: html } = await get(path);
  if (status !== 200) return fail(path, `status ${status}`);
  const text = visibleText(html);

  const h1s = html.match(/<h1[\s>]/gi)?.length ?? 0;
  if (h1s !== 1) fail(path, `${h1s} <h1> elements`);

  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? "");
  if (!title) fail(path, "no <title>");
  else {
    if (title.length > 70) fail(path, `title is ${title.length} characters: "${title}"`);
    else if (title.length > 60) warn(path, `title is ${title.length} characters: "${title}"`);
    if (titles.has(title)) fail(path, `title duplicates ${titles.get(title)}`);
    titles.set(title, path);
  }

  const description = meta(html, "description");
  if (!description) fail(path, "no meta description");
  else {
    const n = description.length;
    if (n < 70 || n > 155) (DESCRIPTION_LENGTH_EXEMPT.has(path) ? warn : fail)(path, `description is ${n} characters`);
    if (descriptions.has(description)) fail(path, `description duplicates ${descriptions.get(description)}`);
    descriptions.set(description, path);
  }

  const canon = canonical(html);
  if (canon !== sitemapUrl) fail(path, `canonical ${canon} ≠ sitemap ${sitemapUrl}`);

  const ogUrl = meta(html, "og:url");
  if (ogUrl !== sitemapUrl) fail(path, `og:url ${ogUrl} ≠ ${sitemapUrl}`);
  for (const key of ["og:title", "og:description", "og:image"]) if (!meta(html, key)) fail(path, `no ${key}`);
  if (meta(html, "twitter:card") !== "summary_large_image") fail(path, "twitter:card isn't summary_large_image");
  const robots = meta(html, "robots") ?? "";
  if (!/\bindex\b/.test(robots) || !/\bfollow\b/.test(robots) || /noindex/.test(robots)) fail(path, `robots "${robots}"`);

  // Structured data.
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const all: Record<string, unknown>[] = [];
  for (const block of blocks) {
    try {
      nodes(JSON.parse(block), all);
    } catch {
      fail(path, "a JSON-LD block doesn't parse");
    }
  }
  const organizations = all.filter((n) => typeOf(n).includes("Organization") && n.name);
  if (organizations.length > 1) fail(path, `${organizations.length} Organization nodes`);
  for (const node of all) {
    for (const key of ["sameAs", "price", "founder"]) {
      if (!(key in node)) continue;
      const values = [node[key]].flat();
      if (values.length === 0 || values.some((v) => v === null || v === "")) fail(path, `JSON-LD ${key} has an empty value`);
    }
  }

  // FAQ answers in markup must be on the page, word for word.
  for (const node of all.filter((n) => typeOf(n).includes("Answer"))) {
    const answer = decode(String(node.text ?? "")).replace(/\s+/g, " ").trim();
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

  const placeholder = text.match(/\bTODO\b|\bundefined\b|\bnull\b|\bNaN\b|₹null/);
  if (placeholder) {
    const i = placeholder.index ?? 0;
    fail(path, `placeholder "${placeholder[0]}" in visible text: …${text.slice(Math.max(0, i - 40), i + 40)}…`);
  }

  return internalLinks(html);
}

/* ─── Run ─── */

const { status: sitemapStatus, body: sitemapXml } = await get("/sitemap.xml");
if (sitemapStatus !== 200) {
  console.error(`/sitemap.xml: status ${sitemapStatus} — is the production build running at ${BASE}?`);
  process.exit(1);
}
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]).trim());
const pathOf = (url: string) => (url === SITE ? "/" : url.startsWith(SITE) ? url.slice(SITE.length) : null);

const titles = new Map<string, string>();
const descriptions = new Map<string, string>();
const linkedFrom = new Map<string, Set<string>>();
const results: { path: string; ok: boolean }[] = [];

for (const url of sitemapUrls) {
  const path = pathOf(url);
  if (!path) {
    fail(url, `sitemap URL isn't on ${SITE}`);
    continue;
  }
  if (url.includes("?")) fail(url, "sitemap URL has a query string");
  if (path.startsWith("/api/") || path.startsWith("/login")) fail(url, "sitemap lists a non-page URL");
  const before = failures.length;
  const links = (await checkPage(path, url, titles, descriptions)) ?? [];
  results.push({ path, ok: failures.length === before });
  for (const link of links) {
    if (!linkedFrom.has(link)) linkedFrom.set(link, new Set());
    linkedFrom.get(link)!.add(path);
  }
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

// A real 404, kept out of the index.
{
  const { status, body } = await get(BAD_PATH);
  if (status !== 404) fail(BAD_PATH, `status ${status}, expected 404`);
  if (!/noindex/i.test(meta(body, "robots") ?? "")) fail(BAD_PATH, "404 page isn't noindex");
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
  if (!body.startsWith("# Socrate\n\n> Socrate (socrate.in)")) fail("/llms.txt", "doesn't open with # Socrate and the brand line");
  if (/\bnull\b|\bundefined\b|NaN|₹null|TODO/.test(body)) fail("/llms.txt", "placeholder text");
  for (const url of sitemapUrls) if (!body.includes(`(${url})`)) fail("/llms.txt", `doesn't list ${url}`);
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
console.log(`\n${sitemapUrls.length} sitemap URLs, ${linkedFrom.size} internal links checked, plus /robots.txt, /llms.txt and ${BAD_PATH}.`);
if (warnings.length) console.log(`\nWarnings:\n  ${warnings.join("\n  ")}`);
if (failures.length) {
  console.log(`\nFailures:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log("\nAll SEO checks passed.");
