// The websites and systems, each on a workstation monitor. On wide screens the row of desks slides sideways as you
// scroll (a pinned horizontal track) and each site scrolls inside its monitor; on phones they stack.
import { motion, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import { T } from "@/components/tbd";
import { webProjects, type WebProject } from "@/content/ojt";
import { Label } from "./kit";
import { Reveal, useLayerWhile, useMediaQuery, useProgress } from "../lib/motion";
import { BtnGlass } from "./Glass";

const ATTENDANCE_ROWS = [
  ["Employee 01", "8:02 AM", "5:04 PM", "On time"],
  ["Employee 02", "8:11 AM", "5:00 PM", "Late"],
  ["Employee 03", "7:55 AM", "—", "Clocked in"],
  ["Employee 04", "8:00 AM", "5:10 PM", "On time"],
  ["Employee 05", "7:58 AM", "5:02 PM", "On time"],
];

/** A mock of the attendance system with made-up rows: the real records stay private. */
function AttendanceMock() {
  return (
    <div className="@container absolute inset-0 flex bg-[#f4f2ec] text-[#141414]">
      <div className="flex w-[16%] flex-col gap-[6cqw] bg-[#121214] p-[2.4cqw]">
        <span className="hex block aspect-square w-[60%] bg-gold" />
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`block h-[1.2cqw] rounded-full ${i === 0 ? "bg-gold" : "bg-white/20"}`} />
        ))}
      </div>
      <div className="flex-1 p-[3cqw]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[1.6cqw] font-semibold uppercase tracking-wider text-black/50">Attendance</p>
            <p className="font-mono text-[4.4cqw] font-semibold tabular-nums leading-none">08:02:17</p>
          </div>
          <span className="rounded-full bg-[#141414] px-[2.6cqw] py-[1.2cqw] text-[1.8cqw] font-semibold text-gold-hi">Time in</span>
        </div>
        <table className="mt-[3cqw] w-full text-left text-[1.6cqw]">
          <thead className="text-black/50">
            <tr>
              <th className="pb-[1cqw] font-medium">Name</th>
              <th className="pb-[1cqw] font-medium">In</th>
              <th className="pb-[1cqw] font-medium">Out</th>
              <th className="pb-[1cqw] font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {ATTENDANCE_ROWS.map((r) => (
              <tr key={r[0]} className="border-t border-black/10">
                {r.map((c, j) => (
                  <td key={j} className="py-[1.1cqw] tabular-nums">
                    {j === 3 ? <span className={`rounded-full px-[1cqw] py-[0.3cqw] ${c === "Late" ? "bg-black/10" : "bg-gold/25"}`}>{c}</span> : c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <span className="absolute bottom-[2cqw] right-[2cqw] rounded bg-black/70 px-[1.2cqw] py-[0.5cqw] font-mono text-[1.4cqw] uppercase tracking-wider text-white">
        Mock · sample data
      </span>
    </div>
  );
}

function Screen({ project, progress }: { project: WebProject; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  // How tall the full-page capture is relative to its width; set once the image loads.
  const [ratio, setRatio] = useState(2.9);
  const travel = Math.max(0, (1 - 0.625 / ratio) * 100);
  const y = useTransform(progress, [0.15, 0.85], ["0%", `-${travel}%`]);
  const moving = useLayerWhile(progress, 0.14, 0.86);
  if (!project.screenshot) return <AttendanceMock />;
  if (!project.full || reduce) {
    return (
      <img
        src={project.screenshot}
        alt={`${project.name} website, homepage`}
        width={1600}
        height={900}
        loading="lazy"
        className="absolute inset-0 size-full object-cover object-top"
      />
    );
  }
  return (
    <motion.img
      src={project.full}
      alt={`${project.name} website, full homepage`}
      width={960}
      height={Math.round(960 * ratio)}
      loading="lazy"
      onLoad={(e) => setRatio(e.currentTarget.naturalHeight / e.currentTarget.naturalWidth)}
      style={{ y, willChange: moving }}
      className="absolute inset-x-0 top-0 h-auto w-full"
    />
  );
}

function Monitor({ project, progress }: { project: WebProject; progress: MotionValue<number> }) {
  return (
    <div>
      <div className="rounded-[14px] border border-gold/45 bg-[linear-gradient(180deg,#1b1b1e,#0d0d0f)] p-2 shadow-2xl shadow-black/60 sm:p-2.5">
        <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-panel-2">
          <Screen project={project} progress={progress} />
        </div>
      </div>
      <div aria-hidden="true" className="mx-auto h-8 w-[12%] bg-[linear-gradient(90deg,#1a1814,#3a3326,#1a1814)]" />
      <div aria-hidden="true" className="mx-auto h-2 w-[34%] rounded-t-md bg-[linear-gradient(90deg,#1a1814,#4a4130,#1a1814)]" />
    </div>
  );
}

function Details({ project, i, n }: { project: WebProject; i: number; n: number }) {
  return (
    <div>
      <p className="font-mono text-xs tabular-nums text-dim">
        {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
      </p>
      <p className="eyebrow mt-3">{project.kind}</p>
      <h4 className="display mt-3 text-[clamp(2rem,3.4vw,3.2rem)]">{project.name}</h4>
      <p className="mt-4 leading-relaxed text-muted">
        <T value={project.contribution} />
      </p>
      {project.credits.length > 0 && (
        <ul className="mt-4 grid gap-1 text-sm text-muted">
          {project.credits.map((c, j) => (
            <li key={j}>
              <span className="text-gold">{c.role}:</span> <T value={c.name} />
            </li>
          ))}
        </ul>
      )}
      {project.url && (
        <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn btn-line mt-7"><BtnGlass />
          Visit the live site <span aria-hidden="true">↗</span>
          <span className="sr-only">: {project.name} (opens in a new tab)</span>
        </a>
      )}
    </div>
  );
}

/** One slide of the wide-screen track; its screenshot scrolls while the slide is centred. */
function TrackSlide({ project, i, n, p }: { project: WebProject; i: number; n: number; p: MotionValue<number> }) {
  const step = 1 / (n - 1);
  const center = i * step;
  const progress = useTransform(p, [center - step * 0.55, center + step * 0.45], [0, 1]);
  return (
    <li className="grid w-[min(80vw,1120px)] shrink-0 grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-center gap-12">
      <Monitor project={project} progress={progress} />
      <Details project={project} i={i} n={n} />
    </li>
  );
}

function Track() {
  const ref = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [dist, setDist] = useState(0);
  const [active, setActive] = useState(0);
  const n = webProjects.length;

  useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => setDist(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const p = useProgress(ref);
  const slideP = useTransform(p, [0.06, 0.94], [0, 1]);
  const x = useTransform(slideP, [0, 1], [0, -dist]);
  const sliding = useLayerWhile(p, 0.05, 0.95);
  useMotionValueEvent(slideP, "change", (v) => {
    const next = Math.round(v * (n - 1));
    if (next !== active) setActive(next);
  });

  return (
    <div id="websites" ref={ref} className="relative" style={{ height: `${n * 90}svh` }}>
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden pt-16">
        <div className="container-x mb-8 flex items-end justify-between gap-6">
          <Label className="mb-0">Websites and systems</Label>
          <ol className="flex gap-2" aria-label="Websites">
            {webProjects.map((w, i) => (
              <li key={w.name}>
                <span
                  className={`block h-1 rounded-full transition-[width,background-color] duration-300 ${i === active ? "w-10 bg-gold" : "w-4 bg-white/20"}`}
                  aria-hidden="true"
                />
                <span className="sr-only">{w.name}</span>
              </li>
            ))}
          </ol>
        </div>
        <motion.ul
          ref={trackRef}
          style={{ x, willChange: sliding }}
          className="flex w-max gap-[8vw] pl-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))] pr-[12vw]"
        >
          {webProjects.map((project, i) => (
            <TrackSlide key={project.name} project={project} i={i} n={n} p={slideP} />
          ))}
        </motion.ul>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-[6vw] bg-linear-to-r from-ink to-transparent" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-[12vw] bg-linear-to-l from-ink via-ink/80 to-transparent" />
      </div>
    </div>
  );
}

/** Phones and tablets: a stack of workstations, each site scrolling inside its monitor as the page scrolls. */
function StackItem({ project, i, n }: { project: WebProject; i: number; n: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const progress = useProgress(ref, ["start end", "end start"]);
  return (
    <li ref={ref} className="grid gap-8 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-center md:gap-10">
      <Reveal>
        <Monitor project={project} progress={progress} />
      </Reveal>
      <Details project={project} i={i} n={n} />
    </li>
  );
}

export default function Workstations() {
  const wide = useMediaQuery("(min-width: 1024px)");
  const reduce = useReducedMotion();
  if (wide && !reduce) return <Track />;
  return (
    <div id="websites" className="container-x py-10">
      <Label>Websites and systems</Label>
      <ol className="mt-8 grid gap-20">
        {webProjects.map((project, i) => (
          <StackItem key={project.name} project={project} i={i} n={webProjects.length} />
        ))}
      </ol>
    </div>
  );
}
