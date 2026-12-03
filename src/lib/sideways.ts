// Sideways gestures in a pinned scene that moves sideways as the page scrolls down (the desk's project tour and
// sketchbook, the OJT site's row of websites). Shared by both sites; each passes its own scroller.
import { useEffect, useRef, type RefObject } from "react";

export type Scroller = {
  /** Where the page is headed (the smooth scroller's target, or scrollY). */
  y: () => number;
  /** Go to a page Y, smoothly or at once. */
  to: (y: number, smooth: boolean) => void;
};

/**
 * A sideways trackpad swipe or tilted wheel scrolls the page as if it were up or down; a sideways finger swipe goes
 * one step (one project, one page) forward or back. `steps()` gives each step's page Y, or null when the scene is
 * off (then sideways gestures are left alone). Up/down scrolling is untouched.
 */
export function useSideways(ref: RefObject<HTMLElement | null>, steps: () => number[] | null, scroller: Scroller) {
  // The latest steps and scroller, read when a gesture happens (so the listeners are added once).
  const latest = useRef({ steps, scroller });
  latest.current = { steps, scroller };
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Sideways finger moves come to us instead of panning the page; up/down stays native.
    el.style.touchAction = "pan-y";
    const pinned = () => {
      const r = el.getBoundingClientRect();
      return r.top <= 1 && r.bottom >= innerHeight - 1;
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) < 1 || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !pinned() || !latest.current.steps()) return;
      e.preventDefault(); // also stops the browser's swipe-to-go-back
      const { scroller: s } = latest.current;
      s.to(s.y() + e.deltaX * (e.deltaMode === 1 ? 40 : 1), false);
    };
    let start: { x: number; y: number } | null = null;
    const onStart = (e: TouchEvent) => {
      const t = e.touches[0];
      start = e.touches.length === 1 && t ? { x: t.clientX, y: t.clientY } : null;
    };
    const onEnd = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (!start || !t) return;
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      start = null;
      const ys = latest.current.steps();
      if (!ys || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const now = window.scrollY;
      // Swipe left: forward (the next step below); swipe right: back.
      const to = dx < 0 ? ys.find((y) => y > now + 4) : [...ys].reverse().find((y) => y < now - 4);
      if (to !== undefined) latest.current.scroller.to(to, true);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      el.style.touchAction = "";
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchend", onEnd);
    };
  }, [ref]);
}

/** The page Y of a point `at` (0 to 1) of the way through a pinned scene's scroll. */
export function sceneY(el: HTMLElement, at: number) {
  return el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - innerHeight) * at;
}
