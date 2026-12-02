import { SiteShell } from "@/components/site/site-shell";
import { Hero } from "@/components/site/hero";
import { DemoVideo } from "@/components/site/demo-video";
import { Showcase } from "@/components/site/showcase";
import { HowItWorks } from "@/components/site/how-it-works";
import { WhoItsFor } from "@/components/site/who-its-for";
import { LatestPosts } from "@/components/site/latest-posts";
import { Faq } from "@/components/site/faq";
import { CtaBand } from "@/components/site/cta-band";
import { JsonLd } from "@/components/site/json-ld";
import { WhatIsSocrate } from "@/components/site/what-is-socrate";
import { getFaqs } from "@/lib/content";
import { freeTierNote, getPublicPlans } from "@/lib/plans";
import demoPoster from "@/public/videos/socrate-demo-poster.jpg";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  homeJsonLd,
  pageMetadata,
} from "@/lib/seo";

export const metadata = pageMetadata({
  title: { absolute: DEFAULT_TITLE },
  description: DEFAULT_DESCRIPTION,
  path: "/",
});

// The hero's free allowance, the FAQ and the offers read the plans.
export const revalidate = 3600;

export default async function HomePage() {
  const { plans } = await getPublicPlans();
  const featuredFaqs = getFaqs(plans).filter((faq) => faq.featured);

  return (
    <SiteShell>
      <JsonLd data={homeJsonLd(plans)} />
      <Hero freeNote={freeTierNote(plans)} />
      <DemoVideo
        src="/videos/brag.mp4"
        captions="/videos/brag.en.vtt"
        poster={demoPoster}
        posterAlt="Opening frame of the Socrate product demo: pages of lecture notes on cellular respiration"
        duration={57.6}
      />
      <Showcase />
      <HowItWorks />
      <WhoItsFor />
      <LatestPosts />
      <WhatIsSocrate />
      <Faq items={featuredFaqs} seeAll />
      <CtaBand
        variant="centered"
        lede="Upload a PDF and have your first explanation, quiz, and set of notes in minutes."
        secondary={{ label: "Compare plans and pricing", href: "/pricing" }}
        note="Free to start · No card required"
      />
    </SiteShell>
  );
}
