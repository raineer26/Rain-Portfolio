// Desktop navigation styled as an elevator's call panel, no bigger than before:
// - a floor display on top that rolls to each new floor, its arrow pointing the way you're travelling;
// - floor buttons that stay lit from the moment you press one until the ride arrives, then the display dings;
// - braille beside each button and a brass nameplate that slides out on hover, as in a real lift;
// - a bell at the bottom that rings through to the calling card.
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BellRing } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { FLOORS, scrollToId, useFloor } from "../lib/scroll";

// Braille cells for each floor (decorative: screen readers get the link names instead).
const BRAILLE: Record<string, string> = { G: "⠛", "01": "⠁", "02": "⠃", "03": "⠉", "04": "⠙", "05": "⠑", "06": "⠋", "07": "⠛" };

const PLATE =
  "pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-[3px] bg-linear-to-b from-[#ecd79c] via-gold to-[#a7802e] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1d160a] opacity-0 shadow-[inset_0_1px_0_rgb(255_255_255/0.45),0_6px_16px_rgb(0_0_0/0.55)] [text-shadow:0_1px_0_rgb(255_255_255/0.35)] transition duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100";

function Display({ travelling, ding }: { travelling: boolean; ding: number }) {
  const { floor, dir } = useFloor();
  const reduce = useReducedMotion();
  const shift = dir === "up" ? 12 : -12;
  return (
    <div aria-hidden="true" className="relative flex h-8 items-center justify-center gap-1 overflow-hidden rounded-md border border-line bg-black">
      <span className={cn("led text-[9px]", travelling && "animate-pulse")}>{dir === "up" ? "▲" : "▼"}</span>
      <span className="relative h-5 w-[2.2ch] overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.span
            key={floor.n}
            initial={reduce ? false : { y: shift, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -shift, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="led absolute inset-0 text-center text-sm font-semibold leading-5"
          >
            {floor.n}
          </motion.span>
        </AnimatePresence>
      </span>
      {/* The arrival "ding": the display's frame flashes once. */}
      {ding > 0 && !reduce && (
        <motion.span
          key={ding}
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="absolute inset-0 rounded-md border border-gold-hi shadow-[inset_0_0_10px_rgb(241_220_154/0.6)]"
        />
      )}
    </div>
  );
}

export default function ElevatorPanel() {
  const { floor } = useFloor();
  const [target, setTarget] = useState<string | null>(null);
  const [ding, setDing] = useState(0);

  // The pressed button stays lit until the ride arrives (or gives up after a while, if you scroll elsewhere).
  useEffect(() => {
    if (!target) return;
    if (floor.id === target) {
      setTarget(null);
      setDing((d) => d + 1);
      return;
    }
    const t = window.setTimeout(() => setTarget(null), 4000);
    return () => window.clearTimeout(t);
  }, [floor.id, target]);

  // A proper ride (about a second and a half) rather than the near-instant jump of a plain link, so the lit button
  // and the display rolling through the floors can be seen. Keyboard focus moves to the floor you ride to.
  const ride = (id: string, here: boolean) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (here) return;
    setTarget(id);
    history.replaceState(null, "", `#${id}`);
    document.getElementById(id === "top" ? "top-title" : `${id}-title`)?.focus({ preventScroll: true });
    scrollToId(id);
  };

  return (
    <nav aria-label="Floors" className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 xl:block">
      <div className="brushed grid gap-1.5 rounded-[20px] border border-line p-2 shadow-2xl shadow-black/60">
        <Display travelling={target !== null} ding={ding} />
        <ul className="grid gap-1.5">
          {[...FLOORS].reverse().map((f) => {
            const here = f.id === floor.id;
            const called = f.id === target;
            return (
              <li key={f.id} className="group relative flex items-center gap-1">
                <span aria-hidden="true" className="w-[7px] text-[10px] leading-none text-gold/45">
                  {BRAILLE[f.n]}
                </span>
                <a
                  href={`#${f.id}`}
                  onClick={ride(f.id, here)}
                  aria-label={f.id === "top" ? "Ground floor: back to the top" : `Floor ${f.n}: ${f.title}`}
                  aria-current={here ? "location" : undefined}
                  className={cn(
                    // 36px buttons keep the panel small; an invisible 3px margin around each makes them easier to hit.
                    "relative grid size-9 place-items-center rounded-full border font-mono text-xs font-semibold tabular-nums no-underline transition-[color,border-color,background-color,box-shadow,scale] duration-200 after:absolute after:-inset-[3px] after:content-[''] active:scale-90",
                    called
                      ? "border-gold-hi bg-gold/30 text-gold-hi shadow-[0_0_16px_rgb(241_220_154/0.7),inset_0_0_8px_rgb(241_220_154/0.35)]"
                      : here
                        ? "border-gold-hi bg-gold/15 text-gold-hi shadow-[0_0_14px_rgb(241_220_154/0.45),inset_0_0_8px_rgb(241_220_154/0.25)]"
                        : "border-white/15 bg-black/40 text-muted hover:border-gold hover:text-gold-hi",
                  )}
                >
                  {f.n}
                </a>
                <span aria-hidden="true" className={PLATE}>
                  {f.n === "G" ? "Clock In · Entrance" : f.place}
                </span>
              </li>
            );
          })}
        </ul>
        {/* The bell rings through to the front desk: the calling card. */}
        <div className="group relative flex justify-end border-t border-white/10 pt-1.5">
          <a
            href="#contact"
            aria-label="Ring the bell: go to my calling card"
            className="relative grid size-9 place-items-center rounded-full border border-gold/40 bg-black/40 text-gold no-underline after:absolute after:-inset-[3px] after:content-[''] transition-[color,border-color,scale] duration-200 hover:border-gold-hi hover:text-gold-hi active:scale-90"
          >
            <BellRing aria-hidden="true" className="bell size-4" strokeWidth={1.75} />
          </a>
          <span aria-hidden="true" className={PLATE}>
            Ring for my card
          </span>
        </div>
      </div>
    </nav>
  );
}
