"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { useUser } from "@/components/provider/authoprovider";
import { useEnterApp } from "@/hooks/use-enter-app";
import { api, ApiError } from "@/lib/Api";
import {
  fetchOffer,
  OFFER_PARAM,
  OFFER_POLL_MS,
  readClaimAnswer,
  REASON_COPY,
  type ClaimAnswer,
  type OfferClaim,
  type OfferState,
  type ReaderOffer,
} from "@/lib/launch-offer";
import { formatINR, periodText } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { PlanAction } from "./pricing-client";

/* ─── The launch offer on the Pro card ───
   Free Pro for the first 50 students, with a live counter. The server
   renders it from the counter as of the page's last rebuild (≤ 30 s old);
   the browser re-reads it on load, every 45 s while the tab is visible, and
   with the reader's session — which adds whether they can claim it.

   Only numbers the backend vouched for are shown: if a read fails, the
   offer is hidden and Pro shows its usual price. A claim never leads to a
   payment: if the spots ran out meanwhile the card says so and goes back to
   ₹399, and paying stays a separate, deliberate step. */

type Phase = "ready" | "loading" | "error";

type Notice = { tone: "info" | "error"; text: string } | null;

interface OfferContextValue {
  /** The counter to show, or null: no offer on screen. */
  state: OfferState | null;
  phase: Phase;
  reader: ReaderOffer | null;
  readerLoading: boolean;
  claim: OfferClaim | null;
  claiming: boolean;
  notice: Notice;
  startClaim: () => void;
}

const OfferContext = createContext<OfferContextValue | null>(null);

export function useLaunchOffer() {
  return useContext(OfferContext);
}

const CLAIM_RETURN = `/pricing?offer=${OFFER_PARAM}&claim=1`;

export function LaunchOfferProvider({ initial, children }: { initial: OfferState | null; children: ReactNode }) {
  const { userInfo, isLoading: sessionLoading, refresh } = useUser();
  const router = useRouter();
  const [state, setState] = useState<OfferState | null>(initial);
  // No server answer: the slot waits (skeleton) for the browser's.
  const [phase, setPhase] = useState<Phase>(initial ? "ready" : "loading");
  const [reader, setReader] = useState<ReaderOffer | null>(null);
  const [readerFor, setReaderFor] = useState<string | null>(null);
  const [claim, setClaim] = useState<OfferClaim | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const lastRead = useRef(0);
  const busy = useRef(false);
  const autoClaimed = useRef(false);
  const signedInAs = userInfo?.email ?? null;

  const load = useCallback(async () => {
    try {
      const { state: next, reader: who } = await fetchOffer();
      lastRead.current = Date.now();
      setState(next);
      setPhase("ready");
      setReader(who);
      setReaderFor(who ? signedInAs : null);
      if (who?.claim?.status === "claimed") setClaim(who.claim);
    } catch {
      // Never a number we can't vouch for: no offer on screen.
      setState(null);
      setPhase("error");
    }
  }, [signedInAs]);

  // On load, again whenever who's signed in changes, and every
  // OFFER_POLL_MS while the tab is visible.
  useEffect(() => {
    if (sessionLoading) return;
    void load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, OFFER_POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - lastRead.current > OFFER_POLL_MS / 2) void load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load, sessionLoading]);

  const settleAnswer = useCallback(
    (answer: ClaimAnswer) => {
      if (answer.state) setState(answer.state);
      if (answer.ok && answer.claim) {
        setClaim(answer.claim);
        setNotice(null);
        void refresh({ quiet: true });
        return;
      }
      switch (answer.code) {
        case "OFFER_FULL":
          setNotice({ tone: "info", text: "All the free spots were claimed just now. Pro is available at the usual price — you haven't been charged." });
          if (!answer.state) setState((s) => (s ? { ...s, enabled: false, remaining: 0, claimed: s.cap } : s));
          break;
        case "OFFER_ENDED":
          setNotice({ tone: "info", text: answer.message ?? "The launch offer has ended. Pro is available at the usual price." });
          if (!answer.state) setState((s) => (s ? { ...s, enabled: false } : s));
          break;
        case "NOT_ELIGIBLE":
        case "ALREADY_CLAIMED": {
          const reason = answer.reason ?? (answer.code === "ALREADY_CLAIMED" ? "ALREADY_CLAIMED" : undefined);
          setReader({ eligible: false, ...(reason ? { reason } : {}), message: answer.message ?? (reason ? REASON_COPY[reason] : undefined) });
          setReaderFor(signedInAs);
          setNotice(null);
          break;
        }
        default:
          setNotice({ tone: "error", text: answer.message ?? "We couldn't complete your claim. You haven't been charged — please try again." });
      }
    },
    [refresh, signedInAs],
  );

  const startClaim = useCallback(() => {
    if (busy.current) return;
    if (!userInfo) {
      // An account first; then back here, where the claim continues.
      router.push(`/login?mode=signup&next=${encodeURIComponent(CLAIM_RETURN)}`);
      return;
    }
    busy.current = true;
    setClaiming(true);
    setNotice(null);
    api
      .post<unknown>("/api/offers/launch-free/claim", {})
      .then((body) => settleAnswer(readClaimAnswer(body, true)))
      .catch((err) => {
        if (err instanceof ApiError) settleAnswer(readClaimAnswer(err.body, false));
        else setNotice({ tone: "error", text: "We couldn't reach Socrate. Check your connection and try again — you haven't been charged." });
      })
      .finally(() => {
        busy.current = false;
        setClaiming(false);
      });
  }, [userInfo, router, settleAnswer]);

  // Back from signing up or in with ?claim=1: carry on with the claim, once,
  // if this reader can have it. The parameter is taken out either way.
  useEffect(() => {
    if (autoClaimed.current || sessionLoading || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("claim") !== "1") return;
    if (!userInfo) return;
    if (readerFor !== signedInAs || !reader) return; // wait for this reader's eligibility
    autoClaimed.current = true;
    params.delete("claim");
    const query = params.toString();
    router.replace(`/pricing${query ? `?${query}` : ""}`, { scroll: false });
    if (reader.eligible && state?.enabled) startClaim();
  }, [sessionLoading, userInfo, reader, readerFor, signedInAs, state, router, startClaim]);

  // From the app's "free Pro" links (?offer=launch_free): the Pro card in view.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (new URLSearchParams(window.location.search).get("offer") !== OFFER_PARAM) return;
    document.getElementById("plan-pro")?.scrollIntoView({ block: "center" });
  }, []);

  const value = useMemo<OfferContextValue>(
    () => ({
      state: phase === "error" ? null : state,
      phase,
      reader: readerFor === signedInAs ? reader : null,
      readerLoading: !!userInfo && (sessionLoading || readerFor !== signedInAs),
      claim,
      claiming,
      notice,
      startClaim,
    }),
    [state, phase, reader, readerFor, signedInAs, userInfo, sessionLoading, claim, claiming, notice, startClaim],
  );

  return <OfferContext.Provider value={value}>{children}</OfferContext.Provider>;
}

