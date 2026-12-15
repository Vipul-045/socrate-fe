# seo-name-exams — report

Branch `seo-name-exams`, cut from `origin/main` at `a62c1e1` (which already contains the merged `seo-geo-fixes`). Not merged, not deployed. Nothing was changed in Vercel, DNS, Search Console, Bing or any other account.

**Pricing is untouched.** No file under `app/pricing/**`, no plan / pricing / checkout file and no plan key in `site.config.ts` changed. The rendered `/pricing` `<title>`, meta description, `og:title`, `og:description`, `og:site_name`, `twitter:title` and the whole `<main>` (plan cards, prices, badges, buttons, `Offer` JSON-LD) are byte-identical to `docs/pricing-snapshot-before.html`, taken from a `main` build before any change. Section 4 lists the shared markup that differs, which is outside `<main>`.

---

## 1. Phase 0 — discovery

### Pricing and plan files (confirmed unchanged at the end)

| Area | Files |
|---|---|
| /pricing route | `app/pricing/page.tsx` |
| Pricing UI | `components/landing/pricing/{Pricing,pricing-client,LaunchSpots}.tsx`, `components/site/pricing/{pricing,pricing-client,billing-toggle}.tsx`, `components/site/launch-offer-pill.tsx` |
| Plans API call and fallback | `lib/plans.ts` (GET `/MShip/plan`, falls back to `SITE.fallbackPlans`) |
| Plan config | `site.config.ts`: `publicPlanIds`, `featuredPlanId` ("Most popular"), `launchOfferCoupon`, `fallbackPlans`, `planTaglines`, `pricingNotes` |
| Pricing helpers | `lib/pricing.ts`, `lib/offers.ts`, `lib/launch-spots.ts`, `lib/limit-copy.ts`, `lib/coupon-copy.ts` (+ tests) |
| Checkout and payments | `app/checkout/**`, `components/checkout/**`, `app/api/payments/**`, `lib/payment.ts` |
| Offer JSON-LD | `lib/seo.ts` → `offers()`, `webApplication()`, `pricingJsonLd()` (unchanged) |

`scripts/seo-check.mts --pricing-baseline` checks all of the above against `main` (see section 4).

### Where the brand name is emitted (after this branch)

| Surface | Where |
|---|---|
| Brand line, display name, alternate names, disambiguation | `site.config.ts:45-58` |
| Inner-page `<title>` template "{Page} — Socrate (socrate.in)" | `lib/seo.ts:44` (`TITLE_TEMPLATE`), applied in `pageMetadata` |
| Home `<title>` = brand line | `lib/seo.ts:27` (`DEFAULT_TITLE`), `app/page.tsx` |
| `/pricing` pinned to the old template / site name | `lib/seo.ts:54-58`, `:121-129` |
| `og:title`, `og:site_name`, `twitter:title` | `lib/seo.ts` `pageMetadata` (`siteName` at `:129`) |
| Root layout defaults (reach only `/checkout`, kept as before) | `app/layout.tsx:46-56` |
| Sign-in / reset / verify titles | `app/login/layout.tsx`, `app/reset-password/layout.tsx`, `app/verify-email/layout.tsx` |
| 404 title | `app/not-found.tsx:9` |
| Home H1 and first paragraph | `lib/content.ts:57-60` (`HERO_HEADLINE`, `HERO_SUBHEAD`), rendered by `components/site/hero.tsx:47` |
| /about H1 and lede (brand line) | `app/about/page.tsx` |
| /features first paragraph | `app/features/page.tsx` (PageHeader lede) |
| Organization / WebSite / WebApplication JSON-LD | `lib/seo.ts:170-230` |
| llms.txt | `app/llms.txt/route.ts:23-27` |
| Footer name, brand line, © line | `components/site/footer.tsx:80-112` |
| OG image card | `lib/og-image.tsx` (used by `app/opengraph-image.tsx` and the per-page routes) |
| Manifest / PWA | none in this repo |
| Logo image alt | no logo `<img>` exists (the logo is text); `public/icon.png` appears only in JSON-LD |
| `app.socrate.in` | the app is a separate repo. This repo only links to it (`lib/navigation.ts`, `SOCRATE_APP_URL`). **Founder:** give the app's own `<title>`s the "— Socrate (socrate.in)" suffix there. The shared sign-in at socrate.in/login now has it. |

"Socrates" typos: none found in the repo before this branch. The word now appears only in the disambiguation sentence (JSON-LD, llms.txt).

### Exam pages before this branch

