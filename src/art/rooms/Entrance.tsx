// Room 0, the entrance: the museum on a rainy night. Scrolling walks up the steps and through the glass doors;
// the doors' warm light fills the screen and you're inside, at the first hall. With reduced motion it is a still hero.
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import Facade, { DOORS } from "./Facade";
import { Mascot, Note, Squiggle } from "../components/Art";
import { site } from "../site";
import { scrollToId, useLayerWhile, usePauseOutside, useProgress, useViewport, useZoomLayer } from "../lib/motion";

const ASPECT = 1000 / 680;

/** Roughly where the title block ends (its sizes are clamps of the screen width), so the museum stays below it. */
function titleBottom(w: number, h: number) {
  const top = w >= 768 ? 0.08 * h : 76;
  const h1 = Math.min(Math.max(49.6, 0.125 * w), 137.6) * 0.95;
  const sub = Math.min(Math.max(17.6, 0.021 * w), 24.8);
  const lines = Math.ceil((62 * sub * 0.5) / Math.min(544, w - 40));
  return top + 30 + h1 + 8 + lines * sub * 1.375;
}

/** Where the museum sits on this screen, and how far the camera travels to centre the doors. */
function geometry(w: number, h: number) {
  const wide = w >= 768;
  const below = titleBottom(w, h) + 12;
  // The pediment's tip is 12% down the drawing: that's what has to clear the title.
  const tip = 0.12;
  let fw: number, fh: number, top: number;
  if (wide && h < 1.15 * w) {
    // Landscape: stand it on the bottom of the screen, as big as fits under the title.
    fw = Math.min(0.96 * w, 1120, 0.57 * h * ASPECT);
    fh = fw / ASPECT;
    if (0.885 * h - fh + tip * fh < below) {
      fh = (0.885 * h - below) / (1 - tip);
      fw = fh * ASPECT;
    }
    top = 0.885 * h - fh;
  } else {
    // Phones and portrait tablets: just under the title.
    fw = wide ? Math.min(0.96 * w, 1120, 0.57 * h * ASPECT) : Math.min(1.04 * w, 0.42 * h * ASPECT);
    fh = fw / ASPECT;
    top = Math.max(0.3 * h, below - tip * fh);
  }
  const doorsY = top + DOORS.y * fh;
  return { wide, fw, fh, top, left: (w - fw) / 2, ty: 0.5 * h - doorsY };
}
type Geo = ReturnType<typeof geometry>;

function Sky() {
  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#07060b_0%,#100d17_45%,#1c1622_78%,#120f17_100%)]" />
      {/* A few stars between the clouds, and a glow where the museum lights the rain */}
      <div className="absolute inset-0 bg-[radial-gradient(1px_1px_at_14%_12%,#fff8,transparent),radial-gradient(1px_1px_at_31%_6%,#fff5,transparent),radial-gradient(1px_1px_at_72%_9%,#fff6,transparent),radial-gradient(1px_1px_at_88%_17%,#fff5,transparent)] opacity-60" />
      <div className="absolute inset-x-0 bottom-0 h-3/4 bg-[radial-gradient(48%_55%_at_50%_80%,rgb(255_220_170/0.12),transparent_72%)]" />
    </>
  );
}

function Plaza({ geo }: { geo: Geo }) {
  return (
    <div className="absolute inset-x-0 bottom-0" style={{ top: geo.top + geo.fh * 0.985 }}>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#17131c,#0c0b10_80%)]" />
      {/* The doors' light, reflected in the wet stone */}
      <div className="absolute left-1/2 top-0 h-full w-[34%] -translate-x-1/2 bg-[radial-gradient(50%_70%_at_50%_0%,rgb(255_217_160/0.2),transparent_70%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgb(242_236_225/0.16),transparent)]" />
    </div>
  );
}

function Title({ still }: { still?: boolean }) {
  return (
    <div className="absolute inset-x-0 top-[calc(4.75rem+env(safe-area-inset-top))] z-10 px-5 text-center md:top-[8svh]">
      <p className="kicker enter-up">Open late · Admission free</p>
      <h1 id="top-title" tabIndex={-1} className="display enter-up mt-3 text-[clamp(3.1rem,12.5vw,8.6rem)] outline-none [animation-delay:80ms]">
        Art of Rain
      </h1>
      <p className="serif-i enter-up mx-auto mt-2 max-w-[34rem] text-[clamp(1.1rem,2.1vw,1.55rem)] leading-snug text-lilac-hi [animation-delay:160ms]">
        A night museum of folklore, brands and screens, by {site.name}.
      </p>
      {still && <p className="mt-3 text-sm text-muted">{site.roles.join(" · ")}</p>}
    </div>
  );
}

