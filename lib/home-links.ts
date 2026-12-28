/**
 * The home page's links to its key pages, by the section they sit in.
 *
 * Whether each one shows comes from the route registry (lib/routes.ts), so a
 * page set back to draft (content/pages) or index: false (lib/landing-pages.ts)
 * loses its home link with no edit here. A path that isn't a route at all
 * fails the build. scripts/seo-check.mts checks the rendered links.
 */

import { siteRoutes } from "@/lib/routes";

export type HomeLink = { label: string; href: string };

const HOME_LINKS = {
  understand: [{ label: "Chat with a PDF", href: "/chat-with-pdf" }],
  practice: [{ label: "Make a quiz from a PDF", href: "/pdf-to-quiz" }],
  revise: [
    { label: "Make study notes from a PDF", href: "/notes-from-pdf" },
    { label: "Make flashcards from a PDF", href: "/pdf-to-flashcards" },
  ],
  students: [
    { label: "GATE revision from your own PDFs", href: "/exams/gate-revision-from-pdfs" },
    { label: "See all exam guides", href: "/exams" },
  ],
  whatIsSocrate: [
    { label: "Compare with Knowt", href: "/socrate-vs-knowt" },
    { label: "Compare with NotebookLM", href: "/notebooklm-alternative" },
  ],
} satisfies Record<string, HomeLink[]>;

export function homeLinks(section: keyof typeof HOME_LINKS): HomeLink[] {
  const routes = siteRoutes();
  return HOME_LINKS[section].filter(({ href }) => {
    const route = routes.find((entry) => entry.path === href);
    if (!route) throw new Error(`lib/home-links.ts: ${href} isn't a route in lib/routes.ts`);
    return route.index;
  });
}
