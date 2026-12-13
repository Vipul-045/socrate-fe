"use client";

import { useEffect, useRef, useState } from "react";

import { api } from "@/lib/Api";
import {
  LAUNCH_SPOTS_ENDPOINT,
  LAUNCH_SPOTS_POLL_MS,
  launchSeats,
  launchSpotsCopy,
  readLaunchSpots,
  type LaunchSpots as Spots,
} from "@/lib/launch-spots";
import { cn } from "@/lib/utils";

/* ─── Launch spots on the Pro card ───
   An ink offer panel between Pro's price and its button: "100% off", who
   it's for, and one seat per spot, filled as they're claimed. Read from the
   backend on load and every 30 s while the tab is visible. Until the first
   answer, a skeleton panel of the same size holds the space; an answer
   that's off, full, ended, invalid or an error renders nothing at all (the
   margins live on this block, so no gap is left either).

   Every row has a fixed height, so the skeleton, the panel and its updates
   never move what's below. */

type View = { status: "loading" } | { status: "hidden" } | { status: "shown"; spots: Spots };

/** The button's text colour: the panel's cream. */
const CREAM = "#faf9f6";
const STAGGER_MS = 15;

const panel = cn(
  "rounded-2xl bg-ink p-5 text-[#faf9f6] min-[400px]:p-6",
  // 1px inner border, cream at 10%.
  "shadow-[inset_0_0_0_1px_rgb(250_249_246/0.1)]",
);
// Ink lifting to the site's warm hover ink (#33302a) in the top-right corner.
const panelGlow = { backgroundImage: "radial-gradient(120% 90% at 100% 0%, rgb(51 48 42 / 0.95) 0%, rgb(26 24 21 / 0) 62%)" };

const rows = {
  top: "flex h-6 items-center justify-between gap-3",
  headline: "mt-5 h-[42px] min-[400px]:h-[53px]",
  subline: "mt-3 h-[2.9em] text-base leading-[1.45] min-[400px]:text-[17px]",
  seats: "mt-6 grid grid-flow-col grid-rows-2 gap-[3px]",
  footer: "mt-4 flex h-5 items-center justify-between gap-1.5 text-sm leading-5",
};
const eyebrow = "font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.14em]";

