// The upper floors: 05 Afterthoughts (reflections), 06 Off the Clock, the studio across the skybridge (personal projects)
// and 07 Framed & Earned (certifications).
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { Award } from "lucide-react";
import { useRef } from "react";
import { T } from "@/components/tbd";
import { str } from "@/content/tbd";
import { certifications } from "@/content/profile";
import { reflections } from "@/content/ojt";
import { mainPortfolioUrl, personalProjects } from "@/content/personal";
import { Floor, FloorHeader, ScrollWords } from "./kit";
import Skyline from "./Skyline";
import { EASE, Reveal, useProgress } from "../lib/motion";
import { BtnGlass } from "./Glass";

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
    <div ref={ref} aria-hidden="true" className="mb-16 md:mb-20">
      <div className="flex items-center gap-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">Tower A · Office</span>
        <div className="relative h-14 flex-1 overflow-hidden">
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

function ProjectCard({ p, i }: { p: (typeof personalProjects)[number]; i: number }) {
  const reduce = useReducedMotion();
  return (
    <li>
      <a href={mainPortfolioUrl} className="group card-lift block h-full overflow-hidden rounded-lg border border-line bg-panel no-underline">
        {/* The picture opens like a pair of doors as it scrolls in. */}
        <motion.div
          initial={reduce ? false : { clipPath: "inset(0 50% 0 50%)" }}
          whileInView={{ clipPath: "inset(0 0% 0 0%)" }}
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          transition={{ duration: 1.1, ease: EASE, delay: (i % 3) * 0.08 }}
          className="aspect-[4/3] overflow-hidden bg-panel-2"
        >
          <img src={p.image} alt={p.title} loading="lazy" className="zoom-img size-full object-cover" />
        </motion.div>
        <div className="p-5">
          <p className="eyebrow text-[10px]">{p.kind}</p>
          <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-paper group-hover:text-gold-hi">{p.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.blurb}</p>
        </div>
        <span className="sr-only"> (opens the full portfolio)</span>
      </a>
    </li>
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
        intro="Across the skybridge is my own studio: illustration, branding and packaging from outside the OJT."
      />
      <Skybridge />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {personalProjects.map((p, i) => (
          <ProjectCard key={p.title} p={p} i={i} />
        ))}
      </ul>
      <div className="mt-12 flex justify-center">
        <a className="btn btn-gold" href={mainPortfolioUrl}><BtnGlass gold />
          See the full portfolio <span aria-hidden="true">→</span>
        </a>
      </div>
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
              className="pointer-events-none absolute -inset-x-[14%] -top-32 bottom-[-12%] [clip-path:polygon(46%_0,54%_0,100%_100%,0_100%)] bg-[linear-gradient(180deg,transparent,rgb(241_220_154/0.2)_28%,rgb(241_220_154/0.06)_70%,transparent)]"
            />
            {/* Nail and hanging wire */}
            <span aria-hidden="true" className="absolute -top-8 left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-gold-hi shadow" />
            <span aria-hidden="true" className="absolute -top-7 left-[28%] h-px w-[44%] origin-center bg-transparent">
              <span className="absolute left-0 top-0 h-px w-1/2 origin-right rotate-[16deg] bg-gold/60" />
              <span className="absolute right-0 top-0 h-px w-1/2 origin-left -rotate-[16deg] bg-gold/60" />
            </span>
            <div className="frame-swing relative rounded-sm bg-linear-to-br from-gold-hi via-gold-lo to-gold p-2.5 shadow-2xl shadow-black/60">
              <div className="bg-[#f6f3ec] p-2">
                <div className="flex min-h-56 flex-col items-center justify-center border border-gold/50 px-5 py-8 text-center text-ink">
                  <Award className="size-9 text-gold-lo" strokeWidth={1.3} aria-hidden="true" />
                  <h3 className="mt-4 font-serif text-[1.6rem] leading-tight">
                    <T value={c.name} />
                  </h3>
                  <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-black/60">
                    <T value={c.issuer} />
                  </p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-black/60">
                    <T value={c.date} />
                  </p>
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
