// lib/plans.ts
//
// The public plans, for every page that states a price or a limit. Read on
// the server from GET /MShip/plan — the same endpoint the app sells from —
// cached for an hour, so prices are in the HTML crawlers and readers get.
// If the API can't answer in time, or answers with nothing usable, the
// site falls back to SITE.fallbackPlans and says so in the logs. The API
// wins whenever the two disagree.

import { cache } from "react";

import { SITE, type PlanLimitKey, type SitePlan } from "@/site.config";

export type { SitePlan };

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKENDBASEURL || "http://localhost:3000";
const TIMEOUT_MS = 4000;
export const PLANS_REVALIDATE_SECONDS = 3600;

export type PlansResult = { plans: SitePlan[]; source: "api" | "config" };

/* ─── Reading the API ─── */

const LIMIT_KEYS: PlanLimitKey[] = ["quiz_generation", "flashcard_generation", "exam_generation"];
/** The backend's catalog feature for priority support (FeaturesKey.PrioritySupport). */
const PRIORITY_SUPPORT_KEY = "priority_support";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** One package from the API, or null if it's missing anything the site shows. */
function normalise(raw: unknown): SitePlan | null {
  if (!isRecord(raw)) return null;
  const { _id, name, price, currency, durationDays, planFeatures, isActive } = raw;
  if (typeof _id !== "string" || typeof name !== "string" || !name.trim()) return null;
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) return null;
  if (currency !== "INR") return null;
  if (typeof durationDays !== "number" || !Number.isInteger(durationDays) || durationDays <= 0) return null;
  if (isActive === false) return null;

  const { limits, prioritySupport } = readPlanFeatures(planFeatures);

  // "Most popular" is the site's choice (SITE.featuredPlanId), not the API's isPopular flag.
  return { id: _id, name: name.trim(), price, currency, durationDays, limits, prioritySupport, popular: _id === SITE.featuredPlanId };
}

/**
 * A package's planFeatures (GET /MShip/plan) as the site uses them: its
 * quiz / deck / exam limits, fair use included, and whether it has priority
 * support. Shared by /pricing and /checkout, so both say the same thing.
 */
export function readPlanFeatures(planFeatures: unknown): Pick<SitePlan, "limits" | "prioritySupport"> {
  const limits: SitePlan["limits"] = {};
  let prioritySupport = false;
  if (Array.isArray(planFeatures)) {
    for (const feature of planFeatures) {
      if (!isRecord(feature) || feature.enabled !== true) continue;
      if (feature.featureKey === PRIORITY_SUPPORT_KEY) prioritySupport = true;
      const key = feature.featureKey as PlanLimitKey;
      if (!LIMIT_KEYS.includes(key) || typeof feature.limit !== "number") continue;
      const dailyLimit = typeof feature.dailyLimit === "number" ? feature.dailyLimit : null;
      limits[key] = {
        limit: feature.limit,
        dailyLimit,
        // Fair use without a day's cap would be truly unlimited: the backend treats it as an ordinary limit.
        fairUse: feature.fairUse === true && dailyLimit !== null,
      };
    }
  }
  return { limits, prioritySupport };
}

const byPrice = (a: SitePlan, b: SitePlan) => a.price - b.price || a.durationDays - b.durationDays;

function fallback(reason: string): PlansResult {
  console.warn(`[plans] ${reason}; showing SITE.fallbackPlans from site.config.ts.`);
  const plans = SITE.fallbackPlans.filter((plan) => SITE.publicPlanIds.includes(plan.id));
  return { plans: [...plans].sort(byPrice), source: "config" };
}

let driftReported = false;

