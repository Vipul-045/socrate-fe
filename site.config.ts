/**
 * site.config.ts — every fact the marketing site states about Socrate, in
 * one place. Pages, structured data, the footer and llms.txt read from here
 * (through lib/seo.ts, lib/content.ts and lib/plans.ts); nothing else should
 * retype a price, a limit, the brand line or a contact address.
 *
 * Unknown values stay `null` and are rendered nowhere — no empty `sameAs`,
 * no "₹null". `checkSiteConfig()` below fails a production build if a value
 * the site can't do without is missing (next.config.ts calls it).
 *
 * No imports: next.config.ts loads this file before path aliases exist.
 */

export type PlanLimitKey = "quiz_generation" | "flashcard_generation" | "exam_generation";

export type PlanLimit = { limit: number; dailyLimit: number | null };

/** One plan, in the shape lib/plans.ts normalises GET /MShip/plan into. */
export type SitePlan = {
  /** The backend's package _id — checkout is opened with it. */
  id: string;
  name: string;
  /** Major units, taxes included. */
  price: number;
  currency: "INR";
  /** One payment buys this many days; nothing renews by itself. */
  durationDays: number;
  limits: Partial<Record<PlanLimitKey, PlanLimit>>;
  /** Shown as "Most popular": the plan named by SITE.featuredPlanId. */
  popular: boolean;
};

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://www.socrate.in";

export const SITE = {
  name: "Socrate",
  domain: "socrate.in",
  /** Canonical origin, no trailing slash. The apex 308-redirects to www. */
  url: SITE_URL,
  /** The app's URL comes from SOCRATE_APP_URL (lib/navigation.ts), not from here. */
  signupPath: "/login?mode=signup",

  /** What Socrate is. Used word for word wherever the brand is introduced. */
  brandLine:
    "Socrate (socrate.in) is a study platform for college students: upload your PDFs and notes, get clear explanations, then practise with quizzes and flashcards and revise from exportable notes.",
  /**
   * The brand with its descriptor, word for word wherever a descriptor is
   * needed (the home page title, directory listings). Search engines rewrite
   * "socrate" to Socrates, and other products share the name, so every
   * machine-readable surface says which Socrate this is.
   */
  brandWithDescriptor: "Socrate — study platform for college students (socrate.in)",
  /** og:site_name and the suffix of every inner page title. */
  displayName: "Socrate (socrate.in)",
  alternateNames: ["Socrate study platform", "socrate.in"],
  disambiguatingDescription:
    "Socrate is a study platform for college students at socrate.in. It is not related to the philosopher Socrates or to other products named Socrate.",
  knowsAbout: [
    "studying from PDFs",
    "exam revision",
    "practice quizzes",
    "flashcards",
    "study notes",
  ],

  supportEmail: "socratedotin@gmail.com" as string | null,
  // Not published yet. Left null on purpose: nothing renders for them.
  foundingDate: null as string | null,
  founders: [] as { name: string; url?: string }[],
  location: null as { city: string; country: "IN" } | null,
  areaServed: ["IN", "Worldwide"],
  social: {
    linkedin: null,
    x: null,
    instagram: null,
    youtube: null,
    producthunt: null,
  } as Record<"linkedin" | "x" | "instagram" | "youtube" | "producthunt", string | null>,

  /**
   * Plans shown publicly, by backend _id, in no particular order (the page
   * sorts by price). The API is the source of truth for everything else;
   * a plan it returns that isn't listed here is never shown, in the page,
   * structured data or llms.txt. OnedayPlan (6b0c6b7c3cf0841a890be5c9, ₹1)
   * is a test plan and stays off this list.
   *
   * A local backend seeds its own _ids: set SITE_PUBLIC_PLAN_IDS
   * (comma-separated) in .env.development.local to list those instead.
   */
  publicPlanIds: (process.env.SITE_PUBLIC_PLAN_IDS?.split(",").map((id) => id.trim()).filter(Boolean)) ?? [
    "6a886a66663a342b4bf3039c", // Free
    "6a832dbb989e32b2e6169fff", // Pro
    "6b0c6a8a3cf0841a890be583", // Week
  ],

  /**
   * The plan the pricing page marks "Most popular", by backend _id: Pro.
   * Set here rather than taken from the API's isPopular flag, which is on
   * Week (and the test plan). null: no plan is marked.
   */
  featuredPlanId: "6a832dbb989e32b2e6169fff" as string | null,

  /**
   * The coupon shown on the launch offer panel (/pricing, Pro card) and
   * carried into checkout from "Upgrade to Pro" (?coupon=), only while the
   * offer is shown. The backend's coupon API decides what it's worth: the
   * checkout applies it through its usual coupon field.
   */
  launchOfferCoupon: "EARLYUSERS100",

  /**
   * What GET /MShip/plan returned on 2026-12-02, for the public plans. Used
   * only when the API can't be reached, times out or answers with nothing
   * usable; /pricing logs any difference it sees, so update these when it
   * does.
   */
  fallbackPlans: [
    {
      id: "6a886a66663a342b4bf3039c",
      name: "Free",
      price: 0,
      currency: "INR",
      durationDays: 30,
      popular: false,
      limits: {
        quiz_generation: { limit: 10, dailyLimit: null },
        flashcard_generation: { limit: 10, dailyLimit: null },
        exam_generation: { limit: 2, dailyLimit: null },
      },
    },
    {
      id: "6b0c6a8a3cf0841a890be583",
      name: "Week",
      price: 99,
      currency: "INR",
      durationDays: 7,
      popular: false,
      limits: {
        quiz_generation: { limit: 70, dailyLimit: 10 },
        flashcard_generation: { limit: 70, dailyLimit: 10 },
        exam_generation: { limit: 20, dailyLimit: 5 },
      },
    },
    {
      id: "6a832dbb989e32b2e6169fff",
      name: "Pro",
      price: 399,
      currency: "INR",
      durationDays: 30,
      popular: true,
      // As set by the backend's scripts/set_pro_limits.ts.
      limits: {
        quiz_generation: { limit: 300, dailyLimit: 15 },
        flashcard_generation: { limit: 300, dailyLimit: 15 },
        exam_generation: { limit: 90, dailyLimit: 5 },
      },
    },
  ] satisfies SitePlan[] as SitePlan[],

  /** One line under each plan's name, by plan name (lower case). */
  planTaglines: {
    free: "Try every study tool on your own PDFs.",
    week: "A short, intensive pass for exam week.",
    pro: "For a full course load, 30 days at a time.",
  } as Record<string, string>,

  pricingNotes: [
    "Prices include taxes.",
    "Payments are handled by Razorpay: UPI, cards, net banking and wallets.",
    "Plans don't renew automatically: each payment covers one period.",
    "Prices shown in INR.",
  ],

  /**
   * What can be uploaded to the app. lib/uploads.ts turns this into the
   * wording every page, the FAQ and llms.txt use; type it nowhere else.
   * `pageReferences`: notes made from it can say which page a point is on; Word
   * files have no fixed pages. There is no limit on the number of files.
   */
  uploads: {
    supported: [
      { name: "PDF", pageReferences: true },
      { name: "Word", pageReferences: false },
    ],
    inProgress: ["PowerPoint", "EPUB"],
    maxFileMB: 100,
  },

  /**
   * Whether the app's chat answers cite the page they came from. While this is
   * false, scripts/seo-check.mts fails if a published page or llms.txt says
   * they do (lib/citation-claims.ts). Set it to true only once the live app
   * does it for every user; then the copy may say so again.
   */
  chatCitesPages: false as boolean,

  /**
   * Socrate is often confused with similarly named products. Off until the
   * owner approves the wording; when on, llms.txt carries the line.
   */
  showDisambiguation: false,
  disambiguation:
    "Socrate (socrate.in) is not affiliated with Socranotes, Socrati, socra.in, usesocrate.com or SocraStudy.",
} as const;

