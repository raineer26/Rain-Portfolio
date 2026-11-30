// Room 3, the brand room: logos hung like reliefs. Two of them hide letters; a magnifier switch marks where.
// Then the studio table: the Friize packaging in a vitrine, and the moodboards and wireframes pinned to a board.
import { Search } from "lucide-react";
import { useState } from "react";
import { byRoom, type Work } from "../catalog";
import { Label, Note, Picture, Reveal, RoomHeader } from "../components/Art";
import { useLightbox } from "../components/Lightbox";

const LOGOS = byRoom("brand");
const CONCEPT = byRoom("concept");

// Where the hidden letters are, in % of each logo image.
const HIDDEN: Record<string, { x: number; y: number; letter: string; note: string }[]> = {
  "aor-logo": [
    { x: 16, y: 61, letter: "A", note: "left ear" },
    { x: 50, y: 66, letter: "O", note: "the head" },
    { x: 85, y: 62, letter: "R", note: "right ear" },
  ],
  "mathpulse-logo": [
    { x: 36, y: 17, letter: "M", note: "the pulse" },
    { x: 48, y: 7, letter: "A", note: "a peak" },
    { x: 57, y: 9, letter: "i", note: "and its dot" },
  ],
};

function LogoTile({ work, reveal, onOpen }: { work: Work; reveal: boolean; onOpen: () => void }) {
  const marks = HIDDEN[work.id];
  return (
    <figure className="spot flex flex-col">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Look closer: ${work.title}`}
        className="lift relative grid aspect-square cursor-zoom-in place-items-center rounded-[3px] bg-[linear-gradient(160deg,#272231,#1a1722)] p-[14%] shadow-[inset_0_1px_0_rgb(242_236_225/0.08),0_24px_40px_-18px_rgb(0_0_0/0.8)]"
      >
        <span className="relative block size-full">
          <Picture src={work.src} alt={work.title} sizes="(min-width: 1024px) 18vw, 40vw" className="size-full object-contain drop-shadow-[0_8px_14px_rgb(0_0_0/0.5)]" />
          {marks?.map((m) => (
            <span
              key={m.letter + m.x}
              aria-hidden={!reveal}
              className={`absolute -translate-x-1/2 -translate-y-1/2 transition-[opacity,scale] duration-300 ${reveal ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
              style={{ left: `${m.x}%`, top: `${m.y}%` }}
            >
              <span className="grid size-7 place-items-center rounded-full border-2 border-lilac bg-night/85 font-display text-sm font-bold text-lilac-hi shadow-[0_0_0_3px_rgb(12_11_16/0.5)] sm:size-8 sm:text-base">
                {m.letter}
              </span>
            </span>
          ))}
        </span>
      </button>
      {/* What the marks spell, in the guide's handwriting */}
      {/* Every tile keeps the line, so the labels below stay level */}
      <p aria-hidden={!reveal || !marks} className={`hand mt-3 min-h-[2.6rem] text-lg leading-tight transition-opacity duration-300 ${reveal ? "opacity-100" : "opacity-0"}`}>
        {marks?.map((m) => `${m.letter} = ${m.note}`).join(" · ")}
      </p>
      <figcaption className="mt-2">
        <Label work={work} />
      </figcaption>
    </figure>
  );
}