/** Whether this visitor is being offered the free claim right now. */
function useOfferFor() {
  const ctx = useLaunchOffer();
  const { tier } = useUser();
  if (!ctx) return { ctx: null, live: false, freeForThem: false };
  const live = !!ctx.state?.enabled;
  const ineligible = !!ctx.reader && !ctx.reader.eligible && ctx.reader.reason !== "ALREADY_CLAIMED";
  const freeForThem = live && !ctx.claim && !ineligible && tier !== "pro";
  return { ctx, live, freeForThem };
}

const fmtDay = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) : null;

/**
 * Pro's price: "₹399 for 30 days", or while the offer is open to this
 * visitor "₹399 (struck) ₹0 for 30 days". One line either way.
 */
export function OfferPrice({ price, durationDays }: { price: number; durationDays: number }) {
  const { ctx, freeForThem } = useOfferFor();
  const showFree = freeForThem || (!!ctx?.claim && ctx.claim.status === "claimed");
  const period = periodText(ctx?.state?.days ?? durationDays);
  if (!showFree) {
    return (
      <div className="mt-[26px] flex flex-wrap items-baseline gap-x-2.5">
        <span className="text-price">{formatINR(price)}</span>
        <span className="text-small text-ink-soft">for {periodText(durationDays)}</span>
      </div>
    );
  }
  return (
    <div className="mt-[26px] flex flex-wrap items-baseline gap-x-2.5" data-testid="offer-price">
      <s className="text-title font-medium text-ink-muted decoration-[1.5px]" aria-label={`Usually ${formatINR(price)}`}>
        {formatINR(price)}
      </s>
      <span className="text-price">{formatINR(0)}</span>
      <span className="text-small text-ink-soft">for {period}</span>
    </div>
  );
}

const planButton = "h-[46px] min-h-[44px] w-full rounded-lg text-sm";

