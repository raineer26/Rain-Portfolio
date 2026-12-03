// Floor 06 · Off the Clock: the personal projects as the lit windows of Tower B, across the skybridge.
// Desktop: hover a window for its name; click it to open the project in the panel beside the tower
// (the first one is open to start, so nothing on screen is empty).
// Phones and tablets (no hover): bigger windows with their names on them; a tap slides the project up from the bottom.
// Works for any number of projects: the windows are laid out from the list in src/content/personal.ts.
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Brush, Gamepad2, Image as ImageIcon, Package, Palette, Pencil, Printer, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { mainPortfolioUrl, personalProjects } from "@/content/personal";
import { useMediaQuery } from "../lib/motion";
import { pauseScroll } from "../lib/scroll";
import { BtnGlass } from "./Glass";

type Project = (typeof personalProjects)[number];

// Each kind of work gets an icon on its window's nameplate; a kind not listed here falls back to a picture icon.
const KIND_ICON: Record<string, LucideIcon> = {
  Illustration: Brush,
  "Branding and UI": Palette,
  Packaging: Package,
  "Game world": Gamepad2,
  Print: Printer,
  Traditional: Pencil,
};

/**
 * Where each project's window sits: a 2×2 block of the facade, alternating sides and stepping down 1.5 rows at a time,
 * so neighbours never overlap. Wide: 6 columns; narrow: 4.
 */
function layout(n: number, wide: boolean) {
  const cols = wide ? 6 : 4;
  const across = wide ? [1, 4, 2, 5] : [1, 3];
  const spots = Array.from({ length: n }, (_, i) => ({ col: across[i % across.length]!, row: 1 + Math.floor(i * 1.5) }));
  const rows = (spots.at(-1)?.row ?? 1) + 2; // the last window, plus one dark row under it
  const taken = new Set(spots.flatMap(({ col, row }) => [`${row}-${col}`, `${row}-${col + 1}`, `${row + 1}-${col}`, `${row + 1}-${col + 1}`]));
  const dark: { col: number; row: number; on: boolean }[] = [];
  for (let row = 1; row <= rows; row++)
    for (let col = 1; col <= cols; col++) if (!taken.has(`${row}-${col}`)) dark.push({ col, row, on: (row * 7 + col * 3) % 9 === 0 });
  return { cols, rows, spots, dark };
}