export function LaunchSpots({ className }: { className?: string }) {
  const [view, setView] = useState<View>({ status: "loading" });

  useEffect(() => {
    let controller: AbortController | null = null;
    let timer: number | undefined;
    let lastRead = 0;
    let stopped = false;

    const schedule = (delay: number) => {
      window.clearTimeout(timer);
      if (!stopped && document.visibilityState === "visible") {
        timer = window.setTimeout(load, Math.max(0, delay));
      }
    };

    async function load() {
      controller?.abort();
      const own = new AbortController();
      controller = own;
      lastRead = Date.now();
      try {
        const body = await api.get<unknown>(LAUNCH_SPOTS_ENDPOINT, { signal: own.signal, cache: "no-store" });
        if (own.signal.aborted) return;
        const spots = readLaunchSpots(body);
        setView(spots ? { status: "shown", spots } : { status: "hidden" });
      } catch {
        if (own.signal.aborted) return;
        setView({ status: "hidden" });
      }
      schedule(LAUNCH_SPOTS_POLL_MS);
    }

    // Paused while the tab is hidden; on return, read now if the last
    // answer is 30 s old, otherwise when it will be.
    const onVisibility = () => {
      if (document.visibilityState === "visible") schedule(lastRead + LAUNCH_SPOTS_POLL_MS - Date.now());
      else window.clearTimeout(timer);
    };

    void load();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      controller?.abort();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  if (view.status === "hidden") return null;
  if (view.status === "loading") return <Skeleton className={className} />;
  return <OfferPanel className={className} spots={view.spots} />;
}

function OfferPanel({ spots, className }: { spots: Spots; className?: string }) {
  const copy = launchSpotsCopy(spots);

  return (
    <div className={cn(panel, className)} style={panelGlow} data-testid="launch-spots">
      {/* Read once, politely, whenever the numbers change. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {copy.announcement}
      </p>

      <div className={rows.top} aria-hidden="true">
        <span className={cn(eyebrow, "text-[#faf9f6]/60")}>{copy.label}</span>
        <span
          className={cn(
            eyebrow,
            "inline-flex h-6 shrink-0 items-center rounded-full border border-[#faf9f6]/20 px-2.5 tabular-nums tracking-[0.1em]",
          )}
        >
          {copy.left}
        </span>
      </div>

      <div className={rows.headline}>
        <p className="font-sans text-[44px] font-medium leading-[0.95] tracking-[-0.03em] min-[400px]:text-[56px]">
          {copy.headline[0]} <span className="text-[#faf9f6]/70">{copy.headline[1]}</span>
        </p>
      </div>

      <p className={cn(rows.subline, "text-[#faf9f6]/75")}>
        <span className="block">{copy.subline[0]}</span>
        <span className="block">{copy.subline[1]}</span>
      </p>

      <Seats spots={spots} label={copy.claimed} />

      <div className={rows.footer} aria-hidden="true">
        <span className="min-w-0 truncate tabular-nums text-[#faf9f6]/60">{copy.claimed}</span>
        {copy.urgency ? (
          <span className="flex shrink-0 items-center gap-1.5 font-medium">
            <span className="size-1.5 rounded-full bg-[#faf9f6] motion-safe:animate-pulse" />
            {copy.urgency}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/**
 * One seat per spot, two rows, filling column by column so the claimed
 * share reads left to right. The first time the panel is on screen the
 * claimed seats fill in turn, 15 ms apart; after that, and always under
 * prefers-reduced-motion, they simply show their state.
 */
function Seats({ spots, label }: { spots: Spots; label: string }) {
  const { total, filled } = launchSeats(spots);
  const ref = useRef<HTMLDivElement>(null);
  // Only ever rendered in the browser (after the first answer), so this can
  // read the preference up front: reduced motion starts filled, no frame at 15%.
  const [revealed, setRevealed] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined",
  );
  const [staggering, setStaggering] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (revealed || !el) {
      setRevealed(true);
      return;
    }
    let done: number | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setStaggering(true);
        setRevealed(true);
        // Later changes (a poll) shouldn't wait behind the opening stagger.
        done = window.setTimeout(() => setStaggering(false), total * STAGGER_MS + 400);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(done);
    };
    // Once per panel: the opening fill doesn't replay on each poll.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label="Launch offer spots claimed"
      aria-valuemin={0}
      aria-valuemax={spots.cap}
      aria-valuenow={spots.claimed}
      aria-valuetext={label}
      className={rows.seats}
      style={{ gridTemplateColumns: `repeat(${Math.ceil(total / 2)}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: total }, (_, i) => {
        const on = revealed && i < filled;
        return (
          <div
            key={i}
            aria-hidden="true"
            className="h-[3px] rounded-[1px] motion-safe:transition-[background-color] motion-safe:duration-300 motion-safe:ease-calm"
            style={{
              backgroundColor: on ? CREAM : "rgb(250 249 246 / 0.15)",
              transitionDelay: staggering && on ? `${i * STAGGER_MS}ms` : undefined,
            }}
          />
        );
      })}
    </div>
  );
}

function Skeleton({ className }: { className?: string }) {
  const bar = "rounded-sm bg-[#faf9f6]/10";
  return (
    <div className={cn(panel, className)} style={panelGlow} aria-hidden="true" data-testid="launch-spots-skeleton">
      <div className="animate-pulse motion-reduce:animate-none">
        <div className={rows.top}>
          <div className={cn(bar, "h-2.5 w-24")} />
          <div className="h-6 w-16 rounded-full border border-[#faf9f6]/10" />
        </div>
        <div className={cn(rows.headline, "flex items-center")}>
          <div className={cn(bar, "h-9 w-40 min-[400px]:h-11 min-[400px]:w-52")} />
        </div>
        <div className={cn(rows.subline, "flex flex-col justify-around")}>
          <div className={cn(bar, "h-3.5 w-44 max-w-full")} />
          <div className={cn(bar, "h-3.5 w-52 max-w-full")} />
        </div>
        <div className={cn(rows.seats, "grid-cols-1")}>
          <div className={cn(bar, "h-[3px] rounded-[1px]")} />
          <div className={cn(bar, "h-[3px] rounded-[1px]")} />
        </div>
        <div className={rows.footer}>
          <div className={cn(bar, "h-3 w-28")} />
          <div className={cn(bar, "h-3 w-20")} />
        </div>
      </div>
    </div>
  );
}