- Content lived in `lib/exam-pages.ts` (two pages, `index: false`), rendered through `components/site/landing-page.tsx`.
- `noindex` came from that `index: false` flag via `pageMetadata({ index })`. The `/exams` hub was noindex because no exam page was indexable.
- None of the three were in the sitemap or llms.txt (`lib/routes.ts` filtered on `index`).
- The footer linked all three regardless.
- Routes: `app/exams/[slug]/page.tsx` used `dynamicParams = false` and `notFound()`, and `generateStaticParams` came from `EXAM_PAGES`. `app/(tools)/[tool]/page.tsx` does the same for the tool and comparison pages.

### Meta descriptions before → after (indexable pages)

| Page | Before | After |
|---|---|---|
| / | 149 | 150 |
| /features | 152 | 152 |
| /pricing | 147 | 147 (unchanged, pinned) |
| /faq | 148 | 148 |
| /about | **203** | 147 |
| /pdf-to-quiz · /pdf-to-flashcards · /notes-from-pdf · /chat-with-pdf | 151 · 150 · 149 · 148 | same |
| /socrate-vs-knowt · /notebooklm-alternative | 143 · 147 | same |
| /blog | **91** | 149 |
| /blog/why-re-reading… · /blog/how-we-built… | 147 · 148 | same |
| /contact | **95** | 152 |
| /privacy | **108** | 150 |
| /terms | 129 | 129 |
| /exams · /exams/gate-revision-from-pdfs | 146 · 155 (noindex) | 152 · 158 (indexable) |

### seo-check in CI?

It wasn't: there was no `.github/` and the check ran by hand only. This branch adds `npm run seo:ci` and `.github/workflows/seo-check.yml` (see section 2).

---

## 2. What changed, file by file

**Brand disambiguation**
- `site.config.ts`: adds `brandWithDescriptor`, `displayName` and `disambiguatingDescription`. `alternateNames` becomes `["Socrate study platform", "socrate.in"]`. No plan key touched.
- `lib/seo.ts`:
  - New title template "{Page} — Socrate (socrate.in)". `pageMetadata` now always emits an absolute title.
  - `/pricing` is pinned to the old template and site name.
  - `og:site_name` is "Socrate (socrate.in)".
  - Organization gets `disambiguatingDescription`. `sameAs` stays omitted because no social profiles are set.
  - Optional per-page share `image`.
  - New `seoPageJsonLd()`: WebPage or CollectionPage, or Article for comparisons, plus BreadcrumbList and FAQPage only when a FAQ is shown.
- `app/layout.tsx`: the root defaults keep their old values on purpose (only `/checkout` inherits them). Every public page sets its own.
- `app/login|reset-password|verify-email/layout.tsx`, `app/not-found.tsx`: titles with the new suffix.
- `lib/content.ts`:
  - Home H1 is now "Socrate: the study platform for college students".
  - The tagline keeps "Learn from your PDFs".
  - The first paragraph now opens "Socrate (socrate.in) is a study platform for college students."
- `app/features/page.tsx`: the first sentence now defines Socrate. `app/about/page.tsx` already opens with the brand line.
- `app/llms.txt/route.ts`: first line "# Socrate (socrate.in)", then the definition, then "Not related to the philosopher Socrates or to other products named Socrate." Plan lines are unchanged.

**Meta sweep**
- `/about`: title "About Us", description 147 characters, includes "Socrate", "study platform" and "college students". Rendered `description`, `og:description` and `twitter:description` match.
- `/blog`, `/contact`, `/privacy`: descriptions brought into 120–160. The privacy wording was checked against the policy text.
- `lib/blog.ts` + `app/blog/[slug]/page.tsx`: optional `metaTitle`, so post titles fit in 60 characters with the suffix. Post H1s are unchanged.
- `lib/landing-pages.ts`: titles are now page titles (≤ 37 characters) that get the suffix.
  - `chat-with-pdf`: "Chat with a PDF, with Page Citations"
  - `socrate-vs-knowt`: "Socrate vs Knowt: PDF Study Compared"
  - `notebooklm-alternative`: "NotebookLM Alternative for Students"
  - URL, intent and canonical are unchanged.

**Content model and pages**
- `lib/seo-pages.ts` (new): the `SeoPage` type, the publishing gate helpers, the related-link resolver (drops drafts), the pricing-copy rule, and `validateSeoPages()`. That function fails the build on:
  - a duplicate published title, description or H1
  - a TODO, "Lorem", "official" or "Socrates" left in a published page
  - a title over 37 characters, or a description outside 120–160
  - a bad slug, an unknown related slug, or an undated or non-https source
  - prices, plan names or plan limits in copy
  - a published exam page under 700 words, with fewer than 4 or more than 6 FAQs, or without sources or a tool link
