"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useLaunchSpots } from "@/hooks/use-launch-spots";
import { launchCodeCopy, launchPillCopy, type LaunchSpots } from "@/lib/launch-spots";
import { LAUNCH_OFFER_CODE } from "@/lib/offers";
import { cn } from "@/lib/utils";

/* ─── The launch offer, above the hero's eyebrow ───
   An ink pill in the Pro card's offer-panel finish (warm corner glow, 1px
   cream inner border), linking to Pro on /pricing. Numbers from the shared
   store (hooks/use-launch-spots.ts), the same read /pricing makes; without
   a counter from the backend, the offer and its code alone (lib/offers.ts).

   Space: the server paints an invisible slot of the pill's height plus the
   28px below it, so the hero doesn't move when the pill arrives. The hero's
   top padding gives up --pill-room for it (hero.tsx), and an offer that turns
   out to be off collapses the slot back to exactly that: the hero then sits
   where it did before the pill existed, the last stretch eased over 300 ms. */

const glow = { backgroundImage: "radial-gradient(120% 140% at 100% 0%, rgb(51 48 42 / 0.95) 0%, rgb(26 24 21 / 0) 62%)" };

export function LaunchOfferPill() {
  const view = useLaunchSpots();
  const off = view.status === "hidden";

  return (
    // --pill-h: the pill's height, 44px under 768px (a full touch target), 40px above.
    <div
      className="flex items-start justify-center [--pill-h:2.75rem] motion-safe:transition-[height] motion-safe:duration-300 motion-safe:ease-calm md:[--pill-h:2.5rem]"
      style={{ height: off ? "var(--pill-room)" : "calc(var(--pill-h) + 28px)" }}
      data-testid="launch-pill-slot"
    >
      {view.status === "shown" ? <Pill spots={view.spots} /> : view.status === "code" ? <CodePill code={LAUNCH_OFFER_CODE} /> : null}
    </div>
  );
}

/** Fades in and rises 6px once the answer is here (instant under reduced motion). */
function useEntered() {
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return entered;
}

const pillClass = (entered: boolean) =>
  cn(
    "group inline-flex h-[var(--pill-h)] min-w-0 max-w-full items-center gap-3 rounded-full bg-ink py-1.5 pl-1.5 pr-4 text-[15px] leading-none text-[#faf9f6]",
    "shadow-[inset_0_0_0_1px_rgb(250_249_246/0.1)] hover:bg-ink-hover hover:shadow-[inset_0_0_0_1px_rgb(250_249_246/0.2)]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
    "motion-safe:transition-[opacity,transform,background-color,box-shadow] motion-safe:duration-300 motion-safe:ease-calm",
    entered ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0",
  );

function Tag({ long, short }: { long: string; short: string }) {
  return (
    <span className="shrink-0 rounded-full bg-[#faf9f6] px-2.5 py-1 font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.14em] text-ink">
      <span className="hidden sm:inline">{long}</span>
      <span className="sm:hidden">{short}</span>
    </span>
  );
}

const Arrow = () => (
  <span aria-hidden="true" className="shrink-0 motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-0.5">
    →
  </span>
);

/** No counter from the backend (lib/offers.ts): the offer and its code, no numbers. */
function CodePill({ code }: { code: string }) {
  const copy = launchCodeCopy(code);
  const entered = useEntered();
  return (
    <Link href="/pricing#pro" aria-label={copy.label} data-testid="launch-pill" data-mode="code" style={glow} className={pillClass(entered)}>
      <Tag long={copy.tag} short={copy.tagShort} />
      <span className="hidden whitespace-nowrap sm:inline">{copy.text}</span>
      <span className="min-w-0 truncate sm:hidden">{copy.textShort}</span>
      <Arrow />
    </Link>
  );
}

function Pill({ spots }: { spots: LaunchSpots }) {
  const copy = launchPillCopy(spots);
  const entered = useEntered();

  return (
    <Link href="/pricing#pro" aria-label={copy.label} data-testid="launch-pill" style={glow} className={pillClass(entered)}>
      <Tag long={copy.tag} short={copy.tagShort} />

      <span className="hidden whitespace-nowrap sm:inline">{copy.text}</span>
      <span className="min-w-0 truncate sm:hidden">{copy.textShort}</span>

      <span aria-hidden="true" className="hidden h-4 w-px shrink-0 bg-[#faf9f6]/20 sm:block" />

      <span aria-hidden="true" className="hidden shrink-0 items-center gap-2 sm:flex">
        <span className="flex gap-0.5">
          {Array.from({ length: copy.meter.total }, (_, i) => (
            <span
              key={i}
              className={cn("h-[3px] w-1.5 rounded-[1px]", i < copy.meter.filled ? "bg-[#faf9f6]" : "bg-[#faf9f6]/20")}
            />
          ))}
        </span>
        {copy.urgent ? <span className="size-1.5 rounded-full bg-[#faf9f6] motion-safe:animate-pulse" data-testid="launch-pill-dot" /> : null}
        <span className="whitespace-nowrap tabular-nums text-[#faf9f6]/70">{copy.left}</span>
      </span>

      <Arrow />
    </Link>
  );
}
