// Shared pieces of the desk: the two colour sets (night and day), the sticker title cards, paper tags, the
// highlighter, tape, and the keycap look used by the navigation and every button.
import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { pic } from "../pic";

export const OJT = "/ojt/";

/** Day turns the same colour names around: paper becomes the ground and ink the text. */
export const NIGHT_VARS = {
  "--desk": "#121016",
  "--grain": "rgb(255 255 255 / 0.014)",
  "--mat": "#18161d",
  "--key": "#ece7dc",
  "--key-hi": "#fbf8f1",
  "--key-lo": "#a9a292",
  "--key-ink": "#1b1a1f",
} as CSSProperties;
export const DAY_VARS = {
  "--desk": "#d9cbb1",
  "--grain": "rgb(70 45 10 / 0.055)",
  "--mat": "#24222a",
  "--key": "#2a2830",
  "--key-hi": "#3d3b45",
  "--key-lo": "#0e0d12",
  "--key-ink": "#f4efe5",
  "--color-night": "#e9e1d2",
  "--color-hall": "#f7f2e8",
  "--color-wall": "#ece5d6",
  "--color-cream": "#1c1a20",
  "--color-muted": "#514d58",
  "--color-dim": "#6a6672",
  "--color-hair": "rgb(28 26 32 / 0.16)",
  "--color-lilac": "oklch(0.5 0.17 274)",
  "--color-lilac-hi": "oklch(0.44 0.18 274)",
} as CSSProperties;

/** The colours in force, for things drawn outside the page (dialogs open at the end of the document). */
const Theme = createContext<{ day: boolean; vars: CSSProperties }>({ day: false, vars: NIGHT_VARS });
export const ThemeProvider = Theme.Provider;
export const useTheme = () => useContext(Theme);

export const SHADOW = "shadow-[0_18px_40px_rgb(0_0_0/0.5)]";
/** Ink and paper that stay the same by night and by day (a sheet of paper is a sheet of paper). */
export const INK = "#1b1a1f";
export const PAPER = "#f1ece1";

/**
 * One of the hand-lettered title cards from the old portfolio (white cut-out stickers). By day each uses its
 * inverted copy, `<name>_day.png` (owner, Dec 3, 2026): the white edges blended into the light desk, so the letters
 * turn white with black outlines. The copies are made from the originals: the Art of Rain face keeps its own colours,
 * the "a" in Rain gets a solid hole like the other letters, and stray specks are dropped.
 */
export function Sticker({ name, alt, className = "", eager = false }: { name: string; alt: string; className?: string; eager?: boolean }) {
  const { day } = useTheme();
  const p = pic(`/${name}${day ? "_day" : ""}.png`);
  return (
    <img
      src={p.src}
      srcSet={p.srcSet}
      sizes="(min-width: 768px) 42vw, 80vw"
      width={p.width}
      height={p.height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={`block h-auto ${day ? "[filter:drop-shadow(0_3px_0_rgb(0_0_0/0.2))]" : "[filter:drop-shadow(0_3px_0_rgb(0_0_0/0.25))]"} ${className}`}
    />
  );
}

/** A word run over with a highlighter: a soft blue stroke across its lower half, light enough to read through. */
export function Mark({ children }: { children: ReactNode }) {
  return (
    <span className="bg-[linear-gradient(transparent_52%,color-mix(in_oklab,var(--color-lilac)_38%,transparent)_52%_96%,transparent_96%)] px-0.5 font-semibold text-cream">
      {children}
    </span>
  );
}

/** A small paper tag stuck to the thing it names. */
export function Tag({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`pointer-events-none absolute z-10 whitespace-nowrap rounded-[3px] bg-[#f1ece1] px-2 py-0.5 font-hand text-[15px] font-bold leading-tight text-[#2a2830] shadow-[0_3px_8px_rgb(0_0_0/0.35)] ${className}`}
    >
      {children}
    </span>
  );
}

/** A strip of washi tape holding something down. */
export function Tape({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`pointer-events-none absolute z-10 h-5 w-16 bg-lilac/60 shadow-[0_1px_2px_rgb(0_0_0/0.2)] ${className}`} />;
}

/** A small label in the type of a label-maker. */
export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lilac ${className}`}>{children}</p>;
}

// Keycaps: they press down like keys. Used by the navigation and by every button on the desk.
export const CAP =
  "relative inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] font-mono text-[10px] font-semibold uppercase tracking-[0.08em] no-underline transition-[translate,box-shadow] duration-100 hover:translate-y-[2px] active:translate-y-[4px] md:h-11 md:text-[11px]";
/** For a key that should light up when pressed: the accent colour at once, fading back when let go. */
export const CAP_FLASH =
  "isolate before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-lilac before:opacity-0 before:transition-opacity before:duration-700 before:ease-out active:before:opacity-100 active:before:duration-0";
export const CAP_PAPER =
  "bg-[linear-gradient(180deg,var(--key-hi),var(--key))] text-[color:var(--key-ink)] shadow-[0_4px_0_var(--key-lo),0_9px_14px_rgb(0_0_0/0.35)] hover:shadow-[0_2px_0_var(--key-lo),0_6px_10px_rgb(0_0_0/0.35)] active:shadow-[0_0_0_var(--key-lo),0_2px_4px_rgb(0_0_0/0.35)]";
export const CAP_LILAC =
  "bg-lilac text-night shadow-[0_4px_0_var(--color-lilac-lo),0_9px_14px_rgb(0_0_0/0.35)] hover:shadow-[0_2px_0_var(--color-lilac-lo),0_6px_10px_rgb(0_0_0/0.35)] active:shadow-[0_0_0_var(--color-lilac-lo),0_2px_4px_rgb(0_0_0/0.35)]";