/** Social profile URLs that are actually set. Empty today. */
export function getSameAs(): string[] {
  return Object.values(SITE.social).filter((url): url is string => typeof url === "string" && url.length > 0);
}

export const SOCIAL_LABELS: Record<keyof typeof SITE.social, string> = {
  linkedin: "LinkedIn",
  x: "X",
  instagram: "Instagram",
  youtube: "YouTube",
  producthunt: "Product Hunt",
};

/**
 * Fails a production build when the config can't back what the site says.
 * Behaviour, made explicit: a plan without a price is never rendered or
 * marked up, so every public plan must have a fallback with a price — if
 * the API is down at build time, that's what /pricing shows.
 */
export function checkSiteConfig(production: boolean) {
  const problems: string[] = [];

  if (!SITE.brandLine.startsWith(`${SITE.name} (${SITE.domain})`)) {
    problems.push(`brandLine must start with "${SITE.name} (${SITE.domain})".`);
  }
  if (!SITE.supportEmail) problems.push("supportEmail is null.");
  if (SITE.publicPlanIds.length === 0) problems.push("publicPlanIds is empty.");

  for (const id of SITE.publicPlanIds) {
    const plan = SITE.fallbackPlans.find((p) => p.id === id);
    if (!plan) {
      problems.push(`public plan ${id} has no entry in fallbackPlans.`);
    } else if (!Number.isFinite(plan.price) || plan.price < 0 || !(plan.durationDays > 0)) {
      problems.push(`fallback plan ${plan.name} needs a price and durationDays.`);
    }
  }
  if (SITE.featuredPlanId && !SITE.publicPlanIds.includes(SITE.featuredPlanId)) {
    problems.push(`featuredPlanId ${SITE.featuredPlanId} isn't a public plan.`);
  }
  for (const url of Object.values(SITE.social)) {
    if (url !== null && !/^https:\/\//.test(url)) problems.push(`social URL ${JSON.stringify(url)} isn't https.`);
  }

  if (problems.length === 0) return;
  const message = `site.config.ts:\n  - ${problems.join("\n  - ")}`;
  if (production) throw new Error(message);
  console.warn(message);
}