- `content/pages/*.ts` (new): one file per page, registered in `content/pages/index.ts`. `content/pages/redirects.ts` holds the 308 list, which is empty because nothing was renamed.
- `components/site/seo-page-view.tsx` (new): server-only renderer.
  - No accordion and no new client JS.
  - FAQ as plain h3 + p.
  - Sources list with checked dates.
  - "See current plans" link to /pricing.
  - Last-reviewed date.
- `app/exams/page.tsx`: the hub lists published exam pages from the model, and is noindex when there are none.
- `app/exams/[slug]/page.tsx`: renders every exam entry (drafts noindex), `dynamicParams = false`, validation runs in `generateStaticParams`.
- `app/(tools)/[tool]/page.tsx`: also serves content-model comparisons (`/socrate-vs-studyfetch`).
  - Knowt and NotebookLM link back to a comparison only once it's published.
  - The new `/notebooklm-alternative` section gets its exam links from the model.
- Share images:
  - `lib/og-image.tsx` holds the shared card, reused by `app/opengraph-image.tsx`.
  - `app/exams/opengraph-image.tsx` and `app/exams/[slug]/opengraph-image.tsx` render it per page.
  - `app/(tools)/[tool]/og-image/route.tsx` serves a stable URL; inside the route group Next would hash an `opengraph-image` file's path.
  - Every page has `og:image:alt`.
- `components/site/footer.tsx`: the Exams column comes from published pages only, and is hidden when there are none. The Study tools column adds published comparisons.
- `app/features/page.tsx`: the study-tools list adds published comparisons.
- `lib/routes.ts`: sitemap and llms.txt entries come from the model; `lastmod = lastReviewed`, never build time.
- `lib/landing-pages.ts`, `components/site/landing-page.tsx`: sections can carry links. `/notebooklm-alternative` gains "Built for Indian college exams", which links the published exam pages and "See current plans" with no prices in the copy.
- `next.config.ts`: 308 redirects from `content/pages/redirects.ts`.
- `lib/exam-pages.ts`: removed (moved into the model).

**Checks**
- `scripts/seo-check.mts`: extended with the Phase 4 assertions (list in its header).
- `scripts/seo-ci.mts`: build, start, check, stop.
- `package.json`: adds `seo:ci`.
- `.github/workflows/seo-check.yml`: runs `tsc` + `seo:ci` on pull requests.

**Docs and process**
- `docs/pricing-snapshot-before.html`: the `/pricing` snapshot.
- `docs/brand-naming.md`: listing and bio strings to paste by hand.
- `docs/content-backlog.md`: 12 next page ideas.
- `.claude/skills/new-seo-page/SKILL.md`: future pages via "use the new-seo-page skill for <topic>".

---

## 3. Content pages

| Path | Kind | Status | Words | Sources | FAQs | Open TODO(founder) |
|---|---|---|---|---|---|---|
| /exams | exam-hub | published | 159 + listing | 0 | 0 | — |
| /exams/gate-revision-from-pdfs | exam | **published** | 1,036 | 5 | 5 | — |
| /exams/gate-cse-revision | exam | draft | 936 | 6 | 5 | — |
| /exams/gate-ece-revision | exam | draft | 843 | 6 | 5 | — |
| /exams/vtu-semester-exams | exam | draft | 834 | 5 | 5 | 3 |
| /exams/aktu-semester-exams | exam | draft | 805 | 3 | 5 | 3 |
| /exams/mumbai-university-semester-exams | exam | draft (failed 3b) | 720 | 4 | 5 | 1 |
| /socrate-vs-studyfetch | comparison | draft | 775 | 6 | 4 | 3 |

Word counts are body copy: intro, sections and FAQ. Sources were all read on 2026-12-15 from the exam body's, university's or competitor's own site.

### Facts to verify before flipping each page to `published`

**Before merging, for the already-published /exams/gate-revision-from-pdfs** (it passed the quality pass, so this branch publishes it):
- GATE is conducted jointly by IISc and the IITs on behalf of the National Coordination Board, Department of Higher Education, Ministry of Education. Scores are used for PG / doctoral admissions and by several PSUs. (gate2027.iitm.ac.in)
- GATE 2027 organising institute is IIT Madras.
- Computer-based test, 3 hours, MCQ / MSQ / NAT. On the GATE 2027 pattern only MCQs carry negative marks, and MSQs get no partial credit. (/question_paper_pattern)
- General Aptitude is common to all papers, 15 of 100 marks on the GATE 2027 site. (/exam_papers_and_syllabus)
- A virtual scientific calculator is provided and physical calculators aren't allowed. (/faqs)
- The GATE website has mock tests per paper. (/mock_test_links)
- Socrate claims on the page: quiz types (including multiple select), timed practice exams, notes downloadable as PDF, PDF-only uploads.
- If you'd rather not publish it in this PR, set `status: "draft"`. The hub, footer Exams column, sitemap and llms.txt entries then disappear automatically.

