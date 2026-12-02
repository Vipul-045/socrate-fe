import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

/**
 * Search and AI crawlers named one by one, each with the same rules as
 * everyone else, so there's no doubt they're welcome.
 *
 * /login and /checkout are deliberately NOT disallowed here: they carry a
 * `noindex` meta tag, and crawlers can only honour that if they may fetch the page.
 */
const NAMED_CRAWLERS = [
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: "/api/" },
      ...NAMED_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/", disallow: "/api/" })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
