"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MonoLabel } from "@/components/site/primitives";
import { useUser } from "@/components/provider/authoprovider";
import {
  BackLink,
  CheckoutColumn,
  CheckoutFrame,
  PanelAction,
  StatusPanel,
  SupportLine,
} from "@/components/checkout/checkout-ui";
import { CouponField } from "@/components/checkout/coupon-field";
import { couponRefusal, useOrderCoupon } from "@/hooks/use-order-coupon";
import { ApiError } from "@/lib/Api";
import { APP_URL, safeInternalPath } from "@/lib/navigation";
import {
  failureFromCheckout,
  failureMessage,
  formatAmount,
  formatDate,
  intervalLabel,
  periodLabel,
  planTagline,
} from "@/lib/payment";
import {
  createRazorpayOrder,
  getOrderSummary,
  getPaymentStatus,
  GetMemberPlans,
  MemberPlan,
  OrderStatus,
  OrderSummaryResponse,
  verifyRazorpayPayment,
} from "@/lib/services";
import type { RazorpayPaymentResponse } from "@/types/razorpay";
import { cn } from "@/lib/utils";
import { isLimitKey, limitLine } from "@/lib/limit-copy";
import { priceCopy } from "@/lib/coupon-copy";

/* ─── /checkout?planId=…&currency=…&returnTo=…&order=… ───
   One payment for one period of a package. The package, its price and
   whether paying is allowed all come from the backend (which reads them
   from its own database — Razorpay holds no plans); the browser only names
   the package, a currency and maybe a coupon code. Once an order exists its
   id joins the URL, so a refresh — or signing in again — picks up where the
   payment stands instead of starting over.

   Nothing here shows "paid" or "failed" on the browser's say-so alone:
   success waits for the backend, and anything uncertain (a closed window, a
   UPI request still out, a lost connection) is checked with the backend —
   which asks Razorpay — until it settles or we say plainly that it's still
   being confirmed. */

const RAZORPAY_CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

let razorpayScriptPromise: Promise<boolean> | null = null;

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = RAZORPAY_CHECKOUT_SRC;
      script.onload = () => resolve(true);
      script.onerror = () => {
        razorpayScriptPromise = null;
        script.remove();
        resolve(false);
      };
      document.body.appendChild(script);
    });
  }

  return razorpayScriptPromise;
}

type Phase =
  | { kind: "loading" }
  /** `reason`: the short code under the screen (reasonCode). */
  | { kind: "unavailable"; reason: string }
  | { kind: "load-error"; network: boolean; reason: string }
  | { kind: "already-active"; until: string | null; message: string | null }
  /** The summary and Pay button; `notice` explains a payment that didn't go through. */
  | { kind: "ready"; notice?: string }
  /** Creating the order and loading Razorpay. */
  | { kind: "starting" }
  /** Razorpay's window is open. */
  | { kind: "open" }
  | { kind: "verifying"; after: Origin }
  | { kind: "success"; startsAt: string | null }
  | { kind: "failed"; reason: string }
  | { kind: "cancelled" }
  /** Still not settled after waiting: never called a failure. */
  | { kind: "pending"; unverified: boolean }
  | { kind: "session-expired" };

/** What sent us to ask the backend: a success callback (verified or not), a closed window, or a reload. */
type Origin = "payment" | "unverified" | "dismiss" | "resume";

/* The phases in which nothing has been paid: a sign-out elsewhere simply
   shows the sign-in prompt. After that we keep going — the backend's 401
   then says "sign in again", with the order kept safe in the URL. */
const BEFORE_PAYMENT = new Set<Phase["kind"]>(["loading", "unavailable", "load-error", "already-active", "ready"]);

/* About half a minute of asking, quickly at first. A UPI payment approved in
   the app, or a webhook a little late, usually lands inside this. */
const POLL_DELAYS_MS = [0, 1500, 2000, 2500, 3000, 3000, 4000, 4000, 5000, 5000];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const errorCode = (err: unknown) =>
  err instanceof ApiError ? (err.body as { code?: string } | null)?.code : undefined;

/* The short code under an error screen, so causes that look alike to the
   reader can be told apart in production:
     SUMMARY_404 · PLAN_NOT_FOUND   the package isn't on sale (inactive, archived, unknown)
     ORDER_400 · PLAN_NOT_PURCHASABLE   no price in an enabled currency
     NETWORK: no answer */
function reasonCode(call: "SUMMARY" | "ORDER", err: unknown): string {
  if (!(err instanceof ApiError)) return "NETWORK";
  const code = errorCode(err);
  return code ? `${call}_${err.status} · ${code}` : `${call}_${err.status}`;
}

