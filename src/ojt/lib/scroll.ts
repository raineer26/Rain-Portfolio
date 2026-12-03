// Smooth scrolling (Lenis) plus the "which floor am I on" store shared by the header and the elevator panel.
import Lenis from "lenis";
import type { Scroller } from "@/lib/sideways";
import { useSyncExternalStore } from "react";

// Each floor is named after what's on it, and together they follow one workday: clock in, meet the intern,
// swap cards, the roles, the work, the thinking after hours, the side projects, the framed proof.
export const FLOORS = [
  { id: "top", n: "G", place: "Clock In", title: "Home" },
  { id: "about", n: "01", place: "Behind the Badge", title: "Professional introduction" },
  { id: "contact", n: "02", place: "Card Exchange", title: "Digital calling card" },
  { id: "experience", n: "03", place: "Role Call", title: "OJT experience" },
  { id: "works", n: "04", place: "Screens & Scenes", title: "OJT works" },
  { id: "reflections", n: "05", place: "Afterthoughts", title: "Reflections" },
  { id: "projects", n: "06", place: "Off the Clock", title: "Personal projects" },
  { id: "certifications", n: "07", place: "Framed & Earned", title: "Certifications" },
] as const;

export type Floor = (typeof FLOORS)[number];

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;

export function startSmoothScroll() {
  // Phones and tablets keep their own native scrolling: Lenis doesn't smooth touch anyway, and would only add
  // work to every scrolled frame on the devices with the least to spare.
  if (reducedMotion() || window.matchMedia("(pointer: coarse)").matches) return () => {};
  lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.11, stopInertiaOnNavigate: true });
  return () => {
    lenis?.destroy();
    lenis = null;
  };
}

export const pauseScroll = (paused: boolean) => (paused ? lenis?.stop() : lenis?.start());

/** Scroll to a section by id; instant when motion is reduced or the tab is hidden. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const instant = reducedMotion() || document.visibilityState === "hidden";
  if (lenis && !instant) lenis.scrollTo(el, { duration: 1.4 });
  else el.scrollIntoView({ behavior: "instant" });
}

/** The page's scroller, for sideways gestures (src/lib/sideways.ts). */
export const ojtScroller: Scroller = {
  y: () => (lenis ? lenis.targetScroll : window.scrollY),
  to: (y, smooth) => {
    if (lenis) lenis.scrollTo(y, smooth && !reducedMotion() ? { duration: 0.7 } : { immediate: true });
    else window.scrollTo({ top: y, behavior: smooth && !reducedMotion() ? "smooth" : "instant" });
  },
};

/** Scroll to a position on the page: a short smooth ride, or instant with reduced motion. */
export function scrollToY(y: number) {
  if (lenis && !reducedMotion()) lenis.scrollTo(y, { duration: 0.9 });
  else window.scrollTo({ top: y, behavior: reducedMotion() ? "instant" : "smooth" });
}

/**
 * Straight back to the entrance in one jump (a smooth ride would replay every floor in reverse),
 * then hand keyboard and screen-reader focus to the page title.
 */
export function jumpToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo({ top: 0, behavior: "instant" });
  document.getElementById("top-title")?.focus({ preventScroll: true });
}

// ---------- Current floor and travel direction ----------
type FloorState = { floor: Floor; dir: "up" | "down" };
let state: FloorState = { floor: FLOORS[0], dir: "up" };
const listeners = new Set<() => void>();
const emit = (next: FloorState) => {
  if (next.floor === state.floor && next.dir === state.dir) return;
  state = next;
  listeners.forEach((l) => l());
};

/**
 * Watches which section crosses the middle of the screen, and which way the visitor came in: a floor arriving
 * from below its top edge is still on screen (riding up); one arriving from above has its top already gone.
 * An observer instead of a scroll handler, so nothing runs on every scrolled frame.
 */
export function startFloorTracking() {
  const els = FLOORS.map((f) => document.getElementById(f.id)).filter(Boolean) as HTMLElement[];
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const floor = FLOORS.find((f) => f.id === e.target.id);
        if (floor) emit({ floor, dir: e.boundingClientRect.top >= 0 ? "up" : "down" });
      }
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

export function useFloor() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}
