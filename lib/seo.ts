/**
 * Single source of truth for SEO metadata defaults.
 * Page-level `metadata` exports override these; edit wording here. Facts
 * about Socrate (name, brand line, contact, plans) come from site.config.ts.
 */

import type { Metadata } from "next";

import type { Post } from "@/lib/blog";
import type { FaqItem } from "@/lib/content";
import { isoDuration, type SitePlan } from "@/lib/plans";
import { SITE, getSameAs } from "@/site.config";

export const SITE_NAME = SITE.name;

/**
 * Canonical origin, no trailing slash. Used for metadataBase, canonicals, and OG urls.
 * Production serves from www — the apex domain 308-redirects there — so canonicals
 * must use www or they'd point search engines at a redirect.
 */
export const SITE_URL = SITE.url;

/** "Socrate (socrate.in)": og:site_name, and what every inner title ends with. */
export const SITE_DISPLAY_NAME = SITE.displayName;

/** The homepage title: the brand with its descriptor, word for word. */
export const DEFAULT_TITLE = SITE.brandWithDescriptor;

/** The homepage meta description: the brand line, condensed for snippets. */
export const DEFAULT_DESCRIPTION =
  "Socrate (socrate.in) is a study platform for college students: upload PDFs, get answers that cite the page, then practise with quizzes and flashcards.";

/**
 * What Socrate is, in one sentence: SITE.brandLine. Used word for word on
 * the homepage, /about, the footer, structured data and llms.txt, so search
 * engines and AI systems see one consistent description.
 */
export const ENTITY_DESCRIPTION = SITE.brandLine;

export const LOCALE = "en";

/** Inner page titles: "{Page title} — Socrate (socrate.in)". Page titles are ≤ 37 characters so the whole stays ≤ 60. */
export const TITLE_SUFFIX = ` — ${SITE_DISPLAY_NAME}`;
export const TITLE_TEMPLATE = `%s${TITLE_SUFFIX}`;

/**
 * What the site emitted before the brand suffix changed, kept for the routes
 * that are out of scope for that change:
 *  - /pricing: its title, description and metadata stay exactly as they were
 *    (pinned in pageMetadata below).
 *  - the root layout's defaults, which only routes without their own metadata
 *    inherit — in practice /checkout, which is left untouched.
 */
export const LEGACY_TITLE_TEMPLATE = `%s — ${SITE_NAME}`;
export const LEGACY_DEFAULT_TITLE = "Socrate — The Study Platform for Notes, Quizzes & Revision";
export const LEGACY_DEFAULT_DESCRIPTION =
  "Socrate (socrate.in) is a study platform for students: upload PDFs, get answers that cite the page, practise with quizzes and flashcards, and revise.";
const PINNED_PATHS = new Set(["/pricing"]);

/** Served by app/opengraph-image.tsx, which reads its size and alt from here. */
export const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}: Drop your notes. Walk out knowing everything. The study platform for notes, quizzes and revision.`,
};

/**
 * A page's own share card: /og/pdf-to-quiz, /og/blog/<slug>. Served by
 * app/og/…/route.tsx, drawn by lib/og.tsx. Pages without one use OG_IMAGE.
 */
export function ogImagePath(pagePath: string): string {
  return `/og${pagePath}`;
}

/** public/icon.png, the logo in structured data. */
const LOGO = { path: "/icon.png", width: 1166, height: 930 };

/**
 * Set per indexable page rather than in the root layout, so routes Next marks
 * noindex itself (404s) never also receive a conflicting "index".
 */
const INDEX: Metadata["robots"] = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

/** For pages that should stay out of search results but still pass link equity. */
export const NO_INDEX: Metadata["robots"] = { index: false, follow: true };

export function absoluteUrl(path = "/"): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

/**
 * Metadata for a public page: title, description, canonical, robots, and
 * complete Open Graph and Twitter blocks. Next merges `openGraph` shallowly —
 * a page that sets it loses the root layout's, image included — so every
 * page sets the whole block.
 */
export function pageMetadata({
  title,
  description,
  path,
  article,
  index = true,
  image,
}: {
  /** A page title gets the " — Socrate (socrate.in)" suffix; `absolute` is used as is. */
  title: string | { absolute: string };
  description: string;
  /** Route path, e.g. "/pricing". Resolved against metadataBase. */
  path: string;
  article?: { publishedTime: string; modifiedTime?: string; section?: string };
  /** false: noindex, follow — for pages too thin to be worth a search result. */
  index?: boolean;
  /** A page's own share image (an opengraph-image route next to it); the site's otherwise. */
  image?: { url: string; alt: string };
}): Metadata {
  // /pricing is out of scope for the brand-suffix change: same title template
  // and site name as before, so its rendered head is unchanged.
  const pinned = PINNED_PATHS.has(path);
  const template = pinned ? LEGACY_TITLE_TEMPLATE : TITLE_TEMPLATE;
  const fullTitle = typeof title === "string" ? template.replace("%s", title) : title.absolute;
  const ogImage = image ? { ...image, width: OG_IMAGE.width, height: OG_IMAGE.height } : OG_IMAGE;
  const shared = {
    title: fullTitle,
    description,
    url: path,
    siteName: pinned ? SITE_NAME : SITE_DISPLAY_NAME,
    locale: LOCALE,
    images: [ogImage],
  };

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    robots: index ? INDEX : NO_INDEX,
    openGraph: article
      ? {
          ...shared,
          type: "article",
          publishedTime: article.publishedTime,
          modifiedTime: article.modifiedTime,
          section: article.section,
        }
      : { ...shared, type: "website" },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage.url],
    },
  };
}

/* ------------------------------------------------------------------ */
/* Structured data (schema.org JSON-LD). Rendered with <JsonLd />.     */
/* The Organization and WebSite nodes are emitted once, by the root    */
/* layout (siteJsonLd); every other node points at them by @id.        */
/* ------------------------------------------------------------------ */

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const APP_ID = `${SITE_URL}/#app`;

