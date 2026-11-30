// Room 4, the poster corridor: posters framed and hung salon-style, at different heights; the long Gora banner
// hangs like a scroll at the end.
import { byRoom } from "../catalog";
import { Label, Note, Picture, Reveal, RoomHeader } from "../components/Art";
import { useLightbox } from "../components/Lightbox";

const POSTERS = byRoom("posters");

// Salon hang: each poster's offset from the wall's centre line, so the row looks hung by hand.
const DROP = ["lg:mt-0", "lg:mt-24", "lg:mt-8", "lg:mt-32", "lg:mt-4"];

export default function Posters() {
  const open = useLightbox();
  const banner = POSTERS.find((w) => w.id === "gora-banner")!;
  const framed = POSTERS.filter((w) => w !== banner);

  return (
    <section id="posters" aria-labelledby="posters-title" className="wall relative overflow-x-clip bg-[#15121b] py-[16svh]">
      <div className="wrap">
        <RoomHeader
          n="4"
          name="Poster Corridor"
          title={
            <span id="posters-title">
              Loud on <span className="serif-i text-lilac-hi">purpose.</span>
            </span>
          }
        >
          Posters built to stop a scroll: a burger you can almost hear, a city sold in one glance, and a celebration of the
          women who came before us.
        </RoomHeader>

        <div className="mt-16 grid grid-cols-2 items-start gap-x-6 gap-y-14 sm:gap-x-10 lg:grid-cols-5">
          {framed.map((w, i) => (
            <Reveal key={w.id} delay={i * 0.07} className={`${DROP[i] ?? ""} ${i === 0 ? "col-span-2 sm:col-span-1" : ""}`}>
              <figure className="spot">
                <button
                  type="button"
                  onClick={() => open(POSTERS, POSTERS.indexOf(w))}
                  aria-label={`Look closer: ${w.title}`}
                  className="frame lift block w-full cursor-zoom-in [--mat:0.55rem] [--moulding:7px]"
                >
                  <Picture src={w.src} alt={w.title} sizes="(min-width: 1024px) 18vw, 45vw" className="w-full" />
                </button>
                <figcaption className="mt-6">
                  <Label work={w} compact />
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        {/* The banner, hung like a scroll from a rod */}
        <Reveal className="mt-[12svh] grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="order-2 md:order-1">
            <p className="kicker">At the end of the corridor</p>
            <h3 className="display mt-4 text-[clamp(2rem,4vw,3.2rem)]">
              The game, <span className="serif-i text-lilac-hi">on one banner.</span>
            </h3>
            <p className="mt-4 max-w-md text-muted">{banner.note} The heroes, the power-ups and the legends, top to bottom.</p>
            <Note rotate={-3} className="mt-6">
              click it to read the whole thing
            </Note>
          </div>
          <div className="order-1 flex justify-center md:order-2">
            <div className="relative">
              <span aria-hidden="true" className="absolute -top-3 left-1/2 h-2 w-[118%] -translate-x-1/2 rounded-full bg-[linear-gradient(90deg,#3a3446,#8a8098,#3a3446)]" />
              <button type="button" onClick={() => open(POSTERS, POSTERS.indexOf(banner))} aria-label={`Look closer: ${banner.title}`} className="lift block cursor-zoom-in">
                <Picture src={banner.src} alt={banner.title} sizes="(min-width: 768px) 16rem, 50vw" className="float h-[min(80svh,46rem)] w-auto" />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
