// Floor 03 · Role Call: the OJT experience. The company ID badge swings on its lanyard with your scroll speed,
// the hours count up, the weeks draw along a line, and each role sits behind an office door that swings open.
import { animate, AnimatePresence, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { Bug, Clapperboard, CodeXml, ConciergeBell, MessagesSquare, PenTool } from "lucide-react";
import { useEffect, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from "react";
import { T } from "@/components/tbd";
import { str, type Text } from "@/content/tbd";
import { idCard, internship, roles, timeline, type Role } from "@/content/ojt";
import { profile } from "@/content/profile";
import { Floor, FloorHeader, Label } from "./kit";
import Journey from "./Journey";
import { Reveal, useProgress } from "../lib/motion";
import { scrollToY } from "../lib/scroll";

const ICONS: Record<Role["icon"], ComponentType<{ className?: string; strokeWidth?: number }>> = {
  code: CodeXml,
  pen: PenTool,
  film: Clapperboard,
  bug: Bug,
  bell: ConciergeBell,
  chat: MessagesSquare,
};

/** One side of the lanyard: black webbing with gold edges and the name woven in. */
function Strap({ side }: { side: "left" | "right" }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute bottom-0 h-[calc(100%+40px)] w-[22px] overflow-hidden border-x-2 border-gold bg-[#111] ${
        side === "left" ? "right-1/2 origin-bottom-right -rotate-[9deg]" : "left-1/2 origin-bottom-left rotate-[9deg]"
      }`}
    >
      <span className="absolute inset-0 flex flex-col items-center justify-end gap-3 pb-2 font-mono text-[8px] font-semibold uppercase tracking-[0.2em] text-gold/80 [writing-mode:vertical-rl]">
        <span>Alpha Premier</span>
        <span>OJT 2026</span>
        <span>Alpha Premier</span>
      </span>
    </span>
  );
}

/** The company ID in a clear case on a lanyard. It swings with scroll speed and can be dragged sideways. */
function Badge() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // Only swings while it's on screen; elsewhere on the page the spring rests instead of working every frame.
  const inView = useInView(ref);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const push = useTransform(() => (inView ? Math.max(-6, Math.min(6, velocity.get() * -0.002)) : 0));
  const scrollSwing = useSpring(push, { stiffness: 110, damping: 8, mass: 0.7 });
  const dragX = useMotionValue(0);
  const rotate = useTransform(() => scrollSwing.get() + dragX.get() * -0.09);
  const glare = useTransform(rotate, [-10, 10], ["-35%", "35%"]);

  return (
    <div ref={ref} className="relative mx-auto w-[min(290px,54vw)] select-none">
      <motion.div
        drag={reduce ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.45}
        dragTransition={{ bounceStiffness: 260, bounceDamping: 9 }}
        // Its own layer: the badge swings on almost every scroll frame, and repainting the photo, case and shadow each time is costly.
        style={reduce ? undefined : { x: dragX, rotate, transformOrigin: "50% 0%", touchAction: "pan-y", willChange: "transform" }}
        className={reduce ? undefined : "cursor-grab active:cursor-grabbing"}
      >
        {/* Lanyard straps meeting at the swivel clip */}
        <div className="relative mx-auto h-40 w-full [mask-image:linear-gradient(180deg,transparent,#000_45%)]">
          <Strap side="left" />
          <Strap side="right" />
        </div>
        <div aria-hidden="true" className="relative z-10 mx-auto -mt-1 flex w-8 flex-col items-center">
          <span className="h-4 w-7 rounded-[5px] bg-linear-to-b from-[#e9e6df] via-[#9c978d] to-[#5f5b54] shadow" />
          <span className="-mt-0.5 size-5 rounded-full border-[3px] border-[#bdb8ae] bg-transparent" />
          <span className="-mt-1.5 h-5 w-1.5 rounded-full bg-linear-to-b from-[#d8d4cc] to-[#77726a]" />
        </div>
        {/* Clear hard case with a slot at the top */}
        <div className="relative -mt-3 rounded-[18px] border border-white/30 bg-white/[0.06] p-2.5 pt-7 shadow-2xl shadow-black/70 ring-1 ring-black/40 ring-inset">
          <span aria-hidden="true" className="absolute left-1/2 top-2.5 h-2.5 w-14 -translate-x-1/2 rounded-full border border-white/30 bg-black/80" />
          <div className="relative overflow-hidden rounded-[10px]">
            <img
              src={idCard.image}
              alt={idCard.alt}
              width={idCard.width}
              height={idCard.height}
              loading="lazy"
              draggable={false}
              className="block h-auto w-full"
            />
            {/* Light catching the plastic as it swings */}
            <motion.span
              aria-hidden="true"
              style={reduce ? undefined : { x: glare, willChange: "transform" }}
              className="pointer-events-none absolute inset-[-20%] bg-[linear-gradient(115deg,transparent_38%,rgb(255_255_255/0.22)_48%,transparent_58%)]"
            />
          </div>
        </div>
      </motion.div>
      {!reduce && <p className="mt-6 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-dim">Drag the ID to give it a swing</p>}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: Text }) {
  return (
    <div className="grid gap-1 border-b border-hair py-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-gold">{label}</dt>
      <dd className="font-display text-xl font-semibold tracking-tight">
        <T value={value} />
      </dd>
    </div>
  );
}

function Hours() {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!inView || !el) return;
    if (reduce) {
      el.textContent = String(internship.hours);
      return;
    }
    const controls = animate(0, internship.hours, {
      duration: 2.2,
      ease: [0.05, 0.7, 0.1, 1],
      onUpdate: (v) => {
        el.textContent = String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [inView, reduce]);
  return (
    <span ref={ref} className="tabular-nums">
      {internship.hours}
    </span>
  );
}

// A page torn off the pad: it swings away from the perforation and drops.
const TORN = { rotate: -14, x: -48, y: 36, opacity: 0 };
const PAGE = {
  enter: (dir: number) => (dir > 0 ? { opacity: 1, zIndex: 1 } : { ...TORN, zIndex: 2 }),
  rest: { rotate: 0, x: 0, y: 0, opacity: 1, transition: { duration: 0.45, ease: [0.2, 0.8, 0.2, 1] as const } },
  exit: (dir: number) =>
    dir > 0
      ? { ...TORN, zIndex: 2, transition: { duration: 0.5, ease: [0.5, 0, 0.75, 0] as const } }
      : { opacity: 1, zIndex: 1, transition: { duration: 0.45 } },
};

// Pinned under the header (about 70px), centred in the space left, and always clear of the back-to-top button
// (5rem from the bottom). A block too tall for the screen (a phone on its side) pins by its bottom edge instead,
// so the hours scroll away and the pad and its tabs stay in view.
const PIN = {
  "--hdr": "calc(70px + env(safe-area-inset-top))",
  top: "min(calc(var(--hdr) + (100svh - var(--hdr) - var(--pin-h, 34rem)) / 2), calc(100svh - var(--pin-h, 34rem) - 5rem))",
} as CSSProperties;

/**
 * The weeks as a tear-off pad of time cards, one week group per page. Scrolling tears the top page off to reveal
 * the next (scrolling back puts it back); the numbered tabs underneath ride the page to any week group.
 * The pad and the hours beside it (`aside`) stay put on screen together while it tears, so the whole timeline
 * takes up one screen, at every width.
 */
function TimeCard({ aside }: { aside: ReactNode }) {
  const n = timeline.length;
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  const current = useRef(0);
  const go = (i: number) => {
    if (i === current.current) return;
    setDir(i > current.current ? 1 : -1);
    current.current = i;
    setActive(i);
  };
  // The pages tear while the block is pinned: from the scroll track's top reaching the top of the screen to its
  // bottom reaching the bottom. The block pins a little before that and lets go a little after.
  const p = useProgress(ref, ["start start", "end end"]);
  useMotionValueEvent(p, "change", (v) => {
    if (!reduce) go(Math.min(n - 1, Math.max(0, Math.floor(v * n))));
  });
  // A tab scrolls the page to that week group's stretch, so the pad tears through to it (or straight there).
  const show = (i: number) => {
    const el = ref.current;
    if (!el || reduce) return go(i);
    const top = el.getBoundingClientRect().top + scrollY;
    const end = top + el.offsetHeight - innerHeight;
    scrollToY(top + ((i + 0.5) / n) * (end - top));
  };

  // The pinned block's height, for PIN. Only the tallest seen at this width counts, so a week with a longer
  // summary doesn't nudge the block up and down as its page tears.
  const pin = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = pin.current;
    if (!el || reduce) return;
    let width = 0;
    let tallest = 0;
    const ro = new ResizeObserver(() => {
      const h = el.offsetHeight;
      if (innerWidth !== width) {
        width = innerWidth;
        tallest = 0;
      }
      if (h > tallest) {
        tallest = h;
        el.style.setProperty("--pin-h", `${h}px`);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [reduce]);

  const t = timeline[active]!;
  const last = active === n - 1;

  return (
    <div ref={ref} style={reduce ? undefined : { height: `calc(100svh + ${n * 28}svh)` }}>
      <div ref={pin} className={reduce ? undefined : "sticky"} style={reduce ? undefined : PIN}>
        <div className="grid gap-8 short:gap-5 sm:gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-start lg:gap-12">
          {aside}
          <div>
            <Label className="short:mb-3">The weeks, in order</Label>
            {/* Its own stacking layer, so the pages peeking out underneath stay above the floor's background. */}
            <div className="relative z-0">
              {/* The pages still to come, peeking out under the top one */}
              {Array.from({ length: Math.min(3, n - active - 1) }, (_, k) => (
                <span
                  key={k}
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 top-12 rounded-b-[3px] bg-[#e6dfcb] shadow-lg shadow-black/40"
                  style={{ transform: `translateY(${(k + 1) * 5}px)`, zIndex: -1 - k }}
                />
              ))}
              {/* The pad's binding */}
              <div className="relative z-10 flex items-center justify-between gap-4 rounded-t-[3px] bg-[#1b1813] px-5 py-3 text-paper sm:px-6">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">Time card · OJT 2026</p>
                  <p className="mt-0.5 font-display text-base font-bold tracking-tight">{profile.name}</p>
                </div>
                {/* Repeats the header and the hours, so the narrowest phones skip it and keep the binding to one line. */}
                <p className="text-right font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-muted max-[379px]:hidden">
                  {internship.department}
                  <br />
                  {internship.hours} hours
                </p>
              </div>
              <div className="grid" aria-live="polite">
                <AnimatePresence initial={false} custom={dir}>
                  <motion.div
                    key={active}
                    custom={dir}
                    variants={reduce ? undefined : PAGE}
                    initial="enter"
                    animate="rest"
                    exit="exit"
                    style={{ transformOrigin: "100% 0%" }}
                    className="relative flex min-h-[13.5rem] short:min-h-[11rem] flex-col rounded-b-[3px] border-t-2 border-dashed border-ink/20 bg-[#f3eddd] px-5 pb-5 pt-4 text-ink shadow-2xl shadow-black/60 [grid-area:1/1] sm:px-6"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-gold-lo">
                        <T value={t.when} />
                      </p>
                      <p className="font-mono text-[10px] tabular-nums tracking-[0.14em] text-ink/60">
                        {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                      </p>
                    </div>
                    <p className="mt-3 max-w-md font-display text-[clamp(1.25rem,2vw,1.6rem)] font-semibold leading-snug tracking-tight">
                      <T value={t.what} />
                    </p>
                    <div className="mt-auto flex items-end justify-between gap-4 pt-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/60">{last ? "Signed off" : "Tear along the line"}</p>
                      <motion.span
                        aria-hidden="true"
                        initial={reduce ? false : { opacity: 0, scale: 1.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2, ease: [0.35, 0, 0.2, 1], delay: 0.3 }}
                        style={{ rotate: last ? -8 : (active % 2 ? 7 : -9) }}
                        className={
                          last
                            ? "rounded-[4px] border-[3px] border-double border-[#6f4f17]/85 px-3 py-1.5 font-mono text-sm font-bold uppercase tracking-[0.22em] text-[#6f4f17]"
                            : "grid size-14 place-items-center rounded-full border-2 border-[#6f4f17]/80 text-center font-mono text-[10px] font-bold uppercase leading-tight tracking-[0.08em] text-[#6f4f17]"
                        }
                      >
                        {last ? "Complete" : <span>✓<br />Done</span>}
                      </motion.span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            {/* Every week group, one tap away (one row even on a 360px phone, so the pinned block stays short) */}
            <div className="mt-6 short:mt-4 flex flex-wrap items-center gap-1 sm:gap-1.5">
              <span className="mr-2 font-mono text-[10px] uppercase tracking-[0.16em] text-dim">Weeks</span>
              {timeline.map((w, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => show(i)}
                  aria-pressed={i === active}
                  aria-label={`Show ${str(w.when) || `week group ${i + 1}`}`}
                  className={`grid size-11 place-items-center rounded-full border font-mono text-[11px] tabular-nums max-[379px]:size-10 sm:size-8 transition-colors duration-150 ${i === active ? "border-gold-hi bg-gold/20 text-gold-hi" : "border-white/15 text-muted hover:border-gold hover:text-gold-hi"}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RoleDoor({ role, i }: { role: Role; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const open = useInView(ref, { once: true, amount: 0.55 });
  const Icon = ICONS[role.icon];
  return (
    <div ref={ref} className="door-scene relative" data-open={open} style={{ ["--d" as string]: `${i * 90}ms` }}>
      <div className="flex h-full min-h-[250px] flex-col rounded-lg border border-line bg-panel p-6">
        <Icon className="size-7 text-gold" strokeWidth={1.4} />
        <h4 className="mt-5 font-display text-2xl font-bold tracking-tight">{role.title}</h4>
        <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">
          <T value={role.summary} />
        </p>
        <a href={`#${role.at}`} className="link-draw mt-5 self-start font-mono text-[12px] uppercase tracking-[0.12em] text-gold-hi">
          See it on floor {role.floor} →
        </a>
      </div>
      {/* The office door in front of the role; it swings open on arrival. */}
      <div
        aria-hidden="true"
        className="door-leaf absolute inset-0 flex flex-col items-center rounded-lg border border-gold/60 bg-[linear-gradient(160deg,#24211b,#121214)] p-5 shadow-xl"
      >
        <span className="font-mono text-[11px] tracking-[0.2em] text-gold">30{i + 1}</span>
        <span className="mt-6 rounded-sm border border-gold/70 bg-[linear-gradient(180deg,#f1dc9a,#c9a14a)] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
          {role.title}
        </span>
        <span className="glass-door mt-6 w-[62%] flex-1 rounded-sm" />
        <span className="absolute right-4 top-1/2 h-10 w-1.5 rounded-full bg-gold" />
      </div>
    </div>
  );
}

export default function Experience() {
  const duration: Text = `${internship.start} to ${str(internship.end) || "present"}`;
  // overflow-x-clip: a torn time-card page swings past the screen edge on its way out; it must not widen the page.
  return (
    <Floor id="experience" className="bg-ink overflow-x-clip">
      <FloorHeader
        id="experience"
        n="03"
        place="Role Call"
        title="OJT"
        accent="experience"
        doors={false}
        intro="Where I spent my internship, what I was responsible for, and what I picked up along the way."
      />

      <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
        <Reveal>
          <Badge />
        </Reveal>
        <div>
          <dl className="border-t border-hair">
            <Fact label="Company" value={internship.company} />
            <Fact label="Department" value={internship.department} />
            <Fact label="Role" value={internship.role} />
            <Fact label="Duration" value={str(internship.end) ? duration : internship.end} />
            <Fact label="Supervisor" value={internship.supervisor} />
          </dl>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted">
            <T value={internship.companyBackground} />
          </p>
        </div>
      </div>

      <div className="mt-28">
        <TimeCard
          aside={
            <div>
              <p className="display text-[clamp(5rem,14vw,11rem)] short:text-[4rem] text-gold-hi">
                <Hours />
              </p>
              <p className="accent -mt-2 text-3xl short:text-2xl">hours on the clock</p>
            </div>
          }
        />
      </div>

      <div className="mt-28">
        <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h3 className="display text-[clamp(2rem,4.4vw,3.6rem)]">
            Six roles, <span className="accent font-normal">one intern</span>
          </h3>
          <p className="max-w-sm text-muted">Each door opens onto a role I held. Follow the link to the work it led to.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {roles.map((r, i) => (
            <RoleDoor key={r.title} role={r} i={i} />
          ))}
        </div>
      </div>

      <div className="mt-28 grid gap-16 lg:grid-cols-2">
        <div>
          <Label>Responsibilities</Label>
          <ol className="grid">
            {internship.responsibilities.map((r, i) => (
              <Reveal as="li" key={i} delay={i * 0.05} y={14} className="grid grid-cols-[2.5rem_minmax(0,1fr)] border-b border-hair py-4">
                <span className="font-mono text-xs tabular-nums text-gold">{String(i + 1).padStart(2, "0")}</span>
                <span className="leading-relaxed">
                  <T value={r} />
                </span>
              </Reveal>
            ))}
          </ol>
        </div>
        <div className="grid content-start gap-14">
          <div>
            <Label>Tools and technologies</Label>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {internship.tools.map((t, i) => (
                <Reveal as="li" key={i} delay={i * 0.04} y={10} className="flex min-h-14 items-center justify-center rounded-md border border-line bg-panel px-3 text-center text-[15px] font-medium">
                  <T value={t} />
                </Reveal>
              ))}
            </ul>
          </div>
          <div>
            <Label>Skills I developed</Label>
            <ul className="grid gap-3">
              {internship.skillsDeveloped.map((s, i) => (
                <Reveal as="li" key={i} delay={i * 0.05} y={12} className="flex gap-3 leading-relaxed text-muted">
                  <span aria-hidden="true" className="mt-1.5 grid size-4 shrink-0 place-items-center rounded-full bg-gold/20 text-[10px] text-gold-hi">
                    ✓
                  </span>
                  <span>
                    <T value={s} />
                  </span>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <Journey />
    </Floor>
  );
}