const ORGANIZATION_REF = { "@id": ORGANIZATION_ID };

function organization() {
  const sameAs = getSameAs();
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    alternateName: SITE.alternateNames,
    url: SITE_URL,
    description: SITE.brandLine,
    disambiguatingDescription: SITE.disambiguatingDescription,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(LOGO.path),
      width: LOGO.width,
      height: LOGO.height,
    },
    areaServed: SITE.areaServed,
    knowsAbout: SITE.knowsAbout,
    ...(SITE.supportEmail && {
      email: SITE.supportEmail,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: SITE.supportEmail,
        availableLanguage: ["English"],
      },
    }),
    ...(SITE.foundingDate && { foundingDate: SITE.foundingDate }),
    ...(SITE.founders.length > 0 && {
      founder: SITE.founders.map((founder) => ({
        "@type": "Person",
        name: founder.name,
        ...(founder.url && { url: founder.url }),
      })),
    }),
    ...(SITE.location && {
      address: {
        "@type": "PostalAddress",
        addressLocality: SITE.location.city,
        addressCountry: SITE.location.country,
      },
    }),
    ...(sameAs.length > 0 && { sameAs }),
  };
}

/** Root layout, every page: who publishes the site, and the site itself. */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organization(),
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        alternateName: SITE.alternateNames,
        url: SITE_URL,
        description: SITE.brandLine,
        inLanguage: "en",
        publisher: ORGANIZATION_REF,
      },
    ],
  };
}

/** One step of a breadcrumb trail. Home is implied and never listed. */
export type Crumb = { name: string; path: string };

/**
 * Trails for pages that aren't built from a content file. The page renders
 * <Breadcrumbs trail={…} /> and its JSON-LD calls breadcrumbs(...) with the
 * same entry, so the two always match.
 */
export const PAGE_TRAILS = {
  features: [{ name: "Features", path: "/features" }],
  pricing: [{ name: "Pricing", path: "/pricing" }],
  faq: [{ name: "FAQ", path: "/faq" }],
  about: [{ name: "About", path: "/about" }],
} as const satisfies Record<string, readonly Crumb[]>;

