// lib/services.ts

import { api } from "./Api";
import type { RazorpayPaymentResponse } from "@/types/razorpay";

/* Packages are defined in the backend's admin console and sold with one-time
   Razorpay orders: one payment buys one period, renewed with another order.
   Razorpay holds no plans, and the browser never names a price. */

export type BillingInterval = "monthly" | "yearly" | "custom";

export interface PackagePrice {
  currency: string;
  /** Major units, e.g. 399 for ₹399. */
  price: number;
  /** The currency's subunits, e.g. 39900 paise — what is charged. */
  amount: number;
}

export interface PlanFeature {
  featureId?: string;
  featureKey: string;
  enabled: boolean;
  limit: number;
  /** At most this many a day, on top of `limit` (null or absent: no daily cap). */
  dailyLimit?: number | null;
}

export interface MemberPlan {
  _id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  durationDays: number;
  tokenLimit: number;
  dailyTokenLimit: number;
  planFeatures: PlanFeature[];
  isActive: boolean;
  slug?: string | null;
  /** Every currency the package is sold in on this server. */
  prices?: PackagePrice[];
  billingInterval?: BillingInterval;
  billingIntervalCount?: number;
  /** Marketing lines for the pricing page. */
  features?: string[];
  isPopular?: boolean;
  sortOrder?: number;
  tier?: number;
}

interface GetMemberPlansResponse {
  message: string;
  data: {
    PlanList: MemberPlan[];
  };
}

export function GetMemberPlans() {
  return api.get<GetMemberPlansResponse>("/MShip/plan");
}

export function grantFreePlan(planId: string) {
  return api.post("/Payment/grant-free-plan", { planId });
}

export interface OrderPriceBreakdown {
  baseAmount: number; // subunits — the package's price, all taxes included
  discountAmount?: number; // subunits — what a coupon takes off
  taxableAmount: number; // paise — for the invoice: baseAmount less the GST inside it
  gstAmount: number; // paise — the GST included in the price, never added to it
  gstPercent: number;
  gstInclusive: true;
  totalAmount: number; // paise — the amount actually charged, === baseAmount
  currency: string;
}

export interface OrderSummaryResponse {
  success: boolean;
  plan: {
    _id: string;
    name: string;
    slug?: string | null;
    description?: string;
    durationDays: number;
    billingInterval?: BillingInterval;
    billingIntervalCount?: number;
    features?: string[];
    prices?: PackagePrice[];
  };
  breakdown: OrderPriceBreakdown;
  /** The reader already has this plan (or a better one): paying would buy nothing now. */
  alreadySubscribed?: boolean;
  blockedReason?: "SAME_OR_HIGHER" | "ALREADY_RENEWED" | "AUTO_RENEWING" | null;
  /** Why, written for the reader, when alreadySubscribed. */
  message?: string | null;
  activeUntil?: string | null;
  /** What paying does: start now, upgrade now (replacing the current plan), or renew from startsAt. */
  purchase?: { kind: "start" | "upgrade" | "renew"; startsAt: string | null } | null;
}

// Pre-payment price for the checkout page: the plan's price, taxes included,
// is the total. Mirrors exactly what createOrder will charge — same backend
// util computes both, so these numbers never drift from what Razorpay bills.
export function getOrderSummary(planId: string, currency?: string | null) {
  const query = currency ? `?currency=${encodeURIComponent(currency)}` : "";
  return api.get<OrderSummaryResponse>(`/Payment/order-summary/${encodeURIComponent(planId)}${query}`);
}

export interface CreateOrderResponse {
  success: boolean;
  order: { id: string; amount: number; currency: string };
  /** Null for a free order: there's no payment window to open. */
  key_id: string | null;
  /** A coupon took the whole price off (one that allows it): no Razorpay,
   *  the plan granted at once. status "paid" once it's the reader's;
   *  "processing" if the grant is still finishing (ask the order's status). */
  free?: boolean;
  status?: "paid" | "processing";
  /** Free orders: the order's id, and the plan now the reader's. */
  orderId?: string;
  membership?: { plan: { id: string; name: string | null; slug: string | null }; startDate: string; endDate: string | null } | null;
  breakdown?: OrderPriceBreakdown;
  coupon?: AppliedOrderCoupon | null;
}

