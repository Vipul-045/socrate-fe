import { ImageResponse } from "next/og";

import type { Post } from "@/lib/blog";
import type { LandingPage } from "@/lib/landing-pages";
import { OG_IMAGE } from "@/lib/seo";
import { SITE } from "@/site.config";

/**
 * Social share cards for individual pages: the study-tool and comparison
 * pages (app/og/[tool]/route.tsx) and blog posts
 * (app/og/blog/[slug]/route.tsx), pre-rendered at build time. Same paper /
 * ink palette and layout as the site-wide card in app/opengraph-image.tsx,
 * with the page's own headline.
 *
 * Plain routes rather than opengraph-image.tsx files: inside the (tools)
 * route group, Next serves those at a hashed path the page can't name.
 * Each page passes ogImagePath() and the alt text below to pageMetadata,
 * which writes the og:image and twitter:image tags.
 */

const OG_SIZE = { width: OG_IMAGE.width, height: OG_IMAGE.height };

export function landingOgAlt(page: Pick<LandingPage, "h1">): string {
  return `${SITE.name}: ${page.h1}`;
}

export function postOgAlt(post: Pick<Post, "title">): string {
  return `${post.title}: an essay on the ${SITE.name} blog`;
}

export function ogCard({
  eyebrow,
  title,
  footer,
}: {
  /** Small caps line above the headline, e.g. "Study tools". */
  eyebrow: string;
  title: string;
  /** Bottom-left line, e.g. "Study methods · 6 min read". */
  footer: string;
}) {
  // Long headlines step down a size so they stay within three lines.
  const titleSize = title.length > 70 ? 60 : title.length > 44 ? 68 : 76;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#f6f4f0",
          color: "#1a1815",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
          <div style={{ display: "flex", fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em" }}>
            {SITE.name}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#7d786e",
            }}
          >
            {eyebrow}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: titleSize,
            fontWeight: 500,
            lineHeight: 1.08,
            letterSpacing: "-0.035em",
            maxWidth: 1040,
          }}
        >
          {title}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "2px solid #e0dbd1",
            paddingTop: 28,
            fontSize: 22,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#7d786e",
          }}
        >
          <span>{footer}</span>
          <span>{SITE.domain}</span>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
