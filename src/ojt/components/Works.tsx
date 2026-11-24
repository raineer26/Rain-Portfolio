// Floor 04 · Screens & Scenes: sample OJT works. A screening room for the demo reel, the websites on workstation monitors,
// "now showing" posters for the ads, a darkroom for color grading, the QA log and the design-feedback board.
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { T } from "@/components/tbd";
import { str, type Text } from "@/content/tbd";
import { profile } from "@/content/profile";
import { ads, colorGradeApp, colorGrades, demoReel, feedbackNotes, qaLog, type Ad } from "@/content/ojt";
import { FloorHeader, Label } from "./kit";
import Workstations from "./Workstations";
import BeforeAfter from "./BeforeAfter";
import { Reveal } from "../lib/motion";
import { BtnGlass } from "./Glass";

function VideoPlayer({ video, title }: { video: string; title: string }) {
  if (video.includes("youtube.com") || video.includes("youtu.be")) {
    return <iframe src={video} title={title} className="absolute inset-0 size-full border-0" loading="lazy" allowFullScreen />;
  }
  return <video src={video} controls preload="metadata" className="absolute inset-0 size-full bg-black" aria-label={title} />;
}

/** The demo reel on a cinema screen framed by marquee bulbs. Until the reel exists it shows a title card. */
function ScreeningRoom() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const bulbs = Array.from({ length: 18 });
  const video = str(demoReel.video);
  return (
    <div ref={ref} data-paused={!inView}>
      <Label>Demo reel</Label>
      <div className="relative rounded-xl border border-gold/50 bg-[#0d0d0e] p-4 sm:p-6">
        <div aria-hidden="true" className="absolute inset-x-6 top-2 flex justify-between">
          {bulbs.map((_, i) => (
            <span key={i} className="bulb size-1.5 rounded-full bg-gold-hi shadow-[0_0_8px_#f1dc9a]" style={{ animationDelay: `${(i % 3) * 0.4}s` }} />
          ))}
        </div>
        <div aria-hidden="true" className="absolute inset-x-6 bottom-2 flex justify-between">
          {bulbs.map((_, i) => (
            <span key={i} className="bulb size-1.5 rounded-full bg-gold-hi shadow-[0_0_8px_#f1dc9a]" style={{ animationDelay: `${((i + 1) % 3) * 0.4}s` }} />
          ))}
        </div>
        <div className="relative aspect-video overflow-hidden rounded-md bg-black">
          {video ? (
            <VideoPlayer video={video} title={`${demoReel.title} (demo reel)`} />
          ) : (
            <div className="absolute inset-0">
              <div className="absolute inset-0 grid grid-cols-3 opacity-35">
                {["/ojt/web-luxe-prime.webp", "/ojt/web-dynamic-tree.webp", "/ojt/web-swift-clear.webp"].map((src) => (
                  <img key={src} src={src} alt="" loading="lazy" className="size-full object-cover" />
                ))}
              </div>
              <div className="absolute inset-0 bg-[radial-gradient(70%_70%_at_50%_50%,rgb(9_9_10/0.55),#09090a)]" />
              <div className="relative flex h-full flex-col items-center justify-center p-6 text-center">
                <p className="eyebrow text-[10px] sm:text-xs">Now showing · {str(demoReel.runtime)}</p>
                <p className="display mt-3 text-[clamp(2.2rem,7vw,5.5rem)]">
                  {demoReel.title.split(" ")[0]} <span className="accent font-normal">{demoReel.title.split(" ").slice(1).join(" ")}</span>
                </p>
                <p className="mt-3 max-w-md text-sm text-muted sm:text-base">The websites, the ads and the work in between, cut into one reel.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const POSTER_STYLES = [
  { bg: "bg-[radial-gradient(80%_60%_at_50%_30%,#3a2f17,#0b0b0c_70%)]", ink: "text-paper", accent: "text-gold-hi", rule: "bg-gold" },
  { bg: "bg-[linear-gradient(170deg,#c9a14a,#8a6420)]", ink: "text-ink", accent: "text-ink", rule: "bg-ink" },
  { bg: "bg-[linear-gradient(170deg,#f6f3ec,#d9d2c1)]", ink: "text-ink", accent: "text-gold-lo", rule: "bg-gold-lo" },
  { bg: "bg-[radial-gradient(90%_70%_at_50%_100%,#2a2418,#0b0b0c_70%)]", ink: "text-paper", accent: "text-gold-hi", rule: "bg-gold-hi" },
];

/** A marketing ad as a film poster: title, billing and credits. */
function Poster({ ad, i }: { ad: Ad; i: number }) {
  const s = POSTER_STYLES[i % POSTER_STYLES.length]!;
  const video = str(ad.video);
  const [open, setOpen] = useState(false);
  return (
    <Reveal as="article" delay={i * 0.08} className="group">
      <div className={`relative flex aspect-[4/5] flex-col overflow-clip rounded-lg sm:aspect-[2/3] border border-gold/40 p-5 shadow-xl shadow-black/50 transition-transform duration-300 group-hover:-translate-y-1.5 ${s.bg} ${s.ink}`}>
        {/* A sheen that sweeps across on hover. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(105deg,transparent_35%,rgb(255_255_255/0.18)_50%,transparent_65%)] transition-transform duration-700 group-hover:translate-x-full" />
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-75">{profile.name}</p>
        <p className={`mt-1 font-serif text-lg italic ${s.accent}`}>
          as the {ad.roles.join(" & ").toLowerCase()}
        </p>
        <div className="mt-auto">
          <h4 className="font-display text-[clamp(2.3rem,4.4vw,3.2rem)] font-extrabold uppercase leading-[0.86] tracking-tight [font-stretch:75%]">
            {ad.title}
          </h4>
          <span className={`mt-4 block h-px w-12 ${s.rule}`} />
          <p className="mt-3 text-sm leading-snug opacity-85">
            <T value={ad.logline} />
          </p>
          <p className="mt-4 font-mono text-[10px] uppercase leading-relaxed tracking-[0.12em] opacity-70">
            <T value={ad.cast} /> · {ad.credits.map((c) => `${c.role} ${str(c.name)}`).join(" · ")} · <T value={ad.runtime} />
          </p>
        </div>
      </div>
      {/* The play button appears once the ad's video link is in src/content/ojt.ts. */}
      {video && (
        <>
          <button type="button" className="btn btn-line mt-4 w-full" onClick={() => setOpen((o) => !o)} aria-expanded={open}><BtnGlass />
            {open ? "Hide the ad" : "Play the ad"}
          </button>
          {open && (
            <div className="relative mt-3 aspect-video overflow-hidden rounded-md">
              <VideoPlayer video={video} title={ad.title} />
            </div>
          )}
        </>
      )}
    </Reveal>
  );
}

function Darkroom() {
  const grade = colorGrades[0];
  if (!grade) return null;
  const before = str(grade.before);
  const after = str(grade.after);
  return (
    <div id="grading" className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="mx-auto w-full max-w-md">
        {before && after ? (
          <BeforeAfter before={before} after={after} label={grade.label} />
        ) : (
          <p>
            <T value={grade.before} />
          </p>
        )}
      </div>
      <div>
        <Label>Color grading</Label>
        <h4 className="display text-[clamp(2rem,4vw,3.4rem)]">
          The <span className="accent font-normal">darkroom</span>
        </h4>
        <p className="mt-5 max-w-md leading-relaxed text-muted">
          Drag the handle to compare. I graded photos for the team in <T value={colorGradeApp} />: lifting skin tones, warming the
          whites and adding contrast without crushing the shadows.
        </p>
      </div>
    </div>
  );
}

function QaRow({ row, i }: { row: (typeof qaLog)[number]; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduce = useReducedMotion();
  // Each bug flips from Open to Fixed in turn, like a test run finishing.
  const [fixed, setFixed] = useState(false);
  useEffect(() => {
    if (!inView) return;
    const t = window.setTimeout(() => setFixed(true), 350 + i * 160);
    return () => window.clearTimeout(t);
  }, [inView, i]);
  const done = reduce || fixed;
  return (
    <li ref={ref} className="grid grid-cols-[2.6rem_minmax(0,1fr)] gap-x-3 gap-y-1 border-b border-white/5 px-4 py-3.5 sm:grid-cols-[2.6rem_minmax(0,1fr)_10rem_6.5rem] sm:items-center">
      <span className="text-dim">#{String(i + 1).padStart(2, "0")}</span>
      <span className="text-paper">
        <T value={row.issue} />
      </span>
      <span className="col-start-2 text-dim sm:col-start-auto">{row.where}</span>
      <span className="col-start-2 sm:col-start-auto sm:text-right">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] uppercase tracking-[0.12em] transition-colors duration-300 ${
            done ? "bg-gold/20 text-gold-hi" : "bg-white/5 text-dim"
          }`}
        >
          {done ? `✓ ${row.status}` : "Open"}
        </span>
      </span>
    </li>
  );
}

function QaLog() {
  return (
    <div id="qa">
      <Label>Quality assurance</Label>
      <div className="overflow-hidden rounded-xl border border-line bg-[#0c0c0d] font-mono text-[13px] shadow-2xl shadow-black/50">
        <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-white/15" />
          <span aria-hidden="true" className="size-2.5 rounded-full bg-white/15" />
          <span aria-hidden="true" className="size-2.5 rounded-full bg-gold/70" />
          <span className="ml-3 text-dim">qa-log · bugs I found and checked after the fix</span>
        </div>
        <ol>
          {qaLog.map((row, i) => (
            <QaRow key={i} row={row} i={i} />
          ))}
        </ol>
      </div>
    </div>
  );
}

function Note({ kind, note, i }: { kind: string; note: Text; i: number }) {
  const reduce = useReducedMotion();
  const tilt = [-2.5, 1.8, -1.2, 2.4, -1.8][i % 5] ?? 0;
  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: -40, rotate: tilt * 3 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      whileHover={reduce ? undefined : { rotate: 0, y: -4 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ type: "spring", bounce: 0.2, visualDuration: 0.6, delay: reduce ? 0 : i * 0.08 }}
      className="relative rounded-sm bg-[#f3ead2] p-5 pt-7 text-ink shadow-lg shadow-black/40"
    >
      <span aria-hidden="true" className="absolute left-1/2 top-2 size-3 -translate-x-1/2 rounded-full bg-gold-lo shadow" />
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold-lo">{kind}</p>
      <p className="mt-2 font-serif text-xl italic leading-snug">
        <T value={note} />
      </p>
    </motion.li>
  );
}

function FeedbackBoard() {
  return (
    <div id="feedback" className="rounded-xl border border-line bg-[linear-gradient(180deg,#1b1915,#131210)] p-6 sm:p-10">
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <Label className="mb-3">Design feedback</Label>
          <h4 className="display text-[clamp(1.9rem,3.6vw,3rem)]">
            The second <span className="accent font-normal">opinion</span>
          </h4>
        </div>
        <p className="max-w-sm text-muted">The team asked me to look over pubmats and video edits before they went out. A few notes I left:</p>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {feedbackNotes.map((n, i) => (
          <Note key={i} kind={n.kind} note={n.note} i={i} />
        ))}
      </ul>
    </div>
  );
}

export default function Works() {
  return (
    <section id="works" aria-labelledby="works-title" className="relative bg-ink py-24 md:py-32">
      <div className="container-x">
        <FloorHeader
          id="works"
          n="04"
          place="Screens & Scenes"
          title="OJT"
          accent="works"
          intro="What I made during the OJT, what I personally did on each piece, and who I made it with."
        />
        <Reveal>
          <ScreeningRoom />
        </Reveal>
      </div>

      <div className="mt-16 lg:mt-8">
        <Workstations />
      </div>

      <div className="container-x mt-20 grid gap-28 lg:mt-12">
        <div id="ads">
          <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <Label className="mb-3">Marketing ads</Label>
              <h4 className="display text-[clamp(2rem,4.4vw,3.6rem)]">
                Now <span className="accent font-normal">showing</span>
              </h4>
            </div>
            <p className="max-w-sm text-muted">I acted in four ads for the virtual office and wrote the script for one. A co-intern edited them.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ads.map((ad, i) => (
              <Poster key={ad.title} ad={ad} i={i} />
            ))}
          </div>
        </div>

        <Darkroom />
        <QaLog />
        <FeedbackBoard />
      </div>
    </section>
  );
}
