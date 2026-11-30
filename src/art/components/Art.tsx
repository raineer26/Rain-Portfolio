// Building blocks every room uses: pictures, wall labels, the guide's notes and room headers.
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";
import { pic } from "../pic";
import { EASE } from "../lib/motion";
import type { Work } from "../catalog";

/** An artwork image at a sensible size for where it sits (`sizes`), lazy unless `eager`. */
export function Picture({
  src,
  alt,
  sizes = "(min-width: 1024px) 30vw, 70vw",
  eager = false,
  className,
  style,
}: {
  src: string;
  alt: string;
  sizes?: string;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const p = pic(src);
  return (
    <img
      src={p.src}
      srcSet={p.srcSet}
      sizes={sizes}
      width={p.width}
      height={p.height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={className}
      style={style}
    />
  );
}

/** Fades and lifts into place the first time it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  y = 26,
  className,
  ...rest
}: { children: ReactNode; delay?: number; y?: number; className?: string } & Omit<HTMLMotionProps<"div">, "children">) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** A museum wall label: title, medium, and a line or two. */
export function Label({ work, className = "", compact = false }: { work: Pick<Work, "title" | "meta" | "note">; className?: string; compact?: boolean }) {
  return (
    <div className={`label ${className}`}>
      <p className="font-display text-[1.02rem] font-semibold leading-tight [font-variation-settings:'SOFT'_100]">{work.title}</p>
      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6b6478]">Raineer Rosado · {work.meta}</p>
      {!compact && <p className="mt-1.5 text-[13px] leading-snug text-[#3a3543]">{work.note}</p>}
    </div>
  );
}

/** A hand-drawn arrow, for the guide's notes. */
export function Squiggle({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 80 40" fill="none" aria-hidden="true" className={className} style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M3 30c12-14 30-20 48-14 7 2 12 6 17 11" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M58 20l10 7-12 3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The guide's handwritten note, pinned to the wall. */
export function Note({ children, className = "", rotate = -3 }: { children: ReactNode; className?: string; rotate?: number }) {
  return (
    <p className={`hand text-[1.45rem] sm:text-[1.6rem] ${className}`} style={{ rotate: `${rotate}deg` }}>
      {children}
    </p>
  );
}

/** The mascot, as a sticker. */
export function Mascot({ pose = "draw", className = "" }: { pose?: "draw" | "laptop" | "head"; className?: string }) {
  const src = pose === "draw" ? "/cute-icon-1.png" : pose === "laptop" ? "/cute-icon-2.png" : "/web_logo.png";
  return <img src={pic(src).src} alt="" aria-hidden="true" width={240} height={240} loading="lazy" draggable={false} className={className} />;
}

/** A room's heading: its number on the museum plan, its name, and an optional line underneath. */
export function RoomHeader({
  n,
  name,
  title,
  children,
  className = "",
}: {
  n: string;
  name: string;
  title: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={className}>
      <Reveal>
        <p className="kicker">
          Room {n} · {name}
        </p>
        <h2 className="display mt-4 text-[clamp(2.6rem,6.4vw,5.6rem)]">{title}</h2>
        {children && <div className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-muted">{children}</div>}
      </Reveal>
    </header>
  );
}
