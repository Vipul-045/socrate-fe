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

  const limits: SitePlan["limits"] = {};
  if (Array.isArray(planFeatures)) {
    for (const feature of planFeatures) {
      if (!isRecord(feature) || feature.enabled !== true) continue;
      const key = feature.featureKey as PlanLimitKey;
      if (!LIMIT_KEYS.includes(key) || typeof feature.limit !== "number") continue;
      limits[key] = {
        limit: feature.limit,
        dailyLimit: typeof feature.dailyLimit === "number" ? feature.dailyLimit : null,
      };
    }
  }

  // "Most popular" is the site's choice (SITE.featuredPlanId), not the API's isPopular flag.
  return { id: _id, name: name.trim(), price, currency, durationDays, limits, popular: _id === SITE.featuredPlanId };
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
    for (const field of ["name", "price", "durationDays", "popular"] as const) {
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

/** ["10 quizzes", "10 flashcard decks", …], with any daily cap: "70 quizzes (up to 10 a day)". */
export function limitItems(plan: SitePlan): string[] {
  return LIMIT_KEYS.flatMap((key) => {
    const limit = plan.limits[key];
    if (!limit) return [];
    const daily = limit.dailyLimit !== null && limit.dailyLimit < limit.limit ? ` (up to ${limit.dailyLimit} a day)` : "";
    return [`${counted(key, limit.limit)}${daily}`];
  });
}

/** "10 quizzes, 10 flashcard decks and 2 practice exams" */
export function limitsPhrase(plan: SitePlan): string {
  const parts = LIMIT_KEYS.flatMap((key) => {
    const limit = plan.limits[key];
    return limit ? [counted(key, limit.limit)] : [];
  });
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/** "10 quizzes, 10 flashcard decks and 2 practice exams every 30 days" */
export function allowanceSentence(plan: SitePlan): string {
  return `${limitsPhrase(plan)} every ${periodText(plan.durationDays)}`;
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
