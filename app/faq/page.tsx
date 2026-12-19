import { SiteShell } from "@/components/site/site-shell";
import { FaqList } from "@/components/site/faq";
import { CtaBand } from "@/components/site/cta-band";
import { JsonLd } from "@/components/site/json-ld";
import {
  Container,
  PageHeader,
  Section,
  TextLink,
} from "@/components/site/primitives";
import { getFaqs } from "@/lib/content";
import { getPublicPlans } from "@/lib/plans";
import { PAGE_TRAILS, faqJsonLd, pageMetadata } from "@/lib/seo";

// Answers that state a price or a limit read the plans (lib/plans.ts).
export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Frequently Asked Questions",
  description:
    "Answers about Socrate: file types, how accurate the AI is, privacy, mobile use, note exports, what each plan includes, paying, renewing and coupons.",
  path: "/faq",
});

/** The one full FAQ — and the only page that marks it up as FAQPage. */
export default async function FaqPage() {
  const { plans } = await getPublicPlans();
  const faqs = getFaqs(plans);

  return (
    <SiteShell>
      <JsonLd data={faqJsonLd(faqs)} />
      <Section>
        <Container>
          <PageHeader
            trail={PAGE_TRAILS.faq}
            title="Frequently asked questions"
            lede={
              <>
                Uploads, accuracy, privacy and billing. Can&apos;t find your
                answer? <TextLink href="/contact">Contact us</TextLink> and a
                real person will reply within 48 hours.
              </>
            }
          />
          <FaqList items={faqs} headingLevel="h2" className="max-w-[760px]" />
        </Container>
      </Section>
      <CtaBand />
    </SiteShell>
  );
}
