"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ApiError } from "@/lib/Api";
import { couponRefusalCopy } from "@/lib/coupon-copy";
import { validateOrderCoupon, type AppliedOrderCoupon, type OrderPriceBreakdown } from "@/lib/services";

/* The coupon on the checkout. The browser only ever holds a code, the label
   to show for it and the price the backend worked out with it: the backend
   checks the code again when the order is created — a code it refuses then
   is a 400, never an order at full price.

     const coupon = useOrderCoupon(planId, currency);
     <CouponField coupon={coupon} disabled={busy} />
     <Button disabled={busy || coupon.checking} onClick={pay}>…</Button>

     // in pay():
     try {
       await createRazorpayOrder(planId, coupon.applied?.code, currency);
     } catch (err) {
       const refusal = couponRefusal(err);
       if (refusal) return coupon.reject(refusal); // shown at the field
     }
*/

/** The backend's reason a code doesn't apply, or null if `err` is something else. */
export function couponRefusal(err: unknown): string | null {
  if (!(err instanceof ApiError) || err.status !== 400) return null;
  const body = err.body as { code?: string; reason?: string; message?: string } | null;
  if (body?.code !== "COUPON_INVALID") return null;
  // Worded by the backend's reason: fully redeemed, already used, not eligible, expired, …
  return couponRefusalCopy(body.reason, body.message);
}

function checkFailure(err: unknown): string {
  const refusal = couponRefusal(err);
  if (refusal) return refusal;
  if (err instanceof ApiError) {
    if (err.status === 401) return "Please sign in again to use a coupon.";
    if (err.status === 429) return "Too many tries in a short time. Please wait a few minutes and try again.";
    return "We couldn't check that code right now. Please try again in a moment.";
  }
  return "We couldn't reach Socrate. Check your connection and try again.";
}

/** An applied coupon, the price with it, and the package and currency it was checked for. */
type Applied = { coupon: AppliedOrderCoupon; breakdown: OrderPriceBreakdown; key: string };

export function useOrderCoupon(planId: string | null, currency: string | null) {
  const key = `${planId ?? ""}:${currency ?? ""}`;
  const [applied, setApplied] = useState<Applied | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const applyingRef = useRef(false);

  // Applied for another package or currency than the one now chosen: being
  // checked again (below). Until it settles the checkout must wait.
  const rechecking = applied !== null && applied.key !== key;

  useEffect(() => {
    if (!applied || applied.key === key || !planId) return;
    let cancelled = false;
    validateOrderCoupon(planId, applied.coupon.code, currency).then(
      (res) => {
        if (!cancelled) setApplied({ coupon: res.coupon, breakdown: res.breakdown, key });
      },
      (err) => {
        if (cancelled) return;
        setApplied(null);
        const refusal = couponRefusal(err);
        if (refusal) setError(refusal);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [applied, key, planId, currency]);

  const apply = useCallback(
    async (rawCode: string) => {
      const code = rawCode.trim();
      if (applyingRef.current || !planId) return;
      if (!code) {
        setError("Enter a coupon code.");
        return;
      }
      applyingRef.current = true;
      setApplying(true);
      setError(null);
      try {
        const res = await validateOrderCoupon(planId, code, currency);
        setApplied({ coupon: res.coupon, breakdown: res.breakdown, key });
      } catch (err) {
        setApplied(null);
        setError(checkFailure(err));
      } finally {
        applyingRef.current = false;
        setApplying(false);
      }
    },
    [planId, currency, key],
  );

  const remove = useCallback(() => {
    setApplied(null);
    setError(null);
  }, []);

  /** The backend refused the code when the order was created: show why, at the field. */
  const reject = useCallback((message: string) => {
    setApplied(null);
    setError(message);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const shown = useMemo(() => (applied && applied.key === key ? applied.coupon : null), [applied, key]);
  const breakdown = applied && applied.key === key ? applied.breakdown : null;

  return {
    applied: shown,
    /** The price with the coupon, as the backend worked it out. */
    breakdown,
    error,
    /** Applying, or re-checking after the package or currency changed: keep Pay disabled. */
    checking: applying || rechecking,
    applying,
    apply,
    remove,
    reject,
    clearError,
  };
}

export type CheckoutCoupon = ReturnType<typeof useOrderCoupon>;
