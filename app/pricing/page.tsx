import type { Metadata } from "next";

import { SiteShell } from "@/components/site/site-shell";
import { Pricing } from "@/components/landing/pricing/Pricing";
import { Faq, FaqPointer } from "@/components/site/faq";
import { JsonLd } from "@/components/site/json-ld";
import { getPricingFaqs } from "@/lib/content";
import { getPublicPlans, paidPlans, priceForPeriod } from "@/lib/plans";
import { pageMetadata, pricingJsonLd } from "@/lib/seo";

// Plans are re-read from the API at most once an hour (lib/plans.ts).
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { plans } = await getPublicPlans();
  const paid = paidPlans(plans)
    .map((plan) => `${plan.name} ${priceForPeriod(plan)}`)
    .join(", ");
  return pageMetadata({
    title: "Pricing",
    description: `Socrate pricing in INR. Start free with no card${paid ? `, or choose ${paid}` : ""}. Prices include taxes; plans don't auto-renew.`,
    path: "/pricing",
  });
}

export default async function PricingPage() {
  const { plans } = await getPublicPlans();
  const faqs = getPricingFaqs(plans);

  return (
    <SiteShell>
      <JsonLd data={pricingJsonLd(plans, faqs)} />
      <Pricing plans={plans} />
      <Faq items={faqs} title="Pricing questions" description="Plans, payments and renewing." />
      <FaqPointer text="More questions about uploads, privacy or your account?" />
    </SiteShell>
  );
}
