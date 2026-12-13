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
import { SITE } from "@/site.config";
import { cn } from "@/lib/utils";
import type { OfferState } from "@/lib/launch-offer";
import { PlanAction, PlanBadge } from "./pricing-client";
import { LaunchOfferProvider, OfferAction, OfferPanel, OfferPrice } from "./launch-offer";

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
function Column({ plan, offer, lastStacked }: { plan: SitePlan; offer: boolean; lastStacked: boolean }) {
  const isFree = plan.price === 0;
  const period = periodText(plan.durationDays);

  return (
    <div
      id={plan.popular ? "plan-pro" : undefined}
      className={cn(
        "flex flex-col border-b border-line-strong px-0 py-[clamp(1.875rem,3.5vw,2.625rem)] md:grid md:grid-cols-2 md:gap-x-10 lg:flex lg:border-b-0 lg:px-[clamp(1.5rem,2.6vw,2.25rem)]",
        // Stacked (phones, tablets), the featured plan comes first; side by
        // side from lg, the plans keep their order (cheapest first).
        plan.popular ? "order-first border-x bg-card px-6 sm:px-8 lg:order-none" : undefined,
        // The plan shown last when stacked hands its bottom rule to the notes
        // underneath, so stacked layouts don't end on a double line.
        lastStacked && "border-b-0",
      )}
    >
      <PlanBadge planId={plan.id} isFree={isFree} highlighted={plan.popular} />
      <div className="min-w-0">
        <h2 className="mb-1.5 text-title">{plan.name}</h2>
        <p className="text-small text-ink-soft">{planTaglineFor(plan)}</p>

        {offer ? (
          <OfferPrice price={plan.price} durationDays={plan.durationDays} />
        ) : (
          <div className="mt-[26px] flex flex-wrap items-baseline gap-x-2.5">
            <span className="text-price">{formatINR(plan.price)}</span>
            <span className="text-small text-ink-soft">
              {isFree ? "No card required" : `for ${period}`}
            </span>
          </div>
        )}
      </div>
      <div className="mt-[26px] min-w-0 md:mt-0 lg:mt-[26px]">
        {offer ? (
          <>
            <OfferAction plan={{ id: plan.id, name: plan.name, price: plan.price }} highlighted={plan.popular} />
            <OfferPanel />
          </>
        ) : (
          <PlanAction plan={{ id: plan.id, name: plan.name, price: plan.price }} highlighted={plan.popular} />
        )}
        <FeatureList
          heading={isFree ? `Every ${period}` : `Over ${period}`}
          items={limitItems(plan)}
          strong={plan.popular}
        />
      </div>
    </div>
  );
}

/** The launch offer's state, for the plan it's on; nothing when no public plan carries it. */
function OfferScope({ enabled, offer, children }: { enabled: boolean; offer: OfferState | null; children: React.ReactNode }) {
  return enabled ? <LaunchOfferProvider initial={offer}>{children}</LaunchOfferProvider> : <>{children}</>;
}

export function Pricing({ plans, offer }: { plans: SitePlan[]; offer: OfferState | null }) {
  const free = freePlan(plans);
  const offerPlanId = plans.some((plan) => plan.id === SITE.launchOfferPlanId) ? SITE.launchOfferPlanId : null;
  // Stacked, the featured plan moves to the top: the last one shown is then
  // the last of the others.
  const stacked = [...plans.filter((p) => p.popular), ...plans.filter((p) => !p.popular)];
  const lastStackedId = stacked[stacked.length - 1]?.id;

  return (
    <Section id="pricing" className="pb-[clamp(4rem,8vw,6.5rem)]">
      <Container>
        <PageHeader
          eyebrow="Pricing"
          title="Simple, transparent pricing"
          lede={
            free
              ? `Free to start: ${allowanceSentence(free)}. No card required.`
              : "Free to start. No card required."
          }
        />

        {/* Above the fold, so no scroll reveal: those wait for JavaScript
            and would hold back the page's largest paint. CSS rises it in. */}
        <OfferScope enabled={!!offerPlanId} offer={offer}>
          <div
            className={cn(
              "grid animate-rise-in border-t border-line-strong [--rise-delay:180ms]",
              plans.length >= 3 ? "lg:grid-cols-3" : "lg:grid-cols-2",
            )}
          >
            {plans.map((plan) => (
              <Column key={plan.id} plan={plan} offer={plan.id === offerPlanId} lastStacked={plan.id === lastStackedId} />
            ))}
          </div>
        </OfferScope>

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