**/exams/gate-cse-revision**:
- Engineering Mathematics counts within the CS paper's marks, and the GATE 2027 syllabi were revised. (/exam_papers_and_syllabus)
- CS can be paired with DA. (/two_paper_combinations)
- The page's study advice (procedural practice, MSQ approach) is general method, not a claim.

**/exams/gate-ece-revision**:
- Engineering Mathematics is within the EC paper's marks.
- EC pairs with EE, IN and CS among others. (/two_paper_combinations)

**/exams/vtu-semester-exams**:
- TODO: "Karnataka's technological university" and Belagavi wording. VTU's About page doesn't state the HQ in one phrase.
- The VTU Act 1994 and "came into existence in 1998" come from vtu.ac.in.
- 2025-scheme course syllabus: Module-1 to Module-5, with CIE and SEE. Checked on one course (1BMATC101).
- VTU publishes model question papers.
- TODO: the SEE paper pattern. It's left out until a circular confirms it.
- TODO: whether scanned handwritten notes work well in Socrate.

**/exams/aktu-semester-exams**:
- TODO: "across Uttar Pradesh", the affiliated-institute count and the former name UPTU. None were found on aktu.ac.in pages that could be read.
- TODO: whether subjects are split into Unit I–V, and the sessional vs end-semester split. The syllabus PDFs on fms.aktu.ac.in failed with a certificate error.
- TODO: whether AKTU publishes previous papers.
- Syllabi by session, and B.Tech course structure / evaluation scheme by year and stream, are confirmed.

**/exams/mumbai-university-semester-exams** (failed the 3b quality pass, so it stays draft):
- TODO: how semester assessment is divided (internal vs semester-end) and whether syllabi use modules or units. Couldn't be confirmed on mu.ac.in.
- Established 1857, formerly University of Bombay. (about.php)
- NEP-2020 UG/PG syllabi by faculty and credit structure.
- The Publication Section lists old question papers for some years (2015-16 to 2019-20).

**/socrate-vs-studyfetch**:
- TODO: StudyFetch's paid plans and price, in its own currency. `/pricing` returned 404 and `/plans`, `/premium` and `/upgrade` returned 403 on 2026-12-15, and third-party sites disagree (not used).
- TODO: whether StudyFetch exports notes (not mentioned on its pages).
- Everything else is quoted from studyfetch.com pages linked in the table: self-description, upload types, outputs, Sparky by chat/voice, the FAQ's citation claim (study tools, not tutor answers), quiz types, timed practice tests, Live Lecture, "Web, iOS, and Android", free to start.
- When published, `/socrate-vs-knowt` and `/notebooklm-alternative` link to it automatically.

---

## 4. Test results

Run on a production build (`next build && next start`) in a scratch worktree, so your dev server on :3010 wasn't touched.

```
npx tsc --noEmit                         → ok
node --test lib/*.test.mts               → 22 pass, 0 fail (coupon-copy 5, launch-spots 14, limit-copy 3)
next build                               → ok (validateSeoPages passed)
npm run seo:check -- --pricing-baseline  → All SEO checks passed.
npm run seo:ci (build skipped)           → All SEO checks passed; server stopped.
```

seo-check summary:

```
ok   / · /features · /pricing · /faq · /about · /pdf-to-quiz · /pdf-to-flashcards · /notes-from-pdf
ok   /chat-with-pdf · /socrate-vs-knowt · /notebooklm-alternative · /exams · /exams/gate-revision-from-pdfs
ok   /blog · /blog/why-re-reading-your-notes-doesnt-work · /blog/how-we-built-an-ai-tutor-that-cites-its-sources
ok   /contact · /privacy · /terms
draft /exams/aktu-semester-exams · /exams/gate-cse-revision · /exams/gate-ece-revision
draft /exams/mumbai-university-semester-exams · /socrate-vs-studyfetch · /exams/vtu-semester-exams
pub  /exams · /exams/gate-revision-from-pdfs

19 sitemap URLs, 8 content pages (6 not indexable), 47 internal links checked,
plus /robots.txt, /llms.txt, 0 redirects and 2 404s.

Warnings:
  /pricing: shared header/footer text differs from the snapshot (expected: footer links, brand line)
  /pricing: site-wide Organization/WebSite JSON-LD differs from the snapshot (expected: alternateName, disambiguatingDescription)
```

