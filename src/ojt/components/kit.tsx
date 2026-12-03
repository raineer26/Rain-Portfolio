// Shared building blocks for the floors: the section shell, its elevator-door heading, scroll-lit text and a split-flap board.
import { Peek, type PeekKind } from "./Peek";
import { motion, useInView, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useLayerWhile, useProgress } from "../lib/motion";

export function Floor({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative py-20 md:py-24", className)}>
      <div className="container-x">{children}</div>
    </section>
  );
}

/** A floor's heading, hidden behind brushed-metal elevator doors that part as it scrolls into view. */
export function FloorHeader({
  id,
  n,
  place,
  title,
  accent,
  intro,
  doors = true,
}: {
  id: string;
  n: string;
  place: string;
  title: string;
  accent?: string;
  intro?: ReactNode;
  /** False right after the elevator ride, which already opened a pair of doors. */
  doors?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() || !doors;
  const p = useProgress(ref, ["start 0.95", "start 0.4"]);
  const left = useTransform(p, [0.1, 1], ["0%", "-101%"]);
  const right = useTransform(p, [0.1, 1], ["0%", "101%"]);
  const seam = useTransform(p, [0, 0.12], [1, 0]);
  const numY = useTransform(p, [0, 1], [50, 0]);
  const moving = useLayerWhile(p);

  return (
    <div ref={ref} className="relative mb-10 md:mb-12">
      <div className="relative overflow-hidden border-y border-line py-8 md:py-10">
        <motion.span
          aria-hidden="true"
          style={reduce ? undefined : { y: numY, willChange: moving }}
          className="pointer-events-none absolute -top-4 right-0 select-none font-display text-[clamp(6rem,16vw,13rem)] font-extrabold leading-none tracking-tighter text-transparent [-webkit-text-stroke:1px_rgb(201_161_74/0.3)]"
        >
          {n}
        </motion.span>
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">
              Floor {n} · {place}
            </p>
            <h2 id={`${id}-title`} tabIndex={-1} className="display mt-3 text-[clamp(2.5rem,5.4vw,4.75rem)] outline-none">
              {title}
              {accent && (
                <>
                  {" "}
                  <span className="accent font-normal">{accent}</span>
                </>
              )}
            </h2>
          </div>
          {intro && <p className="max-w-sm text-[15px] text-muted md:pb-2 md:text-base">{intro}</p>}
        </div>
        {!reduce && (
          <>
            <motion.div aria-hidden="true" style={{ x: left, willChange: moving }} className="brushed absolute inset-y-0 left-0 w-1/2 border-r border-gold/70">
              <span className="eyebrow absolute right-5 top-1/2 -translate-y-1/2 text-[10px] text-gold/80">{n}</span>
            </motion.div>
            <motion.div aria-hidden="true" style={{ x: right, willChange: moving }} className="brushed absolute inset-y-0 right-0 w-1/2 border-l border-gold/70">
              <span className="eyebrow absolute left-5 top-1/2 -translate-y-1/2 text-[10px] text-gold/80">{place}</span>
            </motion.div>
            <motion.span aria-hidden="true" style={{ opacity: seam }} className="absolute inset-y-0 left-1/2 w-px bg-gold-hi" />
          </>
        )}
      </div>
    </div>
  );
}

const GRID_FAN = Array.from({ length: 33 }, (_, i) => -1500 + i * 125);
const GRID_ROWS = Array.from({ length: 14 }, (_, k) => 400 * (1 - 1 / (1 + k * 0.32)));

/**
 * The office ceiling grid, receding to a horizon at the bottom edge. Drawn flat in SVG rather than as a
 * CSS 3D plane: it looks the same, stays sharp, and costs almost nothing to redraw while a scene zooms.
 */
export function CeilingGrid({ className, uid }: { className?: string; uid: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1000 400" preserveAspectRatio="none" className={className}>
      <defs>
        <linearGradient id={`${uid}-fade`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="400">
          <stop offset="0" stopColor="#c9a14a" stopOpacity="0.3" />
          <stop offset="0.85" stopColor="#c9a14a" stopOpacity="0.06" />
          <stop offset="1" stopColor="#c9a14a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${uid}-fade)`} strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none">
        {GRID_FAN.map((x) => (
          <line key={x} x1={x} y1="0" x2="500" y2="400" vectorEffect="non-scaling-stroke" />
        ))}
        {GRID_ROWS.map((y) => (
          <line key={y} x1="0" y1={y} x2="1000" y2={y} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}

/** A potted plant for the building's interiors: a few leaf shapes in a pot with a gold rim. Decorative. */
export function Plant({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("absolute", className)}>
      <div className="relative aspect-[3/4] w-full">
        {[-40, -14, 12, 38].map((r, i) => (
          <span
            key={r}
            className="absolute bottom-[28%] left-1/2 h-[72%] w-[34%] origin-bottom -translate-x-1/2 rounded-[50%] bg-[#24432f]"
            style={{ rotate: `${r}deg`, opacity: 0.7 + i * 0.08 }}
          />
        ))}
        <span className="absolute inset-x-[20%] bottom-0 h-[32%] rounded-b-[4px] border-t border-gold/40 bg-[#24211c]" />
      </div>
    </div>
  );
}

/** A small label above a block inside a floor. */
export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={cn("eyebrow mb-5", className)}>{children}</h3>;
}

/**
 * Text that lights up word by word as it scrolls through the screen.
 * Cheap on phones: one --lit counter on the paragraph changes only when the next word is reached (never per frame),
 * and CSS lights every word whose --i is below it (see .scroll-words in ojt.css).
 */
export function ScrollWords({
  text,
  accentWords = [],
  peeks = {},
  className,
}: {
  text: string;
  accentWords?: string[];
  /** Words (lower case, without punctuation) that show a peek card on hover or tap: the first time each appears. */
  peeks?: Record<string, PeekKind>;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const p = useProgress(ref, ["start 0.85", "end 0.45"]);
  const words = text.split(" ");
  const lit = useRef(-1);
  const light = (v: number) => {
    const k = Math.round(v * words.length);
    if (k === lit.current || !ref.current) return;
    lit.current = k;
    ref.current.style.setProperty("--lit", String(k));
  };
  useMotionValueEvent(p, "change", light);
  useEffect(() => light(p.get()), []); // eslint-disable-line react-hooks/exhaustive-deps -- once, for a page opened mid-way
  if (reduce) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={cn("scroll-words", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => {
          const bare = w.toLowerCase().replace(/[^a-z]/g, "");
          const kind = peeks[bare];
          const first = kind && words.findIndex((x) => x.toLowerCase().replace(/[^a-z]/g, "") === bare) === i;
          return (
            <span key={i} className={cn("w", accentWords.some((a) => w.toLowerCase().includes(a)) && "text-gold-hi")} style={{ ["--i" as string]: i }}>
              {first ? <Peek kind={kind}>{w}</Peek> : w}{" "}
            </span>
          );
        })}
      </span>
    </p>
  );
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Split-flap text: letters flicker through the alphabet and settle, the first time it scrolls into view. */
export function Flap({ text, delay = 0 }: { text: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(text.replace(/[^\s]/g, "·"));

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setShown(text);
      return;
    }
    let raf = 0;
    const t0 = performance.now() + delay;
    const tick = (now: number) => {
      const elapsed = now - t0;
      const settled = Math.max(0, Math.floor(elapsed / 28));
      let next = "";
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        next += i < settled || c === " " ? c : elapsed < 0 ? "·" : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      setShown(next);
      if (settled < text.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, text, delay]);

  return (
    <span ref={ref}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}

/** An endless strip of items; pauses on hover and while off-screen. */
export function Marquee({ items, reverse = false, duration = 45 }: { items: string[]; reverse?: boolean; duration?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <li key={i} className="flex items-center whitespace-nowrap font-display text-[clamp(1.6rem,3.4vw,2.8rem)] font-semibold tracking-tight">
          <span className="px-6">{item}</span>
          <span aria-hidden="true" className="text-gold">
            ◆
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <div ref={ref} className="marquee relative overflow-hidden" data-paused={!inView}>
      <div className="marquee-track flex w-max" data-reverse={reverse} style={{ ["--dur" as string]: `${duration}s` }}>
        {row(false)}
        {row(true)}
      </div>
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-linear-to-r from-ink to-transparent md:w-28" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-linear-to-l from-ink to-transparent md:w-28" />
    </div>
  );
}
