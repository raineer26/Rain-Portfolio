// The ride from the front desk to the IT Department: the floor display rolls from 02 to 03, it dings,
// the doors part, and the camera steps out onto the office floor. Decorative; skipped with reduced motion.
import { motion, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { useLayerWhile, useProgress, useZoomLayer } from "../lib/motion";
import { CeilingGrid } from "./kit";

const FLOOR_ROW = ["01", "02", "03", "04", "05", "06", "07"];

function IndicatorDigit({ n, p }: { n: string; p: MotionValue<number> }) {
  const on02 = useTransform(p, [0.3, 0.36], [1, 0.22]);
  const on03 = useTransform(p, [0.3, 0.36], [0.22, 1]);
  const opacity = n === "02" ? on02 : n === "03" ? on03 : 0.22;
  return (
    <motion.span style={{ opacity }} className="led">
      {n}
    </motion.span>
  );
}

function Office({ uid }: { uid: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0b0b0c]">
      <div className="absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(60%_70%_at_50%_0%,rgb(241_220_154/0.16),transparent)]" />
      {/* Ceiling light strips */}
      <div className="absolute inset-x-[12%] top-[8%] grid grid-cols-3 gap-[8%]">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1.5 rounded-full bg-gold-hi/70 shadow-[0_0_24px_rgb(241_220_154/0.7)]" />
        ))}
      </div>
      <CeilingGrid uid={`office-grid-${uid}`} className="absolute inset-x-0 top-0 h-[54%] w-full" />
      {/* Rows of desks with lit monitors */}
      <div className="absolute inset-x-[8%] bottom-[16%] grid grid-cols-4 gap-[4%]">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col items-center">
            <span className="h-[clamp(18px,3vw,34px)] w-[70%] rounded-sm border border-gold/40 bg-[linear-gradient(160deg,rgb(241_220_154/0.35),rgb(201_161_74/0.08))]" />
            <span className="h-2 w-[18%] bg-gold/30" />
            <span className="h-2 w-full rounded-sm bg-[#1d1b17]" />
          </div>
        ))}
      </div>
      <div className="relative flex h-full flex-col items-center justify-center px-6 pb-[12%] text-center">
        <p className="eyebrow">Floor 03</p>
        <p className="display mt-3 text-[clamp(2.8rem,9vw,7.5rem)]">
          IT <span className="accent font-normal">Department</span>
        </p>
        <p className="mt-4 text-muted">Where the OJT happened.</p>
      </div>
    </div>
  );
}

function Ride() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useProgress(ref);
  const unitScale = useTransform(p, [0, 0.28, 0.55, 0.9], [0.9, 1, 1, 1.8]);
  const officeOpacity = useTransform(p, [0.7, 0.88], [0, 1]);
  const roll = useTransform(p, [0.28, 0.38], ["0%", "-50%"]);
  const ringOpacity = useTransform(p, [0.38, 0.42, 0.52], [0, 1, 0]);
  const ringScale = useTransform(p, [0.38, 0.52], [0.8, 1.9]);
  const left = useTransform(p, [0.46, 0.74], ["0%", "-100%"]);
  const right = useTransform(p, [0.46, 0.74], ["0%", "100%"]);
  const chrome = useTransform(p, [0.62, 0.86], [1, 0]);
  const arrow = useTransform(p, [0.05, 0.12, 0.42, 0.48], [0.25, 1, 1, 0.25]);
  const unitRef = useRef<HTMLDivElement>(null);
  useZoomLayer(unitRef, unitScale);
  const doorsMoving = useLayerWhile(p, 0.45, 0.75);
  const officeFading = useLayerWhile(p, 0.69, 0.89);

  return (
    <div ref={ref} aria-hidden="true" className="relative h-[220svh]">
      <div className="fluted sticky top-0 flex h-svh items-center justify-center overflow-hidden [contain:paint]">
        <motion.div style={{ opacity: chrome }} className="eyebrow absolute left-1/2 top-[11svh] -translate-x-1/2 text-center text-[11px] text-muted">
          Going up · Front desk → IT Department
        </motion.div>
        <motion.div ref={unitRef} style={{ scale: unitScale, transformOrigin: "50% 60%" }} className="relative flex w-[min(560px,84vw)] flex-col items-center">
          {/* Floor display */}
          <motion.div style={{ opacity: chrome }} className="relative mb-4 flex flex-col items-center">
            <div className="relative flex items-center gap-3 rounded-md border border-line bg-black px-4 py-2">
              <motion.span style={{ opacity: arrow }} className="led text-sm">
                ▲
              </motion.span>
              <span className="relative h-8 overflow-hidden">
                <motion.span style={{ y: roll }} className="led flex flex-col text-[28px] font-semibold leading-8">
                  <span>02</span>
                  <span>03</span>
                </motion.span>
              </span>
              <motion.span style={{ opacity: ringOpacity, scale: ringScale }} className="absolute inset-0 rounded-md border-2 border-gold-hi" />
            </div>
            <div className="mt-3 flex gap-3 font-mono text-[11px] tabular-nums">
              {FLOOR_ROW.map((n) => (
                <IndicatorDigit key={n} n={n} p={p} />
              ))}
            </div>
          </motion.div>
          {/* Doors in their frame */}
          <div className="relative w-full rounded-t-[6px] bg-linear-to-b from-gold-hi via-gold to-gold-lo p-[5px] pb-0">
            <div className="relative h-[min(58svh,560px)] overflow-hidden bg-black">
              <Office uid="cab" />
              <motion.div style={{ x: left, willChange: doorsMoving }} className="brushed absolute inset-y-0 left-0 w-1/2 border-r border-gold/80">
                <span className="absolute right-4 top-1/2 h-24 w-px -translate-y-1/2 bg-gold/50" />
              </motion.div>
              <motion.div style={{ x: right, willChange: doorsMoving }} className="brushed absolute inset-y-0 right-0 w-1/2 border-l border-gold/80">
                <span className="absolute left-4 top-1/2 h-24 w-px -translate-y-1/2 bg-gold/50" />
              </motion.div>
            </div>
          </div>
          {/* Call buttons */}
          <motion.div
            style={{ opacity: chrome }}
            className="brushed absolute -right-4 top-1/2 hidden translate-x-full flex-col gap-2 rounded-xl border border-line p-2 sm:flex"
          >
            <span className="led grid size-9 place-items-center rounded-full border border-gold-hi/70 text-xs">▲</span>
            <span className="grid size-9 place-items-center rounded-full border border-white/15 font-mono text-xs text-dim">▼</span>
          </motion.div>
        </motion.div>
        {/* Stepping out: the office fills the screen. */}
        <motion.div style={{ opacity: officeOpacity, willChange: officeFading }} className="absolute inset-0">
          <Office uid="floor" />
        </motion.div>
      </div>
    </div>
  );
}

export default function ElevatorRide() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return <Ride />;
}
