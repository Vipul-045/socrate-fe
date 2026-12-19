import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Container, MonoLabel } from "@/components/site/primitives";
import { HeroScrollFade } from "@/components/motion/hero-scroll-fade";
import { LaunchOfferPill } from "@/components/site/launch-offer-pill";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import {
  HERO_HEADLINE,
  HERO_NOTE,
  HERO_SUBHEAD,
  STUDY_PILLARS,
  STUDY_PILLARS_HEADING,
} from "@/lib/content";
import { cn } from "@/lib/utils";
// The real app, from the product demo (public/videos/Socrate-Product-Demo.mp4 at 0:40).
import appPreview from "@/public/images/socrate-app-preview.jpg";

const heroButton = "h-[50px] rounded-lg px-[26px] text-[15px] tracking-[-0.008em]";

/* The hero's vertical rhythm, on an 8px grid, set once here:
     --hero-top      nav → launch pill: 32px on phones, 64px on desktop
     (pill → eyebrow is the 28px the pill's slot keeps below it)
     --hero-h1       eyebrow → H1: 16px, the eyebrow belongs to the headline
     --hero-sub      H1 → subhead: 20–24px
     --hero-cta      subhead → buttons: 32–40px
     --hero-note     buttons → "Free to start": 12–16px
     --hero-preview  "Free to start" → product preview: 48–64px
   --pill-room is the height the pill's slot keeps when the offer is off
   (launch-offer-pill.tsx), so the eyebrow then sits that much lower. */
const rhythm = cn(
  "[--hero-top:clamp(2rem,6vw,4rem)] [--hero-h1:1rem] [--hero-sub:clamp(1.25rem,2vw,1.5rem)]",
  "[--hero-cta:clamp(2rem,3vw,2.5rem)] [--hero-note:clamp(0.75rem,1.2vw,1rem)] [--hero-preview:clamp(3rem,5vw,4rem)]",
  "[--pill-room:clamp(1rem,2.5vw,2.25rem)]",
);

/* First-paint entrance: CSS keyframes (tailwind.config.ts), so the server
   HTML shows itself without JavaScript, and only for readers who haven't
   asked for less motion. 6px over 280ms, 40ms apart, over by ~400ms.
   The buttons never animate: "Get started free" is there from first paint. */
const rise = "motion-safe:animate-hero-in";

export function Hero({ showStats = true }: { showStats?: boolean }) {
  return (
    <section
      id="top"
      className={cn(
        rhythm,
        "bg-paper pb-[clamp(3rem,6vw,4.5rem)] pt-[var(--hero-top)] [@media(max-height:500px)]:pt-8",
      )}
    >
      <Container>
        {/* The copy eases back as you scroll; the preview below stays put. */}
        <HeroScrollFade className="mx-auto max-w-[880px] text-center">
          <LaunchOfferPill />

          <MonoLabel className={cn(rise, "text-[0.75rem] tracking-[0.18em] text-balance text-ink-soft sm:text-[0.8125rem]")}>
            Built so nothing goes over your head
          </MonoLabel>

          {/* Two lines on desktop, three on phones; `balance` keeps a lone
              word off the last line. Below 400px the size eases down from
              40px so the narrowest phones still get three lines, not four. */}
          <h1
            className={cn(
              "motion-safe:animate-hero-in-solid [--rise-delay:40ms]",
              "mx-auto mt-[var(--hero-h1)] max-w-[21ch] text-[clamp(2rem,10vw,2.5rem)] font-medium leading-[1.05] tracking-[-0.02em] text-balance text-ink sm:text-[clamp(2.5rem,5vw+0.5rem,4.25rem)]",
            )}
          >
            {HERO_HEADLINE}
          </h1>

          {/* One sentence, two lines on desktop (about 74 characters a line). */}
          <p
            className={cn(
              rise,
              "mx-auto mt-[var(--hero-sub)] max-w-[44rem] text-[1.125rem] leading-[1.5] tracking-[-0.008em] text-pretty text-ink-soft [--rise-delay:80ms]",
            )}
          >
            {HERO_SUBHEAD}
          </p>

          <div className="mt-[var(--hero-cta)] flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center sm:gap-3">
            <Button size="lg" className={heroButton} asChild>
              <Link href="/login?mode=signup">
                Get started free
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <Button size="lg" variant="ghost" className={cn(heroButton, "px-[20px] text-ink")} asChild>
              <a href="#demo">
                <Play className="fill-current" aria-hidden />
                Watch the demo
              </a>
            </Button>
          </div>

          <p className={cn(rise, "mt-[var(--hero-note)] text-[0.8125rem] tracking-[0.01em] text-ink-muted [--rise-delay:120ms]")}>
            {HERO_NOTE}
          </p>
        </HeroScrollFade>

        {/* The real app: a lecture PDF beside the notes made from it.
            width/height come from the import, so the space is held before
            it loads (no layout shift). */}
        <div className="mx-auto mt-[var(--hero-preview)] max-w-[1040px] overflow-hidden rounded-well border border-line motion-safe:animate-hero-in-solid [--rise-delay:120ms]">
          <Image
            src={appPreview}
            alt="Socrate showing a lecture PDF on cellular respiration beside study notes made from it"
            preload
            fetchPriority="high"
            sizes="(min-width: 1160px) 1040px, calc(100vw - 2.5rem)"
            className="block h-auto w-full"
          />
        </div>

        {showStats ? (
          <div className="mt-[clamp(3.5rem,7vw,5.5rem)]">
            <h2 className="mb-[clamp(1.5rem,3vw,2.25rem)] text-center text-[clamp(1.25rem,2.2vw,1.5rem)] font-medium tracking-[-0.025em] text-balance text-ink">
              {STUDY_PILLARS_HEADING}
            </h2>
            <RevealGroup as="ul" className="grid border-t border-line sm:grid-cols-3">
              {STUDY_PILLARS.map((pillar, i) => (
                <RevealItem
                  as="li"
                  key={pillar.title}
                  className={cn(
                    "px-[clamp(1.125rem,2.5vw,2rem)] py-[clamp(1.5rem,3vw,2rem)] text-center",
                    i > 0 && "border-t border-line sm:border-l sm:border-t-0",
                  )}
                >
                  <MonoLabel as="span" className="text-xs tracking-[0.1em] text-ink-faint">
                    {String(i + 1).padStart(2, "0")}
                  </MonoLabel>
                  <h3 className="mt-2.5 text-[clamp(1.375rem,2.4vw,1.75rem)] font-medium tracking-[-0.03em] text-ink">
                    {pillar.title}
                  </h3>
                  <p className="mx-auto mt-2 max-w-[30ch] text-small text-pretty text-ink-soft">
                    {pillar.description}
                  </p>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        ) : null}
      </Container>
    </section>
  );
}
