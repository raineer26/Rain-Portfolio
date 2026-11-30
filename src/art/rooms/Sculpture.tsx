// Room 7, the sculpture court: the 3D models on plinths, each under its own light.
import { byRoom } from "../catalog";
import { Label, Picture, Reveal, RoomHeader } from "../components/Art";
import { useLightbox } from "../components/Lightbox";

const MODELS = byRoom("sculpture");

export default function Sculpture() {
  const open = useLightbox();
  return (
    <section id="sculpture" aria-labelledby="sculpture-title" className="relative overflow-x-clip bg-[#100e14] py-[16svh]">
      <div className="wrap">
        <RoomHeader
          n="7"
          name="Sculpture Court"
          title={
            <span id="sculpture-title">
              In three <span className="serif-i text-lilac-hi">dimensions.</span>
            </span>
          }
        >
          Models built in 3ds Max for a game development class: a castle, a corner store, and a room to live in.
        </RoomHeader>
        <div className="mt-16 grid gap-14 sm:grid-cols-3 sm:gap-8">
          {MODELS.map((w, i) => (
            <Reveal key={w.id} delay={i * 0.08} className="flex flex-col items-center">
              <div className="spot flex w-full flex-col items-center">
                <button type="button" onClick={() => open(MODELS, i)} aria-label={`Look closer: ${w.title}`} className="lift relative z-10 block w-[88%] cursor-zoom-in">
                  <Picture src={w.src} alt={w.title} sizes="(min-width: 640px) 28vw, 80vw" className="w-full drop-shadow-[0_20px_22px_rgb(0_0_0/0.7)]" />
                </button>
                {/* The plinth: a lit top, a front face, a shadow on the floor */}
                <div aria-hidden="true" className="relative -mt-3 w-[78%]">
                  <div className="h-4 rounded-[50%] bg-[linear-gradient(180deg,#d8d0c4,#a9a094)]" />
                  <div className="-mt-2 h-24 bg-[linear-gradient(90deg,#8a8277,#cfc7ba_45%,#b6ad9f_60%,#7c746a)] sm:h-28" />
                  <div className="mx-auto h-4 w-[115%] -translate-x-[6.5%] rounded-[50%] bg-black/50 blur-md" />
                </div>
              </div>
              <Label work={w} className="mt-6 w-full max-w-xs" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
