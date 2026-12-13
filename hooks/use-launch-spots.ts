"use client";

import { useSyncExternalStore } from "react";

import { api } from "@/lib/Api";
import { LAUNCH_SPOTS_ENDPOINT, LAUNCH_SPOTS_POLL_MS, readLaunchSpots, type LaunchSpots } from "@/lib/launch-spots";

/* ─── The launch offer's counter, shared ───
   One store for the whole tab: the hero's pill and the Pro card's panel
   read the same answer (GET /api/offers/launch-free), so moving from the
   landing page to /pricing shows the numbers at once, with no second
   skeleton. While anything that shows it is mounted, it's re-read every
   30 s and only while the tab is visible; when the last one unmounts, the
   timer stops and any read in flight is aborted.

   "hidden": the offer is off, full, ended, invalid, or the read failed —
   whoever shows it renders nothing. */

export type LaunchSpotsView = { status: "loading" } | { status: "hidden" } | { status: "shown"; spots: LaunchSpots };

const LOADING: LaunchSpotsView = { status: "loading" };

let view: LaunchSpotsView = LOADING;
let lastRead = 0;
let controller: AbortController | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let active = false;
const listeners = new Set<() => void>();

function set(next: LaunchSpotsView) {
  // Same answer as before: no re-render.
  if (JSON.stringify(next) === JSON.stringify(view)) return;
  view = next;
  listeners.forEach((listener) => listener());
}

function schedule(delay: number) {
  clearTimeout(timer);
  if (active && document.visibilityState === "visible") timer = setTimeout(load, Math.max(0, delay));
}

async function load() {
  controller?.abort();
  const own = new AbortController();
  controller = own;
  lastRead = Date.now();
  try {
    const body = await api.get<unknown>(LAUNCH_SPOTS_ENDPOINT, { signal: own.signal, cache: "no-store" });
    if (own.signal.aborted) return;
    const spots = readLaunchSpots(body);
    set(spots ? { status: "shown", spots } : { status: "hidden" });
  } catch {
    if (own.signal.aborted) return;
    set({ status: "hidden" });
  }
  schedule(LAUNCH_SPOTS_POLL_MS);
}

// Paused while the tab is hidden; on return, read now if the last answer is
// 30 s old, otherwise when it will be.
function onVisibility() {
  if (document.visibilityState === "visible") schedule(lastRead + LAUNCH_SPOTS_POLL_MS - Date.now());
  else clearTimeout(timer);
}

function start() {
  active = true;
  document.addEventListener("visibilitychange", onVisibility);
  const age = Date.now() - lastRead;
  if (view.status === "loading" || age >= LAUNCH_SPOTS_POLL_MS) void load();
  else schedule(LAUNCH_SPOTS_POLL_MS - age);
}

function stop() {
  active = false;
  clearTimeout(timer);
  controller?.abort();
  controller = null;
  document.removeEventListener("visibilitychange", onVisibility);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) start();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stop();
  };
}

/** The offer's counter: loading until the first answer (and in the server render). */
export function useLaunchSpots(): LaunchSpotsView {
  return useSyncExternalStore(subscribe, () => view, () => LOADING);
}
