// About, laid out like the first portfolio's: the title card, a big line, the bio with its highlights, a side note
// and the mascot's speech bubble on the left; a Tools / Skills switch on the right. Below: the internship on an
// index card, a photo, and the resume.
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Download, Eye } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { portraitPhoto } from "@/content/ojt";
import { experience, profile, tools } from "@/content/profile";
import { isTbd, str } from "@/content/tbd";
import { Reveal } from "../components/Art";
import { pic } from "../pic";
import { materials } from "../site";
import { CAP, CAP_LILAC, CAP_PAPER, Mark, OJT, Sticker, Tape } from "./kit";

const QUEST = "Current quest: a UI/UX or front-end role where design, code and storytelling meet.";
// The levels are my own estimates, carried over from the first portfolio.
const SKILLS = [
  ["Digital Illustration", 90],
  ["Game Card Illustration", 88],
  ["Character Concept Art", 85],
  ["Logo & Brand Design", 82],
  ["UI/UX Design", 80],
  ["Storyboarding", 78],
  ["Print & Poster Design", 75],
  ["Wireframing", 72],
  ["3D Modeling", 45],
] as const;
const ALSO = ["Front-end development", "Quality assurance testing"];

/** The mascot's line, typed out once it scrolls into view. */
function Typed({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen || reduce) return;
    const t = window.setInterval(() => setN((k) => (k >= text.length ? (window.clearInterval(t), k) : k + 1)), 22);
    return () => window.clearInterval(t);
  }, [seen, reduce, text]);
  const shown = reduce ? text.length : n;
  return (
    <p ref={ref} className="text-[0.95rem] leading-relaxed text-cream">
      {/* Read out whole; the typing is for the eyes. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, shown)}</span>
      {/* The rest holds the bubble's size, so it doesn't grow as the words arrive. */}
      <span aria-hidden="true" className="invisible">{text.slice(shown)}</span>
    </p>
  );
}

