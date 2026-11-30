// Room 5, the screening room: the animated short on the screen (it loads only when you press play), the
// storyboard pages running past as a film strip while you scroll, and the Bayanihan comic.
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { Play } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { animation, byRoom } from "../catalog";
import { Label, Note, Picture, Reveal, RoomHeader } from "../components/Art";
import { useLightbox } from "../components/Lightbox";
import { useLayerWhile, useProgress } from "../lib/motion";
import { pic } from "../pic";

const STORY = byRoom("story");
const PAGES = STORY.filter((w) => w.id.startsWith("storyboard"));
const COMIC = STORY.find((w) => w.id === "bayanihan")!;

/** The film's screen. A still until you press play, so nothing loads from YouTube unless asked. */
function Screen() {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative mx-auto w-full max-w-4xl">
      {/* The screen's glow on the wall around it */}
      <div aria-hidden="true" className="absolute -inset-10 -z-10 bg-[radial-gradient(closest-side,rgb(200_205_255/0.12),transparent)]" />
      <div className="relative aspect-video overflow-hidden rounded-[3px] bg-black shadow-[0_0_0_1px_rgb(242_236_225/0.1),0_40px_80px_-30px_rgb(0_0_0/0.9)]">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${animation.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
            title={animation.title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 block size-full" aria-label={`Play: ${animation.title}`}>
            <img src={pic(PAGES[0]!.src).src} alt="" className="absolute inset-0 size-full object-cover opacity-70 transition-opacity duration-300 group-hover:opacity-85" />
            <span className="absolute inset-0 bg-[linear-gradient(0deg,rgb(0_0_0/0.6),transparent_55%)]" />
            <span className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-lilac text-night shadow-xl transition-transform duration-200 group-hover:scale-110">
              <Play className="ml-1 size-8" aria-hidden="true" />
            </span>
            <span className="absolute bottom-4 left-5 text-left">
              <span className="kicker text-cream/80">Now playing</span>
              <span className="display mt-1 block text-xl text-cream sm:text-2xl">{animation.title}</span>
            </span>
          </button>
        )}
      </div>
      <p className="mt-3 text-center text-sm text-muted">{animation.note} (Plays from YouTube.)</p>
    </div>
  );
}

/** The storyboard as film: sprocket holes along both edges, drifting left as you scroll down. */
function FilmStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const open = useLightbox();
  const [travel, setTravel] = useState(0);
  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setTravel(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const p = useProgress(ref, ["start end", "end start"]);
  const x = useTransform(p, [0.1, 0.9], [0, -travel]);
  const layer = useLayerWhile(p, 0, 1);
  const holes = "repeating-linear-gradient(90deg, transparent 0 10px, #e9e2d6 10px 22px, transparent 22px 34px)";

  return (
    <div ref={ref} className={reduce ? "overflow-x-auto" : "overflow-hidden"}>
      <motion.div ref={track} style={reduce ? undefined : { x, willChange: layer }} className="w-max bg-[#0a090c] py-3">
        <div aria-hidden="true" className="h-3 opacity-30" style={{ backgroundImage: holes }} />
        <div className="flex gap-3 px-3 py-3">
          {PAGES.map((w, i) => (
            <button key={w.id} type="button" onClick={() => open(PAGES, i)} aria-label={`Look closer: ${w.title}`} className="group block cursor-zoom-in">
              <Picture src={w.src} alt={w.title} sizes="22rem" className="h-[clamp(11rem,26vw,17rem)] w-auto opacity-90 transition-opacity duration-200 group-hover:opacity-100" />
            </button>
          ))}
        </div>
        <div aria-hidden="true" className="h-3 opacity-30" style={{ backgroundImage: holes }} />
      </motion.div>
    </div>
  );
}

export default function Screening() {
  const open = useLightbox();
  return (
    <section id="screening" aria-labelledby="screening-title" className="relative overflow-x-clip bg-[#09080c] py-[16svh]">
      <div className="wrap">
        <RoomHeader
          n="5"
          name="Screening Room"
          title={
            <span id="screening-title">
              Frame by <span className="serif-i text-lilac-hi">frame.</span>
            </span>
          }
        >
          Before anything moves, it's drawn. Pencil storyboards, the assets for an animated short, and a comic about
          coming together.
        </RoomHeader>
        <Reveal className="mt-14">
          <Screen />
        </Reveal>
      </div>
      <div className="mt-[10svh]">
        <div className="wrap mb-6 flex items-end justify-between gap-4">
          <p className="kicker">The storyboard · {PAGES.length} pages</p>
          <Note rotate={-3} className="hidden sm:block">
            keep scrolling, the film runs
          </Note>
        </div>
        <FilmStrip />
      </div>
      <div className="wrap mt-[12svh] grid items-center gap-10 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]">
        <Reveal>
          <button type="button" onClick={() => open([COMIC], 0)} aria-label={`Look closer: ${COMIC.title}`} className="frame lift mx-auto block w-[min(78vw,22rem)] cursor-zoom-in [--mat:0.6rem] [--moulding:8px]">
            <Picture src={COMIC.src} alt={COMIC.title} sizes="22rem" className="w-full" />
          </button>
        </Reveal>
        <Reveal delay={0.08}>
          <p className="kicker">On the side wall</p>
          <h3 className="display mt-4 text-[clamp(2rem,4vw,3.2rem)]">
            Bayanihan, <span className="serif-i text-lilac-hi">in panels.</span>
          </h3>
          <p className="mt-4 max-w-md text-muted">{COMIC.note} Told in speech bubbles and small kindnesses.</p>
          <Label work={COMIC} compact className="mt-6 inline-block" />
        </Reveal>
      </div>
    </section>
  );
}
