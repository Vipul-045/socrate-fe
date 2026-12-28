/**
 * Every public page, in one list: the sitemap and llms.txt are generated
 * from it, and scripts/seo-check.mts checks every URL it produces. A page
 * with `index: false` is noindex and stays out of both.
 *
 * `lastModified` is set only from real dates (a post's date, a page's
 * lastReviewed, a policy's "Last updated") — never the build time. Pages
 * without one leave it out.
 */

import { POSTS, isPublishedPost, latestPosts } from "@/lib/blog";
import { LEGAL_UPDATED } from "@/lib/content";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { examHubIndexable, getExamHub, isPublished, publishedSeoPages, seoPagePath, seoPages } from "@/lib/seo-pages";
import { withUploadFacts } from "@/lib/uploads";

export type RouteEntry = {
  path: string;
  name: string;
  /** One line for llms.txt. */
  summary: string;
  group: "main" | "study-tools" | "comparisons" | "exams" | "blog" | "legal";
  index: boolean;
  lastModified?: string;
};

export function siteRoutes(): RouteEntry[] {
  const newestPost = latestPosts(1)[0];
  return [
    { path: "/", name: "Home", summary: "What Socrate is and how it works.", group: "main", index: true },
    { path: "/features", name: "Features", summary: "Every feature in detail: uploads, cited explanations, search, quizzes, practice exams, flashcards and exportable notes.", group: "main", index: true },
    { path: "/pricing", name: "Pricing", summary: "Plans and prices in INR, what each plan includes, and how paying works.", group: "main", index: true },
    { path: "/faq", name: "FAQ", summary: "File types, accuracy, privacy, mobile use, exports, plans, payments and renewing.", group: "main", index: true },
    { path: "/about", name: "About", summary: "Why Socrate exists and how it approaches AI for studying.", group: "main", index: true },
    ...withUploadFacts(LANDING_PAGES).map((page) => ({
      path: `/${page.slug}`,
      name: page.h1,
      summary: page.answer,
      group: page.kind === "comparison" ? ("comparisons" as const) : ("study-tools" as const),
      index: page.index,
      lastModified: page.lastReviewed,
    })),
    // Content-model pages (content/pages): drafts are index: false, so they
    // stay out of the sitemap and llms.txt; lastmod is the page's lastReviewed.
    ...seoPages("comparison").map((page) => ({
      path: seoPagePath(page),
      name: page.h1,
      summary: page.intro,
      group: "comparisons" as const,
      index: isPublished(page),
      lastModified: page.lastReviewed,
    })),
    {
      path: "/exams",
      name: "Exam guides",
      summary: getExamHub().intro,
      group: "exams",
      index: examHubIndexable(),
      // The newest review among the hub and the pages it lists.
      lastModified: [getExamHub(), ...publishedSeoPages("exam")].map((page) => page.lastReviewed).sort().at(-1),
    },
    ...seoPages("exam").map((page) => ({
      path: seoPagePath(page),
      name: page.h1,
      summary: page.intro,
      group: "exams" as const,
      index: isPublished(page),
      lastModified: page.lastReviewed,
    })),
    {
      path: "/blog",
      name: "Blog",
      summary: "Essays on study methods, memory and building a study platform that cites its sources.",
      group: "blog",
      index: true,
      // When the list last gained a post; editing a post doesn't change the list.
      ...(newestPost && { lastModified: newestPost.date }),
    },
    ...POSTS.map((post) => ({
      path: `/blog/${post.slug}`,
      name: post.title,
      summary: post.excerpt,
      group: "blog" as const,
      index: isPublishedPost(post),
      lastModified: post.updated ?? post.date,
    })),
    { path: "/contact", name: "Contact", summary: "How to reach the Socrate team.", group: "legal", index: true },
    { path: "/privacy", name: "Privacy Policy", summary: "What Socrate collects and why.", group: "legal", index: true, lastModified: LEGAL_UPDATED.privacy },
    { path: "/terms", name: "Terms & Conditions", summary: "The terms of using Socrate.", group: "legal", index: true, lastModified: LEGAL_UPDATED.terms },
  ];
}
