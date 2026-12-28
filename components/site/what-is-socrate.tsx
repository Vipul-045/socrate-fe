import { ArrowLinks, Container, MonoLabel, Section, TextLink } from "@/components/site/primitives";
import { Reveal } from "@/components/motion/reveal";
import { homeLinks } from "@/lib/home-links";
import { UPLOADS, UPLOADS_IN_PROGRESS } from "@/lib/uploads";
import { SITE } from "@/site.config";

/**
 * A short, plain answer to "what is Socrate?" — the brand line word for
 * word, so the passage search engines and AI systems quote is the one we
 * wrote.
 */
export function WhatIsSocrate() {
  return (
    <Section id="what-is-socrate" rule aria-labelledby="what-is-socrate-title" className="scroll-mt-20">
      <Container>
        <Reveal className="grid gap-[clamp(1.25rem,3vw,2rem)] lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <MonoLabel className="mb-[clamp(1rem,2vw,1.25rem)]">In one paragraph</MonoLabel>
            <h2 id="what-is-socrate-title" className="text-h2 text-balance">
              What is Socrate?
            </h2>
          </div>
          <div className="flex min-w-0 flex-col gap-4 text-base leading-[1.7] text-pretty text-ink-soft lg:col-span-6 lg:col-start-7">
            <p className="text-lede text-ink">{SITE.brandLine}</p>
            <p>
              AI-powered answers are one part of it: explanations start from
              your own document. If your document doesn&apos;t cover it, Socrate
              says so and labels any general explanation it adds. Today Socrate
              works with {UPLOADS}; {UPLOADS_IN_PROGRESS}.{" "}
              <TextLink href="/features">See every feature</TextLink>{" "}
              or <TextLink href="/pricing">compare plans</TextLink>.
            </p>
            <ArrowLinks links={homeLinks("whatIsSocrate")} className="-mt-1" />
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
