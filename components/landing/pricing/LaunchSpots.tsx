"use client";

import { useEffect, useState } from "react";

import { MonoLabel } from "@/components/site/primitives";
import { api } from "@/lib/Api";
import {
  LAUNCH_SPOTS_ENDPOINT,
  LAUNCH_SPOTS_POLL_MS,
  launchSpotsCopy,
  readLaunchSpots,
  type LaunchSpots as Spots,
} from "@/lib/launch-spots";
import { cn } from "@/lib/utils";

/* ─── Launch spots on the Pro card ───
   How many of the launch offer's free Pro spots are claimed, read from the
   backend on load and every 30 s while the tab is visible. Until the first
   answer, a skeleton of the same height holds the space; an answer that's
   off, full, ended, invalid or an error renders nothing at all (the margin
   lives on this block, so no gap is left either).

   Every row has a fixed height, so the skeleton, the counter and its
   updates never move what's below. */

type View = { status: "loading" } | { status: "hidden" } | { status: "shown"; spots: Spots };

const rows = {
  label: "flex h-4 items-center",
  headline: "mt-1 flex h-6 items-center",
  bar: "mt-3 h-1.5 overflow-hidden rounded-full bg-line-strong",
  count: "mt-2 flex h-5 items-center justify-between gap-3",
};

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

  if (view.status === "loading") {
    return (
      <div className={className} aria-hidden="true" data-testid="launch-spots-skeleton">
        <div className="animate-pulse motion-reduce:animate-none">
          <div className={rows.label}>
            <div className="h-2.5 w-24 rounded-sm bg-line-strong" />
          </div>
          <div className={rows.headline}>
            <div className="h-3.5 w-52 max-w-full rounded-sm bg-line-strong" />
          </div>
          <div className={rows.bar} />
          <div className={rows.count}>
            <div className="h-3 w-36 rounded-sm bg-line-strong" />
            <div className="h-3 w-12 rounded-sm bg-line-strong" />
          </div>
        </div>
      </div>
    );
  }

  const { cap, claimed } = view.spots;
  const copy = launchSpotsCopy(view.spots);

  return (
    <div className={className} data-testid="launch-spots">
      <div className={rows.label}>
        <MonoLabel as="span">{copy.label}</MonoLabel>
      </div>
      <p className={cn(rows.headline, "text-small font-medium leading-6 text-ink")}>{copy.headline}</p>
      <div
        role="progressbar"
        aria-label="Launch offer spots claimed"
        aria-valuemin={0}
        aria-valuemax={cap}
        aria-valuenow={claimed}
        aria-valuetext={copy.claimed}
        className={rows.bar}
      >
        <div
          className="h-full rounded-full bg-ink motion-safe:transition-[width] motion-safe:duration-700 motion-safe:ease-calm"
          style={{ width: `${copy.percent}%` }}
        />
      </div>
      <p aria-live="polite" aria-atomic="true" className={cn(rows.count, "text-xs leading-5 tabular-nums")}>
        <span className="min-w-0 truncate text-ink-soft">
          {copy.claimed}
          {copy.urgency ? <span className="font-medium text-ink"> · {copy.urgency}</span> : null}
        </span>
        <span className="shrink-0 font-medium text-ink">{copy.left}</span>
      </p>
    </div>
  );
}
