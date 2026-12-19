// lib/offers.ts
//
// The launch offer's switch, for the site.
//
//   true   The offer shows: the hero's pill and the Pro card's panel on
//          /pricing, with the code (SITE.launchOfferCoupon). With the
//          backend's live counter (GET /api/offers/launch-free) when it
//          answers; without any numbers when it can't be reached or doesn't
//          have the endpoint (404, error) — and the counter takes over by
//          itself once it answers. An answer that says the offer is off,
//          full or ended still hides it.
//   false  No offer anywhere: nothing shown, nothing fetched, no code.

import { SITE } from "@/site.config";

export const LAUNCH_OFFER_ENABLED: boolean = true;

/** The code shown with the offer and carried into checkout. */
export const LAUNCH_OFFER_CODE = SITE.launchOfferCoupon;
