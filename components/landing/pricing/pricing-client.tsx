"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { MonoLabel } from "@/components/site/primitives";
import { useUser } from "@/components/provider/authoprovider";
import { useEnterApp } from "@/hooks/use-enter-app";
import { useLaunchSpots } from "@/hooks/use-launch-spots";
import { cn } from "@/lib/utils";

/* The parts of a plan column that depend on who's signed in. The plans
   themselves are rendered on the server (Pricing.tsx); these hydrate over
   them, and before the session check answers they render as a signed-out
   visitor sees them. */

const planButton = "h-[46px] w-full rounded-lg text-sm";

type PlanRef = { id: string; name: string; price: number };

/**
 * Side by side, the badge row is always reserved so names, prices and
 * buttons share a baseline across the row. Stacked, an empty one would
 * only be a gap.
 */
export function PlanBadge({
  planId,
  isFree,
  highlighted,
}: {
  planId: string;
  isFree: boolean;
  highlighted: boolean;
}) {
  const { userInfo, membership, tier } = useUser();
  const hasPaidPlan = tier === "pro";
  // Free is "current" for every signed-in reader not on a paid plan.
  const isCurrent = isFree
    ? !!userInfo && !hasPaidPlan
    : membership?.plan?.planId === planId && hasPaidPlan;
  const badge = isCurrent ? "Your plan" : highlighted ? "Most popular" : undefined;

  return (
    <MonoLabel
      className={cn(
        "mb-3.5 h-[22px] md:col-span-2",
        highlighted && "text-ink",
        !badge && "hidden lg:block",
      )}
    >
      {badge ?? " "}
    </MonoLabel>
  );
}

export function PlanAction({
  plan,
  highlighted,
  offerCoupon,
}: {
  plan: PlanRef;
  highlighted: boolean;
  /** The launch offer's code, carried into checkout (?coupon=) while the offer is shown. */
  offerCoupon?: string;
}) {
  const { userInfo, membership, tier, isLoading: userLoading } = useUser();
  const { enterApp, entering } = useEnterApp();
  const router = useRouter();
  // The same read as the offer panel (hooks/use-launch-spots.ts): no code once it's off, full or ended.
  const offer = useLaunchSpots();
  const coupon = offerCoupon && (offer.status === "shown" || offer.status === "code") ? offerCoupon : null;

  // The backend only returns a membership when it's active.
  const currentPlan = membership?.plan ?? null;
  const hasPaidPlan = tier === "pro";
  const isFree = plan.price === 0;
  const isCurrent = isFree ? !!userInfo && !hasPaidPlan : currentPlan?.planId === plan.id && hasPaidPlan;

  // Checkout remembers it was opened from here, so "Back" returns here.
  // With the offer's code, the checkout's coupon field opens with it filled in.
  const checkoutHref =
    `/checkout?planId=${encodeURIComponent(plan.id)}&returnTo=${encodeURIComponent("/pricing")}` +
    (coupon ? `&coupon=${encodeURIComponent(coupon)}` : "");

  // A visitor makes an account (or signs in) first. Free comes back here to
  // see the plans; a paid plan goes straight on to its checkout.
  const signUpThen = (next: string) => {
    router.push(`/login?mode=signup&next=${encodeURIComponent(next)}`);
  };

  if (isFree) {
    if (hasPaidPlan) {
      // A paid member can't drop to Free from here — the backend refuses
      // it until the paid plan is cancelled.
      return (
        <Button variant="outline" className={planButton} disabled>
          Included in {currentPlan?.name}
        </Button>
      );
    }
    if (userInfo) {
      // Free needs no checkout: into the app, as this account.
      return (
        <Button variant="outline" className={planButton} onClick={() => enterApp(plan.id)} disabled={entering}>
          {entering ? "Opening Socrate…" : "Get started free"}
        </Button>
      );
    }
    return (
      <Button variant="outline" className={planButton} onClick={() => signUpThen("/pricing")} disabled={userLoading}>
        Get started free
      </Button>
    );
  }

  if (isCurrent) {
    // Already theirs: nothing to buy, so the way in instead.
    return (
      <Button
        variant={highlighted ? "default" : "outline"}
        className={planButton}
        onClick={() => enterApp()}
        disabled={entering}
      >
        {entering ? "Opening Socrate…" : "Go to app"}
      </Button>
    );
  }

  if (hasPaidPlan && (currentPlan?.price ?? 0) >= plan.price) {
    return (
      <Button variant="outline" className={planButton} disabled>
        Included in {currentPlan?.name}
      </Button>
    );
  }

  if (userInfo) {
    return (
      <Button variant={highlighted ? "default" : "outline"} className={planButton} asChild>
        <Link href={checkoutHref}>Upgrade to {plan.name}</Link>
      </Button>
    );
  }

  return (
    <Button
      variant={highlighted ? "default" : "outline"}
      className={planButton}
      onClick={() => signUpThen(checkoutHref)}
      disabled={userLoading}
    >
      Upgrade to {plan.name}
    </Button>
  );
}
