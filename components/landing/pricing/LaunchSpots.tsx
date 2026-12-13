"use client";

import { useEffect, useRef, useState } from "react";

import { useLaunchSpots } from "@/hooks/use-launch-spots";
import { launchCodeCopy, launchSeats, launchSpotsCopy, type LaunchSpots as Spots } from "@/lib/launch-spots";
import { cn } from "@/lib/utils";

/* ─── Launch spots on the Pro card ───
   An ink offer panel between Pro's price and its button: "100% off", who
   it's for, and one seat per spot, filled as they're claimed. Read through
   the shared store (hooks/use-launch-spots.ts): on load, then every 30 s
   while the tab is visible. Until the first answer, a skeleton the size of
   the panel without numbers holds the space. Without a counter from the
   backend (404, error, nothing usable) the panel shows the offer and its
   code, no numbers (lib/offers.ts); an answer that says off, full or ended
   renders nothing at all (the margins live on this block, so no gap is left
   either).

   Every row has a fixed height, so the skeleton, the panel and its updates
   never move what's below. */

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
  // Without numbers: one line ("Pro free for early users").
  sublineCode: "mt-3 h-[1.45em] text-base leading-[1.45] min-[400px]:text-[17px]",
  seats: "mt-6 grid grid-flow-col grid-rows-2 gap-[3px]",
  footer: "mt-4 flex h-5 items-center justify-between gap-1.5 text-sm leading-5",
  couponLabel: "mt-5 flex h-5 items-center text-sm leading-5",
  // The panel is 217px inside at its narrowest (lg): code and Copy are sized to fit it.
  coupon: "mt-2 flex h-11 gap-1.5",
};
const eyebrow = "font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.14em]";

export function LaunchSpots({ className, coupon }: { className?: string; /** A code to show, with Copy (SITE.launchOfferCoupon). */ coupon?: string }) {
  // Shared with the landing page's pill (hooks/use-launch-spots.ts).
  const view = useLaunchSpots();

  // The code goes with the panel: off, full or ended, neither is shown.
  if (view.status === "hidden") return null;
  // Sized as the panel without numbers: what shows while the backend has no
  // counter, so today's panel lands without moving the button.
  if (view.status === "loading") return coupon ? <Skeleton className={className} /> : null;
  // No counter from the backend (lib/offers.ts): the offer and its code, no numbers.
  if (view.status === "code") return coupon ? <CodePanel className={className} code={coupon} /> : null;
  return <OfferPanel className={className} spots={view.spots} coupon={coupon} />;
}

/** The offer without numbers: no seats, nothing left or claimed. */
function CodePanel({ code, className }: { code: string; className?: string }) {
  const copy = launchCodeCopy(code);
  return (
    <div className={cn(panel, className)} style={panelGlow} data-testid="launch-spots" data-mode="code">
      <div className={rows.top}>
        <span className={cn(eyebrow, "text-[#faf9f6]/60")}>{copy.eyebrow}</span>
      </div>

      <div className={rows.headline}>
        <p className="font-sans text-[44px] font-medium leading-[0.95] tracking-[-0.03em] min-[400px]:text-[56px]">
          {copy.headline[0]} <span className="text-[#faf9f6]/70">{copy.headline[1]}</span>
        </p>
      </div>

      <p className={cn(rows.sublineCode, "text-[#faf9f6]/75")}>{copy.subline}</p>

      <CouponTicket code={code} />
    </div>
  );
}

function OfferPanel({ spots, className, coupon }: { spots: Spots; className?: string; coupon?: string }) {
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

      {coupon ? <CouponTicket code={coupon} /> : null}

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

/** Copies `text`: the Clipboard API, else a hidden textarea and execCommand. */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Refused (permissions, an iframe): try the older way.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

const COPIED_MS = 2000;

/**
 * "Use code", the code on a dashed ticket, and Copy. Copied: the button says
 * so for 2 s, and it's announced. Where nothing can be copied, the code is
 * selected instead, for the reader to copy themselves.
 */
function CouponTicket({ code }: { code: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const ticket = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    const ok = await copyText(code);
    if (!ok && ticket.current) {
      const range = document.createRange();
      range.selectNodeContents(ticket.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    setState(ok ? "copied" : "failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), COPIED_MS);
  };

  return (
    <div data-testid="launch-coupon">
      <p className={cn(rows.couponLabel, "text-[#faf9f6]/75")}>Use code</p>
      <div className={rows.coupon}>
        <span
          ref={ticket}
          className="block min-w-0 flex-1 select-all truncate rounded-xl border border-dashed border-[#faf9f6]/60 px-2 text-center font-mono text-[13px] font-medium leading-[42px] tracking-[0.06em] text-[#faf9f6]"
        >
          {code}
        </span>
        <button
          type="button"
          onClick={() => void copy()}
          aria-label={`Copy code ${code}`}
          className="inline-flex h-11 w-[76px] shrink-0 items-center justify-center rounded-xl border border-[#faf9f6]/20 text-sm font-medium text-[#faf9f6] transition-colors hover:bg-[#faf9f6]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#faf9f6] focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
        >
          {state === "copied" ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <p className="sr-only" aria-live="polite" data-testid="launch-coupon-status">
        {state === "copied"
          ? `Copied ${code}.`
          : state === "failed"
            ? `Couldn't copy automatically. ${code} is selected: copy it with your keyboard.`
            : ""}
      </p>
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
        </div>
        <div className={cn(rows.headline, "flex items-center")}>
          <div className={cn(bar, "h-9 w-40 min-[400px]:h-11 min-[400px]:w-52")} />
        </div>
        <div className={cn(rows.sublineCode, "flex items-center")}>
          <div className={cn(bar, "h-3.5 w-48 max-w-full")} />
        </div>
        <div className={rows.couponLabel}>
          <div className={cn(bar, "h-3 w-16")} />
        </div>
        <div className={rows.coupon}>
          <div className="flex-1 rounded-xl border border-dashed border-[#faf9f6]/10" />
          <div className="w-[76px] rounded-xl border border-[#faf9f6]/10" />
        </div>
      </div>
    </div>
  );
}
