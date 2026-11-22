// A small round "back to top" button, bottom right, shown once you're past the entrance.
// Its gold ring fills a step for each floor you've reached (a continuous ring would repaint on every scrolled frame).
// One click jumps straight back to the entrance.
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { FLOORS, jumpToTop, useFloor } from "../lib/scroll";

export default function BackToTop() {
  const { floor } = useFloor();
  const shown = floor.id !== "top";
  const climbed = FLOORS.findIndex((f) => f.id === floor.id) / (FLOORS.length - 1);

  return (
    <AnimatePresence>
      {shown && (
        <motion.button
          type="button"
          onClick={jumpToTop}
          aria-label="Back to top"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="group fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-[calc(1rem+env(safe-area-inset-right))] z-40 grid size-12 place-items-center rounded-full bg-ink/90 text-gold-hi shadow-lg shadow-black/50 transition-[translate,scale] duration-150 ease-out hover:-translate-y-0.5 active:scale-95 motion-reduce:transition-none xl:right-[29px]"
        >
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
          <ArrowUp className="size-[18px] transition-transform duration-150 ease-out group-hover:-translate-y-px" strokeWidth={1.75} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
