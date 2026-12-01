// The scrapbook: the rest of the digital work (brands, posters, 3D and a comic) on one page that fits the screen.
// One piece is shown large on a stage of fixed height; the others are small prints beside it (a strip to swipe on a
// phone). Pick a print and it takes the big spot; click the big one to open it full size. Because the stage never
// changes size, turning to another tab or piece is a cross-fade and nothing on the page jumps.
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { works, type Room, type Work } from "../catalog";
import { Picture } from "../components/Art";
import { useLightbox } from "../components/Lightbox";
import { pic } from "../pic";
import { CAP, CAP_PAPER, Kicker, Tape } from "./kit";

type Spread = { label: string; rooms: Room[] };
const SPREADS: Spread[] = [
  { label: "Brands", rooms: ["brand", "concept"] },
  { label: "Posters", rooms: ["posters"] },
  { label: "3D & comics", rooms: ["sculpture", "story"] },
];
// The game art, the Friize cans and the storyboard have sections of their own, so they are left out here (the Friize
// logo stays: it is a mark like the others).
const elsewhere = (id: string) => (id.startsWith("friize-") && id !== "friize-logo") || id.startsWith("storyboard-") || id === "gora-banner";
const LISTS = SPREADS.map((s) => works.filter((w) => s.rooms.includes(w.room) && !elsewhere(w.id)));

// Pieces with no background of their own lie straight on the page: no frame, no mount. Two would vanish that way, so
// they get a plain tile: my own mark is black line (lost on the night page), Xandata's lettering is white (lost by day).
const BARE = new Set(["mathpulse-logo", "gora-logo", "friize-logo", "castle", "ministop", "room"]);
const TILE: Record<string, string> = { "aor-logo": "#f4f0e6", "xandata-logo": "#17141d" };

/** A letter hidden in a logo: where it is (centre and radius, as fractions of the picture) and what it is made of. */
type Detail = { tag: string; says: string; x: number; y: number; r: number };
const DETAILS: Record<string, Detail[]> = {
  "aor-logo": [
    { tag: "A", says: "the left ear", x: 0.165, y: 0.61, r: 0.1 },
    { tag: "O", says: "the round head", x: 0.51, y: 0.52, r: 0.45 },
    { tag: "R", says: "the right ear", x: 0.86, y: 0.645, r: 0.1 },
  ],
  "mathpulse-logo": [
    { tag: "M", says: "the pulse line", x: 0.52, y: 0.19, r: 0.17 },
    { tag: "A", says: "its tall peak", x: 0.455, y: 0.155, r: 0.09 },
    { tag: "i", says: "the small peak, dotted", x: 0.55, y: 0.135, r: 0.075 },
  ],
};

const SIZES = "(min-width: 768px) 46vw, 88vw";
/** Fetch a piece's picture ahead of time, so it is already there when it is asked for. */
const warm = (w?: Work) => {
  if (!w) return;
  const p = pic(w.src);
  const im = new Image();
  im.sizes = SIZES;
  im.srcset = p.srcSet;
  im.src = p.src;
};

