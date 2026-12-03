// The upper floors: 05 Afterthoughts (reflections), 06 Off the Clock, the studio across the skybridge (personal projects)
// and 07 Framed & Earned (certifications).
import { motion, useReducedMotion, useTransform } from "framer-motion";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, Award, Maximize2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { T } from "@/components/tbd";
import { str } from "@/content/tbd";
import { certifications, type Certification } from "@/content/profile";
import { reflections } from "@/content/ojt";
import { Floor, FloorHeader, ScrollWords } from "./kit";
import { BtnGlass } from "./Glass";
import type { PeekKind } from "./Peek";

// The few words in the reflections that show the work they mention, on hover or tap (kept to a few, on purpose).
const PEEKS: Record<string, PeekKind> = { websites: "websites", shoots: "ads", systems: "systems", listing: "award" };
import Skyline from "./Skyline";
import TowerB from "./TowerB";
import { Reveal, useProgress } from "../lib/motion";

// The sticky notes' tilt and place on the monitor (left/top in % of the scene).
const NOTES = [
  { x: 3, y: 10, r: -6 },
  { x: 74, y: 8, r: 5 },
  { x: 2, y: 47, r: 4 },
  { x: 76, y: 45, r: -4 },
];

/**
 * Late at night at the desk: the window and the city, a lamp's glow, a mug, and the monitor with "afterthoughts.txt" open.
 * The four prompts are sticky notes on the monitor; the one being read lifts off it. Tap a note to jump to it.
 */
