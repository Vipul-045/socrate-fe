"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { m, useMotionValue, useScroll, useTransform } from "framer-motion";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { useScrollLinkedMotion } from "@/components/motion/use-scroll-linked-motion";

import {
  Container,
  MonoLabel,
  Section,
  SectionHeading,
} from "@/components/site/primitives";

/** How long the controls stay up after the pointer stops moving. */
const IDLE_MS = 2200;
/** Arrow-key seek step, in seconds. */
const SEEK_STEP = 5;
/** Share of the film that has to be on screen before it plays by itself… */
const PLAY_AT = 0.5;
/** …and below which it pauses. The gap between the two stops it stuttering
    when someone parks the page right at the edge. */
const PAUSE_BELOW = 0.25;
const THRESHOLDS = Array.from({ length: 21 }, (_, i) => i / 20);

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

const controlButton =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-paper transition-colors duration-200 ease-calm hover:bg-paper/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper/70 sm:h-9 sm:w-9";

/** The small ink pills over a film that's playing by itself. The ink ring
    offset keeps the focus ring visible on the film's light frames too. */
const ambientButton =
  "pointer-events-auto flex h-8 items-center rounded-full bg-ink/80 text-paper shadow-[0_8px_24px_-12px_rgba(26,24,21,0.6)] backdrop-blur-md transition-colors duration-200 ease-calm hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-2 focus-visible:ring-offset-ink sm:h-10";

/** Whether this visit should get a film that starts by itself. Read fresh
    each time, so a setting changed mid-visit is honoured on the next try. */
function autoplayWanted() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.matchMedia("(prefers-reduced-data: reduce)").matches) return false;
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return !connection?.saveData;
}

/** True while the film is the page's full-screen element, or in iPhone's
    own full-screen player; the inline layout is meaningless then. */
function inFullscreen(video: HTMLVideoElement | null) {
  const webkit = video as
    | (HTMLVideoElement & { webkitDisplayingFullscreen?: boolean })
    | null;
  return Boolean(document.fullscreenElement || webkit?.webkitDisplayingFullscreen);
}

/**
 * The demo well. Only the poster loads with the page. Once the well is
 * about a screen away the film's header loads, and when half of it is on
 * screen it plays by itself: muted, inline and looping, since browsers
 * only let a film start without a click if it's silent. It pauses when
 * less than a quarter is left in view or the tab is hidden, and picks up
 * from the same frame on the way back.
 *
 * While it plays by itself there's no big play mark, just two small pills:
 * pause, and "Tap for sound", which starts the film over from 0:00 with
 * sound, once through, with the full controls. A click on the picture does
 * the same. At the end, with sound on, it offers a replay and the sign-up.
 *
 * Nothing starts by itself for anyone who asked for reduced motion or less
 * data, or when the browser refuses: they get the poster and its play
 * button, which plays with sound. Anyone who pauses the film is never
 * overruled; it stays paused until they play it again.
 *
 * The poster holds until the first frame is actually painted, then fades.
 * The well fades up as it arrives, and on wider screens settles from 97% to
 * full size as it scrolls toward the middle of the viewport. Once someone
 * turns the sound on it holds at full size so the picture stays sharp.
 */
