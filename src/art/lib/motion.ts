// Motion helpers for the museum. Rules: animate transform and opacity only; watch visibility with
// IntersectionObserver; never read layout on scroll; respect reduced motion.
import Lenis from "lenis";
import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import type { Scroller } from "@/lib/sideways";
import { useScroll, useTransform, type MotionValue } from "framer-motion";
import { ROOMS, type RoomId } from "../site";

export const EASE = [0.22, 1, 0.36, 1] as const;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Smooth scrolling (mouse and trackpad only; phones keep native scrolling) ----------
let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (reducedMotion() || window.matchMedia("(pointer: coarse)").matches) return () => {};
  lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.11, stopInertiaOnNavigate: true });
  return () => {
    lenis?.destroy();
    lenis = null;
  };
}

// While the page is travelling somewhere on its own (a menu link, Skip, a key), so a stop on the way (the demo
// reel's) lets it through.
let travelUntil = 0;
let travelTo = "";
const travel = (ms: number, to = "") => {
  travelUntil = performance.now() + ms;
  travelTo = to;
};
/** Whether the page is travelling on its own: anywhere, or (with an id) to that section. */
export const travelling = (to?: string) => performance.now() < travelUntil && (to === undefined || travelTo === to);

/** Stop the page where it is going and put it at y at once (the reel catching a fast scroll on its way past). */
export function holdAt(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo({ top: y, behavior: "instant" });
}

export const pauseScroll = (paused: boolean) => (paused ? lenis?.stop() : lenis?.start());

/** The page's scroller, for sideways gestures (src/lib/sideways.ts): through the smooth scroller when it's on. */
export const deskScroller: Scroller = {
  y: () => (lenis ? lenis.targetScroll : window.scrollY),
  to: (y, smooth) => {
    travel(smooth ? 900 : 100);
    if (lenis) lenis.scrollTo(y, smooth ? { duration: 0.7 } : { immediate: true });
    else window.scrollTo({ top: y, behavior: smooth && !reducedMotion() ? "smooth" : "instant" });
  },
};

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const instant = reducedMotion() || document.visibilityState === "hidden";
  travel(instant ? 100 : 1600, id);
  if (lenis && !instant) lenis.scrollTo(el, { duration: 1.3 });
  else el.scrollIntoView({ behavior: instant ? "instant" : "smooth" });
}

/** Be at a section at once, with no travel (used when the page has just changed length under the visitor). */
export function jumpToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  travel(100, id);
  if (lenis) lenis.scrollTo(el, { immediate: true, force: true });
  else el.scrollIntoView({ behavior: "instant", block: "start" });
}

export function scrollToTop() {
  travel(100);
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo({ top: 0, behavior: "instant" });
}

// ---------- Which room the visitor is in ----------
let current: RoomId = "entrance";
const listeners = new Set<() => void>();

/** Watches which room crosses the middle of the screen (an observer, so nothing runs per scrolled frame). */
export function startRoomTracking() {
  const els = ROOMS.map((r) => document.getElementById(r.id)).filter(Boolean) as HTMLElement[];
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const id = e.target.id as RoomId;
        if (id !== current) {
          current = id;
          listeners.forEach((l) => l());
        }
      }
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

/**
 * Sets data-paused="true" on an element while the visitor is in any other room, without re-rendering anything
 * (CSS uses it to pause loops like the rain).
 */
export function usePauseOutside(ref: RefObject<HTMLElement | null>, room: RoomId) {
  useEffect(() => {
    const update = () => ref.current?.setAttribute("data-paused", String(current !== room));
    update();
    listeners.add(update);
    return () => {
      listeners.delete(update);
    };
  }, [ref, room]);
}

export function useRoom(): RoomId {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
    () => current,
  );
}

// ---------- Scroll-linked scenes ----------
type Offset = NonNullable<Parameters<typeof useScroll>[0]>["offset"];

/** 0 to 1 as an element scrolls through its offsets (layout is measured by framer-motion, not per frame here). */
export function useProgress(ref: RefObject<HTMLElement | null>, offset: Offset = ["start start", "end end"]) {
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return useTransform(() => scrollYProgress.get());
}

/** `will-change: transform` only while a scroll range is playing. */
export function useLayerWhile(p: MotionValue<number>, from = 0, to = 1): MotionValue<string> {
  return useTransform((): string => {
    const v = p.get();
    return v > from && v < to ? "transform" : "auto";
  });
}

/** True while the element is on (or near) the screen: for pausing loops and lazy work. */
export function useOnScreen(ref: RefObject<Element | null>, margin = "200px") {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(!!e?.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return on;
}

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Window size, updated on resize (ignoring a phone's address bar sliding away). */
export function useViewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [vp, setVp] = useState(read);
  useEffect(() => {
    let t = 0;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        const next = read();
        setVp((prev) => (prev.w !== next.w || Math.abs(prev.h - next.h) > 140 ? next : prev));
      }, 120);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return vp;
}

/**
 * For elements that zoom with the scroll. While the scale changes, the element moves as a ready-drawn layer
 * (cheap); once scrolling pauses it goes back to normal painting, so it is redrawn sharp. A growing layer gets
 * blurry, so it is redrawn each time it has grown 1.5x, up to `redrawUpTo` (redrawing a layer many times the size of
 * the screen costs more than the blur).
 */
export function useZoomLayer(ref: RefObject<HTMLElement | null>, scale: MotionValue<number>, redrawUpTo = Infinity) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let drawnAt = 0;
    let idle = 0;
    let raf = 0;
    const settle = () => {
      el.style.willChange = "";
      drawnAt = 0;
    };
    const unsubscribe = scale.on("change", (s) => {
      window.clearTimeout(idle);
      idle = window.setTimeout(settle, 300);
      if (drawnAt === 0) {
        el.style.willChange = "transform";
        drawnAt = s;
      } else if (s <= redrawUpTo && (s / drawnAt > 1.5 || drawnAt / s > 1.5)) {
        el.style.willChange = "";
        drawnAt = s;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          el.style.willChange = "transform";
        });
      }
    });
    return () => {
      unsubscribe();
      window.clearTimeout(idle);
      cancelAnimationFrame(raf);
    };
  }, [ref, scale, redrawUpTo]);
}
