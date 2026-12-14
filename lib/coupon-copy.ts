// lib/coupon-copy.ts
//
// What the checkout says about a coupon: why one was refused, worded by the
// backend's reason (COUPON_INVALID carries `reason`), and how the price reads
// once one is applied ("₹399 → ₹0"). No imports, so lib/coupon-copy.test.mts
// runs under plain `node --test`.

/** The backend's reasons (services/coupons.ts CouponRefusal, plus "unavailable"). */
export type CouponRefusalReason =
  | "missing"
  | "unknown"
  | "inactive"
  | "wrong_mode"
  | "not_started"
  | "expired"
  | "billing_cycle"
  | "limit_reached"
  | "already_used"
  | "first_time_only"
  | "wrong_checkout"
  | "plan"
  | "min_order"
  | "no_discount"
  | "unavailable";

const AT_REGULAR_PRICE = "Remove it to continue at the regular price.";

/**
 * The line shown at the coupon field. The four a reader most often meets —
 * fully redeemed, already used, not eligible, expired — say what happened and
 * what to do; the rest keep the backend's own message, which names the
 * specifics (a minimum order, a start date).
 */
export function couponRefusalCopy(reason: string | null | undefined, message: string | null | undefined): string {
  switch (reason) {
    case "limit_reached":
      return `Sorry — this coupon has been fully redeemed. ${AT_REGULAR_PRICE}`;
    case "already_used":
      return `You've already used this coupon on your account. ${AT_REGULAR_PRICE}`;
    case "first_time_only":
      return `This coupon is only for new customers, and this account has had a paid plan before. ${AT_REGULAR_PRICE}`;
    case "plan":
    case "min_order":
    case "billing_cycle":
    case "wrong_checkout":
    case "no_discount":
      return message?.trim() || `This coupon doesn't apply to this plan. ${AT_REGULAR_PRICE}`;
    case "expired":
      return `This coupon has expired. ${AT_REGULAR_PRICE}`;
    default:
      return message?.trim() || "That coupon code isn't valid.";
  }
}

export interface PriceCopy {
  /** The price before the coupon, to strike through; null when nothing is off. */
  was: string | null;
  /** What's due now. */
  now: string;
  /** A coupon takes the whole price off: no payment. */
  free: boolean;
  /** The line under "Due today". */
  note: string;
}

/** How the summary reads: "₹399 → ₹0" once a coupon is on, and what kind of payment it is. */
export function priceCopy(
  breakdown: { baseAmount: number; totalAmount: number; discountAmount?: number; currency: string },
  format: (subunits: number, currency: string) => string,
): PriceCopy {
  const off = breakdown.discountAmount ?? 0;
  const free = off > 0 && breakdown.totalAmount === 0;
  return {
    was: off > 0 ? format(breakdown.baseAmount, breakdown.currency) : null,
    now: format(breakdown.totalAmount, breakdown.currency),
    free,
    note: free ? "Free with your coupon · No payment needed · Doesn't renew automatically" : "One-time payment · Doesn't renew automatically",
  };
}