/** The reason code, small, under an error screen: to quote to support, not to read. */
function ReasonLine({ code }: { code: string }) {
  return <p className="break-words font-mono text-[11px] leading-[1.5] tracking-[0.02em] text-ink-muted">Reason: {code}</p>;
}

function explainInDev(reason: string, detail?: unknown) {
  if (process.env.NODE_ENV === "production") return;
  console.warn(`[checkout] ${reason}`, ...(detail === undefined ? [] : [detail]));
}

function backLabel(path: string) {
  const pathname = path.split(/[?#]/)[0];
  if (pathname === "/pricing") return "Back to pricing";
  if (pathname === "/") return "Back to home";
  return "Go back";
}

/** Where "Back" goes: ?returnTo=, else the page on this site that sent the reader here, else pricing. */
function useReturnPath(param: string | null) {
  const fromParam = useMemo(() => {
    const path = safeInternalPath(param, "");
    return path && !/^\/(checkout|login)(\/|\?|#|$)/.test(path) ? path : "";
  }, [param]);
  const [fromReferrer, setFromReferrer] = useState("");

  useEffect(() => {
    if (fromParam || !document.referrer) return;
    try {
      const ref = new URL(document.referrer);
      if (ref.origin !== window.location.origin) return;
      const path = safeInternalPath(`${ref.pathname}${ref.search}`, "");
      if (path && !/^\/(checkout|login)(\/|\?|#|$)/.test(path)) setFromReferrer(path);
    } catch {
      // No usable referrer: pricing it is.
    }
  }, [fromParam]);

  return fromParam || fromReferrer || "/pricing";
}

const CURRENCY = /^[A-Z]{3}$/;

/** ?coupon=, if it looks like a code (the field's own 64-character limit). */
function couponFromUrl(value: string | null): string | null {
  const code = value?.trim() ?? "";
  return /^[A-Za-z0-9_-]{1,64}$/.test(code) ? code.toUpperCase() : null;
}

function CheckoutPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const planId = searchParams.get("planId");
  const currencyParam = searchParams.get("currency")?.toUpperCase() ?? null;
  const returnParam = searchParams.get("returnTo");
  const orderParam = searchParams.get("order");
  // A code to open the coupon field with (the launch offer's, from /pricing).
  // Only filled in: it's applied, checked and priced by the usual Apply.
  const couponParam = couponFromUrl(searchParams.get("coupon"));
  const backHref = useReturnPath(returnParam);

  const { userInfo, isLoading: sessionLoading, isUnreachable: sessionUnreachable, refresh } = useUser();
  const signedIn = !!userInfo;

  // No package named: choosing one is pricing's job.
  const nothingNamed = !planId;
  useEffect(() => {
    if (nothingNamed) router.replace("/pricing");
  }, [nothingNamed, router]);

  const [plans, setPlans] = useState<MemberPlan[]>([]);
  const [summary, setSummary] = useState<OrderSummaryResponse | null>(null);
  const [currency, setCurrency] = useState<string | null>(currencyParam && CURRENCY.test(currencyParam) ? currencyParam : null);
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const [reloadToken, setReloadToken] = useState(0);

  const coupon = useOrderCoupon(planId, summary?.breakdown.currency ?? currency);

  /* Every step carries the run it belongs to. A newer run (Pay again, a
     reload, leaving the page) quietly retires the older one, so a late
     answer can never overwrite where the reader is now. */
  const run = useRef(0);
  const starting = useRef(false);
  const orderId = useRef<string | null>(orderParam);
  const loadedFor = useRef<string | null>(null);

  useEffect(() => () => void run.current++, []);

  // The full package list, for the feature limits.
  useEffect(() => {
    let cancelled = false;
    GetMemberPlans()
      .then((res) => {
        if (!cancelled) setPlans(res.data.PlanList);
      })
      .catch(() => {
        // Non-fatal — the features list just won't render.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const pkg = summary?.plan ?? null;
  const listed = useMemo(() => plans.find((p) => p._id === planId || (p.slug && p.slug === planId)) ?? null, [plans, planId]);
  const period = pkg ? intervalLabel(pkg.billingInterval, pkg.billingIntervalCount ?? 1, pkg.durationDays) : "month";

  /** This page's URL, with the order (or without one). */
  const checkoutUrl = useCallback(
    (order: string | null, nextCurrency: string | null = currency) => {
      const params = new URLSearchParams();
      if (planId) params.set("planId", planId);
      if (nextCurrency) params.set("currency", nextCurrency);
      if (returnParam) params.set("returnTo", returnParam);
      // Kept, so Back and Forward bring the field back with the code in it.
      if (couponParam) params.set("coupon", couponParam);
      if (order) params.set("order", order);
      return `/checkout?${params.toString()}`;
    },
    [planId, returnParam, currency, couponParam],
  );

  const forgetOrder = useCallback(() => {
    orderId.current = null;
    router.replace(checkoutUrl(null), { scroll: false });
  }, [checkoutUrl, router]);

  /* The backend says the session is gone: tell the rest of the site too, or
     /login would see the stale sign-in and send the reader straight back. */
  const sessionEnded = useCallback(() => {
    void refresh({ quiet: true });
    setPhase({ kind: "session-expired" });
  }, [refresh]);

  const finishPaid = useCallback(
    async (id: number) => {
      // Pick up the new plan for the nav; the membership itself already exists.
      await refresh({ quiet: true });
      if (run.current === id) setPhase({ kind: "success", startsAt: summary?.purchase?.startsAt ?? null });
    },
    [refresh, summary],
  );

  /** Ask the backend (which asks Razorpay) until the payment settles, or say it's still being confirmed. */
  const settle = useCallback(
    async (order: string, after: Origin) => {
      const id = ++run.current;
      setPhase({ kind: "verifying", after });

      for (const delay of POLL_DELAYS_MS) {
        if (delay) await wait(delay);
        if (run.current !== id) return;

        let status: { status: OrderStatus; failureReason?: string };
        try {
          status = (await getPaymentStatus(order)).order;
        } catch (err) {
          if (run.current !== id) return;
          if (err instanceof ApiError && err.status === 401) return sessionEnded();
          if (err instanceof ApiError && err.status === 404) {
            // Not an order of this account (an old link, another account's URL).
            forgetOrder();
            return setPhase({ kind: "ready" });
          }
          continue; // the network or the backend: ask again
        }
        if (run.current !== id) return;

        switch (status.status) {
          case "paid":
            return finishPaid(id);
          case "failed":
            return setPhase({ kind: "failed", reason: status.failureReason ?? "unknown" });
          case "expired":
            forgetOrder();
            return setPhase({ kind: "ready", notice: "That checkout can't be used any more. Pay again — you haven't been charged." });
          case "created":
            // Nothing paid: a closed window was a cancellation, a reload is
            // simply the checkout again. After a success callback the payment
            // may still be on its way — keep asking.
            if (after === "dismiss") return setPhase({ kind: "cancelled" });
            if (after === "resume") return setPhase({ kind: "ready" });
            continue;
          default:
            continue; // processing, unknown
        }
      }
      if (run.current === id) setPhase({ kind: "pending", unverified: after === "unverified" });
    },
    [finishPaid, forgetOrder, sessionEnded],
  );

  /* Load the price (and, after a reload, where an order stands) once per
     package and currency — not again when the session object changes. */
  useEffect(() => {
    if (sessionLoading || !signedIn || !planId) return;
    const key = `${planId}:${currency ?? ""}:${reloadToken}`;
    if (loadedFor.current === key) return;
    loadedFor.current = key;

    const id = ++run.current;
    let finished = false;
    setPhase({ kind: "loading" });

    (async () => {
      try {
        let loaded: OrderSummaryResponse;
        try {
          loaded = await getOrderSummary(planId, currency);
        } catch (err) {
          if (run.current !== id) return;
          if (err instanceof ApiError && err.status === 401) return sessionEnded();
          if (err instanceof ApiError && errorCode(err) === "CURRENCY_NOT_SUPPORTED") {
            // A currency from an old link: the package's own instead.
            setCurrency(null);
            router.replace(checkoutUrl(orderId.current, null), { scroll: false });
            return;
          }
          if (err instanceof ApiError && (errorCode(err) === "PLAN_NOT_FOUND" || errorCode(err) === "PLAN_NOT_PURCHASABLE")) {
            explainInDev(`Package ${planId} isn't on sale: inactive, archived, unknown, or no price in an enabled currency.`, err.body);
            return setPhase({ kind: "unavailable", reason: reasonCode("SUMMARY", err) });
          }
          explainInDev("Checkout couldn't load the order summary.", err instanceof ApiError ? err.body : err);
          return setPhase({ kind: "load-error", network: !(err instanceof ApiError), reason: reasonCode("SUMMARY", err) });
        }
        if (run.current !== id) return;
        setSummary(loaded);
        if (!(loaded.breakdown.totalAmount > 0)) return setPhase({ kind: "unavailable", reason: "FREE_PACKAGE" });

        // An order in the URL: where it stands comes first.
        const resume = orderId.current;
        if (resume) return void settle(resume, "resume");

        if (loaded.alreadySubscribed) {
          return setPhase({ kind: "already-active", until: loaded.activeUntil ?? null, message: loaded.message ?? null });
        }
        setPhase({ kind: "ready" });
      } finally {
        finished = true;
      }
    })();

    // Interrupted before it finished (Strict Mode's rehearsal unmount, or
    // the inputs changing): let the next run load again.
    return () => {
      if (!finished) loadedFor.current = null;
    };
  }, [sessionLoading, signedIn, planId, currency, reloadToken, settle, sessionEnded, checkoutUrl, router]);

  /** Razorpay's success callback: the backend checks the signature, or we ask where the payment stands. */
  const confirmPayment = useCallback(
    async (order: string, response: RazorpayPaymentResponse) => {
      const id = ++run.current;
      setPhase({ kind: "verifying", after: "payment" });
      let after: Origin = "payment";
      try {
        const verified = await verifyRazorpayPayment(response);
        if (run.current !== id) return;
        if (verified?.success && verified.status === "paid") return finishPaid(id);
      } catch (err) {
        if (run.current !== id) return;
        if (err instanceof ApiError && err.status === 401) return sessionEnded();
        if (errorCode(err) === "VERIFICATION_FAILED") after = "unverified";
      }
      return settle(order, after);
    },
    [finishPaid, settle, sessionEnded],
  );

  const { applied: appliedCoupon, checking: couponChecking, reject: rejectCoupon } = coupon;

  const pay = useCallback(async () => {
    if (!planId || starting.current || couponChecking) return;
    starting.current = true;
    const id = ++run.current;
    setPhase({ kind: "starting" });

    try {
      const [scriptLoaded, data] = await Promise.all([
        loadRazorpayScript(),
        createRazorpayOrder(planId, appliedCoupon?.code, summary?.breakdown.currency ?? currency),
      ]);
      if (run.current !== id) return;

      // A coupon took the whole price off: nothing to pay, the plan is
      // already granted (or finishing — the status route completes it).
      if (data?.free && data.order?.id) {
        const order = data.order.id;
        orderId.current = order;
        router.replace(checkoutUrl(order), { scroll: false });
        if (data.status === "paid") return void (await finishPaid(id));
        return void settle(order, "payment");
      }

      if (!scriptLoaded || !window.Razorpay) {
        return setPhase({
          kind: "ready",
          notice:
            "We couldn't load the secure payment window. Check your connection — or pause any ad or content blocker — and try again.",
        });
      }
      if (!data?.order?.id || !data.key_id) throw new Error("Incomplete order response");

      const order = data.order.id;
      orderId.current = order;
      router.replace(checkoutUrl(order), { scroll: false });

      // Exactly one of: paid, failed, closed — whichever Checkout reports first.
      let settled = false;
      const razorpay = new window.Razorpay({
        key: data.key_id,
        order_id: order,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "Socrate",
        description: `Socrate ${pkg?.name ?? "plan"}, 1 ${period}`,
        prefill: { name: userInfo?.name, email: userInfo?.email },
        theme: { color: "#1a1815" },
        // A failure comes back here, to explain it and offer a clean retry.
        retry: { enabled: false },
        handler: (response: RazorpayPaymentResponse) => {
          settled = true;
          void confirmPayment(order, response);
        },
        modal: {
          ondismiss: () => {
            if (settled || run.current !== id) return;
            settled = true;
            // Closing the window isn't proof nothing was paid (a UPI app may
            // still approve it): ask before calling it cancelled.
            void settle(order, "dismiss");
          },
        },
      });

      razorpay.on("payment.failed", (response) => {
        if (settled || run.current !== id) return;
        settled = true;
        try {
          razorpay.close?.();
        } catch {
          // Already closing.
        }
        const outcome = failureFromCheckout(response?.error);
        if (outcome === "pending" || outcome === "already_paid") return void settle(order, "payment");
        setPhase(outcome === "cancelled" ? { kind: "cancelled" } : { kind: "failed", reason: outcome });
      });

      razorpay.open();
      setPhase({ kind: "open" });
    } catch (err) {
      if (run.current !== id) return;
      if (err instanceof ApiError && err.status === 401) return sessionEnded();
      // The coupon was refused when ordering: say why at the field, and let
      // the reader remove it or try another — never full price unasked.
      const refusal = couponRefusal(err);
      if (refusal) {
        rejectCoupon(refusal);
        return setPhase({ kind: "ready" });
      }
      if (errorCode(err) === "ALREADY_SUBSCRIBED") {
        await refresh({ quiet: true });
        if (run.current !== id) return;
        const body = (err as ApiError).body as { activeUntil?: string | null; message?: string } | null;
        return setPhase({ kind: "already-active", until: body?.activeUntil ?? null, message: body?.message ?? null });
      }
      if (err instanceof ApiError && (err.status === 404 || errorCode(err) === "PLAN_NOT_PURCHASABLE")) {
        return setPhase({ kind: "unavailable", reason: reasonCode("ORDER", err) });
      }
      console.error("Couldn't start checkout:", err);
      setPhase({
        kind: "ready",
        notice:
          err instanceof ApiError
            ? err.status === 429
              ? "Too many attempts in a short time. Please wait a few minutes and try again."
              : "We couldn't start the payment right now. Please try again in a moment."
            : "We couldn't reach Socrate. Check your connection and try again.",
      });
    } finally {
      starting.current = false;
    }
  }, [
    planId,
    couponChecking,
    appliedCoupon,
    rejectCoupon,
    summary,
    currency,
    checkoutUrl,
    router,
    pkg,
    period,
    userInfo,
    confirmPayment,
    finishPaid,
    settle,
    refresh,
    sessionEnded,
  ]);

  const chooseCurrency = (next: string) => {
    if (next === (summary?.breakdown.currency ?? currency)) return;
    setCurrency(next);
    orderId.current = null;
    router.replace(checkoutUrl(null, next), { scroll: false });
  };

  const retryLoad = () => {
    orderId.current = null;
    router.replace(checkoutUrl(null), { scroll: false });
    setReloadToken((n) => n + 1);
    // The session check couldn't reach the backend either: ask again.
    if (sessionUnreachable) void refresh();
  };

  const signInHref = `/login?next=${encodeURIComponent(checkoutUrl(orderParam))}`;
  const back = <PanelAction href={backHref}>{backLabel(backHref)}</PanelAction>;
  const planName = pkg?.name ?? listed?.name ?? "Pro";

  if (nothingNamed) {
    return (
      <CheckoutColumn wide>
        <div className="flex min-h-[50vh] items-center justify-center text-small text-ink-soft" role="status">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
          Taking you to our plans…
        </div>
      </CheckoutColumn>
    );
  }

  /* ─── The session couldn't be checked: unknown, not signed out ─── */
  if (!sessionLoading && !signedIn && sessionUnreachable && BEFORE_PAYMENT.has(phase.kind)) {
    return (
      <CheckoutColumn>
        <StatusPanel
          tone="neutral"
          label="Checkout unavailable"
          title="We couldn't load checkout"
          actions={
            <>
              <PanelAction primary onClick={retryLoad}>
                Try again
              </PanelAction>
              {back}
            </>
          }
        >
          <p>We couldn&apos;t reach Socrate. Check your connection and try again.</p>
          <p>You haven&apos;t been charged.</p>
        </StatusPanel>
      </CheckoutColumn>
    );
  }

  /* ─── Signed out ─── */
  if (!sessionLoading && !signedIn && BEFORE_PAYMENT.has(phase.kind)) {
    return (
      <CheckoutColumn>
        <BackLink href={backHref}>{backLabel(backHref)}</BackLink>
        <StatusPanel
          tone="neutral"
          label="Sign in to continue"
          title="Sign in to upgrade"
          actions={
            <>
              <PanelAction primary href={signInHref}>
                Sign in
              </PanelAction>
              <PanelAction href={`/login?mode=signup&next=${encodeURIComponent(checkoutUrl(null))}`}>
                Create an account
              </PanelAction>
            </>
          }
        >
          <p>Your plan is tied to your Socrate account, so sign in first. You&apos;ll come straight back here.</p>
        </StatusPanel>
      </CheckoutColumn>
    );
  }

  const breakdown = coupon.breakdown ?? summary?.breakdown ?? null;
  const total = breakdown ? formatAmount(breakdown.totalAmount, breakdown.currency) : null;
  /** A coupon takes the whole price off: no payment window, the plan is granted at once. */
  const freeOrder = !!coupon.applied && breakdown?.totalAmount === 0;

  switch (phase.kind) {
    case "loading":
      return (
        <CheckoutColumn wide>
          <div className="flex min-h-[50vh] items-center justify-center text-small text-ink-soft" role="status">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
            Loading checkout…
          </div>
        </CheckoutColumn>
      );

    case "unavailable":
      return (
        <CheckoutColumn>
          <StatusPanel
            tone="neutral"
            label="Plan unavailable"
            title="This plan isn't available"
            actions={<PanelAction primary href="/pricing">See plans</PanelAction>}
            footnote={<ReasonLine code={phase.reason} />}
          >
            <p>It may have changed, or the link may be incomplete. Pick a plan from our pricing page to continue.</p>
          </StatusPanel>
        </CheckoutColumn>
      );

    case "load-error":
      return (
        <CheckoutColumn>
          <StatusPanel
            tone="neutral"
            label="Checkout unavailable"
            title="We couldn't load checkout"
            actions={
              <>
                <PanelAction primary onClick={retryLoad}>
                  Try again
                </PanelAction>
                {back}
              </>
            }
            footnote={<ReasonLine code={phase.reason} />}
          >
            <p>
              {phase.network
                ? "We couldn't reach Socrate. Check your connection and try again."
                : "Something went wrong on our side. Please try again in a moment."}
            </p>
            <p>You haven&apos;t been charged.</p>
          </StatusPanel>
        </CheckoutColumn>
      );

    case "already-active": {
      const until = formatDate(phase.until);
      return (
        <CheckoutColumn>
          <StatusPanel
            tone="success"
            label="Already active"
            title="Your plan is already active"
            actions={
              <>
                <PanelAction primary onClick={() => window.location.assign(APP_URL)}>
                  Go to Socrate
                </PanelAction>
                {back}
              </>
            }
          >
            <p>There&apos;s nothing to pay now. {phase.message ?? ""}</p>
            {until ? <p>Your current plan runs to {until}.</p> : null}
          </StatusPanel>
        </CheckoutColumn>
      );
    }

    case "verifying":
      return (
        <CheckoutColumn>
          <StatusPanel
            tone="progress"
            label={phase.after === "dismiss" ? "Checking" : "Confirming"}
            title={phase.after === "dismiss" ? "Checking your payment…" : "Confirming your payment…"}
          >
            <p>This usually takes a few seconds. Please keep this page open.</p>
          </StatusPanel>
        </CheckoutColumn>
      );

    case "success": {
      const startsOn = formatDate(phase.startsAt);
      return (
        <CheckoutColumn>
          <StatusPanel
            tone="success"
            label="Paid"
            title={startsOn ? `Your ${planName} plan is renewed.` : `Your ${planName} plan is active.`}
            actions={
              <PanelAction primary onClick={() => window.location.assign(APP_URL)}>
                Go to Socrate
              </PanelAction>
            }
            footnote={
              <dl className="flex flex-col gap-2">
                <div className="flex justify-between gap-4">
                  <dt>Plan</dt>
                  <dd className="text-ink">
                    Socrate {planName}, 1 {period}
                  </dd>
                </div>
                {total ? (
                  <div className="flex justify-between gap-4">
                    <dt>Paid</dt>
                    <dd className="tabular-nums text-ink">{total}</dd>
                  </div>
                ) : null}
                {startsOn ? (
                  <div className="flex justify-between gap-4">
                    <dt>Starts</dt>
                    <dd className="text-ink">{startsOn}</dd>
                  </div>
                ) : null}
                {appliedCoupon ? (
                  <div className="flex justify-between gap-4">
                    <dt>Coupon</dt>
                    <dd className="text-ink">{appliedCoupon.label}</dd>
                  </div>
                ) : null}
              </dl>
            }
          >
            <p>
              {startsOn
                ? `Thanks for renewing. Your new ${period} of Socrate ${planName} starts on ${startsOn}, when your current one ends.`
                : `Thanks for your payment. Everything in Socrate ${planName} is ready to use.`}
            </p>
            <p>This was a one-time payment: nothing renews automatically. Renew from the pricing page when your plan is near its end.</p>
          </StatusPanel>
        </CheckoutColumn>
      );
    }

    case "failed":
      return (
        <CheckoutColumn>
          <StatusPanel
            tone="error"
            label="Payment failed"
            title="Your payment couldn't be completed."
            actions={
              <>
                <PanelAction primary onClick={pay}>
                  Try again
                </PanelAction>
                {back}
              </>
            }
            footnote={<SupportLine>If any amount was debited, it will be refunded automatically. Questions? Email</SupportLine>}
          >
            <p className="text-ink">{failureMessage(phase.reason)}</p>
            <p>Your plan hasn&apos;t changed.</p>
          </StatusPanel>
        </CheckoutColumn>
      );

    case "cancelled":
      return (
        <CheckoutColumn>
          <StatusPanel
            tone="neutral"
            label="Payment cancelled"
            title="Payment cancelled"
            actions={
              <>
                <PanelAction primary onClick={pay}>
                  Try again
                </PanelAction>
                {back}
              </>
            }
          >
            <p>
              The payment window was closed before the payment was completed. You haven&apos;t been charged, and your plan
              hasn&apos;t changed.
            </p>
          </StatusPanel>
        </CheckoutColumn>
      );

    case "pending":
      return (
        <CheckoutColumn>
          <StatusPanel
            tone="waiting"
            label="Confirming"
            title="We're still confirming your payment."
            actions={
              <>
                <PanelAction
                  primary
                  onClick={() => orderId.current && settle(orderId.current, phase.unverified ? "unverified" : "payment")}
                >
                  Check status
                </PanelAction>
                {back}
              </>
            }
            footnote={<SupportLine>Paid, but still not on {planName} after 30 minutes? Email</SupportLine>}
          >
            <p>
              Some payment methods — especially UPI — take a few minutes to confirm. Your plan starts as soon as it&apos;s
              confirmed, even if you leave this page.
            </p>
            <p>Please don&apos;t pay again in the meantime.</p>
          </StatusPanel>
        </CheckoutColumn>
      );

    case "session-expired":
      return (
        <CheckoutColumn>
          <StatusPanel
            tone="neutral"
            label="Signed out"
            title="Please sign in again"
            actions={
              <PanelAction primary href={signInHref}>
                Sign in
              </PanelAction>
            }
          >
            <p>Your session ended, so we couldn&apos;t finish here.</p>
            <p>If you paid, your payment is safe — sign in and we&apos;ll show you where it stands.</p>
          </StatusPanel>
        </CheckoutColumn>
      );

    // "ready", "starting", "open": the checkout itself.
    default:
      break;
  }

  if (!summary || !pkg || !breakdown) {
    return (
      <CheckoutColumn wide>
        <div className="flex min-h-[50vh] items-center justify-center text-small text-ink-soft" role="status">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
          Loading checkout…
        </div>
      </CheckoutColumn>
    );
  }

  const busy = phase.kind === "starting" || phase.kind === "open";
  const price = formatAmount(summary.breakdown.baseAmount, summary.breakdown.currency);
  const discount = breakdown.discountAmount ?? 0;
  // "₹399 → ₹0" once a coupon is on, and the note under Due today.
  const priced = priceCopy(breakdown, formatAmount);
  const tagline = planTagline(pkg.name, pkg.description);
  const currencies = pkg.prices ?? [];
  const purchase = summary.purchase;
  const startsOn = purchase?.kind === "renew" ? formatDate(purchase.startsAt) : null;
  // Feature limits run per the package's own period.
  const featurePeriod = listed ? intervalLabel(listed.billingInterval, listed.billingIntervalCount ?? 1, listed.durationDays) : periodLabel(pkg.durationDays);
  const features = [
    ...(pkg.features ?? []),
    ...(listed?.planFeatures ?? [])
      .filter((f) => f.enabled && typeof f.limit === "number")
      // "300 quizzes per month (up to 15 a day)", worded as /pricing words them.
      .map((f) => (isLimitKey(f.featureKey) ? limitLine(f.featureKey, f.limit, f.dailyLimit, featurePeriod) : `${f.limit} ${f.featureKey.replace(/_/g, " ")} / ${featurePeriod}`)),
  ];

  return (
    <CheckoutColumn wide>
      <BackLink href={backHref}>{backLabel(backHref)}</BackLink>

      <div className="mt-[clamp(1.25rem,3vw,2.5rem)] grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0">
          <MonoLabel className="text-ink-soft">Checkout</MonoLabel>
          <h1 className="mt-3 text-[clamp(2rem,5vw,2.875rem)] font-medium leading-[1.05] tracking-[-0.035em] text-ink text-balance">
            {purchase?.kind === "renew" ? `Renew ${pkg.name}` : purchase?.kind === "upgrade" ? `Upgrade to ${pkg.name}` : `Get ${pkg.name}`}
          </h1>
          {tagline ? <p className="mt-4 max-w-[30rem] text-lede text-ink-soft text-pretty">{tagline}</p> : null}
        </div>

        <section
          aria-labelledby="order-summary-title"
          className="min-w-0 rounded-xl border border-line-strong bg-card p-5 shadow-[0_1px_2px_rgba(26,24,21,0.04)] sm:p-7 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="order-summary-title" className="text-title font-medium text-ink">
              {pkg.name}
            </h2>
            {currencies.length > 1 && (
              <div className="inline-flex rounded-lg border border-line-control p-0.5 text-xs" role="radiogroup" aria-label="Currency">
                {currencies.map((p) => {
                  const active = p.currency === summary.breakdown.currency;
                  return (
                    <button
                      key={p.currency}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      disabled={busy}
                      onClick={() => chooseCurrency(p.currency)}
                      className={cn(
                        "min-h-9 rounded-md px-3 transition-colors",
                        active ? "bg-ink text-[#faf9f6]" : "text-ink-soft hover:text-ink",
                      )}
                    >
                      {p.currency}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
            {priced.was && appliedCoupon ? (
              <>
                <span className="text-[1.375rem] leading-none tracking-[-0.03em] text-ink-muted line-through tabular-nums">
                  <span className="sr-only">Was </span>
                  {priced.was}
                </span>
                <span aria-hidden className="text-ink-muted">→</span>
                <span className="text-[1.875rem] font-medium leading-none tracking-[-0.035em] text-ink tabular-nums">
                  <span className="sr-only">now </span>
                  {priced.now}
                </span>
              </>
            ) : (
              <span className="text-[1.875rem] font-medium leading-none tracking-[-0.035em] text-ink tabular-nums">{price}</span>
            )}
            <span className="text-small text-ink-soft">/{period}</span>
          </p>

          <dl className="mt-6 flex flex-col gap-3 border-t border-line pt-5 text-[14.5px]">
            <div className="flex justify-between gap-4">
              <dt className="text-ink-soft">{pkg.name}, 1 {period}</dt>
              <dd className="shrink-0 tabular-nums text-ink">{price}</dd>
            </div>
            {discount > 0 && appliedCoupon ? (
              <div className="flex justify-between gap-4">
                <dt className="text-ink-soft">{appliedCoupon.label}</dt>
                <dd className="shrink-0 tabular-nums text-ink">−{formatAmount(discount, breakdown.currency)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-4">
              <dt className="text-ink-soft">Starts</dt>
              <dd className="text-ink">{startsOn ? `${startsOn}, when your plan ends` : "Today"}</dd>
            </div>
          </dl>

          <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-line pt-5">
            <span className="font-medium text-ink">Due today</span>
            <span className="text-[1.375rem] font-medium tracking-[-0.02em] text-ink tabular-nums">{total}</span>
          </div>
          {breakdown.gstAmount > 0 ? (
            <p className="mt-1.5 text-right text-[13px] text-ink-muted">
              Includes {breakdown.gstPercent}% GST ({formatAmount(breakdown.gstAmount, breakdown.currency)})
            </p>
          ) : null}
          <p className="mt-1.5 text-right text-[13px] text-ink-muted">{priced.note}</p>

          <div className="mt-5 border-t border-line pt-4">
            <CouponField coupon={coupon} disabled={busy} initialCode={couponParam} />
          </div>

          {phase.kind === "ready" && phase.notice ? (
            <p
              role="alert"
              className="mt-5 rounded-lg border border-destructive/25 bg-destructive/[0.06] px-4 py-3 text-[14px] leading-[1.6] text-destructive"
            >
              {phase.notice}
            </p>
          ) : null}

          <Button
            onClick={pay}
            disabled={busy || couponChecking}
            aria-busy={busy || undefined}
            className="mt-6 h-12 w-full rounded-lg text-[15px] tracking-[-0.008em]"
          >
            {busy ? (
              <>
                <Loader2 className="animate-spin" aria-hidden />
                {phase.kind === "open" ? "Waiting for payment…" : freeOrder ? "Activating your plan…" : "Starting secure checkout…"}
              </>
            ) : freeOrder ? (
              `Get ${pkg?.name ?? "plan"} free`
            ) : (
              `Pay ${total}`
            )}
          </Button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[13px] text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> {freeOrder ? "No payment needed" : "Secured by Razorpay"}
          </p>
        </section>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          {features.length > 0 ? (
            <>
              <MonoLabel className="text-ink-soft">Included in {pkg.name}</MonoLabel>
              <ul className="mt-4 flex flex-col gap-3">
                {features.map((feature) => (
                  <li key={feature} className="flex gap-2.5 text-small text-[#3f3b34] before:text-ink before:content-['·']">
                    {feature}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <p className={cn("max-w-[30rem] text-[14px] leading-[1.65] text-ink-muted", features.length > 0 && "mt-8 border-t border-line pt-5")}>
            {total} today for one {period} of {pkg.name}
            {purchase?.kind === "upgrade" ? ", replacing your current plan from today" : ""}. This is a one-time payment:
            nothing is charged again unless you renew. By paying you agree to our{" "}
            <Link href="/terms" className="underline decoration-[#d4cfc4] underline-offset-[3px] hover:text-ink">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline decoration-[#d4cfc4] underline-offset-[3px] hover:text-ink">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </CheckoutColumn>
  );
}

export default function CheckoutPage() {
  return (
    <CheckoutFrame>
      <Suspense
        fallback={
          <CheckoutColumn wide>
            <div className="flex min-h-[50vh] items-center justify-center text-small text-ink-soft">Loading checkout…</div>
          </CheckoutColumn>
        }
      >
        <CheckoutPageInner />
      </Suspense>
    </CheckoutFrame>
  );
}
