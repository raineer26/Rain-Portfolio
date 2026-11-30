// Floor 01 · Behind the Badge: professional introduction. Portrait in an arch, career objective that lights up as you read,
// the building directory (the roles, on a split-flap board), skills and tools, and work experience.
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { useRef } from "react";
import { T } from "@/components/tbd";
import { str } from "@/content/tbd";
import { competencies, experience, profile, tools } from "@/content/profile";
import { portraitPhoto, roles } from "@/content/ojt";
import { Flap, Floor, FloorHeader, Label, Marquee, ScrollWords } from "./kit";
import { Reveal, useLayerWhile, useProgress } from "../lib/motion";
import { BtnGlass } from "./Glass";

function Portrait() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const p = useProgress(ref, ["start end", "end start"]);
  const y = useTransform(p, [0, 1], ["-7%", "7%"]);
  const moving = useLayerWhile(p);
  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[min(380px,64vw)] lg:max-w-[380px]">
      <div className="rounded-t-full bg-linear-to-b from-gold-hi via-gold to-gold-lo p-[3px]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-panel-2">
          <motion.img
            src={portraitPhoto}
            alt={`Portrait of ${profile.name}`}
            width={760}
            height={950}
            loading="lazy"
            style={reduce ? undefined : { y, scale: 1.16, willChange: moving }}
            className="absolute inset-0 size-full object-cover object-top"
          />
        </div>
      </div>
      <div className="mx-auto -mt-px flex w-[86%] items-center justify-between border border-t-0 border-line bg-panel px-4 py-3">
        <span className="font-display text-lg font-bold tracking-tight">{profile.name}</span>
        <span className="eyebrow text-[10px]">Intern · 2026</span>
      </div>
    </div>
  );
}

/** The lobby directory: who works in this building, and which floor to find them on. */
function Directory() {
  return (
    <div className="rounded-lg border border-line bg-[#0c0c0d] p-2 shadow-2xl shadow-black/50">
      <div className="flex items-center justify-between border-b border-hair px-4 py-3">
        <p className="eyebrow">Building directory</p>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">Role · Floor</p>
      </div>
      <ul>
        {roles.map((r, i) => (
          <li key={r.title} className="border-b border-hair last:border-0">
            <a
              href={`#${r.at}`}
              className="group flex min-h-12 items-center justify-between gap-4 px-4 py-2.5 font-mono text-[13px] uppercase tracking-[0.08em] text-paper no-underline transition-colors duration-150 hover:bg-gold/10 sm:text-sm"
            >
              <span className="led text-gold-hi">
                <Flap text={r.title.toUpperCase()} delay={i * 110} />
              </span>
              <span className="flex items-center gap-3">
                <span aria-hidden="true" className="hidden h-px w-10 bg-gold/40 transition-[width] duration-200 group-hover:w-16 sm:block" />
                <span className="led tabular-nums">{r.floor}</span>
                <span className="sr-only">: see this work on floor {r.floor}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Lobby() {
  return (
    <Floor id="about" className="bg-ink">
      <FloorHeader
        id="about"
        n="01"
        place="Behind the Badge"
        title="Professional"
        accent="introduction"
        intro="Welcome in. Here is who I am, what I can do, and where to find each part of my OJT in this building."
      />

      <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <Reveal>
          <Portrait />
        </Reveal>
        <div>
          <Label>Career objective</Label>
          <ScrollWords
            text={str(profile.careerObjective)}
            accentWords={["design", "code", "storytelling", "ui/ux", "front-end"]}
            className="font-display text-[clamp(1.6rem,2.9vw,2.5rem)] font-semibold leading-[1.18] tracking-tight"
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="btn btn-gold" href={profile.resume.href} download><BtnGlass gold />
              Download resume (PDF)
            </a>
            <a className="btn btn-line" href="#contact"><BtnGlass />
              Get my card
            </a>
          </div>
          <div className="mt-14">
            <Label>Who you'll meet here</Label>
            <Directory />
          </div>
        </div>
      </div>

      <div className="-mx-5 mt-24 space-y-3 border-y border-line py-6 md:-mx-10">
        <h3 className="sr-only">Skills and tools</h3>
        <Marquee items={competencies.map(str)} />
        <div className="text-muted">
          <Marquee items={[...tools.design, ...tools.development, ...tools.collaboration]} reverse duration={60} />
        </div>
      </div>

      <div className="mt-20 grid gap-10 md:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)]">
        <Label className="mb-0">Work experience</Label>
        <ol className="grid gap-4">
          {experience.map((job, i) => (
            <Reveal as="li" key={i} delay={i * 0.08} className="grid gap-2 border-l border-gold/60 pl-6 sm:grid-cols-[1fr_auto] sm:gap-6">
              <div>
                <h4 className="font-display text-2xl font-bold tracking-tight">
                  <T value={job.title} />
                </h4>
                <p className="mt-1 text-gold-hi">
                  <T value={job.org} />
                </p>
                <p className="mt-2 max-w-xl text-muted">
                  <T value={job.summary} />
                </p>
              </div>
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-dim sm:text-right">
                <T value={job.dates} />
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </Floor>
  );
}
