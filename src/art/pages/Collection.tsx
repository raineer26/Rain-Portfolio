// The catalogue: every piece in the museum on one page, filtered by room (kept in the address, so a filtered view
// can be shared) or searched by title. Click a piece for a closer look.
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { works, type Room } from "../catalog";
import { Note, Picture } from "../components/Art";
import { useLightbox } from "../components/Lightbox";

const FILTERS: { room: Room | "all"; label: string }[] = [
  { room: "all", label: "Everything" },
  { room: "folklore", label: "Folklore cards" },
  { room: "maps", label: "Maps" },
  { room: "brand", label: "Logos" },
  { room: "concept", label: "Packaging & concepts" },
  { room: "posters", label: "Posters" },
  { room: "story", label: "Storyboards & comics" },
  { room: "sculpture", label: "3D" },
  { room: "sketch", label: "Graphite" },
];

export default function Collection() {
  const [params, setParams] = useSearchParams();
  const room = (params.get("room") as Room | null) ?? "all";
  const [query, setQuery] = useState("");
  const open = useLightbox();

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return works.filter(
      (w) => (room === "all" || w.room === room) && (!q || `${w.title} ${w.meta} ${w.set ?? ""}`.toLowerCase().includes(q)),
    );
  }, [room, query]);
  const count = (r: Room | "all") => (r === "all" ? works.length : works.filter((w) => w.room === r).length);

  return (
    <div className="min-h-svh bg-hall pb-24 pt-[calc(5.5rem+env(safe-area-inset-top))]">
      <div className="wrap">
        <p className="kicker">The collection</p>
        <h1 className="display mt-4 text-[clamp(2.8rem,7vw,6rem)]">
          Everything in <span className="serif-i text-lilac-hi">the museum.</span>
        </h1>
        <p className="mt-4 max-w-xl text-muted">
          {works.length} pieces: cards, maps, logos, packaging, posters, storyboards, 3D and graphite. The web projects are in
          the{" "}
          <Link to="/museum#digital" className="link-draw text-cream">
            digital wing
          </Link>
          .
        </p>
      </div>

      {/* Filters and search, pinned under the top bar */}
      <div className="sticky top-16 z-30 mt-10 border-y border-hair bg-hall/95">
        <div className="wrap flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Filter by room" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:flex-wrap lg:pb-0">
            {FILTERS.map((f) => {
              const on = room === f.room;
              return (
                <button
                  key={f.room}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setParams(f.room === "all" ? {} : { room: f.room }, { replace: true })}
                  className={`flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm transition-colors ${
                    on ? "border-lilac bg-lilac text-night" : "border-hair text-muted hover:border-lilac/60 hover:text-cream"
                  }`}
                >
                  {f.label}
                  <span className={`font-mono text-[11px] tabular-nums ${on ? "text-night/70" : "text-dim"}`}>{count(f.room)}</span>
                </button>
              );
            })}
          </div>
          <label className="relative block lg:w-72">
            <span className="sr-only">Search the collection</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dim" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search: tikbalang, poster…"
              className="min-h-10 w-full rounded-full border border-hair bg-night/60 pl-9 pr-9 text-sm text-cream placeholder:text-dim focus:border-lilac focus:outline-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear the search" className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-dim hover:text-cream">
                <X className="size-4" />
              </button>
            )}
          </label>
        </div>
      </div>

      <div className="wrap mt-10">
        <p className="sr-only" role="status">
          {shown.length} pieces shown
        </p>
        {shown.length === 0 ? (
          <div className="py-24 text-center">
            <Note rotate={-2} className="mx-auto">
              nothing by that name in here (yet)
            </Note>
            <button type="button" onClick={() => setQuery("")} className="btn btn-line mt-6">
              Clear the search
            </button>
          </div>
        ) : (
          <ul className="columns-2 gap-4 sm:columns-3 sm:gap-5 lg:columns-4 xl:columns-5">
            {shown.map((w, i) => (
              <li key={w.id} className="mb-4 break-inside-avoid sm:mb-5">
                <button type="button" onClick={() => open(shown, i)} className="group block w-full cursor-zoom-in text-left" aria-label={`Look closer: ${w.title}`}>
                  <span className="block overflow-hidden rounded-[3px] bg-wall shadow-[0_18px_30px_-18px_rgb(0_0_0/0.9)]">
                    <Picture
                      src={w.src}
                      alt={w.title}
                      sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 47vw"
                      className="w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="mt-2 block text-[0.95rem] font-medium leading-snug text-cream group-hover:text-lilac-hi">{w.title}</span>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-dim">{w.meta}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