export function blogPostTrail(post: Pick<Post, "slug" | "title">): Crumb[] {
  return [
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` },
  ];
}

export function breadcrumbs(...trail: readonly Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

/**
 * One Offer per public plan. Each payment buys a fixed number of days and
 * doesn't renew, so this says "this price for this many days" — no
 * subscription wording.
 */
function offers(plans: SitePlan[]) {
  return plans.map((plan) => ({
    "@type": "Offer",
    name: plan.name,
    price: String(plan.price),
    priceCurrency: plan.currency,
    availability: "https://schema.org/InStock",
    url: absoluteUrl("/pricing"),
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: String(plan.price),
      priceCurrency: plan.currency,
      billingDuration: isoDuration(plan.durationDays),
      referenceQuantity: {
        "@type": "QuantitativeValue",
        value: plan.durationDays,
        unitCode: "DAY",
      },
    },
  }));
}

/** The product, with every public plan as an offer. Same node on / and /pricing. */
function webApplication(plans: SitePlan[]) {
  return {
    "@type": "WebApplication",
    "@id": APP_ID,
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE.brandLine,
    inLanguage: "en",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web",
    publisher: ORGANIZATION_REF,
    offers: offers(plans),
  };
}

function faqPage(path: string, faqs: readonly FaqItem[]) {
  return {
    "@type": "FAQPage",
    url: absoluteUrl(path),
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
}

/**
 * Home page: the product. The FAQPage lives on /faq — the homepage shows a
 * few of the same questions, and marking them up twice would hand search
 * engines two competing copies.
 */
export function homeJsonLd(plans: SitePlan[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [webApplication(plans)],
  };
}

/** /pricing: the product and its offers, the pricing questions, breadcrumbs. */
export function pricingJsonLd(plans: SitePlan[], faqs: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      webApplication(plans),
      faqPage("/pricing", faqs),
      breadcrumbs(...PAGE_TRAILS.pricing),
    ],
  };
}

export function featuresJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [breadcrumbs(...PAGE_TRAILS.features)],
  };
}

export function faqJsonLd(faqs: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [faqPage("/faq", faqs), breadcrumbs(...PAGE_TRAILS.faq)],
  };
}

export function aboutJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        url: absoluteUrl("/about"),
        name: `About ${SITE_NAME}`,
        description: SITE.brandLine,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        about: ORGANIZATION_REF,
      },
      breadcrumbs(...PAGE_TRAILS.about),
    ],
  };
}

/** A study-tool or comparison page (lib/landing-pages.ts): the page, its trail and its FAQ. */
export function landingJsonLd({
  path,
  title,
  description,
  lastReviewed,
  trail,
  faqs,
}: {
  path: string;
  title: string;
  description: string;
  lastReviewed: string;
  trail: { name: string; path: string }[];
  faqs: readonly FaqItem[];
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        url: absoluteUrl(path),
        name: title,
        description,
        inLanguage: "en",
        dateModified: lastReviewed,
        isPartOf: { "@id": WEBSITE_ID },
        publisher: ORGANIZATION_REF,
      },
      breadcrumbs(...trail),
      faqPage(path, faqs),
    ],
  };
}

export function blogPostJsonLd(post: Post) {
  const url = absoluteUrl(`/blog/${post.slug}`);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        image: {
          "@type": "ImageObject",
          url: absoluteUrl(ogImagePath(`/blog/${post.slug}`)),
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
        },
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        articleSection: post.category,
        inLanguage: "en",
        // Posts carry no named author, so the organisation is credited.
        author: ORGANIZATION_REF,
        publisher: ORGANIZATION_REF,
        isPartOf: { "@id": WEBSITE_ID },
      },
      breadcrumbs(...blogPostTrail(post)),
    ],
  };
}

/**
 * A page from the content model (lib/seo-pages.ts): WebPage for exam pages
 * and the hub, Article for comparisons, the breadcrumb trail, and FAQPage
 * only when the page shows a FAQ — built from the same items it renders.
 */
export function seoPageJsonLd({
  path,
  kind,
  title,
  description,
  lastReviewed,
  trail,
  faqs,
  mentions,
}: {
  path: string;
  kind: "exam-hub" | "exam" | "comparison";
  title: string;
  description: string;
  lastReviewed: string;
  trail: { name: string; path: string }[];
  faqs?: readonly FaqItem[];
  /** Pages listed on a hub. */
  mentions?: { name: string; path: string }[];
}) {
  const url = absoluteUrl(path);
  const page =
    kind === "comparison"
      ? {
          "@type": "Article",
          headline: title,
          description,
          url,
          mainEntityOfPage: { "@type": "WebPage", "@id": url },
          image: {
            "@type": "ImageObject",
            url: absoluteUrl(`${path}/og-image`),
            width: OG_IMAGE.width,
            height: OG_IMAGE.height,
          },
          datePublished: lastReviewed,
          dateModified: lastReviewed,
          inLanguage: "en",
          author: ORGANIZATION_REF,
          publisher: ORGANIZATION_REF,
          isPartOf: { "@id": WEBSITE_ID },
        }
      : {
          "@type": kind === "exam-hub" ? "CollectionPage" : "WebPage",
          url,
          name: title,
          description,
          inLanguage: "en",
          dateModified: lastReviewed,
          isPartOf: { "@id": WEBSITE_ID },
          publisher: ORGANIZATION_REF,
          ...(mentions &&
            mentions.length > 0 && {
              hasPart: mentions.map((item) => ({ "@type": "WebPage", name: item.name, url: absoluteUrl(item.path) })),
            }),
        };
  return {
    "@context": "https://schema.org",
    "@graph": [page, breadcrumbs(...trail), ...(faqs && faqs.length > 0 ? [faqPage(path, faqs)] : [])],
  };
}
