// Unit tests for the checkout's coupon wording and price lines.
// Run: npm test (node --test; Node strips the types itself).

import { test } from "node:test";
import assert from "node:assert/strict";

import { couponRefusalCopy, priceCopy } from "./coupon-copy.ts";

const inr = (paise: number) => `₹${paise % 100 ? (paise / 100).toFixed(2) : paise / 100}`;

test("fully redeemed, already used, not eligible and expired each say what happened and what to do", () => {
  assert.match(couponRefusalCopy("limit_reached", "This coupon has been fully redeemed."), /fully redeemed\. Remove it to continue at the regular price/);
  assert.match(couponRefusalCopy("already_used", "You've already used this coupon."), /already used this coupon on your account/);
  assert.match(couponRefusalCopy("first_time_only", "This coupon is only for first-time subscribers."), /only for new customers/);
  assert.match(couponRefusalCopy("expired", "This coupon has expired."), /^This coupon has expired\. Remove it/);
});

test("refusals with specifics keep the backend's words", () => {
  assert.equal(couponRefusalCopy("min_order", "This coupon needs an order of at least ₹200."), "This coupon needs an order of at least ₹200.");
  assert.equal(couponRefusalCopy("not_started", "This coupon can be used from 14 Dec 2026, 6:00 pm IST."), "This coupon can be used from 14 Dec 2026, 6:00 pm IST.");
  assert.match(couponRefusalCopy("unavailable", "This coupon can't be applied right now. Remove it to continue at the regular price."), /can't be applied right now/);
});

test("no reason (an older backend) falls back to its message, then a generic line", () => {
  assert.equal(couponRefusalCopy(undefined, "Nope."), "Nope.");
  assert.equal(couponRefusalCopy(null, ""), "That coupon code isn't valid.");
  assert.match(couponRefusalCopy("plan", null), /doesn't apply to this plan/);
});

test("a free order reads ₹399 → ₹0 and says no payment is needed", () => {
  const p = priceCopy({ baseAmount: 39900, discountAmount: 39900, totalAmount: 0, currency: "INR" }, inr);
  assert.deepEqual([p.was, p.now, p.free], ["₹399", "₹0", true]);
  assert.match(p.note, /No payment needed/);
});

test("a partial discount strikes the old price; no coupon shows the price alone", () => {
  const off = priceCopy({ baseAmount: 39900, discountAmount: 7980, totalAmount: 31920, currency: "INR" }, inr);
  assert.deepEqual([off.was, off.now, off.free], ["₹399", "₹319.20", false]);
  assert.match(off.note, /^One-time payment/);
  const none = priceCopy({ baseAmount: 39900, discountAmount: 0, totalAmount: 39900, currency: "INR" }, inr);
  assert.deepEqual([none.was, none.now, none.free], [null, "₹399", false]);
});