/** Logs where the API and site.config.ts disagree, once per server process. */
function reportDrift(plans: SitePlan[]) {
  if (driftReported) return;
  driftReported = true;
  const differences: string[] = [];
  for (const id of SITE.publicPlanIds) {
    const live = plans.find((plan) => plan.id === id);
    const configured = SITE.fallbackPlans.find((plan) => plan.id === id);
    if (!live || !configured) {
      differences.push(`${configured?.name ?? id}: ${live ? "not in fallbackPlans" : "not returned by the API"}`);
      continue;
    }
    for (const field of ["name", "price", "durationDays", "popular", "prioritySupport"] as const) {
      if (live[field] !== configured[field]) {
        differences.push(`${live.name}.${field}: API ${JSON.stringify(live[field])}, config ${JSON.stringify(configured[field])}`);
      }
    }
    // Key order differs between the API and config; compare in one order.
    const limits = (plan: SitePlan) => JSON.stringify(LIMIT_KEYS.map((key) => plan.limits[key] ?? null));
    if (limits(live) !== limits(configured)) {
      differences.push(`${live.name}.limits: API ${JSON.stringify(live.limits)}, config ${JSON.stringify(configured.limits)}`);
    }
  }
  if (differences.length > 0) {
    console.warn(
      `[plans] GET /MShip/plan differs from SITE.fallbackPlans (the API wins; update site.config.ts):\n  - ${differences.join("\n  - ")}`,
    );
  }
}

/**
 * The plans the site shows, cheapest first: the API's, filtered to
 * SITE.publicPlanIds, or the configured fallback. Never throws.
 */
export const getPublicPlans = cache(async (): Promise<PlansResult> => {
  let body: unknown;
  try {
    const res = await fetch(`${BACKEND_URL}/MShip/plan`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: PLANS_REVALIDATE_SECONDS },
    });
    if (!res.ok) return fallback(`GET /MShip/plan answered ${res.status}`);
    body = await res.json();
  } catch (err) {
    return fallback(`GET /MShip/plan failed (${err instanceof Error ? err.name : "error"})`);
  }

  const list = isRecord(body) && isRecord(body.data) ? body.data.PlanList : undefined;
  if (!Array.isArray(list)) return fallback("GET /MShip/plan returned no PlanList");

  const plans = list
    .map(normalise)
    .filter((plan): plan is SitePlan => plan !== null && SITE.publicPlanIds.includes(plan.id))
    .sort(byPrice);
  if (plans.length === 0) return fallback("GET /MShip/plan returned none of the public plans");

  reportDrift(plans);
  return { plans, source: "api" };
});

/** The free plan, if there is one. */
export function freePlan(plans: SitePlan[]): SitePlan | undefined {
  return plans.find((plan) => plan.price === 0);
}

/** Plans that cost something. */
export function paidPlans(plans: SitePlan[]): SitePlan[] {
  return plans.filter((plan) => plan.price > 0);
}

/* ─── Words ─── */

const INR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** "₹399", "₹1,499". The one price formatter on the marketing site. */
export function formatINR(amount: number): string {
  return INR.format(amount);
}

/** "30 days", "7 days", "1 day". Plans are periods of days, not calendar months. */
export function periodText(durationDays: number): string {
  return durationDays === 1 ? "1 day" : `${durationDays} days`;
}

/** schema.org billingDuration: "P30D". */
export function isoDuration(durationDays: number): string {
  return `P${durationDays}D`;
}

const NOUNS: Record<PlanLimitKey, [string, string]> = {
  quiz_generation: ["quiz", "quizzes"],
  flashcard_generation: ["flashcard deck", "flashcard decks"],
  exam_generation: ["practice exam", "practice exams"],
};

function counted(key: PlanLimitKey, n: number) {
  return `${n} ${n === 1 ? NOUNS[key][0] : NOUNS[key][1]}`;
}

/** "Unlimited*": the mark every fair-use allowance carries; fairUseNote says what the * means. */
export const UNLIMITED = "Unlimited*";

