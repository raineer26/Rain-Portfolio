// Room 9, the artist: the self-portrait collage, a short introduction, the materials (tools) as gallery labels, and
// the special exhibition next door: the OJT portfolio.
import { ArrowUpRight } from "lucide-react";
import { Mascot, Note, Picture, Reveal, Squiggle } from "../components/Art";
import { materials, site } from "../site";

/** A tiny pair of towers for the OJT exhibition card. */
function Towers() {
  return (
    <svg viewBox="0 0 120 110" aria-hidden="true" className="h-24 w-auto">
      <path d="M22 106V30l22-8v84zM98 106V30l-22-8v84z" fill="#1d1a24" stroke="oklch(0.785 0.115 274)" strokeOpacity="0.6" />
      <path d="M44 58h32v6H44z" fill="oklch(0.785 0.115 274)" fillOpacity="0.7" />
      {[36, 46, 56, 66, 76, 86, 96].map((y) =>
        [28, 36].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="4" height="3" fill="#ffe7c2" opacity={(x + y) % 3 ? 0.7 : 0.2} />),
      )}
      {[36, 46, 56, 66, 76, 86, 96].map((y) =>
        [80, 88].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="4" height="3" fill="#ffe7c2" opacity={(x + y) % 3 ? 0.2 : 0.7} />),
      )}
      <path d="M8 106h104" stroke="oklch(0.785 0.115 274)" strokeOpacity="0.4" />
    </svg>
  );
}

function Materials({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">{title}</p>
      <p className="mt-1.5 leading-relaxed text-cream/90">{items.join(", ")}</p>
    </div>
  );
}

export default function Artist() {
  return (
    <section id="artist" aria-labelledby="artist-title" className="relative overflow-x-clip bg-hall py-[16svh]">
      <div className="wrap">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <Reveal className="relative mx-auto w-[min(86vw,28rem)]">
            <div className="spot">
              <Picture src="/hero_photo.webp" alt="Self-portrait collage: Raineer inside a camera, with a film strip of pencil portraits" sizes="28rem" className="w-full drop-shadow-[0_30px_30px_rgb(0_0_0/0.6)]" />
            </div>
            <div className="label absolute -bottom-6 left-4 max-w-[14rem] rotate-[-2deg]">
              <p className="font-display text-[1rem] font-semibold leading-tight">The Artist</p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6b6478]">Self-portrait, collage</p>
            </div>
          </Reveal>
          <div>
            <Reveal>
              <p className="kicker">Room 9 · The Artist</p>
              <h2 id="artist-title" className="display mt-4 text-[clamp(2.6rem,6vw,5.2rem)]">
                Hi, I'm Raineer, <span className="serif-i text-lilac-hi">the Rain in Art of Rain.</span>
              </h2>
              <div className="mt-6 grid max-w-xl gap-4 text-[1.05rem] leading-relaxed text-muted">
                <p>
                  I'm an IT student who ended up on the creative side of technology. I draw characters and folklore, design
                  logos and posters, and turn interfaces from sketches into working screens.
                </p>
                <p>
                  My favourite part of any project is finding its look: the mood, the colours, the little story that makes it
                  feel alive. Then I like to build it myself, in React and Tailwind, until it does what the sketch promised.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.08} className="mt-10 grid gap-5 border-t border-hair pt-8 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">Drawn with</p>
                <ul className="mt-3 flex flex-wrap gap-3">
                  {materials.draw.map((m) => (
                    <li key={m.name} className="flex items-center gap-2 rounded-full border border-hair bg-wall/60 py-1.5 pl-1.5 pr-3.5 text-sm">
                      <img src={m.icon} alt="" width={24} height={24} loading="lazy" className="size-6 rounded-md object-contain" />
                      {m.name}
                    </li>
                  ))}
                </ul>
              </div>
              <Materials title="Built with" items={materials.build} />
              <Materials title="Worked in" items={materials.team} />
              <Materials title="And by hand" items={materials.analog} />
            </Reveal>
          </div>
        </div>

        {/* Special exhibition: the OJT portfolio, in its own building */}
        <Reveal className="mt-[14svh]">
          <a
            href={site.ojt}
            className="group relative grid items-center gap-8 overflow-hidden rounded-[6px] border border-hair bg-[linear-gradient(135deg,#1d1926,#121018)] p-7 no-underline transition-colors hover:border-lilac/60 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:p-10"
          >
            <Towers />
            <div>
              <p className="kicker">Special exhibition · next door</p>
              <p className="display mt-3 text-[clamp(1.9rem,3.6vw,3rem)]">
                486 hours <span className="serif-i text-lilac-hi">at the office.</span>
              </p>
              <p className="mt-3 max-w-xl text-muted">
                From June to November 2026 I interned in the IT Department of a real estate and virtual office group:
                redesigned websites, tested systems and starred in the ads. It has a building of its own.
              </p>
            </div>
            <span className="btn btn-lilac justify-self-start">
              Visit the OJT portfolio <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </a>
        </Reveal>

        <Reveal className="mt-12 flex items-center justify-center gap-3">
          <Mascot pose="laptop" className="w-20" />
          <Squiggle flip className="h-7 w-12 text-lilac-hi" />
          <Note rotate={-3}>that's me. last room: the guestbook</Note>
        </Reveal>
      </div>
    </section>
  );
}
