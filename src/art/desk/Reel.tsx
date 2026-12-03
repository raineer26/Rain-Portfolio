// The demo reel on the laptop's screen. The camera rides into the laptop and lands on it: it plays first, before
// Featured Projects, like an ad with a Skip button. Skipping it, or letting it end, goes to the project grid.
//
// While it plays the page holds on it, gently: the first scroll (wheel, trackpad, swipe or key) only shows a hint
// and lights up Skip; a second one, a moment later, carries on (down to the project grid, up back to the desk).
// The menu always works, Esc skips, and clicking the video pauses it (a paused reel doesn't hold the page).
// It plays (and holds) every time the camera lands on it coming down from the desk, carrying on where it stopped;
// passing back up through it on the way to the desk doesn't start it. Once watched to the end it waits for Replay.
// A small Replay button starts it over at any point; a replay never holds.
//
// Nothing downloads until the camera starts moving in, and it streams: 8 MB at 1080p on a computer, 4 MB at 720p
// on a phone. It plays with sound when the browser allows it (the visitor has already clicked or tapped the page),
// otherwise muted with a button to turn the sound on.
import { Maximize, Play, RotateCcw, SkipForward, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { scrollToId } from "../lib/motion";

export const REEL = {
  src: "/reel/art-of-rain-reel.mp4",
  small: "/reel/art-of-rain-reel-720.mp4",
  poster: "/reel/art-of-rain-reel-poster.webp",
  runtime: "0:45",
};
/** The 720p copy for small screens, where 1080p would only cost data. */
const reelFile = () => (window.matchMedia("(max-width: 900px)").matches ? REEL.small : REEL.src);

/** How long after the first scroll a second one still counts as "carry on". */
const AGAIN_MS = 4000;
/** Wheel events closer together than this are one gesture (a trackpad flick sends dozens). */
const GESTURE_GAP_MS = 300;
const DOWN_KEYS = new Set(["ArrowDown", "PageDown", " ", "End"]);
const UP_KEYS = new Set(["ArrowUp", "PageUp", "Home"]);
const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

const CHIP = "inline-flex items-center gap-2 rounded-full bg-black/60 px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] text-[#f2ece1] ring-1 ring-white/15 backdrop-blur-sm";

/**
 * on: the camera is on the reel. down: it got there coming down from the desk (so it plays, and holds the page).
 * near: the camera has started moving in, so the video may start loading.
 * manual: no camera (reduced motion): it plays only when its button is pressed, and never holds the page.
 */
export default function ReelScreen({
  on,
  down = true,
  near,
  manual = false,
  onDone,
  onWatched,
}: {
  on: boolean;
  down?: boolean;
  near: boolean;
  manual?: boolean;
  onDone: () => void;
  /** Tells the desk whether the reel has been watched to the end (then a fast scroll no longer stops on it). */
  onWatched?: (watched: boolean) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [file] = useState(reelFile);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  // Asked for (Play, or Replay): it plays, but it doesn't hold the page.
  const [asked, setAsked] = useState(false);
  // Paused by the visitor: it stays paused (and doesn't hold) until they press play or leave.
  const [took, setTook] = useState(false);
  const [nudge, setNudge] = useState(false);
  // Watched to the end: it waits for Replay. Stopped part-way: Play carries on, and Replay starts over.
  const [over, setOver] = useState(false);
  const [mid, setMid] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  const want = (on && down && !over && !took && !manual) || asked;
  // It holds from the moment it lands (not once the video starts), so a scroll still arriving can't carry on past.
  const holding = on && down && !over && !took && !asked && !manual;

  const finish = () => {
    video.current?.pause();
    setAsked(false);
    setNudge(false);
    done.current();
  };

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!want) {
      v.pause();
      return;
    }
    // With sound if the browser allows it, else muted (browsers block sound until the visitor has interacted).
    // If the camera has already moved off by the time the browser answers, it stays paused.
    let gone = false;
    v.muted = false;
    v.play().then(
      () => setMuted(false),
      () => {
        if (gone) return;
        v.muted = true;
        setMuted(true);
        // Not even muted (a phone saving battery): it waits for Play, and lets the page go.
        v.play().catch(() => !gone && setTook(true));
      },
    );
    return () => {
      gone = true;
    };
  }, [want]);

  useEffect(() => {
    onWatched?.(over);
  }, [over, onWatched]);

  // Leaving the reel (scrolling on, Skip, the menu) clears the visitor's pause and any replay: next time the camera
  // comes down onto it, it plays again.
  useEffect(() => {
    if (on || manual) return;
    setAsked(false);
    setTook(false);
  }, [on, manual]);

  // Another tab: it pauses, and carries on when the visitor is back.
  useEffect(() => {
    let resume = false;
    const onVis = () => {
      const v = video.current;
      if (!v) return;
      if (document.hidden) {
        resume = !v.paused;
        v.pause();
      } else if (resume) {
        resume = false;
        v.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // The gentle hold.
  useEffect(() => {
    if (!holding) return;
    // Settle the camera exactly on the screen (an arriving scroll may still be gliding).
    scrollToId("reel");
    const start = performance.now();
    let first = 0;
    let lastWheel = 0;
    let wheelBlocked = true;
    let touchY = 0;
    let touchCounted = false;
    let touchBlocked = true;
    let hide = 0;

    /** One attempt to scroll. Returns whether to block it. */
    const attempt = (dir: number) => {
      const now = performance.now();
      // The scroll that brought the camera here may still be arriving: it is held, but it isn't an attempt.
      if (now - start < 900) return true;
      if (first && now - first > 500 && now - first < AGAIN_MS) {
        setNudge(false);
        if (dir > 0) finish();
        else {
          // Back up to the desk: the reel stops and the scroll goes through.
          video.current?.pause();
          setTook(true);
          return false;
        }
        return true;
      }
      if (!first || now - first >= AGAIN_MS) {
        first = now;
        setNudge(true);
        window.clearTimeout(hide);
        hide = window.setTimeout(() => setNudge(false), AGAIN_MS);
      }
      return true;
    };

    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      if (now - lastWheel > GESTURE_GAP_MS) wheelBlocked = attempt(Math.sign(e.deltaY) || 1);
      lastWheel = now;
      if (!wheelBlocked) return;
      e.preventDefault();
      // Before the smooth scroller sees it.
      e.stopImmediatePropagation();
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0;
      touchCounted = false;
      touchBlocked = true;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!touchCounted) {
        const dy = touchY - (e.touches[0]?.clientY ?? touchY);
        if (Math.abs(dy) < 6) return;
        touchCounted = true;
        touchBlocked = attempt(dy > 0 ? 1 : -1);
      }
      if (touchBlocked && e.cancelable) e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => {
      if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        e.preventDefault();
        finish();
        return;
      }
      const dir = DOWN_KEYS.has(e.key) ? 1 : UP_KEYS.has(e.key) ? -1 : 0;
      if (!dir) return;
      // Space on a focused button presses it.
      if (e.key === " " && e.target instanceof HTMLButtonElement) return;
      if (e.repeat || attempt(dir)) e.preventDefault();
    };

    window.addEventListener("wheel", onWheel, { capture: true, passive: false });
    window.addEventListener("touchstart", onTouchStart, { capture: true, passive: true });
    window.addEventListener("touchmove", onTouchMove, { capture: true, passive: false });
    window.addEventListener("keydown", onKey, { capture: true });
    return () => {
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("touchstart", onTouchStart, { capture: true });
      window.removeEventListener("touchmove", onTouchMove, { capture: true });
      window.removeEventListener("keydown", onKey, { capture: true });
      window.clearTimeout(hide);
      setNudge(false);
    };
    // (finish only sets state and calls onDone through a ref.)
  }, [holding]);

  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };
  const full = () => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!v) return;
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
    else v.webkitEnterFullscreen?.();
  };
  /** Play: carries on where it stopped (or from the start, once it has ended). A click, so sound is allowed. */
  const play = (fromStart = false) => {
    const v = video.current;
    if (!v) return;
    if (fromStart || v.ended) v.currentTime = 0;
    setOver(false);
    setTook(false);
    setAsked(true);
    v.play().then(
      () => setMuted(v.muted),
      () => {
        v.muted = true;
        setMuted(true);
        v.play().catch(() => {});
      },
    );
  };
  /** Clicking the video while it plays pauses it, and that ends the hold. */
  const pause = () => {
    const v = video.current;
    if (!v || v.paused || !(on || manual)) return;
    v.pause();
    setTook(true);
    setAsked(false);
  };

  const showControls = playing && (want || on);
  // On the desk the screen is the way in (a click rides the camera in); on the reel, a stopped reel has buttons.
  const canPlay = manual || (on && (over || took || !down));
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#09080c]">
      <video
        ref={video}
        src={near || manual ? file : undefined}
        poster={REEL.poster}
        preload={manual ? "none" : "auto"}
        playsInline
        aria-label="Art of Rain demo reel"
        className={`absolute inset-0 size-full object-contain ${playing ? "cursor-pointer" : ""}`}
        onClick={pause}
        onPlay={() => {
          setPlaying(true);
          setOver(false);
        }}
        onPause={(e) => {
          setPlaying(false);
          setMid(e.currentTarget.currentTime > 0.5 && !e.currentTarget.ended);
        }}
        onEnded={() => {
          setOver(true);
          setMid(false);
          finish();
        }}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
        }}
      />

      {/* Before it plays: the poster with its title, and (when it can be asked for) a play button. */}
      {!playing && (
        <div className="absolute inset-0 grid place-items-center bg-black/35">
          <div className="flex flex-col items-center gap-5 text-center">
            {canPlay ? (
              <button
                type="button"
                onClick={() => play()}
                className={`grid size-24 place-items-center rounded-full bg-[oklch(0.89_0.065_274)] text-[#0c0b10] shadow-[0_0_50px_rgb(0_0_0/0.5)] transition-transform hover:scale-105`}
                aria-label={over ? "Watch the demo reel again" : "Play the demo reel"}
              >
                {over ? <RotateCcw className="size-10" aria-hidden="true" /> : <Play className="ml-1.5 size-11" aria-hidden="true" />}
              </button>
            ) : (
              <span className={`grid size-24 place-items-center rounded-full bg-[oklch(0.89_0.065_274)] text-[#0c0b10] shadow-[0_0_50px_rgb(0_0_0/0.5)]`} aria-hidden="true">
                <Play className="ml-1.5 size-11" />
              </span>
            )}
            {canPlay && mid ? (
              <button type="button" onClick={() => play(true)} className={`${CHIP} hover:bg-black/80`}>
                <RotateCcw className="size-4" aria-hidden="true" /> Replay
              </button>
            ) : (
              <span className={CHIP}>Demo reel · {REEL.runtime}</span>
            )}
          </div>
        </div>
      )}

      {/* While it plays: what it is, the sound, full screen, and Skip. */}
      <div className={`transition-opacity duration-300 ${showControls ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <span className={`${CHIP} absolute left-5 top-20 md:left-8 md:top-24`}>Demo reel · {REEL.runtime}</span>
        <div className="absolute bottom-7 left-5 flex gap-2 md:bottom-9 md:left-8">
          <button type="button" onClick={toggleSound} className={`${CHIP} hover:bg-black/80`} aria-label={muted ? "Turn the sound on" : "Mute"}>
            {muted ? <VolumeX className="size-4" aria-hidden="true" /> : <Volume2 className="size-4" aria-hidden="true" />}
            {muted ? "Sound on" : "Mute"}
          </button>
          <button type="button" onClick={() => play(true)} className={`${CHIP} hover:bg-black/80`} aria-label="Replay from the start">
            <RotateCcw className="size-4" aria-hidden="true" />
            <span className="max-md:hidden">Replay</span>
          </button>
          <button type="button" onClick={full} className={`${CHIP} hover:bg-black/80`} aria-label="Full screen">
            <Maximize className="size-4" aria-hidden="true" />
          </button>
        </div>
        {/* The hint, after a first scroll: one more carries on. */}
        <p
          role="status"
          className={`absolute bottom-[5.5rem] right-5 max-w-[15rem] rounded-lg bg-black/75 px-4 py-2.5 text-right text-sm text-[#f2ece1] ring-1 ring-white/15 backdrop-blur-sm transition-[opacity,translate] duration-300 md:bottom-28 md:right-8 md:max-w-none ${nudge ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`}
        >
          {nudge ? "Scroll again or press Skip to continue" : ""}
        </p>
        <button
          type="button"
          onClick={finish}
          className={`absolute bottom-7 right-5 inline-flex items-center gap-2.5 rounded-lg px-5 py-3 text-sm font-semibold backdrop-blur-sm transition-[background-color,color,box-shadow,scale] duration-300 md:bottom-9 md:right-8 md:text-base ${
            nudge ? `scale-105 bg-[oklch(0.89_0.065_274)] text-[#0c0b10] shadow-[0_0_30px_rgb(0_0_0/0.5)]` : "bg-black/70 text-[#f2ece1] ring-1 ring-white/25 hover:bg-black/90"
          }`}
        >
          Skip reel <SkipForward className="size-4" aria-hidden="true" />
        </button>
        <span className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
          <span ref={bar} className={`absolute inset-0 origin-left scale-x-0 bg-[oklch(0.89_0.065_274)] transition-transform duration-300 ease-linear`} />
        </span>
      </div>
    </div>
  );
}