export function DemoVideo({
  src,
  captions,
  poster,
  posterAlt,
  duration: durationHint,
}: {
  src: string;
  /** English WebVTT captions for the film. */
  captions: string;
  poster: StaticImageData;
  /** What the poster frame shows. */
  posterAlt: string;
  /** Length in seconds, for the poster label before the file's metadata loads. */
  duration: number;
}) {
  const wellRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const posterRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const ambientToggleRef = useRef<HTMLButtonElement>(null);
  const soundRef = useRef<HTMLButtonElement>(null);
  const replayRef = useRef<HTMLButtonElement>(null);
  const idleTimer = useRef<number>();
  const scrubbing = useRef(false);
  const pointerType = useRef("mouse");
  // Refs the observers and media events read, which would otherwise see a
  // stale render.
  const committedRef = useRef(false);
  const userPausedRef = useRef(false);
  const readyRef = useRef(false);
  const inViewRef = useRef(false);
  const sourcedRef = useRef(false);
  const blockedRef = useRef(false); // the browser refused to autoplay
  const holdingRef = useRef(false); // the next pause event is ours, not theirs
  // A control that disappears mid-click hands keyboard focus on to this.
  const focusNext = useRef<"toggle" | null>(null);

  const [started, setStarted] = useState(false);
  const [committed, setCommitted] = useState(false); // sound on, controls up
  const [ready, setReady] = useState(false); // first frame is on screen
  const [paused, setPaused] = useState(true);
  const [userPaused, setUserPausedState] = useState(false);
  const [ended, setEnded] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [active, setActive] = useState(true); // pointer moved recently
  const [fullscreen, setFullscreen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [duration, setDuration] = useState(durationHint);
  const [second, setSecond] = useState(0);

  const progress = useMotionValue(0);
  const knobLeft = useTransform(progress, (p) => `${p * 100}%`);

  const scrollLinked = useScrollLinkedMotion();
  const { scrollYProgress } = useScroll({
    target: wellRef,
    offset: ["start end", "center center"],
  });
  const settle = useTransform(scrollYProgress, [0, 1], [0.97, 1]);

  const showPoster = !ready;
  // Playing by itself, muted: the small pills instead of controls.
  const ambient = ready && !committed;
  // Over with sound on: replay and the sign-up over the closing card.
  const finished = committed && ended;
  const loading = committed && started && !paused && (!ready || buffering);
  const showMark =
    !ready || (committed ? (paused && !ended) || buffering : userPaused);
  const showControls = active || (paused && committed);

  const setUserPaused = (value: boolean) => {
    userPausedRef.current = value;
    setUserPausedState(value);
  };

  const sync = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    progress.set(video.currentTime / video.duration);
    setSecond(Math.floor(video.currentTime));
  }, [progress]);

  /** Bring the controls up, and let them fade again after a quiet spell. */
  const wake = useCallback(() => {
    setActive(true);
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setActive(false), IDLE_MS);
  }, []);

  function markReady() {
    readyRef.current = true;
    setReady(true);
  }

  /** The film's URL goes on only when it's wanted, so a visit that never
      gets near the well never downloads a byte of it. */
  function attachSource() {
    const video = videoRef.current;
    if (!video || sourcedRef.current) return;
    sourcedRef.current = true;
    video.src = src;
  }

  function canAutoplay() {
    return !blockedRef.current && autoplayWanted();
  }

  /** About a screen away: fetch the film's header, if it's going to play
      itself. Only that: "auto" pulled megabytes of it over mobile data while
      it was still off screen, on tall phones before any scrolling at all. */
  function preload() {
    const video = videoRef.current;
    if (!video || !canAutoplay()) return false;
    video.preload = "metadata";
    attachSource();
    return true;
  }

  function onAutoplayRejected(error: unknown) {
    // A pause (scrolling away) got in before it started; nothing to undo.
    if (error instanceof DOMException && error.name === "AbortError") return;
    // The browser won't autoplay here (a site setting, Low Power Mode…).
    // Stop asking; the poster and its play button stay.
    blockedRef.current = true;
    if (!committedRef.current) setStarted(false);
  }

  /** Play without a click, if everything allows it: enough of the well on
      screen, the tab visible, and nobody has paused it. */
  function autoplay() {
    const video = videoRef.current;
    if (!video || !video.paused || !inViewRef.current || document.hidden) return;
    if (userPausedRef.current || !canAutoplay()) return;
    if (committedRef.current) {
      // Back to a film they chose to watch: carry on, sound as they left it.
      if (!video.ended) video.play().catch(onAutoplayRejected);
      return;
    }
    attachSource();
    // Set as properties, before play(): that's what browsers check.
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    setStarted(true);
    video.play().catch(onAutoplayRejected);
  }

  /** Pause for the page's own reasons, which isn't the visitor pausing. */
  function hold() {
    const video = videoRef.current;
    if (!video || video.paused) return;
    holdingRef.current = true;
    video.pause();
  }

  // The observers are set up once; this lets them call the current render's
  // functions.
  const live = useRef({ autoplay, hold, preload });
  live.current = { autoplay, hold, preload };

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && live.current.preload())
          near.disconnect();
      },
      { rootMargin: "100% 0px" },
    );

    const seen = new IntersectionObserver(
      (entries) => {
        if (inFullscreen(videoRef.current)) return;
        const entry = entries[entries.length - 1];
        const viewport = entry.rootBounds?.height || window.innerHeight;
        // Measured against what could be visible, so a well taller than a
        // landscape phone's screen still counts as fully in view.
        const visible = entry.isIntersecting
          ? entry.intersectionRect.height /
            Math.min(entry.boundingClientRect.height, viewport)
          : 0;
        if (visible >= PLAY_AT) {
          inViewRef.current = true;
          live.current.autoplay();
        } else if (visible < PAUSE_BELOW) {
          inViewRef.current = false;
          live.current.hold();
        }
      },
      { threshold: THRESHOLDS },
    );

    const onVisibility = () => {
      if (document.hidden) live.current.hold();
      else live.current.autoplay();
    };

    near.observe(frame);
    seen.observe(frame);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      near.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // timeupdate only fires a few times a second; glide the bar between them.
  // Muted playback has no bar to glide.
  useEffect(() => {
    if (paused || !committed) return;
    let frame = requestAnimationFrame(function tick() {
      sync();
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [paused, committed, sync]);

  useEffect(() => {
    const onChange = () =>
      setFullscreen(document.fullscreenElement === frameRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      window.clearTimeout(idleTimer.current);
    };
  }, []);

  // Buttons that vanish when pressed (the poster, "Tap for sound", Replay)
  // pass keyboard focus to the control that takes over, once it's rendered.
  useEffect(() => {
    const focused = document.activeElement;
    if (!showPoster && focused === posterRef.current) {
      (committed ? toggleRef : ambientToggleRef).current?.focus({
        preventScroll: true,
      });
    } else if (focusNext.current === "toggle" && toggleRef.current) {
      focusNext.current = null;
      toggleRef.current.focus({ preventScroll: true });
    }
  });

  /** Sound on, once through, with the full controls. */
  function commit() {
    const video = videoRef.current;
    if (!video || committedRef.current) return;
    committedRef.current = true;
    setCommitted(true);
    // Safe to unmute here: we're inside the visitor's click.
    video.muted = false;
    video.loop = false;
  }

  /** The poster's button: nothing has played yet, so play with sound. */
  function start() {
    const video = videoRef.current;
    if (!video) return;
    attachSource();
    commit();
    setUserPaused(false);
    setStarted(true);
    // Inside the click, so the browser counts it as the visitor's own gesture.
    video.play().catch(() => {});
  }

  /** "Tap for sound": the same film from the top, now with sound. */
  function watchWithSound() {
    const video = videoRef.current;
    if (!video) return;
    if (document.activeElement === soundRef.current) focusNext.current = "toggle";
    commit();
    setUserPaused(false);
    video.currentTime = 0;
    sync();
    video.play().catch(() => {});
    wake();
  }

  function replay() {
    const video = videoRef.current;
    if (!video) return;
    if (document.activeElement === replayRef.current) focusNext.current = "toggle";
    setUserPaused(false);
    video.currentTime = 0;
    video.play().catch(() => {});
    wake();
  }

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserPaused(false);
      video.play().catch(() => {});
    } else video.pause(); // onPause records that the visitor paused it
    if (committedRef.current) wake();
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    wake();
  }

  function onSurfaceClick() {
    if (!committedRef.current) {
      // A click on a muted film means "watch this": from the top, with sound.
      watchWithSound();
    } else if (pointerType.current === "touch" && !showControls) {
      // On a phone the first tap brings the controls back; the next one pauses.
      wake();
    } else toggle();
  }

  function seek(seconds: number) {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    video.currentTime = Math.min(Math.max(seconds, 0), video.duration);
    sync();
    wake();
  }

  function scrub(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    seek(((event.clientX - left) / width) * duration);
  }

  function onSeekKey(event: KeyboardEvent<HTMLDivElement>) {
    const video = videoRef.current;
    if (!video) return;
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[
      event.key
    ];
    if (step) seek(video.currentTime + step * SEEK_STEP);
    else if (event.key === "Home") seek(0);
    else if (event.key === "End") seek(duration);
    else return;
    event.preventDefault();
  }

  function toggleFullscreen() {
    const frame = frameRef.current;
    const video = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (document.fullscreenEnabled && frame)
      frame.requestFullscreen().catch(() => {});
    // iPhone Safari only lets the <video> itself go full screen.
    else video?.webkitEnterFullscreen?.();
  }

  return (
    <Section id="demo" rule className="scroll-mt-20">
      <Container>
        <Reveal>
          <SectionHeading
            aside
            title="See Socrate in action"
            description="Watch how students are transforming their study workflow."
          />
        </Reveal>

        {/* The static box is what the scroll offset is measured from; the
            transforms go on the layers inside it. */}
        <div ref={wellRef} className="mt-9 sm:mt-11">
          <Reveal delay={0.08}>
            <m.div
              style={{ scale: scrollLinked && !committed ? settle : 1 }}
              className="rounded-well border border-line bg-card p-1.5 shadow-[0_1px_2px_rgba(26,24,21,0.05),0_32px_64px_-36px_rgba(26,24,21,0.42)] sm:p-2"
            >
              <div
                ref={frameRef}
                onPointerMove={(event) => {
                  if (committed && ready && event.pointerType !== "touch") wake();
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === "touch" || scrubbing.current) return;
                  window.clearTimeout(idleTimer.current);
                  setActive(false);
                }}
                // Surface matches the film's own paper, so full-screen
                // letterboxing reads as more of the page, not black bars.
                className="group relative aspect-video w-full overflow-hidden rounded-[7px] bg-surface sm:rounded-[5px] [&:fullscreen]:rounded-none"
              >
                <video
                  ref={videoRef}
                  // No src until it's wanted (see attachSource), and nothing
                  // fetched ahead until then either.
                  preload="none"
                  // Until the film starts, the optimised <Image> below covers
                  // the video, so the full-size JPEG would be downloaded on
                  // every visit for nothing. Once it starts, the poster is what
                  // iPhone's own full-screen player shows while it buffers.
                  poster={started ? poster.src : undefined}
                  playsInline
                  aria-label="Socrate product demo"
                  onPointerDown={(event) => {
                    pointerType.current = event.pointerType;
                  }}
                  onClick={onSurfaceClick}
                  onPlay={() => {
                    setPaused(false);
                    setEnded(false);
                  }}
                  onPause={(event) => {
                    setPaused(true);
                    setBuffering(false);
                    // Ours (scrolled away, tab hidden) or the film ending isn't
                    // the visitor pausing; anything else is, including the
                    // iPhone full-screen player's own pause button.
                    if (holdingRef.current) holdingRef.current = false;
                    else if (!event.currentTarget.ended) setUserPaused(true);
                  }}
                  onPlaying={(event) => {
                    setBuffering(false);
                    const video = event.currentTarget;
                    // `playing` can arrive a beat before the first frame is
                    // painted (Safari especially); wait for the frame itself
                    // so the poster never fades to an empty box.
                    if (!readyRef.current && "requestVideoFrameCallback" in video)
                      video.requestVideoFrameCallback(markReady);
                    else markReady();
                    if (committedRef.current) wake();
                  }}
                  onWaiting={() => setBuffering(true)}
                  onEnded={() => setEnded(true)}
                  onDurationChange={(event) => {
                    const { duration } = event.currentTarget;
                    if (Number.isFinite(duration)) setDuration(duration);
                  }}
                  onTimeUpdate={(event) => {
                    const video = event.currentTarget;
                    // Fallback for browsers without requestVideoFrameCallback.
                    if (!readyRef.current && !video.paused && video.currentTime > 0)
                      markReady();
                    sync();
                  }}
                  onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
                  onError={() => {
                    blockedRef.current = true;
                    readyRef.current = false;
                    setStarted(false);
                    setReady(false);
                  }}
                  className={cn(
                    "absolute inset-0 h-full w-full object-contain",
                    !committed || showControls ? "cursor-pointer" : "cursor-none",
                  )}
                >
                  {/* Not `default`: the cues repeat the title cards already in the
                      picture, so showing them would print every line twice. */}
                  <track kind="captions" src={captions} srcLang="en" label="English" />
                </video>

                <button
                  ref={posterRef}
                  type="button"
                  data-poster=""
                  onClick={start}
                  aria-label={`Play the Socrate product demo (${Math.round(duration)} seconds)`}
                  className={cn(
                    "absolute inset-0 overflow-hidden transition-[opacity,visibility] duration-500 ease-calm focus-visible:outline-none",
                    !showPoster && "pointer-events-none invisible opacity-0",
                  )}
                >
                  <Image
                    src={poster}
                    alt={posterAlt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1160px) 1080px, (min-width: 640px) calc(100vw - 5rem), calc(100vw - 3.5rem)"
                    className="object-cover transition-transform duration-700 ease-calm group-hover:scale-[1.02]"
                  />
                  <span className="absolute bottom-2.5 left-2.5 rounded-full border border-line bg-card/85 px-2.5 py-1 backdrop-blur-sm sm:bottom-4 sm:left-4 sm:px-3">
                    <MonoLabel as="span" className="text-[10px] text-ink-soft sm:text-[11px]">
                      <span className="hidden sm:inline">Product demo · </span>
                      {clock(duration)}
                    </MonoLabel>
                  </span>
                </button>

                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <span
                    className={cn(
                      // The poster button is the whole picture, so its focus
                      // ring goes round the mark people actually aim for. The
                      // poster is a dark frame: a pale rim keeps the ink mark
                      // and its focus ring visible against it.
                      "relative flex h-12 w-12 items-center justify-center rounded-full border border-paper/30 bg-ink text-paper shadow-[0_14px_30px_-12px_rgba(26,24,21,0.6)] transition-[opacity,transform,background-color] duration-300 ease-calm group-hover:scale-105 group-hover:bg-ink-hover group-active:scale-95 group-has-[[data-poster]:focus-visible]:ring-4 group-has-[[data-poster]:focus-visible]:ring-paper/70 sm:h-[4.25rem] sm:w-[4.25rem]",
                      showMark
                        ? cn("opacity-100", ready && buffering && "delay-300")
                        : "scale-90 opacity-0",
                    )}
                  >
                    {/* The spinner only takes over if loading outlasts a
                        blink, so a fast start never flickers. */}
                    <span
                      className={cn(
                        "absolute inset-0 flex items-center justify-center transition-opacity duration-200",
                        loading ? "opacity-0 delay-150" : "opacity-100",
                      )}
                    >
                      <Play className="ml-0.5 h-5 w-5 fill-current sm:h-6 sm:w-6" />
                    </span>
                    <span
                      className={cn(
                        "absolute inset-0 flex items-center justify-center transition-opacity duration-200",
                        loading ? "opacity-100 delay-150" : "opacity-0",
                      )}
                    >
                      <Loader2 className="h-5 w-5 animate-spin sm:h-6 sm:w-6" />
                    </span>
                  </span>
                </div>

                {ambient ? (
                  <div className="pointer-events-none absolute bottom-2 right-2 flex items-center gap-1.5 duration-500 animate-in fade-in sm:bottom-4 sm:right-4 sm:gap-2">
                    <button
                      ref={ambientToggleRef}
                      type="button"
                      onClick={toggle}
                      aria-label={paused ? "Play the demo" : "Pause the demo"}
                      className={cn(ambientButton, "w-8 justify-center sm:w-10")}
                    >
                      {paused ? (
                        <Play className="ml-px h-3.5 w-3.5 fill-current sm:h-4 sm:w-4" aria-hidden />
                      ) : (
                        <Pause className="h-3.5 w-3.5 fill-current sm:h-4 sm:w-4" aria-hidden />
                      )}
                    </button>
                    <button
                      ref={soundRef}
                      type="button"
                      onClick={watchWithSound}
                      aria-label="Tap for sound: plays the demo from the start with sound"
                      className={cn(
                        ambientButton,
                        "gap-1.5 pl-2.5 pr-3 text-[12px] font-medium tracking-[-0.005em] sm:gap-2 sm:pl-3 sm:pr-4 sm:text-[13px]",
                      )}
                    >
                      <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
                      Tap for sound
                    </button>
                  </div>
                ) : null}

                {/* Over the closing card, which has a picture of a sign-up button of
                    its own: the scrim turns it to texture so only the real one
                    reads. Kept clear of the control bar below. */}
                {finished ? (
                  <div className="pointer-events-none absolute inset-0 bg-paper/90 backdrop-blur-md duration-500 animate-in fade-in">
                    <div className="absolute inset-x-0 bottom-12 top-0 flex items-center justify-center gap-2 sm:bottom-16 sm:gap-3">
                      <Button
                        asChild
                        className="pointer-events-auto h-9 rounded-lg px-3.5 sm:h-11 sm:px-6 sm:text-[15px]"
                      >
                        <Link href="/login?mode=signup">
                          Get started free
                          <ArrowRight className="h-4 w-4" aria-hidden />
                        </Link>
                      </Button>
                      <Button
                        ref={replayRef}
                        variant="outline"
                        onClick={replay}
                        className="pointer-events-auto h-9 rounded-lg bg-paper px-3.5 sm:h-11 sm:px-5 sm:text-[15px]"
                      >
                        <RotateCcw aria-hidden />
                        Replay
                      </Button>
                    </div>
                  </div>
                ) : null}

                {/* A floating ink bar rather than a dark gradient, which
                    would muddy the film's light frames. */}
                {ready && committed ? (
                  <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center px-2 sm:bottom-4 sm:px-4">
                    <div
                      className={cn(
                        "flex h-10 w-full max-w-xl items-center gap-0.5 rounded-full bg-ink/80 px-1 shadow-[0_8px_24px_-12px_rgba(26,24,21,0.6)] backdrop-blur-md transition-opacity duration-300 ease-calm animate-in fade-in sm:h-11 sm:gap-1 sm:px-1.5",
                        showControls
                          ? "pointer-events-auto opacity-100"
                          : "opacity-0 has-[:focus-visible]:pointer-events-auto has-[:focus-visible]:opacity-100",
                      )}
                    >
                      <button
                        ref={toggleRef}
                        type="button"
                        onClick={toggle}
                        aria-label={paused ? (ended ? "Replay" : "Play") : "Pause"}
                        className={controlButton}
                      >
                        {!paused ? (
                          <Pause className="h-4 w-4 fill-current" />
                        ) : ended ? (
                          <RotateCcw className="h-4 w-4" />
                        ) : (
                          <Play className="ml-px h-4 w-4 fill-current" />
                        )}
                      </button>

                      <div
                        role="slider"
                        tabIndex={0}
                        aria-label="Seek"
                        aria-valuemin={0}
                        aria-valuemax={Math.round(duration)}
                        aria-valuenow={second}
                        aria-valuetext={`${clock(second)} of ${clock(duration)}`}
                        onPointerDown={(event) => {
                          event.currentTarget.setPointerCapture(event.pointerId);
                          scrubbing.current = true;
                          scrub(event);
                        }}
                        onPointerMove={(event) => {
                          if (scrubbing.current) scrub(event);
                        }}
                        onPointerUp={() => (scrubbing.current = false)}
                        onPointerCancel={() => (scrubbing.current = false)}
                        onKeyDown={onSeekKey}
                        className="group/seek relative mx-1 flex h-8 flex-1 cursor-pointer touch-none items-center focus-visible:outline-none"
                      >
                        <span className="relative h-[3px] w-full rounded-full bg-paper/25 transition-[height] duration-200 ease-calm group-hover/seek:h-[5px] group-focus-visible/seek:h-[5px]">
                          <m.span
                            style={{ scaleX: progress }}
                            className="absolute inset-0 origin-left rounded-full bg-paper"
                          />
                          <m.span
                            style={{ left: knobLeft }}
                            className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-paper shadow-[0_1px_4px_rgba(0,0,0,0.4)] transition-transform duration-200 ease-calm group-hover/seek:scale-100 group-focus-visible/seek:scale-100 group-active/seek:scale-100"
                          />
                        </span>
                      </div>

                      <span className="shrink-0 px-1 font-mono text-[11px] tabular-nums tracking-[0.04em] text-paper/80">
                        {clock(second)}
                        <span className="hidden sm:inline"> / {clock(duration)}</span>
                      </span>

                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={muted ? "Unmute" : "Mute"}
                        className={controlButton}
                      >
                        {muted ? (
                          <VolumeX className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={toggleFullscreen}
                        aria-label={fullscreen ? "Exit full screen" : "Full screen"}
                        className={controlButton}
                      >
                        {fullscreen ? (
                          <Minimize className="h-4 w-4" />
                        ) : (
                          <Maximize className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </m.div>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