function listOf(parts: string[]) {
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

const isFair = (plan: Pick<SitePlan, "limits">, key: PlanLimitKey) => plan.limits[key]?.fairUse === true;

/** Whether any of the plan's quizzes, decks or exams are on fair use. */
export function hasFairUse(plan: Pick<SitePlan, "limits">): boolean {
  return LIMIT_KEYS.some((key) => isFair(plan, key));
}

/**
 * One line per kind: "10 quizzes", "70 quizzes (up to 10 a day)", or on fair
 * use "Unlimited* quizzes". `per` adds the period to counted ones, for pages
 * without a period heading: "70 quizzes / 7 days (up to 10 a day)".
 */
export function limitItems(plan: Pick<SitePlan, "limits">, { per }: { per?: string } = {}): string[] {
  return LIMIT_KEYS.flatMap((key) => {
    const limit = plan.limits[key];
    if (!limit) return [];
    if (limit.fairUse) return [`${UNLIMITED} ${NOUNS[key][1]}`];
    const daily = limit.dailyLimit !== null && limit.dailyLimit < limit.limit ? ` (up to ${limit.dailyLimit} a day)` : "";
    return [`${counted(key, limit.limit)}${per ? ` / ${per}` : ""}${daily}`];
  });
}

/** "10 quizzes, 10 flashcard decks and 2 practice exams", or on fair use
 *  "unlimited* quizzes, flashcard decks and practice exams". */
export function limitsPhrase(plan: SitePlan): string {
  const fair = LIMIT_KEYS.filter((key) => plan.limits[key] && isFair(plan, key));
  const parts = [
    ...(fair.length ? [`${UNLIMITED.toLowerCase()} ${listOf(fair.map((key) => NOUNS[key][1]))}`] : []),
    ...LIMIT_KEYS.flatMap((key) => {
      const limit = plan.limits[key];
      return limit && !limit.fairUse ? [counted(key, limit.limit)] : [];
    }),
  ];
  return listOf(parts);
}

/** "10 quizzes, 10 flashcard decks and 2 practice exams every 30 days";
 *  on fair use, no period: "unlimited* quizzes, … (fair use: up to 50 of each a day)". */
export function allowanceSentence(plan: SitePlan): string {
  if (LIMIT_KEYS.every((key) => !plan.limits[key] || isFair(plan, key)) && hasFairUse(plan)) {
    const cap = fairUseCap(plan);
    return `${limitsPhrase(plan)}${cap !== null ? ` (fair use: up to ${cap} of each a day)` : ""}`;
  }
  return `${limitsPhrase(plan)} every ${periodText(plan.durationDays)}`;
}

/** The lowest fair-use daily cap on the plan, or null without fair use. */
function fairUseCap(plan: Pick<SitePlan, "limits">): number | null {
  const caps = LIMIT_KEYS.flatMap((key) => {
    const limit = plan.limits[key];
    return limit?.fairUse && limit.dailyLimit !== null ? [limit.dailyLimit] : [];
  });
  return caps.length ? Math.min(...caps) : null;
}

/** "*Fair use: up to 50 quizzes, 50 flashcard decks and 50 practice exams a
 *  day per account, to keep Socrate fast for everyone." — shown wherever the
 *  plan says Unlimited*. Null without fair use. */
export function fairUseNote(plan: Pick<SitePlan, "limits">): string | null {
  const parts = LIMIT_KEYS.flatMap((key) => {
    const limit = plan.limits[key];
    return limit?.fairUse && limit.dailyLimit !== null ? [counted(key, limit.dailyLimit)] : [];
  });
  if (!parts.length) return null;
  return `*Fair use: up to ${listOf(parts)} a day per account, to keep Socrate fast for everyone. The count resets at midnight (IST).`;
}

/** What a plan includes beyond its limits: notes sharing (every plan), priority support. */
export function perkItems(plan: Pick<SitePlan, "prioritySupport">): string[] {
  return [...SITE.everyPlanIncludes, ...(plan.prioritySupport ? ["Priority support"] : [])];
}

/**
 * "Free to start · 10 quizzes, 10 flashcard decks and 2 practice exams every
 * 30 days · No card required" — the line under sign-up buttons.
 */
export function freeTierNote(plans: SitePlan[]): string {
  const free = freePlan(plans);
  return free
    ? `Free to start · ${allowanceSentence(free)} · No card required`
    : "Free to start · No card required";
}

/** "₹399 for 30 days" */
export function priceForPeriod(plan: SitePlan): string {
  return `${formatINR(plan.price)} for ${periodText(plan.durationDays)}`;
}

export function planTaglineFor(plan: SitePlan): string {
  return SITE.planTaglines[plan.name.toLowerCase()] ?? "";
}
