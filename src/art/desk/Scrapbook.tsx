// The scrapbook: the digital side of the creative work (game cards, brands, posters, maps and stories, 3D), pasted
// onto a page with tape. Index tabs pick a spread, so the page never becomes one long scroll; a click on any piece
// opens it large (the same closer look the old collection had).
import { useState, type CSSProperties } from "react";
import { works, type Room } from "../catalog";
import { Picture } from "../components/Art";
import { useLightbox } from "../components/Lightbox";
import { CAP, CAP_PAPER, Kicker, Tape } from "./kit";

const SPREADS: { label: string; rooms: Room[]; blurb: string; columns: string; sizes: string }[] = [
  {
    label: "Game cards",
    rooms: ["folklore"],
    blurb: "Card art for Gora Na Explorer, a board game about Filipino folklore: the characters, their skills and the rarer finds.",
    columns: "columns-2 sm:columns-3 lg:columns-5",
    sizes: "(min-width: 1024px) 17vw, (min-width: 640px) 30vw, 44vw",
  },
  {
    label: "Brands",
    rooms: ["brand", "concept"],
    blurb: "Logos, packaging and the moodboards and wireframes behind them.",
    columns: "columns-2 lg:columns-4",
    sizes: "(min-width: 1024px) 22vw, 44vw",
  },
  { label: "Posters", rooms: ["posters"], blurb: "Posters and a banner.", columns: "columns-2 lg:columns-3", sizes: "(min-width: 1024px) 30vw, 44vw" },
  {
    label: "Maps & stories",
    rooms: ["maps", "story"],
    blurb: "The game's board, drawn twice, and stories told in panels.",
    columns: "columns-1 sm:columns-2",
    sizes: "(min-width: 640px) 44vw, 90vw",
  },
  { label: "3D", rooms: ["sculpture"], blurb: "Models built in 3ds Max.", columns: "columns-1 sm:columns-2 lg:columns-3", sizes: "(min-width: 1024px) 30vw, (min-width: 640px) 44vw, 90vw" },
];
// Each piece sits a little crooked, the way things are pasted in by hand. Hovering straightens it.
/** How many pieces a spread shows before "show all". */
const FIRST = 10;
const TILT = [-2.2, 1.4, -1, 2.4, -1.8, 0.8, 1.9, -2.6];

export default function Scrapbook() {
  const [at, setAt] = useState(0);
  const open = useLightbox();
  const spread = SPREADS[at]!;
  const list = works.filter((w) => spread.rooms.includes(w.room));
  // A long spread starts with its first rows; one key lays out the rest.
  const [all, setAll] = useState(false);
  const shown = all ? list : list.slice(0, FIRST);
  return (
    <section id="scrapbook" className="scroll-mt-16 bg-[color:var(--desk)] bg-[repeating-linear-gradient(91deg,var(--grain)_0_2px,transparent_2px_11px)] py-20 md:py-28">
      <div className="wrap">
        <Kicker>The scrapbook</Kicker>
        <h2 className="display mt-3 text-[clamp(2.1rem,5vw,4rem)]">
          Cut, pasted and <span className="serif-i text-lilac-hi">coloured in</span>
        </h2>
        <p className="mt-4 max-w-xl text-muted">The digital side: game art, brand work and posters. Pick a tab, and click any piece for a closer look.</p>

        <div className="relative mt-12">
          {/* Index tabs along the top edge of the page. */}
          <div role="tablist" aria-label="Scrapbook pages" className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pt-2 [scrollbar-width:none] sm:mx-0 sm:px-4">
            {SPREADS.map((s, i) => (
              <button
                key={s.label}
                type="button"
                role="tab"
                id={`scrap-tab-${i}`}
                aria-selected={i === at}
                aria-controls="scrap-page"
                onClick={() => {
                  setAt(i);
                  setAll(false);
                }}
                className={`shrink-0 rounded-t-xl border border-b-0 px-4 pb-3 pt-2.5 font-hand text-[1.2rem] font-bold leading-none transition-[translate,background-color] duration-200 ${
                  i === at ? "relative z-10 border-hair bg-hall text-cream" : "translate-y-1.5 border-hair bg-wall text-cream/75 hover:translate-y-0.5 hover:text-cream"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          {/* The page: dotted paper, pieces taped down. */}
          <div
            id="scrap-page"
            role="tabpanel"
            aria-labelledby={`scrap-tab-${at}`}
            className="relative -mt-px rounded-2xl rounded-tl-none border border-hair bg-hall bg-[radial-gradient(var(--color-hair)_1px,transparent_1.5px)] p-5 shadow-[0_30px_70px_rgb(0_0_0/0.35)] [background-size:20px_20px] sm:p-8 lg:p-10"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <p className="max-w-xl font-hand text-[1.35rem] font-semibold leading-snug text-cream">{spread.blurb}</p>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                {list.length} {list.length === 1 ? "piece" : "pieces"}
              </p>
            </div>
            <ul key={at} className={`mt-8 animate-[fade-in_0.35s_ease-out] gap-5 sm:gap-6 ${spread.columns}`}>
              {shown.map((w, i) => (
                <li key={w.id} className="mb-5 break-inside-avoid pt-2 sm:mb-6">
                  <button
                    type="button"
                    onClick={() => open(list, i)}
                    style={{ "--tilt": `${TILT[i % TILT.length]}deg` } as CSSProperties}
                    className="group relative block w-full text-left transition-[rotate,translate] duration-300 [rotate:var(--tilt)] hover:-translate-y-1 hover:[rotate:0deg] focus-visible:[rotate:0deg]"
                    aria-label={`${w.title}: look closer`}
                  >
                    {i % 3 === 0 && <Tape className={`-top-2.5 left-1/2 -translate-x-1/2 ${i % 2 ? "rotate-3" : "-rotate-3"}`} />}
                    <span className="block bg-[#f4f0e6] p-1.5 pb-2 shadow-[0_10px_24px_rgb(0_0_0/0.3)] sm:p-2 sm:pb-2.5">
                      <Picture src={w.src} alt="" sizes={spread.sizes} className="block h-auto w-full bg-[#e6dfd0]" />
                      <span className="mt-2 block font-hand text-[1.05rem] font-bold leading-tight text-[#2a2830]">{w.title}</span>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-[#6a6672]">{w.meta}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {list.length > FIRST && (
              <div className="mt-4 flex justify-center">
                <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className={`${CAP} ${CAP_PAPER} px-5`}>
                  {all ? "Show fewer" : `Show all ${list.length}`}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
