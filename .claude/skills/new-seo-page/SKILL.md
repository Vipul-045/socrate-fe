---
name: new-seo-page
description: Create a new exam or comparison page for socrate.in (content/pages) as a draft — research official sources, write unique copy, run the checklist and seo-check, never publish. Use for "use the new-seo-page skill for <topic>", or any request to add an exam guide or "Socrate vs X" page.
---

# New SEO page (exam or comparison)

Creates one page in the content model (`content/pages/<slug>.ts`, typed by `lib/seo-pages.ts`) as **`status: "draft"`**. A person reviews it and flips it to `"published"`; you never do.

The site's job is to be cited correctly by search engines and AI assistants. One wrong fact or copy-pasted page does more harm than a missing page. When unsure, leave a `TODO(founder): …` at the end of the sentence or paragraph rather than guess: it shows in `npm run dev`, is cut from every built page, and blocks publishing.

## Hard rules

- **Pricing is out of scope.** Don't touch `app/pricing/**`, `lib/plans.ts`, plan keys in `site.config.ts`, checkout, or `Offer` JSON-LD. Page copy has no ₹ amounts, plan names ("Pro plan") or plan limits; link to `/pricing` with "See current plans". The build rejects these (`pricingProblems` in `lib/seo-pages.ts`).
- **No invented facts.** No features Socrate doesn't have, user counts, ratings, reviews, testimonials, affiliations, exam dates, fees, cut-offs, mark distributions or syllabus lists — unless taken from the exam body's / university's own current page, linked in `sources` with `checkedOn`, and phrased "check the current year's … website". Otherwise `TODO(founder): verify …`.
- **No fake trust signals** and no affiliation wording. Don't use the word "official" (the build rejects it on published pages): say "the GATE website", "VTU's own website". Each exam page says Socrate isn't affiliated with that exam body / university.
- **Socrate features**: only what `lib/content.ts` (FEATURES) and `/features` describe today — file uploads (write `{uploads}`, `{upload types}`, `{uploads in progress}` or `{page references}` and lib/uploads.ts fills in the facts from `SITE.uploads`; never type a file type list or a size), step-by-step explanations in chat (chat doesn't cite pages: never say an answer or a quiz explanation cites, shows or links to a page or section; only notes made from a PDF can include page references), search by meaning, quizzes (multiple choice, multiple select, true or false, fill in the blank, free response; easy/medium/hard), timed practice exams from chosen sections, flashcards, notes you can edit and download as PDF, works in the browser on phone/tablet/desktop. "Free to start, no card required" is fine; nothing else about plans.
- Never write "Socrates" except in the disambiguation sentence. British/Indian spelling ("practise" as a verb, "revise", "organise").

## Steps

1. **Check for overlap.** Read `content/pages/` and `lib/landing-pages.ts`. Don't create a page that competes with an existing one (e.g. no "NotebookLM alternative in rupees" — `/notebooklm-alternative` exists). Pick a kebab-case ascii slug; exam pages live at `/exams/<slug>`, comparisons at `/<slug>`. Check `docs/content-backlog.md` for the planned angle.
2. **Research sources.** Read the exam body's or university's own pages (for GATE: the current year's organising-institute site), or the competitor's own pages. Record each fact with its URL and today's date as `checkedOn`. Don't use coaching / review / aggregator sites as sources. If a page can't be read, say so in a TODO.
3. **Write the entry** — copy the shape of an existing file (`content/pages/gate-cse-revision.ts` for exams, `socrate-vs-studyfetch.ts` for comparisons):
   - `title` ≤ 37 characters (the suffix " — Socrate (socrate.in)" is added), `description` 120–160 characters ending in a full stop, a distinct `h1`. All three unique across the site.
   - `intro`: 2–3 self-contained sentences that start "Socrate (socrate.in) helps you …" and answer the search on their own.
   - Exam pages, genuinely specific to that exam (not a template with the name swapped), ≥ 700 words of body: how the exam is set (evergreen, sourced), what students revise from, a 7-day plan using the real features in order (upload → explanations → quizzes → flashcards → practice exams → exportable notes), one exam-specific section, an honest "What Socrate does and doesn't do", 4–6 exam-specific FAQs.
   - Comparison pages: neutral, dated table with a `source` on every competitor cell, competitor prices in their own currency as published (or TODO), a "When <competitor> is the better choice" list, no disparaging language, no logos.
   - `related`: slugs of 2+ related pages; `tool`: one of `/pdf-to-quiz`, `/pdf-to-flashcards`, `/notes-from-pdf`, `/chat-with-pdf`; `lastReviewed`: today; `status: "draft"`.
4. **Register** it in `content/pages/index.ts`. If you renamed a slug, add `{ from, to }` to `content/pages/redirects.ts` (served as a 308).
5. **Verify.**
   - `npx tsc --noEmit`
   - `npm run seo:ci` (builds, serves on :3020, runs `scripts/seo-check.mts`). If a dev server owns the repo's `.next`, build in a separate worktree instead.
   - Open the page with `curl` and confirm: full text, FAQ and sources in the HTML; `noindex, follow`; canonical `https://www.socrate.in/<path>`; absent from `/sitemap.xml`, `/llms.txt`, `/exams` and the footer.
6. **Report**, don't publish: the page's word count, sources, open `TODO(founder)` items, and the exact list of facts a person must check before setting `status: "published"`.
