"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useLaunchSpots } from "@/hooks/use-launch-spots";
import { launchPillCopy, type LaunchSpots } from "@/lib/launch-spots";
import { cn } from "@/lib/utils";

/* ─── The launch offer, above the hero's eyebrow ───
   An ink pill in the Pro card's offer-panel finish (warm corner glow, 1px
   cream inner border), linking to Pro on /pricing. Numbers from the shared
   store (hooks/use-launch-spots.ts), the same read /pricing makes.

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
    <div
      className="flex items-start justify-center motion-safe:transition-[height] motion-safe:duration-300 motion-safe:ease-calm"
      style={{ height: off ? "var(--pill-room)" : "calc(2.5rem + 28px)" }}
      data-testid="launch-pill-slot"
    >
      {view.status === "shown" ? <Pill spots={view.spots} /> : null}
    </div>
  );
}

function Pill({ spots }: { spots: LaunchSpots }) {
  const copy = launchPillCopy(spots);
  // Fades in and rises 6px once the numbers are here (instant under reduced motion).
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <Link
      href="/pricing#pro"
      aria-label={copy.label}
      data-testid="launch-pill"
      style={glow}
      className={cn(
        "group inline-flex h-10 min-w-0 max-w-full items-center gap-3 rounded-full bg-ink py-1.5 pl-1.5 pr-4 text-[15px] leading-none text-[#faf9f6]",
        "shadow-[inset_0_0_0_1px_rgb(250_249_246/0.1)] hover:bg-ink-hover hover:shadow-[inset_0_0_0_1px_rgb(250_249_246/0.2)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
        "motion-safe:transition-[opacity,transform,background-color,box-shadow] motion-safe:duration-300 motion-safe:ease-calm",
        entered ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0",
      )}
    >
      <span className="shrink-0 rounded-full bg-[#faf9f6] px-2.5 py-1 font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.14em] text-ink">
        <span className="hidden sm:inline">{copy.tag}</span>
        <span className="sm:hidden">{copy.tagShort}</span>
      </span>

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

      <span aria-hidden="true" className="shrink-0 motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-0.5">
        →
      </span>
    </Link>
  );
}
