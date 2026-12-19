// components/landing/pricing/Pricing.tsx
//
// Server component: every plan's name, price, period and limits are in the
// HTML the server sends, read from lib/plans.ts (the API, or the configured
// fallback). Only the buttons and the "Your plan" badge depend on who's
// signed in; those hydrate over the server-rendered plans (pricing-client.tsx).

import { Container, MonoLabel, PageHeader, Section } from "@/components/site/primitives";
import {
  allowanceSentence,
  formatINR,
  freePlan,
  limitItems,
  periodText,
  planTaglineFor,
  type SitePlan,
} from "@/lib/plans";
import { PAGE_TRAILS } from "@/lib/seo";
import { SITE } from "@/site.config";
import { cn } from "@/lib/utils";
import { PlanAction, PlanBadge } from "./pricing-client";
import { LaunchSpots } from "./LaunchSpots";

function FeatureList({ heading, items, strong }: { heading: string; items: string[]; strong?: boolean }) {
  return (
    <div className="mt-7">
      <MonoLabel className="mb-3 text-ink-muted">{heading}</MonoLabel>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li
            key={item}
            className={cn(
              "flex gap-2.5 text-small leading-normal",
              strong ? "text-[#3f3b34] before:text-ink" : "text-ink-soft before:text-[#a39d91]",
              "before:content-['·']",
            )}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * One plan. Stacked on phones; on tablets the plan splits into two columns
 * (name and price | button and features) so the button isn't stretched
 * across the whole page; side by side with the other plans from lg.
 */
function Column({ plan }: { plan: SitePlan }) {
  const isFree = plan.price === 0;
  const period = periodText(plan.durationDays);

  return (
    <div
      // The landing page's launch-offer pill links here (/pricing#pro), clear of the sticky header.
      id={plan.popular ? "pro" : undefined}
      className={cn(
        "scroll-mt-24 flex flex-col border-b border-line-strong px-0 py-[clamp(1.875rem,3.5vw,2.625rem)] md:grid md:grid-cols-2 md:gap-x-10 lg:flex lg:border-b-0 lg:px-[clamp(1.5rem,2.6vw,2.25rem)]",
        // The last plan hands its bottom rule to the notes underneath, so
        // stacked layouts don't end on a double line.
        plan.popular ? "border-x bg-card px-6 sm:px-8" : "last:border-b-0",
      )}
    >
      <PlanBadge planId={plan.id} isFree={isFree} highlighted={plan.popular} />
      <div className="min-w-0">
        <h2 className="mb-1.5 text-title">{plan.name}</h2>
        <p className="text-small text-ink-soft">{planTaglineFor(plan)}</p>

        <div className="mt-[26px] flex flex-wrap items-baseline gap-x-2.5">
          <span className="text-price">{formatINR(plan.price)}</span>
          <span className="text-small text-ink-soft">
            {isFree ? "No card required" : `for ${period}`}
          </span>
        </div>

        {/* The featured plan is Pro (SITE.featuredPlanId). */}
        {/* 24px above, 20px to the button below it (whose column adds 26px
            when stacked or side by side; beside it on tablets). */}
        {plan.popular ? <LaunchSpots className="mt-6 -mb-1.5 md:mb-0 lg:-mb-1.5" coupon={SITE.launchOfferCoupon} /> : null}
      </div>
      <div className="mt-[26px] min-w-0 md:mt-0 lg:mt-[26px]">
        <PlanAction
          plan={{ id: plan.id, name: plan.name, price: plan.price }}
          highlighted={plan.popular}
          offerCoupon={plan.popular ? SITE.launchOfferCoupon : undefined}
        />
        <FeatureList
          heading={isFree ? `Every ${period}` : `Over ${period}`}
          items={limitItems(plan)}
          strong={plan.popular}
        />
      </div>
    </div>
  );
}

export function Pricing({ plans }: { plans: SitePlan[] }) {
  const free = freePlan(plans);

  return (
    <Section id="pricing" className="pb-[clamp(4rem,8vw,6.5rem)]">
      <Container>
        <PageHeader
          trail={PAGE_TRAILS.pricing}
          title="Simple, transparent pricing"
          lede={
            free
              ? `Free to start: ${allowanceSentence(free)}. No card required.`
              : "Free to start. No card required."
          }
        />

        {/* Above the fold, so no scroll reveal: those wait for JavaScript
            and would hold back the page's largest paint. CSS rises it in. */}
        <div
          className={cn(
            "grid animate-rise-in border-t border-line-strong [--rise-delay:180ms]",
            plans.length >= 3 ? "lg:grid-cols-3" : "lg:grid-cols-2",
          )}
        >
          {plans.map((plan) => (
            <Column key={plan.id} plan={plan} />
          ))}
        </div>

        <ul className="mt-[clamp(1.75rem,3vw,2.25rem)] flex flex-col gap-1.5 border-t border-[#eae6de] pt-5 text-xs leading-relaxed text-ink-muted">
          {SITE.pricingNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
          <li>Renew from this page when your plan is near its end; the new period starts when the current one ends.</li>
        </ul>
      </Container>
    </Section>
  );
}
