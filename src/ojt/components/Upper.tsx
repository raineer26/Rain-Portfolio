// The upper floors: 05 Afterthoughts (reflections), 06 Off the Clock, the studio across the skybridge (personal projects)
// and 07 Framed & Earned (certifications).
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { Award } from "lucide-react";
import { useRef } from "react";
import { T } from "@/components/tbd";
import { str } from "@/content/tbd";
import { certifications } from "@/content/profile";
import { reflections } from "@/content/ojt";
import { Floor, FloorHeader, ScrollWords } from "./kit";
import Skyline from "./Skyline";
import TowerB from "./TowerB";
import { Reveal, useProgress } from "../lib/motion";

export function Reflections() {
  return (
    <Floor id="reflections" className="overflow-hidden bg-panel">
      {/* The boardroom window: the city at night behind the glass. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] opacity-40 [mask-image:linear-gradient(180deg,#000,transparent)]">
        <Skyline className="absolute bottom-0 h-1/2 w-full" />
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_calc(25%-1px),rgb(201_161_74/0.25)_calc(25%-1px)_25%)]" />
      </div>
      <FloorHeader
        id="reflections"
        n="05"
        place="Afterthoughts"
        title="Reflections"
        intro="Looking back on the OJT after hours, by the window: what I learned and where it points me next."
      />
      <ol className="grid gap-20 md:gap-28">
        {reflections.map((r, i) => (
          <li key={r.prompt} className="grid gap-6 md:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)] md:gap-14">
            <div className="md:sticky md:top-32 md:self-start">
              <p className="font-mono text-xs tabular-nums text-gold">{String(i + 1).padStart(2, "0")} / {String(reflections.length).padStart(2, "0")}</p>
              <h3 className="accent mt-2 text-[clamp(1.9rem,3.2vw,2.8rem)] leading-tight">{r.prompt}</h3>
            </div>
            <div data-tbd={typeof r.answer === "string" ? undefined : r.answer.note}>
              <ScrollWords
                text={str(r.answer) || "(answer to come)"}
                className="font-display text-[clamp(1.5rem,2.8vw,2.4rem)] font-semibold leading-[1.22] tracking-tight"
              />
            </div>
          </li>
        ))}
      </ol>
    </Floor>
  );
}

/** Crossing from Tower A (the office) to Tower B (my own studio): a car travels the bridge as you scroll. */
function Skybridge() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const p = useProgress(ref, ["start 0.9", "end 0.45"]);
  const car = useTransform(p, [0, 1], ["0%", "100%"]);
  const fill = useTransform(p, [0, 1], [0, 1]);
  return (
    <div ref={ref} aria-hidden="true" className="mb-5 md:mb-6">
      <div className="flex items-center gap-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">Tower A · Office</span>
        <div className="relative h-10 flex-1 overflow-hidden">
          <div className="absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 rounded-sm border-y border-gold/40 bg-[repeating-linear-gradient(90deg,rgb(201_161_74/0.12)_0_2px,transparent_2px_34px)]" />
          <motion.div style={reduce ? { scaleX: 1 } : { scaleX: fill }} className="absolute inset-x-0 top-1/2 h-px origin-left bg-gold" />
          <div className="absolute inset-y-0 left-0 right-10">
            <motion.div style={{ x: reduce ? "100%" : car }} className="absolute inset-0">
              <span className="absolute left-0 top-1/2 block h-6 w-10 -translate-y-1/2 rounded-sm border border-gold-hi bg-gold/30 shadow-[0_0_18px_rgb(241_220_154/0.5)]" />
            </motion.div>
          </div>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-gold">Tower B · Studio</span>
      </div>
    </div>
  );
}

export function Projects() {
  return (
    <Floor id="projects" className="bg-ink">
      <FloorHeader
        id="projects"
        n="06"
        place="Off the Clock"
        title="Personal"
        accent="projects"
        intro="Across the skybridge, Tower B: my own work from outside the OJT. Every lit window is a project."
      />
      <Skybridge />
      <TowerB />
    </Floor>
  );
}

export function Certifications() {
  const reduce = useReducedMotion();
  // overflow-x-clip: the frames start tilted before they swing level, and the corners must not widen the page.
  return (
    <Floor id="certifications" className="overflow-x-clip bg-panel">
      <FloorHeader
        id="certifications"
        n="07"
        place="Framed & Earned"
        title="Certifications"
        accent="& training"
        intro="The top floor: certificates, training and the paper that says the 486 hours are done."
      />
      <ul className="grid gap-x-8 gap-y-16 pt-6 sm:grid-cols-2 lg:grid-cols-3">
        {certifications.map((c, i) => (
          <motion.li
            key={i}
            initial={reduce ? false : { rotate: -9, opacity: 0 }}
            whileInView={{ rotate: 0, opacity: 1 }}
            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
            transition={{ type: "spring", bounce: 0.3, visualDuration: 0.9, delay: reduce ? 0 : i * 0.12 }}
            style={{ transformOrigin: "50% -28px" }}
            className="relative"
          >
            {/* A spotlight switches on above each frame once it has swung level, with a lamp's flicker. */}
            <motion.span
              aria-hidden="true"
              initial={reduce ? false : { opacity: 0 }}
              whileInView={{ opacity: [0, 1, 0.35, 1] }}
              viewport={{ once: true, margin: "0px 0px -15% 0px" }}
              transition={{ duration: 0.7, times: [0, 0.25, 0.45, 1], delay: reduce ? 0 : 0.55 + i * 0.12 }}
              className="pointer-events-none absolute -inset-x-[14%] -top-32 bottom-[-12%] bg-[conic-gradient(from_158deg_at_50%_0%,transparent_0deg,rgb(241_220_154/0.08)_12deg,rgb(241_220_154/0.13)_22deg,rgb(241_220_154/0.08)_32deg,transparent_44deg)] [mask-image:linear-gradient(180deg,transparent,#000_22%,#000_60%,transparent)]"
            />
            {/* Nail and hanging wire */}
            <span aria-hidden="true" className="absolute -top-8 left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-gold-hi shadow" />
            <span aria-hidden="true" className="absolute -top-7 left-[28%] h-px w-[44%] origin-center bg-transparent">
              <span className="absolute left-0 top-0 h-px w-1/2 origin-right rotate-[16deg] bg-gold/60" />
              <span className="absolute right-0 top-0 h-px w-1/2 origin-left -rotate-[16deg] bg-gold/60" />
            </span>
            <div className="frame-swing relative rounded-sm bg-linear-to-br from-gold-hi via-gold-lo to-gold p-2.5 shadow-2xl shadow-black/60">
              {/* A certificate drawn in the frame until the scan arrives: double rule, the course, the name, a seal. */}
              <div className="bg-[#f6f3ec] p-2">
                <div className="relative border-[3px] border-double border-gold-lo/70 p-1.5">
                  <div className="relative flex min-h-60 flex-col items-center justify-center overflow-hidden border border-gold/40 bg-[radial-gradient(70%_60%_at_50%_40%,#fffdf7,#f3ecdc)] px-5 pb-7 pt-7 text-center text-ink">
                    <p className="font-mono text-[9px] uppercase tracking-[0.32em] text-gold-lo">Certificate</p>
                    <h3 className="mt-2 font-serif text-[1.45rem] italic leading-tight">
                      <T value={c.name} />
                    </h3>
                    <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-black/45">presented to</p>
                    <p className="font-display text-lg font-bold tracking-tight">Raineer C. Rosado</p>
                    <span aria-hidden="true" className="mt-3 block h-px w-2/3 bg-[linear-gradient(90deg,transparent,rgb(138_100_32/0.5),transparent)]" />
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-black/60">
                      <T value={c.issuer} /> · <T value={c.date} />
                    </p>
                    {/* The seal */}
                    <span aria-hidden="true" className="absolute right-2.5 top-2.5 grid size-10 place-items-center rounded-full bg-[conic-gradient(from_0deg,#f1dc9a,#c9a14a,#8a6420,#c9a14a,#f1dc9a)] shadow-[0_2px_4px_rgb(0_0_0/0.25)]">
                      <span className="grid size-7 place-items-center rounded-full border border-[#8a6420]/50 bg-[#d9b45e]">
                        <Award className="size-4 text-[#5c4210]" strokeWidth={1.6} />
                      </span>
                    </span>
                  </div>
                </div>
              </div>
              {/* The frame waits in the dark until its light comes on. */}
              <motion.span
                aria-hidden="true"
                initial={reduce ? false : { opacity: 1 }}
                whileInView={{ opacity: [1, 0, 0.6, 0] }}
                viewport={{ once: true, margin: "0px 0px -15% 0px" }}
                transition={{ duration: 0.7, times: [0, 0.25, 0.45, 1], delay: reduce ? 0 : 0.55 + i * 0.12 }}
                className="pointer-events-none absolute inset-0 rounded-sm bg-black/65"
                style={reduce ? { opacity: 0 } : undefined}
              />
            </div>
          </motion.li>
        ))}
      </ul>
      <Reveal className="mt-16 text-center text-muted">
        <p>Thank you for taking the tour. The way out is just below.</p>
      </Reveal>
    </Floor>
  );
}
