// Room 8, the sketch room: the one bright room in the museum. Graphite on paper, pinned to a pale wall; pointing at
// one drawing lowers the lights on the others.
import { byRoom } from "../catalog";
import { Note, Picture, Reveal } from "../components/Art";
import { useLightbox } from "../components/Lightbox";

const SKETCHES = byRoom("sketch");
const TILT = [-1.5, 1.2, -0.6, 1.8, -1.1, 0.8, -1.7, 1.3, -0.9, 0.6, -1.4];

export default function Sketches() {
  const open = useLightbox();
  return (
    <section id="sketches" aria-labelledby="sketches-title" className="relative overflow-x-clip bg-[#ebe5da] py-[16svh] text-[#1e1a24]">
      {/* Walking in from the dark court: the bright room's light spills across the doorway */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-px h-[14svh] bg-[linear-gradient(180deg,#100e14,rgb(235_229_218/0))]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-px h-[14svh] bg-[linear-gradient(0deg,#131119,rgb(235_229_218/0))]" />
      {/* Paper grain, drawn once */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(0_0_0/0.05)_1px,transparent_1px)] bg-[size:5px_5px] opacity-60" />
      <div className="wrap relative">
        <Reveal>
          <p className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] text-[#5b4fd0]">Room 8 · Sketch Room</p>
          <h2 id="sketches-title" className="display mt-4 text-[clamp(2.6rem,6.4vw,5.6rem)]">
            Just a pencil <span className="serif-i text-[#5b4fd0]">and time.</span>
          </h2>
          <p className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-[#4a4454]">
            Before the tablet, there was graphite. Portraits drawn by hand, smudges and all: where I learned to look.
          </p>
        </Reveal>

        <div className="group/wall mt-16 columns-2 gap-5 sm:columns-3 sm:gap-7 lg:columns-4">
          {SKETCHES.map((w, i) => (
            <Reveal key={w.id} delay={(i % 4) * 0.05} className="mb-7 break-inside-avoid">
              <figure className="group/sk transition-opacity duration-300 group-hover/wall:opacity-45 hover:!opacity-100">
                <button
                  type="button"
                  onClick={() => open(SKETCHES, i)}
                  aria-label={`Look closer: ${w.title}`}
                  className="relative block w-full cursor-zoom-in bg-white p-2 shadow-[0_14px_28px_-14px_rgb(40_30_60/0.45)] transition-transform duration-300 hover:-translate-y-1"
                  style={{ rotate: `${TILT[i] ?? 0}deg` }}
                >
                  <span aria-hidden="true" className="absolute -top-2 left-1/2 z-10 size-3 -translate-x-1/2 rounded-full bg-[#5b4fd0] shadow-[0_2px_3px_rgb(0_0_0/0.3)]" />
                  <Picture src={w.src} alt={w.title} sizes="(min-width: 1024px) 22vw, 45vw" className="w-full" />
                </button>
                <figcaption className="mt-3 flex items-baseline justify-between gap-2 px-1">
                  <span className="font-display text-[0.98rem] font-semibold">{w.title}</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7a7286]">Graphite</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <Note rotate={-3} className="mt-6 !text-[#5b4fd0]">
          pencil, eraser, patience. repeat
        </Note>
      </div>
    </section>
  );
}