Shared markup on /pricing that differs from the snapshot (outside `<main>`, expected):
- Footer Exams column: now only the published GATE page plus "All exam guides". It used to link all three exam pages.
- Site-wide Organization/WebSite JSON-LD: the new `alternateName` and `disambiguatingDescription`.

Negative test: flipping a draft that still has TODOs to `published` fails `next build` with `content/pages: /exams/vtu-semester-exams: published with a TODO(founder) left in it`.

Lighthouse (mobile, local `next start`, no CDN, so lower than PageSpeed on Vercel):

| Page | Branch | main |
|---|---|---|
| /exams/gate-revision-from-pdfs | performance 86–91 | 91 |
| /pdf-to-quiz | 93 | 89 |

Accessibility 100, CLS 0 and SEO 100 on published pages. The SEO score is 66 on drafts only because they're noindex. No regression against `main`, but the "PSI ≥ 95" target can only be confirmed on the deployed site: run PageSpeed Insights after deploy.

**`npm run lint` doesn't run, on `main` either:** Next 16 removed `next lint`, and the repo has no ESLint config. I left it alone (out of scope) and used `tsc --noEmit` as the static check. Fixing it needs an `eslint.config.mjs` and a `"lint": "eslint ."` script.

---

## 5. Where this differs from the brief, and why

- **Branch base:** `origin/main`, not the stale local `main`, which predated the merged SEO work.
- **Root layout defaults keep the old title template and site name.** Every public page sets its own metadata, so these defaults reach only `/checkout`. Changing them would change a checkout page's head, and checkout is out of scope.
- **/notebooklm-alternative still shows rupee prices** in its existing comparison table. That comes from the live plans, and removing it would change pricing output. The new section itself has no prices, which seo-check verifies.
- **Comparison breadcrumbs** are Home › Comparisons (/features) › page, matching the existing comparison pages. Exam pages use Home › Exams › page as the brief says.
- **Two exam pages, not three, became indexable:** the hub and GATE. Mumbai University stays draft because its assessment structure couldn't be verified.
- **The hub is short (159 words plus the listing).** It's an index page, not an exam page, so the 700-word rule doesn't apply. It's indexable only while at least one exam page is published.
- **"Check the official site" wording** is phrased as "the current year's GATE website" / "the university's own website" instead. Assertion 7 bans "official" on published pages, and the word can read as an affiliation claim.
- **The per-exam "2 related exam pages" link** can't be met yet for the published GATE page, because its related pages are drafts and drafts are never linked. It fills in automatically when they're published.
- **Tool and comparison share images** use a route handler at `/<slug>/og-image` instead of an `opengraph-image` file. Inside the `(tools)` route group Next gives that file a hashed URL.
- **Existing tool pages now also get title cards as share images,** because they share the route. That's a small improvement, not a pricing change.
- **CI workflow:** added `.github/workflows/seo-check.yml`. It runs on pull requests once a PR is opened, and uses only public URLs (no secrets). The branch-specific `--pricing-baseline` mode is run by hand, not in CI, so a later deliberate pricing change isn't blocked.
- **Noticed, not touched (pricing):** the build log shows GET `/MShip/plan` returning Pro limits of 30/30/30 with no daily caps, while `SITE.fallbackPlans` says 300/15, 300/15, 90/5. Worth a look separately.

---

## 6. Post-deploy checklist (for the founder)

1. Review the facts in section 3, then merge and deploy.
2. Google Search Console and Bing Webmaster Tools:
   - Resubmit `https://www.socrate.in/sitemap.xml`.
   - Request indexing for `/exams`, `/exams/gate-revision-from-pdfs`, `/` and `/about`.
3. Run PageSpeed Insights (mobile) on `/`, `/exams/gate-revision-from-pdfs` and `/pdf-to-quiz`. The target is ≥ 95.
4. Test a page in the Rich Results Test (FAQ, breadcrumbs) and validate `/` in the Schema Markup Validator (Organization `disambiguatingDescription`).
5. In the app repo (`app.socrate.in`), give the app's titles the "— Socrate (socrate.in)" suffix.
6. Paste the strings from `docs/brand-naming.md` into directory listings and social bios, then add any live profile URLs to `SITE.social`.
7. For each draft: clear its TODOs, verify its facts, set `status: "published"` and `lastReviewed`, then run `npm run seo:ci`.
8. Re-run the AI-visibility tracker about two weeks after deploy (around 2027-01-01) for "socrate", "socrate study platform" and the GATE / exam queries.
9. To pick up the backlog, use the new-seo-page skill (`docs/content-backlog.md`) at two pages a week.