// Called straight from the browser (not via a Next route) so the backend's
// session cookie on its own domain goes along with the request. Only the plan
// is sent: the backend prices it, and hands back the same open order for a
// repeat request (double click, retry, second tab). 409 ALREADY_SUBSCRIBED
// when the reader already has it.
// A coupon travels as its code only; a code the backend refuses is a 400
// COUPON_INVALID, never an order at full price.
export function createRazorpayOrder(planId: string, couponCode?: string | null, currency?: string | null) {
  return api.post<CreateOrderResponse>("/Payment/create-order", {
    planId,
    ...(couponCode ? { couponCode } : {}),
    ...(currency ? { currency } : {}),
  });
}

export interface AppliedOrderCoupon {
  /** Normalised by the backend, e.g. "DIWALI30". */
  code: string;
  /** What the reader sees, e.g. "Diwali 30% off". */
  label: string;
  discountType?: "percentage" | "fixed";
  discountValue?: number;
  /** Subunits taken off. */
  discountAmount?: number;
}

export interface ValidateOrderCouponResponse {
  success: true;
  valid: true;
  coupon: AppliedOrderCoupon;
  breakdown: OrderPriceBreakdown;
  /** What create-order will charge, in subunits: 0 when free. */
  finalAmount?: number;
  /** Nothing to pay with this coupon: create-order grants the plan without a payment window. */
  free?: boolean;
}

// The checkout's Apply: what the code would take off this package now.
// Nothing is held; create-order checks it all again.
export function validateOrderCoupon(planId: string, couponCode: string, currency?: string | null) {
  return api.post<ValidateOrderCouponResponse>("/Payment/coupon/validate", {
    planId,
    couponCode,
    ...(currency ? { currency } : {}),
  });
}

// Backend recomputes the signature against its Order record, marks it paid
// and grants the membership. 400 VERIFICATION_FAILED proves nothing either
// way — the order's status (below) is asked next.
export function verifyRazorpayPayment(response: RazorpayPaymentResponse) {
  return api.post<{ success: boolean; status?: "paid"; message?: string }>("/Payment/verify-payment", {
    razorpay_order_id: response.razorpay_order_id,
    razorpay_payment_id: response.razorpay_payment_id,
    razorpay_signature: response.razorpay_signature,
  });
}
export type OrderStatus =
  /** No payment attempted yet. */
  | "created"
  /** A payment is with the bank (UPI awaiting approval, authorised, pending). */
  | "processing"
  | "paid"
  | "failed"
  /** Replaced by a newer checkout. */
  | "expired"
  /** Razorpay couldn't be asked just now — check again. */
  | "unknown";

export interface OrderStatusResponse {
  success: boolean;
  order: {
    id: string;
    status: OrderStatus;
    /** A code from lib/payment.ts' PaymentFailureCode when status is "failed". */
    failureReason?: string;
    planId: string;
    amount: number;
    currency: string;
  };
}

// The backend's answer, not the browser's: an unsettled order is checked
// with Razorpay itself, and a payment found there is granted on the spot.
export function getPaymentStatus(orderId: string) {
  return api.get<OrderStatusResponse>(`/Payment/order/${encodeURIComponent(orderId)}`);
}

/* ─── Packages ─── */

export interface PackagesResponse {
  success: boolean;
  /** Currencies this server charges in. */
  currencies: string[];
  packages: MemberPlan[];
}

/** Every package on sale, in the admin's order. No sign-in needed. */
export function getPackages() {
  return api.get<PackagesResponse>("/packages");
}

/* Recurring Razorpay subscriptions are no longer sold: packages are bought
   with the one-time orders above. Subscriptions customers already have keep
   renewing, and are managed in the app (Settings → Plan & billing). */