function Desk({ active, onPick }: { active: number; onPick: (i: number) => void }) {
  const current = reflections[active] ?? reflections[0];
  return (
    <div className="relative mx-auto aspect-[5/4] w-full max-w-[34rem] overflow-hidden rounded-[10px] border border-hair bg-[#0d0d10] shadow-2xl shadow-black/60">
      {/* The window: the city at night behind gold mullions */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[64%] bg-[linear-gradient(180deg,#07080b,#121218)]">
        <Skyline className="absolute bottom-0 h-[58%] w-full opacity-70" />
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_calc(33.33%-1px),rgb(201_161_74/0.3)_calc(33.33%-1px)_33.33%)]" />
        <div className="absolute inset-x-0 top-[46%] h-px bg-gold/25" />
      </div>
      {/* The desk, and the warm pool from a lamp just out of frame */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[36%] border-t border-gold/40 bg-[linear-gradient(180deg,#1c1710,#0f0d0a)]" />
      <div aria-hidden="true" className="absolute bottom-[4%] left-[2%] h-[34%] w-[46%] bg-[radial-gradient(closest-side,rgb(241_220_154/0.22),transparent)]" />
      {/* Mug */}
      <svg aria-hidden="true" viewBox="0 0 40 40" className="absolute bottom-[14%] right-[8%] h-[11%] w-auto">
        <rect x="4" y="10" width="24" height="26" rx="3" fill="#f6f3ec" />
        <path d="M28 16h4a5 5 0 0 1 0 10h-4" fill="none" stroke="#f6f3ec" strokeWidth="3" />
        <path d="M12 6c0-3 3-3 3-6M19 6c0-3 3-3 3-6" fill="none" stroke="#f6f3ec" strokeOpacity=".35" strokeWidth="1.5" />
      </svg>
      {/* Monitor */}
      <div className="absolute left-1/2 top-[14%] w-[58%] -translate-x-1/2">
        <div className="rounded-[6px] border border-white/10 bg-[#1a1a1f] p-[3%] shadow-xl shadow-black/60">
          <div className="aspect-[16/10] overflow-hidden rounded-[3px] bg-[#0b0b0e] px-[6%] py-[5%]">
            <p className="font-mono text-[clamp(7px,1.6vw,10px)] text-dim">afterthoughts.txt</p>
            <p key={active} className="accent mt-[4%] text-[clamp(13px,2.8vw,19px)] leading-tight">
              {current?.prompt}
              <span aria-hidden="true" className="blink ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.12em] bg-gold-hi" />
            </p>
            <div aria-hidden="true" className="mt-[5%] grid gap-[6%]">
              {[92, 78, 85, 60].map((w, i) => (
                <span key={i} className="block h-[3px] rounded-full bg-white/10" style={{ width: `${w}%` }} />
              ))}
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="mx-auto h-3 w-[14%] bg-[#141418]" />
        <div aria-hidden="true" className="mx-auto h-1.5 w-[30%] rounded-full bg-[#141418]" />
      </div>
      {/* The sticky notes */}
      {reflections.map((r, i) => {
        const n = NOTES[i]!;
        const on = i === active;
        return (
          <button
            key={r.prompt}
            type="button"
            onClick={() => onPick(i)}
            aria-current={on ? "step" : undefined}
            className={`absolute w-[24%] cursor-pointer p-[1.6%] text-left shadow-lg transition-[transform,opacity,box-shadow] duration-300 ${
              on ? "z-10 bg-[#f6e7a8] opacity-100 shadow-black/50" : "bg-[#e9dca0] opacity-75 shadow-black/30 hover:opacity-100"
            }`}
            style={{ left: `${n.x}%`, top: `${n.y}%`, transform: `rotate(${n.r}deg) ${on ? "translateY(-6px) scale(1.07)" : ""}` }}
          >
            <span className="block font-mono text-[clamp(7px,1.4vw,9px)] tabular-nums text-black/60">{String(i + 1).padStart(2, "0")}</span>
            <span className="block font-serif text-[clamp(10px,2.1vw,14px)] italic leading-tight text-[#2b2414]">{r.prompt}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Reflections() {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  // Which reflection is being read: the one crossing the middle of the screen (an observer, not a scroll handler).
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  const pick = (i: number) => items.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <Floor id="reflections" className="overflow-x-clip bg-panel">
      <FloorHeader
        id="reflections"
        n="05"
        place="Afterthoughts"
        title="Reflections"
        intro="Looking back on the OJT after hours, at my desk by the window: what I learned and where it points me next."
      />
      <div className="grid gap-14 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-14 lg:gap-20">
        <div className="md:sticky md:top-28 md:self-start">
          <Desk active={active} onPick={pick} />
        </div>
        <ol className="grid gap-20 md:gap-[28svh] md:py-[6svh]">
          {reflections.map((r, i) => (
            <li
              key={r.prompt}
              ref={(el) => {
                items.current[i] = el;
              }}
              data-i={i}
              className="scroll-mt-28"
            >
              <p className="font-mono text-xs tabular-nums text-gold">
                {String(i + 1).padStart(2, "0")} / {String(reflections.length).padStart(2, "0")}
              </p>
              <h3 className="accent mt-2 text-[clamp(1.9rem,3.2vw,2.8rem)] leading-tight">{r.prompt}</h3>
              <div className="mt-5" data-tbd={typeof r.answer === "string" ? undefined : r.answer.note}>
                <ScrollWords
                  text={str(r.answer) || "(answer to come)"}
                  peeks={PEEKS}
                  className="font-display text-[clamp(1.4rem,2.4vw,2.1rem)] font-semibold leading-[1.24] tracking-tight"
                />
              </div>
            </li>
          ))}
        </ol>
      </div>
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

/** The small copy of a certificate picture, for the frame on the wall. */
const small900 = (src: string) => src.replace(/\.webp$/, "-900.webp");

export function Certifications() {
  const reduce = useReducedMotion();
  const [viewing, setViewing] = useState<number | null>(null);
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
      <ul className={`mx-auto grid gap-x-12 gap-y-20 pt-6 ${certifications.length > 2 ? "sm:grid-cols-2 lg:grid-cols-3" : "max-w-5xl md:grid-cols-2"}`}>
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
              <div className="bg-[#f6f3ec] p-2 sm:p-3">
                {c.image ? (
                  <button
                    type="button"
                    onClick={() => setViewing(i)}
                    className="group relative block w-full cursor-zoom-in overflow-hidden"
                    aria-label={`View the ${str(c.name)} in full`}
                  >
                    <img
                      src={small900(c.image)}
                      alt=""
                      width={900}
                      height={636}
                      loading="lazy"
                      decoding="async"
                      className="block aspect-[842/595] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <span className={`absolute bottom-2 ${c.photo ? "left-2" : "right-2"} flex items-center gap-1.5 rounded-full bg-ink/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-gold-hi transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100`}>
                      <Maximize2 className="size-3" aria-hidden="true" />
                      View
                    </span>
                  </button>
                ) : (
                  <DrawnCertificate name={c.name} issuer={c.issuer} date={c.date} />
                )}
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
              {/* A snapshot of me holding it, taped to the corner of the frame (once the photo is in). */}
              {c.photo && (
                <button
                  type="button"
                  onClick={() => setViewing(i)}
                  className="absolute -bottom-8 -right-2 w-[30%] rotate-[5deg] bg-[#fbf8f1] p-1.5 pb-5 shadow-[0_10px_24px_rgb(0_0_0/0.5)] transition-transform duration-300 hover:rotate-[2deg] hover:scale-105 sm:-right-5"
                  aria-label={`See me holding the ${str(c.name)}`}
                >
                  <img src={c.photo.replace(/\.webp$/, "-480.webp")} alt="" width={480} height={480} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
                  <span aria-hidden="true" className="absolute -top-2 left-1/2 h-4 w-10 -translate-x-1/2 -rotate-3 bg-[#f1dc9a]/70" />
                </button>
              )}
            </div>
            {/* The brass plaque under the frame. */}
            <div
              className={`mt-6 w-fit max-w-full rounded-sm border border-gold/40 bg-[linear-gradient(180deg,#2a2419,#17140f)] px-4 py-2 text-center shadow-[inset_0_1px_0_rgb(241_220_154/0.25)] ${c.photo ? "max-w-[66%] sm:mx-auto sm:max-w-full" : "mx-auto"}`}
            >
              <h3 className="font-display text-[0.95rem] font-semibold leading-snug text-paper">
                <T value={c.name} />
              </h3>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
                <T value={c.issuer} /> · <T value={c.date} />
              </p>
            </div>
          </motion.li>
        ))}
      </ul>
      <CertificateViewer index={viewing} onChange={setViewing} />
      <Reveal className="mt-16 text-center text-muted">
        <p>Thank you for taking the tour. The way out is just below.</p>
      </Reveal>
    </Floor>
  );
}

/** A certificate drawn in the frame, for one whose picture hasn't come in yet. */
function DrawnCertificate({ name, issuer, date }: Pick<Certification, "name" | "issuer" | "date">) {
  return (
    <div className="relative border-[3px] border-double border-gold-lo/70 p-1.5">
      <div className="relative flex aspect-[842/595] flex-col items-center justify-center overflow-hidden border border-gold/40 bg-[radial-gradient(70%_60%_at_50%_40%,#fffdf7,#f3ecdc)] px-5 text-center text-ink">
        <p className="font-mono text-[9px] uppercase tracking-[0.32em] text-gold-lo">Certificate</p>
        <p className="mt-2 font-serif text-[1.3rem] italic leading-tight">
          <T value={name} />
        </p>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-black/60">
          <T value={issuer} /> · <T value={date} />
        </p>
        <Award aria-hidden="true" className="absolute right-3 top-3 size-6 text-gold-lo" strokeWidth={1.5} />
      </div>
    </div>
  );
}

/** The full view: the whole certificate, as big as the screen allows, and the photo of me holding it once it's in. */
function CertificateViewer({ index, onChange }: { index: number | null; onChange: (i: number | null) => void }) {
  const c = index === null ? null : certifications[index];
  const [side, setSide] = useState<"certificate" | "photo">("certificate");
  useEffect(() => setSide("certificate"), [index]);
  const showPhoto = side === "photo" && !!c?.photo;
  const src = c ? (showPhoto ? c.photo : c.image) : undefined;
  return (
    <Dialog.Root open={Boolean(c?.image)} onOpenChange={(o) => !o && onChange(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[radial-gradient(60%_55%_at_50%_52%,#1c1913,#080808_75%)]" />
        <Dialog.Content
          data-lenis-prevent
          className="fixed inset-0 z-50 flex h-svh flex-col px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-8"
        >
          {c && src && (
            <>
              {/* Title on the left, the switch in the middle (under the title on phones), close on the right. */}
              <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center">
                <div className="min-w-0">
                  <Dialog.Title className="font-display text-lg font-semibold leading-snug sm:text-xl">
                    <T value={c.name} />
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-gold sm:text-[11px]">
                    <T value={c.issuer} /> · <T value={c.date} />
                  </Dialog.Description>
                </div>
                {c.photo && (
                  <div
                    role="group"
                    aria-label="What to show"
                    className="col-span-2 row-start-2 mx-auto flex rounded-full border border-gold/40 bg-black/40 p-1 lg:col-span-1 lg:col-start-2 lg:row-start-1"
                  >
                    {(["certificate", "photo"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={side === k}
                        onClick={() => setSide(k)}
                        className={`relative min-h-10 rounded-full px-5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${side === k ? "text-ink" : "text-paper/80 hover:text-gold-hi"}`}
                      >
                        {side === k && <motion.span layoutId="cert-side" className="absolute inset-0 rounded-full bg-linear-to-b from-gold-hi to-gold" transition={{ type: "spring", bounce: 0.2, duration: 0.4 }} />}
                        <span className="relative">{k === "certificate" ? "Certificate" : "Me holding it"}</span>
                      </button>
                    ))}
                  </div>
                )}
                <Dialog.Close className="btn btn-line col-start-2 row-start-1 size-11 justify-self-end p-0 lg:col-start-3" aria-label="Close the certificate">
                  <BtnGlass />
                  <X className="size-5" aria-hidden="true" />
                </Dialog.Close>
              </div>
              {/* The picture always fits the screen: the stage takes what's left and the picture fits inside it. */}
              <div className="flex min-h-0 flex-1 items-center justify-center py-4 sm:py-6">
                <img
                  key={src}
                  src={src}
                  alt={showPhoto ? `Raineer holding the ${str(c.name)} under the Alpha Premier sign` : `${str(c.name)}, presented to Raineer C. Rosado by ${str(c.issuer)}`}
                  className={`peek-in max-h-full max-w-full object-contain shadow-[0_30px_80px_rgb(0_0_0/0.7)] ${showPhoto ? "rounded-lg ring-1 ring-gold/40" : "rounded-sm bg-[#f6f3ec] p-[6px] ring-1 ring-gold/50 sm:p-2"}`}
                />
              </div>
              <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-hair pt-2 text-xs text-muted">
                <p>{showPhoto ? "Holding it in the office, under the company sign." : "The certificate as issued."}</p>
                <a
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:text-gold-hi hover:underline"
                >
                  Open full size to zoom in <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