export default function BrandRoom() {
  const open = useLightbox();
  const [reveal, setReveal] = useState(false);
  const mockup = CONCEPT.find((w) => w.id === "friize-mockup")!;
  const cans = CONCEPT.filter((w) => w.id.startsWith("friize-") && w.id !== "friize-mockup");
  const pinned = CONCEPT.filter((w) => !w.id.startsWith("friize-"));

  return (
    <section id="brand" aria-labelledby="brand-title" className="relative overflow-x-clip bg-hall py-[16svh]">
      <div className="wrap">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
          <RoomHeader
            n="3"
            name="Brand Room"
            title={
              <span id="brand-title">
                Look <span className="serif-i text-lilac-hi">closer.</span>
              </span>
            }
          >
            Logos for a game, a drinks brand, a studio, an AI tutor and myself. A few of them hide letters in plain sight.
          </RoomHeader>
          <Reveal>
            <button type="button" aria-pressed={reveal} onClick={() => setReveal((r) => !r)} className={`btn ${reveal ? "btn-lilac" : "btn-line"}`}>
              <Search className="size-4" aria-hidden="true" /> {reveal ? "Hide the letters" : "Show the hidden letters"}
            </button>
          </Reveal>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 sm:gap-x-8 lg:grid-cols-5">
          {LOGOS.map((w, i) => (
            <Reveal key={w.id} delay={i * 0.06} className={i === 0 ? "col-span-2 sm:col-span-1" : ""}>
              <LogoTile work={w} reveal={reveal} onOpen={() => open(LOGOS, i)} />
            </Reveal>
          ))}
        </div>

        {/* The studio table */}
        <div className="mt-[14svh] grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
          <Reveal>
            <p className="kicker">In the vitrine</p>
            <h3 className="display mt-4 text-[clamp(2rem,4vw,3.2rem)]">
              Friize, <span className="serif-i text-lilac-hi">four flavours.</span>
            </h3>
            {/* A glass case: thin bright edges and a reflection across the top */}
            <div className="relative mt-8 rounded-[4px] border border-[rgb(220_230_255/0.18)] bg-[linear-gradient(180deg,rgb(200_210_255/0.06),rgb(200_210_255/0.02))] p-4 shadow-[inset_0_0_40px_rgb(200_210_255/0.05)] sm:p-6">
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-[linear-gradient(170deg,rgb(255_255_255/0.07),transparent_60%)]" />
              <button type="button" onClick={() => open(CONCEPT, CONCEPT.indexOf(mockup))} className="block w-full cursor-zoom-in" aria-label={`Look closer: ${mockup.title}`}>
                <Picture src={mockup.src} alt={mockup.title} sizes="(min-width: 1024px) 40vw, 90vw" className="w-full rounded-[2px]" />
              </button>
              <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
                {cans.map((w) => (
                  <button key={w.id} type="button" onClick={() => open(CONCEPT, CONCEPT.indexOf(w))} className="lift block cursor-zoom-in" aria-label={`Look closer: ${w.title}`}>
                    <Picture src={w.src} alt={w.title} sizes="12vw" className="aspect-[1.9] w-full rounded-[2px] object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="kicker">On the pinboard</p>
            <h3 className="display mt-4 text-[clamp(2rem,4vw,3.2rem)]">
              Before the <span className="serif-i text-lilac-hi">final.</span>
            </h3>
            <div className="mt-8 grid grid-cols-2 gap-5">
              {pinned.map((w, i) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => open(CONCEPT, CONCEPT.indexOf(w))}
                  aria-label={`Look closer: ${w.title}`}
                  className={`lift relative block cursor-zoom-in bg-cream p-1.5 shadow-[0_16px_30px_-14px_rgb(0_0_0/0.8)] ${i === 2 ? "col-span-2" : ""}`}
                  style={{ rotate: `${[-2, 2.5, -1][i] ?? 0}deg` }}
                >
                  {/* A strip of tape */}
                  <span aria-hidden="true" className="absolute -top-3 left-1/2 z-10 h-5 w-16 -translate-x-1/2 rotate-[-4deg] bg-[rgb(242_236_225/0.55)] shadow-sm" />
                  <Picture src={w.src} alt={w.title} sizes="(min-width: 1024px) 18vw, 45vw" className="w-full" />
                  <span className="block px-1 pb-0.5 pt-1.5 text-left font-mono text-[10px] uppercase tracking-[0.12em] text-[#4a4454]">{w.meta}</span>
                </button>
              ))}
            </div>
            <Note rotate={-3} className="mt-8">
              the messy part is my favourite part
            </Note>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