/** Pro's button: the claim while it's open to this visitor, else the usual one. */
export function OfferAction({ plan, highlighted }: { plan: { id: string; name: string; price: number }; highlighted: boolean }) {
  const { ctx, live, freeForThem } = useOfferFor();
  const { userInfo, tier } = useUser();
  const { enterApp, entering } = useEnterApp();

  if (ctx?.claim?.status === "claimed") {
    return (
      <Button className={planButton} onClick={() => enterApp()} disabled={entering}>
        {entering ? "Opening Socrate…" : "Go to app"}
      </Button>
    );
  }
  if (live && userInfo && ctx?.readerLoading && tier !== "pro") {
    // This reader's eligibility is on its way: the button's place, held.
    return <div className={cn(planButton, "animate-pulse bg-[#e9e5dd]")} aria-hidden data-testid="offer-action-skeleton" />;
  }
  if (freeForThem && ctx) {
    return (
      <Button
        className={planButton}
        onClick={ctx.startClaim}
        disabled={ctx.claiming}
        aria-busy={ctx.claiming || undefined}
        data-testid="claim-free-pro"
      >
        {ctx.claiming ? "Claiming your free Pro…" : "Claim free Pro"}
      </Button>
    );
  }
  return <PlanAction plan={plan} highlighted={highlighted} />;
}

/**
 * Under Pro's button: the badge, the counter and what happens next — or a
 * skeleton of them while the first answer loads, or the notice left by a
 * claim. Nothing at all when there's no offer and nothing to say.
 */
export function OfferPanel() {
  const { ctx, live } = useOfferFor();
  const { userInfo } = useUser();
  if (!ctx) return null;
  const { state, phase, reader, claim, notice } = ctx;

  if (phase === "loading" && !state) {
    return (
      <div className="mt-4" aria-hidden data-testid="offer-skeleton">
        <div className="h-[22px] w-3/4 animate-pulse rounded-full bg-[#ece8e0]" />
        <div className="mt-3 h-1.5 w-full animate-pulse rounded-full bg-[#ece8e0]" />
        <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-[#ece8e0]" />
      </div>
    );
  }

  const noticeLine = notice && (
    <p role="status" className={cn("mt-3 text-small leading-snug", notice.tone === "error" ? "text-[#9b2c1f]" : "text-ink-soft")} data-testid="offer-notice">
      {notice.text}
    </p>
  );

  if (claim?.status === "claimed") {
    const until = fmtDay(claim.endsAt);
    return (
      <div className="mt-4 rounded-lg border border-line-strong bg-paper px-4 py-3" data-testid="offer-claimed">
        <p role="status" className="text-small font-medium text-ink">
          Free Pro is yours{until ? ` until ${until}` : ""}.
        </p>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          No card, nothing to cancel: it goes back to Free on its own. We&apos;ll email you before it ends.
        </p>
      </div>
    );
  }

  if (!live || !state) return noticeLine || null;

  const pct = state.cap > 0 ? Math.min(100, (state.claimed / state.cap) * 100) : 100;
  const counter = `${state.claimed} of ${state.cap} claimed`;
  const why = reader && !reader.eligible ? reader.message ?? (reader.reason ? REASON_COPY[reader.reason] : null) : null;

  return (
    <div className="mt-4" data-testid="launch-offer">
      <p className="inline-flex max-w-full flex-wrap items-baseline gap-x-1.5 rounded-md border border-ink/15 bg-[#f3efe6] px-2 py-1 text-xs leading-[1.5] text-ink">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em]">
          Launch offer<span className="sr-only">:</span>
        </span>
        <span>
          <strong className="font-semibold">FREE</strong> for the first {state.cap} students
        </span>
      </p>
      <div
        role="progressbar"
        aria-label={`Free Pro spots claimed, out of ${state.cap}`}
        aria-valuemin={0}
        aria-valuemax={state.cap}
        aria-valuenow={state.claimed}
        aria-valuetext={counter}
        className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#e7e2d8]"
      >
        <div className="h-full rounded-full bg-ink transition-[width] duration-500 ease-out" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 flex flex-wrap justify-between gap-x-3 text-xs text-ink-soft">
        <span aria-live="polite" aria-atomic="true" data-testid="offer-counter">
          {counter}
        </span>
        <span>{state.remaining} left</span>
      </p>
      {why ? (
        <p className="mt-3 text-small leading-snug text-ink-soft" data-testid="offer-ineligible">
          {why}
          {reader?.reason === "EMAIL_NOT_VERIFIED" && (
            <>
              {" "}
              <Link href="/verify-email" className="underline underline-offset-2 hover:text-ink">
                Verify your email
              </Link>
            </>
          )}
        </p>
      ) : (
        !userInfo || reader?.eligible ? (
          <p className="mt-3 text-xs leading-relaxed text-ink-soft">
            No card needed. Pro for {periodText(state.days)}, then back to Free — nothing renews or charges.
          </p>
        ) : null
      )}
      {noticeLine}
    </div>
  );
}