/** The chosen piece, large. A logo with letters hidden in it has a loupe for each beside it. */
function Piece({ piece, onOpen }: { piece: Work; onOpen: () => void }) {
  const [spot, setSpot] = useState<number | null>(null);
  const bare = BARE.has(piece.id);
  const tile = TILE[piece.id];
  const details = DETAILS[piece.id];
  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        style={tile ? { backgroundColor: tile } : undefined}
        className={`group relative block min-w-0 max-w-full shrink transition-transform duration-300 ${
          bare
            ? "hover:scale-[1.02]"
            : tile
              ? "rounded-2xl p-4 shadow-[0_18px_40px_rgb(0_0_0/0.35)] ring-1 ring-white/10 hover:scale-[1.02] sm:p-7"
              : "-rotate-1 bg-[#f4f0e6] p-2 shadow-[0_18px_40px_rgb(0_0_0/0.35)] hover:rotate-0 sm:p-2.5"
        }`}
        aria-label={`${piece.title}: open it full size`}
      >
        {!bare && !tile && <Tape className="-top-2.5 left-1/2 -translate-x-1/2 rotate-2" />}
        <span className="relative block">
          {/* Never taller than the stage, whatever the piece's shape. */}
          <Picture
            src={piece.src}
            alt=""
            eager
            sizes={SIZES}
            className={`block h-auto w-auto max-w-full object-contain ${
              bare ? "max-h-[calc(var(--stage)-1rem)] drop-shadow-[0_14px_14px_rgb(0_0_0/0.35)]" : tile ? "max-h-[calc(var(--stage)-4.5rem)]" : "max-h-[calc(var(--stage)-2.25rem)] bg-[#e6dfd0]"
            }`}
          />
          {/* The ring that shows where a hidden letter is. */}
          {details?.map((d, i) => (
            <span
              key={d.tag}
              aria-hidden="true"
              className={`pointer-events-none absolute aspect-square rounded-full border-[3px] border-[#6d5cff] shadow-[0_0_0_2px_rgb(255_255_255/0.7)] transition-[opacity,scale] duration-300 ${spot === i ? "scale-100 opacity-100" : "scale-125 opacity-0"}`}
              style={{ left: `${(d.x - d.r) * 100}%`, top: `${(d.y - d.r) * 100}%`, width: `${d.r * 200}%` }}
            />
          ))}
        </span>
        <span className="absolute bottom-3 right-3 grid size-8 place-items-center rounded-full bg-black/60 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
          <Maximize2 className="size-4" aria-hidden="true" />
        </span>
      </button>
      {details && (
        <div className="shrink-0">
          <p className="mb-2 w-12 text-center font-hand text-[0.95rem] font-bold leading-[1.05] text-cream sm:w-auto sm:text-[1.1rem]">hidden in it</p>
          <ul className="flex flex-col gap-2 sm:gap-3">
            {details.map((d, i) => {
              const zoom = Math.max(1.12, 1 / (2 * d.r));
              const at = (v: number) => `${Math.min(100, Math.max(0, ((v * zoom - 0.5) / (zoom - 1)) * 100)).toFixed(1)}%`;
              return (
                <li key={d.tag}>
                  <button
                    type="button"
                    onPointerEnter={(e) => e.pointerType === "mouse" && setSpot(i)}
                    onPointerLeave={(e) => e.pointerType === "mouse" && setSpot(null)}
                    onFocus={() => setSpot(i)}
                    onBlur={() => setSpot(null)}
                    onClick={() => setSpot(i)}
                    aria-pressed={spot === i}
                    aria-label={`${d.tag}: ${d.says}`}
                    className="flex items-center gap-2.5 text-left"
                  >
                    {/* A loupe: that spot of the logo, enlarged. */}
                    <span
                      className={`block size-12 shrink-0 rounded-full border-2 bg-no-repeat shadow-[0_6px_14px_rgb(0_0_0/0.35)] transition-[border-color,scale] duration-200 sm:size-16 ${spot === i ? "scale-110 border-[#6d5cff]" : "border-[#f1ece1]"}`}
                      style={{ backgroundColor: tile ?? "#8f5cf5", backgroundImage: `url(${pic(piece.src).src})`, backgroundSize: `${zoom * 100}%`, backgroundPosition: `${at(d.x)} ${at(d.y)}` }}
                    />
                    <span className="max-sm:hidden">
                      <span className="block font-display text-xl font-semibold leading-none text-cream">{d.tag}</span>
                      <span className="mt-1 block max-w-[6.5rem] font-mono text-[9px] uppercase leading-snug tracking-[0.12em] text-dim">{d.says}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}

export default function Scrapbook() {
  const [tab, setTab] = useState(0);
  const [at, setAt] = useState(0);
  const open = useLightbox();
  const reduce = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const near = useInView(root, { margin: "500px", once: true });
  const list = LISTS[tab]!;
  const piece = list[at] ?? list[0]!;
  const step = (d: number) => setAt((i) => (i + d + list.length) % list.length);
  // Once the scrapbook is near, fetch what is likely to be asked for next: each tab's first piece, and the pieces either
  // side of the one showing. A turn of the page then has its picture ready.
  useEffect(() => {
    if (near) LISTS.forEach((l) => warm(l[0]));
  }, [near]);
  useEffect(() => {
    if (!near) return;
    warm(list[(at + 1) % list.length]);
    warm(list[(at - 1 + list.length) % list.length]);
  }, [near, list, at]);
  return (
    <section ref={root} id="scrapbook" className="scroll-mt-16 bg-[color:var(--desk)] bg-[repeating-linear-gradient(91deg,var(--grain)_0_2px,transparent_2px_11px)] py-14 md:py-20">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <Kicker>The scrapbook</Kicker>
            <h2 className="display mt-2 text-[clamp(1.8rem,4.4vw,3.4rem)]">
              Cut, pasted and <span className="serif-i text-lilac-hi">coloured in</span>
            </h2>
          </div>
          {/* Index tabs. The lit tab is one sheet that slides from tab to tab. */}
          <div role="tablist" aria-label="Scrapbook pages" className="relative z-10 flex gap-1.5">
            {SPREADS.map((s, i) => (
              <button
                key={s.label}
                type="button"
                role="tab"
                aria-selected={i === tab}
                onPointerEnter={() => LISTS[i]!.slice(0, 2).forEach(warm)}
                onClick={() => {
                  setTab(i);
                  setAt(0);
                }}
                className={`relative px-3.5 pb-2.5 pt-2 font-hand text-[1.1rem] font-bold leading-none transition-colors duration-200 sm:px-4 sm:text-[1.2rem] ${i === tab ? "text-cream" : "text-cream/65 hover:text-cream"}`}
              >
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 top-1 rounded-t-xl border border-b-0 border-hair bg-wall" />
                {i === tab && (
                  <motion.span
                    layoutId="scrapbook-tab"
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px top-0 border border-b-0 border-hair bg-hall"
                    style={{ borderTopLeftRadius: 12, borderTopRightRadius: 12 }}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* The page: the chosen piece, and the prints to choose from. */}
        <div className="grid gap-4 rounded-2xl rounded-tr-none border border-hair bg-hall bg-[radial-gradient(var(--color-hair)_1px,transparent_1.5px)] p-4 shadow-[0_30px_70px_rgb(0_0_0/0.35)] [background-size:20px_20px] sm:p-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:gap-8 md:p-8">
          {/* The stage keeps one height, so a new piece fades in over the old one and nothing below it moves. */}
          <div className="relative h-[var(--stage)] [--stage:36svh] md:[--stage:min(58svh,31rem)]">
            <AnimatePresence initial={false}>
              <motion.div
                key={piece.id}
                className="absolute inset-0 flex items-center justify-center gap-3 sm:gap-6"
                initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
              >
                <Piece piece={piece} onOpen={() => open(list, list.indexOf(piece))} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex min-w-0 flex-col">
            <div key={piece.id} className="animate-[fade-in_0.3s_ease-out] max-md:min-h-[8.5rem]">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                {String(at + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")} · {piece.meta}
              </p>
              <h3 className="mt-1 line-clamp-2 font-display text-2xl font-semibold leading-tight tracking-tight text-cream md:text-3xl">{piece.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-[0.95rem] text-muted md:line-clamp-3">{piece.note}</p>
            </div>
            {/* The prints: a strip to swipe on a phone, a small grid beside the piece on a wide screen. */}
            <ul key={tab} className="-mx-4 mt-4 flex animate-[fade-in_0.3s_ease-out] gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-4 md:gap-2.5 md:overflow-visible md:px-0 lg:grid-cols-5">
              {list.map((w, i) => (
                <li key={w.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setAt(i)}
                    aria-pressed={i === at}
                    aria-label={w.title}
                    style={TILE[w.id] ? { backgroundColor: TILE[w.id] } : undefined}
                    className={`block size-16 overflow-hidden transition-[translate,outline-color] duration-200 hover:-translate-y-0.5 md:size-auto md:w-full ${
                      BARE.has(w.id) ? "" : TILE[w.id] ? "rounded-lg p-1.5 ring-1 ring-white/10" : "bg-[#f4f0e6] p-1 shadow-[0_6px_14px_rgb(0_0_0/0.3)]"
                    } ${i === at ? "outline outline-2 outline-offset-2 outline-lilac" : "outline outline-2 outline-offset-2 outline-transparent"}`}
                  >
                    <Picture src={w.src} alt="" sizes="96px" className={`block aspect-square w-full ${BARE.has(w.id) || TILE[w.id] ? "object-contain" : "bg-[#e6dfd0] object-cover"}`} />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center gap-2.5 md:mt-auto md:pt-5">
              <button type="button" onClick={() => step(-1)} className={`${CAP} ${CAP_PAPER} w-10 md:w-11`} aria-label="Previous piece">
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => step(1)} className={`${CAP} ${CAP_PAPER} w-10 md:w-11`} aria-label="Next piece">
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => open(list, list.indexOf(piece))} className={`${CAP} ${CAP_PAPER} px-4`}>
                <Maximize2 className="size-4" aria-hidden="true" /> Full size
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