function Panel({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-hair bg-night/45 p-5 ${className}`}>
      <h3 className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-dim">{title}</h3>
      {children}
    </div>
  );
}

const Chips = ({ items }: { items: string[] }) => (
  <ul className="flex flex-wrap gap-1.5">
    {items.map((t) => (
      <li key={t} className="rounded-full border border-hair bg-hall px-3 py-1 font-mono text-[11.5px] text-cream transition-colors duration-200 hover:border-lilac">
        {t}
      </li>
    ))}
  </ul>
);

function Tools() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  const reduce = useReducedMotion();
  return (
    <div ref={ref} className="grid gap-3">
      {/* The building tools come first. */}
      <div className="grid gap-3 sm:grid-cols-[1.35fr_1fr]">
        <Panel title="Dev stack">
          <Chips items={tools.development} />
        </Panel>
        <Panel title="Collaboration">
          <Chips items={tools.collaboration} />
        </Panel>
      </div>
      <Panel title="Creative suite">
        <ul className="grid grid-cols-3 place-items-center gap-x-3 gap-y-4 sm:grid-cols-6">
          {materials.draw.map((tool, i) => (
            <li key={tool.name} className="group flex flex-col items-center">
              {/* The icons bob gently, only while they're on screen. */}
              <motion.img
                src={pic(tool.icon).src}
                alt=""
                width={64}
                height={64}
                loading="lazy"
                animate={seen && !reduce ? { y: [0, -5, 0] } : { y: 0 }}
                transition={{ duration: 3 + (i % 3) * 0.5, delay: i * 0.2, repeat: seen && !reduce ? Infinity : 0, ease: "easeInOut" }}
                className="size-14 object-contain transition-transform duration-300 group-hover:scale-110 sm:size-16"
              />
              <span className="mt-1.5 font-mono text-[10.5px] text-muted">{tool.name}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

function Skills() {
  const reduce = useReducedMotion();
  return (
    <Panel title="What I'm good at">
      <ul className="grid gap-2.5">
        {SKILLS.map(([label, level], i) => (
          <li key={label}>
            <div className="mb-1 flex items-baseline justify-between">
              <span className="text-[0.82rem] font-semibold text-cream">{label}</span>
              <span className="font-mono text-[10px] tabular-nums text-dim">{level}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-cream/10">
              {/* The bar grows by scaling, which costs nothing to animate. */}
              <motion.div
                className="h-full origin-left rounded-full bg-lilac"
                style={{ width: `${level}%` }}
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, delay: i * 0.05, ease: "easeOut" }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[0.82rem] text-muted">
        And on the IT side: <span className="font-semibold text-cream">{ALSO.join(" and ").toLowerCase()}</span>, from the internship.
      </p>
    </Panel>
  );
}

export default function About() {
  const [tab, setTab] = useState<"tools" | "skills">("tools");
  // Only what's been confirmed: placeholder entries in the shared profile are left out.
  const jobs = experience.filter((e) => !isTbd(e.title));
  return (
    <section id="about" className="relative scroll-mt-16 overflow-hidden bg-hall py-14 md:py-28">
      {/* A faint grid, as before (plain lines: a mask over a section this size is slow to draw on phones). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--color-hair)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-hair)_1px,transparent_1px)] opacity-50 [background-size:60px_60px]" />
      <div className="wrap relative">
        <div className="grid gap-10 md:grid-cols-2 md:gap-14">
          <div>
            <h2>
              <Sticker name="about_me" alt="About me" className="-ml-1 w-44 -rotate-1 sm:w-52" />
            </h2>
            <p className="mt-4 font-display text-[clamp(2.1rem,6.4vw,5rem)] font-black uppercase leading-[0.9] tracking-tight text-cream">
              IT student,
              <br />
              <span className="text-lilac-hi">creative designer</span>
            </p>
            <Reveal>
              <p className="mt-5 leading-relaxed text-cream/85 max-md:text-[0.95rem] md:mt-7">
                I'm an <Mark>IT student</Mark> drawn to the <Mark>creative side</Mark> of technology. I love exploring digital illustration, user interface design, and character concept art. For me, the most exciting part of any project is figuring out the visuals, the mood, and the storytelling elements that <Mark>make an experience feel alive</Mark>.
              </p>
              <p className="mt-4 border-l-2 border-lilac/50 pl-4 text-[0.95rem] leading-relaxed text-muted">
                And I build what I design. During a 486-hour internship in an IT department I built two HR systems from scratch and worked on four company websites, in React and TypeScript.
              </p>
            </Reveal>
            {/* The mascot's speech bubble. */}
            <div className="mt-7 flex items-start gap-3">
              <img src="/ojt/mark.webp" alt="" width={48} height={48} loading="lazy" className="size-12 shrink-0 rounded-full bg-[#f1ece1]" />
              <div className="relative rounded-2xl rounded-tl-sm border border-hair bg-night/45 px-5 py-4">
                <Typed text={QUEST} />
              </div>
            </div>
          </div>

          <div>
            <div className="mb-4 inline-flex gap-1 rounded-full border border-hair bg-night/45 p-1" role="group" aria-label="Tools or skills">
              {(["tools", "skills"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tab === t}
                  onClick={() => setTab(t)}
                  className={`min-h-9 rounded-full px-5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-200 ${tab === t ? "bg-lilac text-night" : "text-muted hover:text-cream"}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div key={tab} className="animate-[fade-in_0.25s_ease-out]">
              {tab === "tools" ? <Tools /> : <Skills />}
            </div>
          </div>
        </div>

        {/* Wide: the index card and the keys on the left, the photo on the right. Phone: the card across the top, then
            the keys and a smaller photo side by side, the photo tipped over the card's corner. */}
        <div className="mt-12 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-6 [grid-template-areas:'card_card''keys_photo'] md:mt-20 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] md:items-start md:gap-x-14 md:gap-y-8 md:[grid-template-areas:'card_photo''keys_photo']">
          <div className="[grid-area:card]">
            {jobs.map((job) => (
              <Reveal
                key={str(job.title)}
                className="relative -rotate-[0.5deg] bg-[#f4f0e6] bg-[repeating-linear-gradient(180deg,transparent_0_27px,rgb(27_26_31/0.1)_27px_28px)] p-5 pt-6 text-[#1b1a1f] shadow-[0_14px_30px_rgb(0_0_0/0.3)] sm:p-6"
              >
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-2 bg-lilac-lo" />
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#55525c]">Experience · {str(job.dates)}</p>
                <h3 className="mt-1 font-display text-2xl font-semibold tracking-tight">
                  {str(job.title)} <span className="font-normal text-[#55525c]">· {str(job.org)}</span>
                </h3>
                <p className="mt-2 leading-[28px]">{str(job.summary)}</p>
                <a href={OJT} className="mt-3 inline-flex min-h-11 items-center gap-1 font-semibold text-[#4338b8] underline decoration-[#4338b8]/40 underline-offset-4 hover:decoration-[#4338b8]">
                  Open the OJT portfolio <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </Reveal>
            ))}
          </div>
          <div className="flex flex-col items-start gap-3 [grid-area:keys] md:flex-row md:flex-wrap">
              <a href={profile.resume.href} target="_blank" rel="noreferrer" className={`${CAP} ${CAP_LILAC} px-4`}>
                <Eye className="size-4" aria-hidden="true" /> View my résumé
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a href={profile.resume.href} download className={`${CAP} ${CAP_PAPER} px-4`}>
                <Download className="size-4" aria-hidden="true" /> Download (PDF)
              </a>
          </div>
          {/* A print taped to the page. */}
          <Reveal className="relative w-36 [grid-area:photo] max-md:-mt-10 sm:w-48 md:mx-auto md:w-[min(17rem,72%)]">
            <div className="relative rotate-3 bg-[#f4f0e6] p-2 pb-9 shadow-[0_24px_50px_rgb(0_0_0/0.4)] md:p-3 md:pb-12">
              <Tape className="-top-2.5 left-1/2 -translate-x-1/2 -rotate-2" />
              {/* The same portrait as the OJT portfolio, moved in a little closer. */}
              <span className="block aspect-[4/5] overflow-hidden bg-[#d9d2c3]">
                <img src={portraitPhoto} alt="Raineer Rosado" width={760} height={950} loading="lazy" decoding="async" className="block size-full origin-[52%_55%] scale-[1.22] object-cover" />
              </span>
              <p className="absolute inset-x-0 bottom-1.5 text-center font-hand text-[1.1rem] font-bold text-[#2a2830] md:bottom-2.5 md:text-[1.4rem]">hi, I'm Rain</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