function Facade({
  wide,
  picked,
  onPick,
  onHover,
}: {
  wide: boolean;
  picked: number | null;
  onPick: (i: number) => void;
  onHover: (i: number | null) => void;
}) {
  const { cols, rows, spots, dark } = layout(personalProjects.length, wide);
  return (
    <div
      className="group/facade grid gap-[5px] border-l border-r-[1.5px] border-l-gold/35 border-r-gold bg-[#141418] p-2 sm:gap-1.5 sm:p-2.5"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, // Rows shrink on shorter screens so the whole tower (and its name plate) fits on arrival at the floor;
      // the subtracted amount is roughly what sits above and around the windows.
      gridTemplateRows: `repeat(${rows}, clamp(22px, calc((100svh - ${wide ? 561 : 540}px) / ${rows}), ${wide ? 31 : 27}px))` }}
    >
      {dark.map(({ col, row, on }) => (
        <span key={`${row}-${col}`} aria-hidden="true" className={cn("rounded-[2px]", on ? "bg-[#3a3322]" : "bg-[#1c1d22]")} style={{ gridArea: `${row} / ${col}` }} />
      ))}
      {personalProjects.map((p, i) => {
        const { col, row } = spots[i]!;
        const on = picked === i;
        const Icon = KIND_ICON[p.kind] ?? ImageIcon;
        return (
          <button
            key={p.title}
            type="button"
            onClick={() => onPick(i)}
            onMouseEnter={() => onHover(i)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(i)}
            onBlur={() => onHover(null)}
            aria-label={`${p.title}, ${p.kind}`}
            aria-pressed={wide ? on : undefined}
            style={{ gridArea: `${row} / ${col} / span 2 / span 2` }}
            // Pointing at a window lights it up and dims the rest (hover styles only apply on devices that can hover).
            className={cn(
              "relative flex flex-col overflow-hidden rounded-[3px] border-[1.5px] bg-gold-hi p-[3px] transition-[border-color,scale,box-shadow,opacity] duration-200 group-hover/facade:opacity-55 hover:scale-[1.04] hover:border-[#fff3c8] hover:!opacity-100 hover:shadow-[0_0_24px_rgb(241_220_154/0.7)] focus-visible:shadow-[0_0_24px_rgb(241_220_154/0.7)]",
              on ? "border-[#fff3c8] shadow-[0_0_18px_rgb(241_220_154/0.55)]" : "border-[#6b5426]",
            )}
          >
            <img src={p.image} alt="" loading="lazy" className="min-h-0 w-full flex-1 rounded-[1px] object-cover" />
            {/* The nameplate: what kind of work it is on desktop (the full title shows on hover); the title on phones. */}
            <span className="flex items-center gap-1 px-0.5 pt-0.5 text-left text-[11px] font-medium leading-tight text-[#2c2410]">
              <Icon aria-hidden="true" className="size-3 shrink-0" strokeWidth={2} />
              <span className="truncate">{wide ? p.kind : p.title}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** The tower itself: mast and sloped roof, the facade of windows, and the podium with its gold door. */
function Tower(props: Parameters<typeof Facade>[0] & { plate?: string }) {
  return (
    <div className="mx-auto w-full max-w-[24rem]">
      <svg aria-hidden="true" viewBox="0 0 240 40" preserveAspectRatio="none" className="block h-9 w-full">
        <line x1="205" y1="4" x2="205" y2="24" stroke="#c9a14a" strokeWidth="1.5" />
        <circle cx="205" cy="4" r="3" fill="#f1dc9a" className="blink" />
        <polygon points="0,40 0,30 240,14 240,40" fill="#141418" />
        <line x1="0" y1="30" x2="240" y2="14" stroke="#c9a14a" strokeWidth="1.5" />
      </svg>
      <Facade {...props} />
      <div aria-hidden="true" className="flex h-6 justify-center border-t-2 border-gold bg-[#101013]">
        <span className="h-full w-8 bg-linear-to-b from-[#f6e7b8] to-gold" />
      </div>
      {props.plate !== undefined && (
        <p aria-hidden="true" className="mt-3 min-h-4 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-gold-hi">
          {props.plate}
        </p>
      )}
    </div>
  );
}

function Details({ p, wide = false }: { p: Project; wide?: boolean }) {
  return (
    <>
      <div className={cn("overflow-hidden rounded-lg border border-line bg-panel-2", wide ? "h-[clamp(150px,calc(100svh-600px),292px)]" : "aspect-[16/10]")}>
        <img src={p.image} alt={p.title} className="size-full object-contain" />
      </div>
      <p className="eyebrow mt-5 text-[11px]">{p.kind}</p>
      <h3 className="mt-2 font-display text-[clamp(1.6rem,2.4vw,2.2rem)] font-bold tracking-tight text-paper">
        {p.title}
      </h3>
      <p className="mt-2 leading-relaxed text-muted">{p.blurb}</p>
      {p.credit && <p className="mt-2 text-sm leading-snug text-dim">{p.credit}</p>}
    </>
  );
}

export default function TowerB() {
  const wide = useMediaQuery("(min-width: 1024px)");
  const reduce = useReducedMotion();
  const [picked, setPicked] = useState(0); // desktop: the project open in the panel
  const [hovered, setHovered] = useState<number | null>(null);
  const [sheet, setSheet] = useState<number | null>(null); // phones: the project open in the sheet
  useEffect(() => {
    pauseScroll(sheet !== null);
  }, [sheet]);

  if (wide) {
    const p = personalProjects[picked]!;
    const h = hovered !== null ? personalProjects[hovered] : undefined;
    return (
      <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <Tower wide picked={picked} onPick={setPicked} onHover={setHovered} plate={h ? `${h.kind} · ${h.title}` : "Tower B · Off the Clock"} />
        <div aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={p.title}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <Details p={p} wide />
              <a className="link-draw mt-3 inline-block text-sm font-medium text-gold-hi" href={mainPortfolioUrl}>
                See it in the full portfolio <span aria-hidden="true">↗</span>
              </a>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    );
  }

  const open = sheet !== null ? personalProjects[sheet] : undefined;
  return (
    <>
      <p className="mb-5 text-sm text-muted">Tap a lit window to look inside.</p>
      <Tower wide={false} picked={sheet} onPick={setSheet} onHover={() => {}} />
      <div className="mt-8 flex justify-center">
        <a className="btn btn-gold" href={mainPortfolioUrl}>
          <BtnGlass gold />
          See the full portfolio <span aria-hidden="true">↗</span>
        </a>
      </div>
      <Dialog.Root open={open !== undefined} onOpenChange={(o) => !o && setSheet(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/85" />
          <Dialog.Content
            aria-describedby={undefined}
            className="sheet fixed inset-x-0 bottom-0 z-50 max-h-[88svh] overflow-y-auto rounded-t-2xl border-t-[1.5px] border-gold bg-panel px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3"
          >
            <span aria-hidden="true" className="mx-auto mb-4 block h-1 w-10 rounded-full bg-white/25" />
            {open && (
              <>
                <Dialog.Title asChild>
                  <span className="sr-only">{open.title}</span>
                </Dialog.Title>
                <Details p={open} />
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <Dialog.Close className="btn btn-line">
                    <BtnGlass />
                    Close
                  </Dialog.Close>
                  <button type="button" className="btn btn-gold" onClick={() => setSheet(((sheet ?? 0) + 1) % personalProjects.length)}>
                    <BtnGlass gold />
                    Next window
                  </button>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
