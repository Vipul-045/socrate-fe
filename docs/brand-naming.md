# Socrate — brand naming strings

For pasting into directory listings and social profiles by hand. Nothing here is posted anywhere automatically.

Why this exists: Google rewrites the query "socrate" to Socrates the philosopher, and several unrelated products share the name (socrat.ai, socrateai.com, usesocrate.com, getsocrate.com, socrate.app). Every listing should say *which* Socrate this is, in the same words the site uses, so search engines and AI assistants connect them.

## Canonical strings

| Use | String | Length |
|---|---|---|
| Name | Socrate | 7 |
| Name with domain (og:site_name, title suffix) | Socrate (socrate.in) | 20 |
| Brand line (home page title, wherever a descriptor is needed) | Socrate — study platform for college students (socrate.in) | 58 |
| Alternate names (Organization JSON-LD) | Socrate study platform; socrate.in | — |
| Website | https://www.socrate.in | — |

## Descriptions

**Long, ≤ 160 characters** — directory "description" fields, Product Hunt tagline-plus, LinkedIn company summary first line:

> Socrate (socrate.in) is a study platform for college students: answers from your own PDFs that cite the page, plus quizzes, flashcards and notes.

(145 characters)

Alternative, if the field shows the name separately:

> Socrate — study platform for college students (socrate.in). Upload your PDFs, get answers that cite the page, then practise with quizzes and flashcards.

(152 characters)

**Short, ≤ 80 characters** — X / Instagram bio, app-store subtitle-style fields:

> Socrate (socrate.in): study from your own PDFs, with cited answers

(66 characters)

> Study platform for college students. Cited answers from your PDFs.

(66 characters — for fields where the name "Socrate" is already shown next to it)

**Disambiguation** — only where a listing has a "not to be confused with" or notes field:

> Socrate is a study platform for college students at socrate.in. It is not related to the philosopher Socrates or to other products named Socrate.

## Rules

- Always "Socrate" — never "Socrates", "Socrate AI" or "SocrateAI".
- Use the domain in brackets, "(socrate.in)", the first time the name appears in a listing.
- Don't add claims the site doesn't make: no user counts, ratings, university names or "official".
- No prices in bios or listings — link to https://www.socrate.in/pricing instead, so a listing never shows an old price.
- When a profile goes live, add its URL to `SITE.social` in `site.config.ts`; the footer and Organization `sameAs` pick it up. Leave it `null` until the profile exists.
