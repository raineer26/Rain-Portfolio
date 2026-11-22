// Floor 03 · IT Department: the OJT experience. The company ID badge swings on its lanyard with your scroll speed,
// the hours count up, the weeks draw along a line, and each role sits behind an office door that swings open.
import { animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { Bug, Clapperboard, CodeXml, ConciergeBell, MessagesSquare, PenTool } from "lucide-react";
import { useEffect, useRef, type ComponentType } from "react";
import { T } from "@/components/tbd";
import { str, type Text } from "@/content/tbd";
import { idCard, internship, roles, timeline, type Role } from "@/content/ojt";
import { Floor, FloorHeader, Label } from "./kit";
import { Reveal, useProgress } from "../lib/motion";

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
    <div ref={ref} className="relative mx-auto w-[min(290px,70vw)] select-none">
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

function Timeline() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const p = useProgress(ref, ["start 0.85", "end 0.55"]);
  const draw = useTransform(p, [0, 1], [0, 1]);
  return (
    <ol ref={ref} className="relative grid gap-8 pl-8 md:grid-cols-6 md:gap-4 md:pl-0 md:pt-10">
      <span aria-hidden="true" className="absolute bottom-0 left-[7px] top-0 w-px bg-hair md:inset-x-0 md:bottom-auto md:top-[15px] md:h-px md:w-auto" />
      <motion.span
        aria-hidden="true"
        style={reduce ? undefined : { scaleY: draw }}
        className="absolute bottom-0 left-[7px] top-0 w-px origin-top bg-gold md:hidden"
      />
      <motion.span
        aria-hidden="true"
        style={reduce ? undefined : { scaleX: draw }}
        className="absolute inset-x-0 top-[15px] hidden h-px origin-left bg-gold md:block"
      />
      {timeline.map((t, i) => (
        <Reveal as="li" key={i} delay={i * 0.06} y={16} className="relative">
          <span aria-hidden="true" className="absolute -left-8 top-1 size-[15px] rounded-full border-2 border-gold bg-ink md:-top-[31px] md:left-0" />
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-gold">
            <T value={t.when} />
          </p>
          <p className="mt-2 text-[15px] leading-snug text-muted">
            <T value={t.what} />
          </p>
        </Reveal>
      ))}
    </ol>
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
  return (
    <Floor id="experience" className="bg-ink">
      <FloorHeader
        id="experience"
        n="03"
        place="IT Department"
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

      <div className="mt-28 grid gap-12 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-end">
        <div>
          <p className="display text-[clamp(5rem,14vw,11rem)] text-gold-hi">
            <Hours />
          </p>
          <p className="accent -mt-2 text-3xl">hours on the clock</p>
        </div>
        <div>
          <Label>The weeks, in order</Label>
          <Timeline />
        </div>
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
    </Floor>
  );
}
