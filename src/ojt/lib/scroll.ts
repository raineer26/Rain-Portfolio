// Smooth scrolling (Lenis) plus the "which floor am I on" store shared by the header and the elevator panel.
import Lenis from "lenis";
import { useSyncExternalStore } from "react";

export const FLOORS = [
  { id: "top", n: "G", place: "Entrance", title: "Home" },
  { id: "about", n: "01", place: "Lobby", title: "Professional introduction" },
  { id: "contact", n: "02", place: "Front desk", title: "Digital calling card" },
  { id: "experience", n: "03", place: "IT Department", title: "OJT experience" },
  { id: "works", n: "04", place: "Work floor", title: "OJT works" },
  { id: "reflections", n: "05", place: "Boardroom", title: "Reflections" },
  { id: "projects", n: "06", place: "Tower B studio", title: "Personal projects" },
  { id: "certifications", n: "07", place: "Hall of frames", title: "Certifications" },
] as const;

export type Floor = (typeof FLOORS)[number];

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (reducedMotion()) return () => {};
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

// ---------- Current floor and travel direction ----------
type FloorState = { floor: Floor; dir: "up" | "down" };
let state: FloorState = { floor: FLOORS[0], dir: "up" };
const listeners = new Set<() => void>();
const emit = (next: FloorState) => {
  if (next.floor === state.floor && next.dir === state.dir) return;
  state = next;
  listeners.forEach((l) => l());
};

/** Watches which section crosses the middle of the screen, and whether the visitor is going up or down the building. */
export function startFloorTracking() {
  const els = FLOORS.map((f) => document.getElementById(f.id)).filter(Boolean) as HTMLElement[];
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const floor = FLOORS.find((f) => f.id === e.target.id);
        if (floor) emit({ ...state, floor });
      }
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  els.forEach((el) => io.observe(el));
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) < 4) return;
    // Scrolling down the page = riding up the building.
    emit({ ...state, dir: y > lastY ? "up" : "down" });
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    io.disconnect();
    window.removeEventListener("scroll", onScroll);
  };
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