function Actions({ geo }: { geo: Geo }) {
  return (
    <div
      className="absolute inset-x-0 z-10 flex flex-col items-center gap-4 px-5 sm:flex-row sm:justify-center"
      style={geo.top + geo.fh < 0.8 * window.innerHeight ? { top: geo.top + geo.fh + 18 } : { bottom: "3.2svh" }}
    >
      <p className="enter-up text-center text-sm text-muted sm:hidden [animation-delay:240ms]">{site.roles.join(" · ")}</p>
      <div className="enter-up flex flex-wrap items-center justify-center gap-3 [animation-delay:300ms]">
        <a
          href="#folklore"
          className="btn btn-lilac"
          onClick={(e) => {
            e.preventDefault();
            scrollToId("folklore");
          }}
        >
          Walk in <ArrowDown className="size-4" aria-hidden="true" />
        </a>
        <Link to="/collection" className="btn btn-line bg-night/60">
          See the whole collection
        </Link>
      </div>
    </div>
  );
}

/** The guide, waiting by the steps. */
function Guide({ geo }: { geo: Geo }) {
  if (!geo.wide) return null;
  return (
    <div className="enter-up absolute z-10 hidden items-end gap-1 lg:flex [animation-delay:500ms]" style={{ left: geo.left + geo.fw * 0.97, top: geo.top + geo.fh * 0.56 }}>
      <div className="relative">
        <Note rotate={-6} className="absolute -top-16 right-10 w-44 text-right">
          it's raining. come in!
        </Note>
        <Squiggle flip className="absolute -left-12 top-2 h-8 w-14 rotate-[20deg] text-lilac-hi" />
        <Mascot pose="draw" className="w-28 drop-shadow-[0_12px_18px_rgb(0_0_0/0.6)]" />
      </div>
    </div>
  );
}

function Scene({ geo }: { geo: Geo }) {
  const ref = useRef<HTMLElement>(null);
  const museum = useRef<HTMLDivElement>(null);
  const p = useProgress(ref);

  const textOpacity = useTransform(p, [0, 0.12], [1, 0]);
  const textY = useTransform(p, [0, 0.12], [0, -60]);
  const textEvents = useTransform((): string => (p.get() > 0.1 ? "none" : "auto"));
  // The camera walks up to the doors (the scale grows roughly exponentially so the approach feels steady).
  const scale = useTransform(p, [0.04, 0.2, 0.36, 0.56], [1, 1.7, 3.3, 8]);
  const y = useTransform(p, [0.04, 0.5], [0, geo.ty]);
  const museumOpacity = useTransform(p, [0.5, 0.6], [1, 0]);
  const insideOpacity = useTransform(p, [0.44, 0.58], [0, 1]);
  const insideScale = useTransform(p, [0.44, 0.8], [1.08, 1]);
  useZoomLayer(museum, scale, 2.4);
  usePauseOutside(ref, "entrance");
  const textLayer = useLayerWhile(p, 0, 0.13);
  const insideLayer = useLayerWhile(p, 0.43, 0.81);

  return (
    <section id="entrance" ref={ref} aria-label="Entrance" className="relative h-[230svh]">
      <div className="sticky top-0 h-svh overflow-hidden [contain:paint]">
        <Sky />
        <Plaza geo={geo} />
        <motion.div
          ref={museum}
          className="absolute"
          style={{
            left: geo.left,
            top: geo.top,
            width: geo.fw,
            height: geo.fh,
            transformOrigin: `${DOORS.x * 100}% ${DOORS.y * 100}%`,
            scale,
            y,
            opacity: museumOpacity,
          }}
        >
          <Facade className="size-full" />
        </motion.div>
        <div className="rain" aria-hidden="true" />
        <motion.div style={{ opacity: textOpacity, y: textY, pointerEvents: textEvents, willChange: textLayer }} className="absolute inset-0 z-10">
          <Title />
          <Actions geo={geo} />
          <Guide geo={geo} />
        </motion.div>
        <motion.p
          style={{ opacity: textOpacity }}
          aria-hidden="true"
          className="kicker absolute bottom-[3.6svh] right-8 z-10 hidden text-[10px] text-muted xl:block"
        >
          Scroll to walk in ↓
        </motion.p>
        {/* Inside: warm light, then the first hall's wall */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: insideOpacity, scale: insideScale, willChange: insideLayer }}
          className="pointer-events-none absolute inset-0 z-20 grid place-items-center bg-hall"
        >
          <div className="absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(50%_70%_at_50%_0%,rgb(255_231_194/0.22),transparent_75%)]" />
          <div className="relative text-center">
            <p className="kicker">Room 1</p>
            <p className="display mt-3 text-[clamp(3rem,9vw,7rem)]">
              Welcome <span className="serif-i text-lilac-hi">in.</span>
            </p>
            <p className="hand mt-4 text-2xl">first stop: the folklore hall ↓</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default function Entrance() {
  const reduce = useReducedMotion();
  const vp = useViewport();
  const geo = geometry(vp.w, vp.h);
  if (reduce) {
    return (
      <section id="entrance" aria-label="Entrance" className="relative h-svh min-h-[620px] overflow-hidden">
        <Sky />
        <Plaza geo={geo} />
        <div className="absolute" style={{ left: geo.left, top: geo.top, width: geo.fw, height: geo.fh }}>
          <Facade className="size-full" />
        </div>
        <Title still />
        <Actions geo={geo} />
      </section>
    );
  }
  // Remount on resize so the camera move is recomputed for the new screen.
  return <Scene key={`${vp.w}x${vp.h}`} geo={geo} />;
}
