// The scrapbook: the rest of the digital work (brands, posters, 3D and a comic) on one page that fits the screen.
// One piece is taped down large; the others are small prints beside it (a strip to swipe on a phone). Pick a print
// and it takes the big spot; click the big one to open it full size. No long wall of pictures to scroll.
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { useState } from "react";
import { works, type Room } from "../catalog";
import { Picture } from "../components/Art";
import { useLightbox } from "../components/Lightbox";
import { CAP, CAP_PAPER, Kicker, Tape } from "./kit";

type Spread = { label: string; rooms: Room[] };
const SPREADS: Spread[] = [
  { label: "Brands", rooms: ["brand", "concept"] },
  { label: "Posters", rooms: ["posters"] },
  { label: "3D & comics", rooms: ["sculpture", "story"] },
];
// The game art, the Friize cans and the storyboard have sections of their own, so they are left out here.
// Pieces with no background of their own lie straight on the page: no frame, no mount. Two would vanish that way, so
// they get a plain tile: my own mark is black line (lost on the night page), Xandata's lettering is white (lost by day).
const BARE = new Set(["mathpulse-logo", "gora-logo", "friize-logo", "castle", "ministop", "room"]);
const TILE: Record<string, string> = { "aor-logo": "#f4f0e6", "xandata-logo": "#17141d" };
const elsewhere = (id: string) => id.startsWith("friize-") || id.startsWith("storyboard-") || id === "gora-banner";

export default function Scrapbook() {
  const [tab, setTab] = useState(0);
  const [at, setAt] = useState(0);
  const open = useLightbox();
  const spread = SPREADS[tab]!;
  const list = works.filter((w) => spread.rooms.includes(w.room) && !elsewhere(w.id));
  const piece = list[at] ?? list[0]!;
  const bare = BARE.has(piece.id);
  const tile = TILE[piece.id];
  const step = (d: number) => setAt((i) => (i + d + list.length) % list.length);
  return (
    <section id="scrapbook" className="scroll-mt-16 bg-[color:var(--desk)] bg-[repeating-linear-gradient(91deg,var(--grain)_0_2px,transparent_2px_11px)] py-14 md:py-20">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <Kicker>The scrapbook</Kicker>
            <h2 className="display mt-2 text-[clamp(1.8rem,4.4vw,3.4rem)]">
              Cut, pasted and <span className="serif-i text-lilac-hi">coloured in</span>
            </h2>
          </div>
          {/* Index tabs. */}
          <div role="tablist" aria-label="Scrapbook pages" className="flex gap-1.5">
            {SPREADS.map((s, i) => (
              <button
                key={s.label}
                type="button"
                role="tab"
                aria-selected={i === tab}
                onClick={() => {
                  setTab(i);
                  setAt(0);
                }}
                className={`rounded-t-xl border border-b-0 border-hair px-3.5 pb-2.5 pt-2 font-hand text-[1.1rem] font-bold leading-none transition-[translate,background-color] duration-200 sm:px-4 sm:text-[1.2rem] ${
                  i === tab ? "bg-hall text-cream" : "translate-y-1 bg-wall text-cream/70 hover:translate-y-0 hover:text-cream"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* The page: the chosen piece, and the prints to choose from. */}
        <div className="grid gap-4 rounded-2xl rounded-tr-none border border-hair bg-hall bg-[radial-gradient(var(--color-hair)_1px,transparent_1.5px)] p-4 shadow-[0_30px_70px_rgb(0_0_0/0.35)] [background-size:20px_20px] sm:p-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:gap-8 md:p-8">
          <div className="relative flex min-h-0 flex-col items-center justify-center">
            <button
              key={piece.id}
              type="button"
              onClick={() => open(list, list.indexOf(piece))}
              style={tile ? { backgroundColor: tile } : undefined}
              className={`group relative block max-w-full animate-[fade-in_0.3s_ease-out] transition-transform duration-300 ${
                bare
                  ? "hover:scale-[1.02]"
                  : tile
                    ? "rounded-2xl p-5 shadow-[0_18px_40px_rgb(0_0_0/0.35)] ring-1 ring-white/10 hover:scale-[1.02] sm:p-8"
                    : "-rotate-1 bg-[#f4f0e6] p-2 shadow-[0_18px_40px_rgb(0_0_0/0.35)] hover:rotate-0 sm:p-2.5"
              }`}
              aria-label={`${piece.title}: open it full size`}
            >
              {!bare && !tile && <Tape className="-top-2.5 left-1/2 -translate-x-1/2 rotate-2" />}
              {/* Never taller than the screen allows, whatever the piece's shape. */}
              <Picture
                src={piece.src}
                alt=""
                eager
                sizes="(min-width: 768px) 46vw, 88vw"
                className={`block h-auto max-h-[34svh] w-auto max-w-full object-contain md:max-h-[min(56svh,30rem)] ${bare ? "drop-shadow-[0_14px_14px_rgb(0_0_0/0.35)]" : tile ? "" : "bg-[#e6dfd0]"}`}
              />
              <span className="absolute bottom-3 right-3 grid size-8 place-items-center rounded-full bg-black/60 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                <Maximize2 className="size-4" aria-hidden="true" />
              </span>
            </button>
          </div>

          <div className="flex min-w-0 flex-col">
            <div key={piece.id} className="animate-[fade-in_0.3s_ease-out]">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                {String(at + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")} · {piece.meta}
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold leading-tight tracking-tight text-cream md:text-3xl">{piece.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-[0.95rem] text-muted md:line-clamp-3">{piece.note}</p>
            </div>
            {/* The prints: a strip to swipe on a phone, a small grid beside the piece on a wide screen. */}
            <ul className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-4 md:gap-2.5 md:overflow-visible md:px-0">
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
