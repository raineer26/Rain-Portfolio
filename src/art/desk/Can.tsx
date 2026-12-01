// Friize: the soda brand. The four labels I designed, each wrapped round a can that turns. Pick a flavour and the
// can spins into it; drag it to turn it yourself.
// The can is CSS 3D: the flat label cut into upright strips set in a ring (no WebGL to download). Only one
// transform changes while it turns.
import { animate, motion, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { byId, type Work } from "../catalog";
import { Picture } from "../components/Art";
import { useLightbox } from "../components/Lightbox";
import { CAP, CAP_PAPER, Kicker } from "./kit";

const FLAVOURS = [
  { id: "grape", name: "Galactic Grape", line: "A cosmic burst of bold, juicy grape.", glow: "#7a5cff", work: "friize-grape" },
  { id: "lemon", name: "Lunar Lemonade", line: "A moonlit sip of zesty freshness.", glow: "#f2d230", work: "friize-lemon" },
  { id: "lime", name: "Cosmic Lime", line: "Zesty lime with a meteoric fizz.", glow: "#8fd13a", work: "friize-lime" },
  { id: "orange", name: "Solar Orange", line: "Ignite your thirst with a solar burst.", glow: "#ff8a2a", work: "friize-orange" },
] as const;

/** How many strips make the can's wall. More is rounder; 28 is round enough at this size. */
const N = 28;
/** The label is 1600 x 835: once wrapped, the can is this many times taller than it is wide. */
const TALL = (835 / 1600) * Math.PI;

function Cylinder({ label }: { label: string }) {
  // Each strip is a slice of the label, turned to its place on the ring and pushed out by the radius.
  const strip = `calc(var(--d) * ${(Math.tan(Math.PI / N) * 1.03).toFixed(4)})`;
  return (
    <>
      {Array.from({ length: N }, (_, i) => (
        <span
          key={i}
          className="absolute left-1/2 top-0 h-full [backface-visibility:hidden]"
          style={{
            width: strip,
            marginLeft: `calc(${strip} / -2)`,
            backgroundImage: `url(${label})`,
            backgroundSize: `${N * 100}% 100%`,
            backgroundPosition: `${(i / (N - 1)) * 100}% 0`,
            transform: `rotateY(${(i * 360) / N}deg) translateZ(calc(var(--d) / 2))`,
          }}
        />
      ))}
    </>
  );
}

function Can({ flavour, onTurned }: { flavour: number; onTurned?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { margin: "100px" });
  const reduce = useReducedMotion();
  // Start with the logo towards us (it sits a little left of the middle of the label).
  const spin = useMotionValue(-150);
  const [shown, setShown] = useState(flavour);
  const idle = useRef<{ stop: () => void } | null>(null);
  const drag = useRef<{ x: number; at: number } | null>(null);

  // It turns slowly by itself while it's on screen (and never with reduced motion).
  const drift = () => {
    idle.current?.stop();
    if (!reduce && seen) idle.current = animate(spin, spin.get() + 360, { duration: 16, ease: "linear", repeat: Infinity });
  };
  useEffect(() => {
    drift();
    return () => idle.current?.stop();
  }, [seen, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  // A new flavour: one quick turn, and the label changes while the back of the can faces us.
  useEffect(() => {
    if (flavour === shown) return;
    if (reduce) {
      setShown(flavour);
      return;
    }
    idle.current?.stop();
    const from = spin.get();
    const swap = window.setTimeout(() => setShown(flavour), 260);
    const turn = animate(spin, from + 360, { duration: 0.9, ease: [0.3, 0.1, 0.2, 1], onComplete: () => { onTurned?.(); drift(); } });
    return () => {
      window.clearTimeout(swap);
      turn.stop();
    };
  }, [flavour]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={ref}
      className="relative mx-auto cursor-grab touch-pan-y select-none active:cursor-grabbing [perspective:1100px] [--d:clamp(7.5rem,24vw,13.5rem)] max-md:[--d:min(34vw,24svh)]"
      style={{ width: "var(--d)", height: `calc(var(--d) * ${TALL.toFixed(3)})` }}
      onPointerDown={(e) => {
        idle.current?.stop();
        drag.current = { x: e.clientX, at: spin.get() };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => drag.current && spin.set(drag.current.at + (e.clientX - drag.current.x) * 0.9)}
      onPointerUp={() => {
        drag.current = null;
        drift();
      }}
      onPointerCancel={() => {
        drag.current = null;
        drift();
      }}
      role="img"
      aria-label={`A can of Friize ${FLAVOURS[shown]!.name}, turning. Drag to turn it.`}
    >
      {/* Seen from a little above, so the lid shows. */}
      <div className="absolute inset-0 [transform-style:preserve-3d] [transform:rotateX(-13deg)]">
        <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ rotateY: spin }}>
          <Cylinder label={`/art/can/${FLAVOURS[shown]!.id}.webp`} />
          {/* The lid and the base: discs laid flat. */}
          <span className="absolute left-0 top-0 block aspect-square w-full rounded-full bg-[radial-gradient(circle,#f1f1f4_0_18%,#b9bcc4_19%_55%,#8c8f98_56%_78%,#d9dbe0_79%_100%)] [transform:translateY(-50%)_rotateX(90deg)]" />
          <span className="absolute bottom-0 left-0 block aspect-square w-full rounded-full bg-[#55575e] [transform:translateY(50%)_rotateX(90deg)]" />
        </motion.div>
      </div>
      {/* Light on the metal: brighter on the left shoulder, falling away to the right. It doesn't turn with the can. */}
      <span aria-hidden="true" className="pointer-events-none absolute -inset-x-[1%] inset-y-[1.5%] rounded-[6%/3%] bg-[linear-gradient(90deg,rgb(0_0_0/0.5),rgb(0_0_0/0)_18%,rgb(255_255_255/0.22)_30%,rgb(255_255_255/0)_46%,rgb(0_0_0/0)_66%,rgb(0_0_0/0.55))]" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-[7%] left-1/2 h-[9%] w-[130%] -translate-x-1/2 rounded-[50%] bg-black/45 blur-md" />
    </div>
  );
}

export default function Friize() {
  const [at, setAt] = useState(0);
  const open = useLightbox();
  const flavour = FLAVOURS[at]!;
  const labels = FLAVOURS.map((f) => byId(f.work)).filter(Boolean) as Work[];
  const lineUp = byId("friize-mockup");
  return (
    <section id="friize" className="scroll-mt-16 overflow-hidden bg-[color:var(--desk)] bg-[repeating-linear-gradient(91deg,var(--grain)_0_2px,transparent_2px_11px)] py-14 md:py-24">
      {/* One arrangement, two shapes. Wide: the can on the left, everything else on the right. Upright phone: the
          logo above, the can with the flavours as a column of dots beside it, the words below: all on one screen. */}
      <div className="wrap grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-5 [grid-template-areas:'head_head''can_picks''info_info'] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-x-16 md:gap-y-0 md:[grid-template-areas:'can_head''can_picks''can_info']">
        <div className="[grid-area:head] md:self-end">
          <Kicker>Brand and packaging</Kicker>
          <div className="mt-3 flex items-center gap-4 md:mt-4 md:block">
            <h2 className="shrink-0">
              <Picture src="/logo_friize.png" alt="Friize" sizes="260px" className="h-auto w-32 sm:w-44 md:w-64" />
            </h2>
            <p className="max-w-md text-[0.92rem] leading-snug text-muted md:mt-5 md:text-[1.0625rem] md:leading-relaxed">
              A soda from outer space. I designed the logo and all four labels<span className="max-md:hidden">: pick a flavour and the can turns into it</span>.
            </p>
          </div>
        </div>

        <div className="relative py-3 [grid-area:can] md:py-6">
          {/* The flavour's colour, glowing behind the can: a soft gradient (no blur filter), faded in when it changes. */}
          <span
            key={flavour.id}
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 size-[min(92vw,32rem)] -translate-x-1/2 -translate-y-1/2 animate-[fade-in_0.7s_ease-out] rounded-full opacity-45"
            style={{ background: `radial-gradient(circle, ${flavour.glow} 0%, transparent 62%)` } as CSSProperties}
          />
          <Can flavour={at} />
          <p className="relative mt-10 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-dim md:mt-16">Drag the can to turn it</p>
        </div>

        {/* The flavours: named keys on a wide screen, a column of dots beside the can on a phone. */}
        <div className="flex flex-col gap-3 [grid-area:picks] md:mt-7 md:grid md:max-w-md md:grid-cols-2 md:gap-2.5" role="group" aria-label="Choose a flavour">
          {FLAVOURS.map((f, i) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setAt(i)}
              aria-pressed={i === at}
              aria-label={f.name}
              className={`flex items-center gap-2.5 rounded-full border text-left transition-[border-color,scale] duration-200 max-md:size-12 max-md:justify-center md:min-h-12 md:rounded-xl md:px-3 ${i === at ? "border-lilac bg-night/50 max-md:scale-110" : "border-hair hover:border-lilac/60"}`}
            >
              <span aria-hidden="true" className="size-6 shrink-0 rounded-full ring-2 ring-white/20 md:size-4" style={{ backgroundColor: f.glow }} />
              <span aria-hidden="true" className="font-display text-[1.05rem] font-semibold leading-tight text-cream max-md:hidden">
                {f.name}
              </span>
            </button>
          ))}
        </div>

        <div className="[grid-area:info] md:mt-5 md:self-start">
          <div key={at} className="animate-[fade-in_0.4s_ease-out]">
            <p className="font-display text-xl font-semibold text-cream md:hidden">{flavour.name}</p>
            <p className="font-hand text-[1.35rem] font-bold leading-tight text-cream max-md:text-lilac-hi md:min-h-8 md:text-[1.5rem]">“{flavour.line}”</p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5 md:mt-6 md:gap-3">
            <button type="button" onClick={() => open(labels, at)} className={`${CAP} ${CAP_PAPER} px-4`}>
              See the flat label
            </button>
            {lineUp && (
              <button type="button" onClick={() => open([lineUp], 0)} className={`${CAP} ${CAP_PAPER} px-4`}>
                See the line-up
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
