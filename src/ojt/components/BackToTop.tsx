// A small round "back to top" button on liquid glass, bottom right, shown once you're past the entrance.
// Its gold ring fills a step for each floor you've reached (a continuous ring would repaint on every scrolled frame).
// One click jumps straight back to the entrance.
import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { FLOORS, jumpToTop, useFloor } from "../lib/scroll";
import Glass from "./Glass";

export default function BackToTop() {
  const { floor } = useFloor();
  const shown = floor.id !== "top";
  const climbed = FLOORS.findIndex((f) => f.id === floor.id) / (FLOORS.length - 1);

  // Always mounted, hidden at the entrance: its glass is then prepared while the page loads, instead of
  // stalling a frame mid-scroll the first time it appears.
  return (
    <motion.button
      type="button"
      onClick={jumpToTop}
      aria-label="Back to top"
      inert={!shown}
      initial={false}
      animate={shown ? { opacity: 1, y: 0, visibility: "visible" } : { opacity: 0, y: 12, transitionEnd: { visibility: "hidden" } }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="group fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-[calc(1.5rem+env(safe-area-inset-right))] z-40 grid size-12 place-items-center rounded-full text-gold-hi transition-[translate,scale] duration-150 ease-out hover:-translate-y-0.5 active:scale-95 motion-reduce:transition-none xl:right-[28px]"
    >
      <Glass radius={24} config={{ bezelWidth: 12, refractionStrength: 9 }} />
      <svg aria-hidden="true" viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90">
        <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
        <circle
          cx="24"
          cy="24"
          r="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - climbed}
          className="transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
        />
      </svg>
      <ArrowUp className="relative size-[18px] transition-transform duration-150 ease-out group-hover:-translate-y-px" strokeWidth={1.75} />
    </motion.button>
  );
}
