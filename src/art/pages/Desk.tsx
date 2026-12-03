// The personal portfolio: one desk, by night or by day.
// Scroll 1: the camera travels into the laptop, and its screen becomes the Projects page (IT first).
// Then the creative work (a sketchbook whose pages turn, and a scrapbook with index tabs), About and Contact.
// The desk is laid out from the measured size of the screen (never from breakpoints alone), in two arrangements:
// landscape (things around the laptop) and portrait (the laptop in the middle, things over and around it).
// Everything that moves is a transform or an opacity; the 3D is CSS (no WebGL to download or to heat a phone).
import * as Dialog from "@radix-ui/react-dialog";
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight, CornerDownLeft, Menu, Moon, Sun, X } from "lucide-react";
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { works } from "../catalog";
import { pic } from "../pic";
import { site } from "../site";
import { deskScroller, holdAt, jumpToId, pauseScroll, scrollToId, travelling, useMediaQuery, useProgress } from "../lib/motion";
import { sceneY, useSideways } from "@/lib/sideways";
import { CAP, CAP_LILAC, CAP_PAPER, DAY_VARS, Mark, NIGHT_VARS, OJT, SHADOW, Sticker, Tag, ThemeProvider, CAP_FLASH } from "../desk/kit";
import { CaseStudies, PROJECT_COUNT, ProjectsMore, ProjectsTop, ProjectsTour, SITES, ViewToggle, type View } from "../desk/Projects";
import ReelScreen from "../desk/Reel";

// Below the first screens: loaded on their own, so the desk appears sooner.
const Game = lazy(() => import("../desk/Game"));
const Friize = lazy(() => import("../desk/Can"));
const Storyboard = lazy(() => import("../desk/Storyboard"));
const Scrapbook = lazy(() => import("../desk/Scrapbook"));
const About = lazy(() => import("../desk/About"));
const Contact = lazy(() => import("../desk/Contact"));

/** How much of the first scroll the camera needs; the pin holds a little longer. */
const ARRIVE = 0.84;
/** The scroll the camera takes to get into the laptop, and the scroll each project gets in the tour (in svh). */
const ZOOM_SVH = 260;
const SLIDE_SVH = 80;
/** How long the camera holds on the demo reel before the projects (in svh): it takes a deliberate scroll to leave. */
const REEL_SVH = 110;

// ---------- Where everything sits ----------

type Size = { w: number; h: number };
type Spot = { x: number; y: number; w: number };
type Rect = Spot & { h: number };

/** The size of an element, measured (and re-measured when it changes), so nothing is read while scrolling. */
function useSize(ref: RefObject<HTMLElement | null>): Size {
  const [size, setSize] = useState<Size>(() => ({ w: document.documentElement.clientWidth, h: window.innerHeight }));
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setSize((p) => (p.w === el.clientWidth && Math.abs(p.h - el.clientHeight) < 2 ? p : { w: el.clientWidth, h: el.clientHeight }));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

function arrange({ w: vw, h: vh }: Size) {
  const portrait = vw < vh;
  // The keys run along the top: the desk's things start below them.
  const top = vw < 768 ? 62 : 78;
  if (!portrait) {
    const X = vw / 100;
    const Y = (vh - top) / 100;
    const y = (n: number) => top + n * Y;
    // The laptop's screen is the same shape as the visitor's screen, so the zoom ends on the page exactly.
    const sw = Math.min(36 * X, (44 * Y * vw) / vh);
    const screen: Rect = { x: (vw - sw) / 2, y: y(5), w: sw, h: (sw * vh) / vw };
    const deck: Rect = { x: screen.x - sw * 0.05, y: screen.y + screen.h + sw * 0.02, w: sw * 1.1, h: sw * 0.3 };
    const mat: Rect = { x: deck.x - 3 * X, y: screen.y - 3.2 * Y, w: deck.w + 6 * X, h: deck.y + deck.h + 2.4 * Y - (screen.y - 3.2 * Y) };
    const titleW = Math.min(30 * X, 50 * Y);
    // The title card and its two lines sit at the bottom left; the sketchbook takes what is left above them.
    const titleTop = vh * 0.96 - (titleW / 3.62 + 100);
    const sketchW = Math.min(18 * X, (titleTop - 4.5 * Y - y(14)) * 0.75);
    return {
      portrait,
      idBig: Math.min(0.2 * vw, 0.36 * vh),
      screen,
      pane: screen,
      bezel: { x: screen.x - sw * 0.02, y: screen.y - sw * 0.028, w: sw * 1.04, h: screen.h + sw * 0.045 },
      deck,
      mat,
      title: { x: 5 * X, y: 0, w: titleW },
      sketch: { x: Math.min(6.5 * X, mat.x - sketchW - 2 * X), y: y(14), w: sketchW },
      scrap: { x: 71 * X, y: y(56), w: Math.min(21 * X, 34 * Y) },
      id: { x: 84 * X, y: y(7), w: Math.min(10 * X, 16 * Y) },
      mug: { x: 76.5 * X, y: y(38), w: Math.min(6.4 * X, 11 * Y) },
      mouse: { x: Math.max(74.5 * X, mat.x + mat.w + 1.2 * X), y: y(20), w: 3 * X },
      resume: { x: 56 * X, y: y(88), w: 11 * X },
      pencil: { x: 17 * X, y: y(14) + sketchW * 0.9, w: 13 * X },
      lamp: { x: 1.2 * X, y: top - 16, w: Math.min(11 * X, 19 * Y) },
      stickers: [
        { x: 45.5 * X, y: y(86), w: 5 * X },
        { x: 93 * X, y: y(84), w: 4.6 * X },
      ],
      hint: { x: mat.x + mat.w / 2, y: mat.y + mat.h + 0.8 * Y },
    };
  }
  // Portrait: the laptop in the middle, the ID pinned top right, the sketchbook and the scrapbook lying over the
  // laptop's lower corners, the resume sliding off the bottom and the coffee out of the way in the corner.
  const bot = 18;
  const H = vh - top - bot;
  const idW = Math.min(0.21 * vw, 0.17 * H * 0.635, 150);
  const tw = Math.min(vw - idW - 0.16 * vw, 0.15 * H * 3.62, 460);
  const titleH = tw / 3.62 + 88;
  const lapW = Math.min(0.86 * vw, (0.42 * H) / 0.92, 640);
  const sw = lapW * 0.93;
  const sh = sw * 0.625;
  const deckH = lapW * 0.28;
  const sx = (vw - sw) / 2;
  const sy = top + titleH + 0.045 * H;
  const lapBottom = sy + sh + sw * 0.02 + deckH;
  const sketchW = Math.min(0.33 * vw, 0.23 * H * 0.75, 220);
  const sketchH = (sketchW * 4) / 3;
  const scrapW = Math.min(0.45 * vw, 0.3 * H, 320);
  const resumeW = Math.min(0.27 * vw, 160);
  const mugW = Math.min(0.16 * vw, 84);
  // The page inside the laptop keeps the shape of the visitor's screen and the full height of the laptop's;
  // more projects carry on to either side of it, so the laptop's screen is full.
  const paneW = (sh * vw) / vh;
  return {
    portrait,
    idBig: Math.min(0.52 * vw, 0.3 * vh),
    screen: { x: sx, y: sy, w: sw, h: sh },
    pane: { x: sx + (sw - paneW) / 2, y: sy, w: paneW, h: sh },
    bezel: { x: sx - sw * 0.022, y: sy - sw * 0.03, w: sw * 1.044, h: sh + sw * 0.05 },
    deck: { x: sx - sw * 0.04, y: sy + sh + sw * 0.02, w: sw * 1.08, h: deckH },
    mat: { x: sx - sw * 0.07, y: sy - sw * 0.06, w: sw * 1.14, h: sh + deckH + sw * 0.12 },
    title: { x: 0.06 * vw, y: top, w: tw },
    sketch: { x: 0.035 * vw, y: lapBottom - sketchH * 0.42, w: sketchW },
    scrap: { x: vw - scrapW - 0.035 * vw, y: lapBottom - scrapW * 0.75 * 0.32, w: scrapW },
    id: { x: vw - idW - 0.05 * vw, y: top + idW * 0.42, w: idW },
    mug: { x: vw - mugW - 0.1 * vw, y: vh - bot - mugW - 0.02 * H, w: mugW },
    mouse: null,
    resume: { x: 0.3 * vw, y: vh - resumeW * 1.414 * 0.62, w: resumeW },
    pencil: null,
    lamp: null,
    stickers: [],
    hint: null,
  };
}
type Arrangement = ReturnType<typeof arrange>;
const place = (s: Spot): CSSProperties => ({ left: s.x, top: s.y, width: s.w });
const box = (r: Rect): CSSProperties => ({ left: r.x, top: r.y, width: r.w, height: r.h });

// ---------- Pieces ----------

/** Something loose on the desk: with a mouse it can be pushed around (it stays on the desk). */
function Loose({ spot, stage, canDrag, className = "", rotate = 0, front = false, children }: { spot: Spot; stage: RefObject<HTMLElement | null>; canDrag: boolean; className?: string; rotate?: number; /** In front of the other loose things (while it has something to say). */ front?: boolean; children: ReactNode }) {
  return (
    <motion.div
      drag={canDrag}
      dragConstraints={stage}
      dragElastic={0.08}
      dragMomentum={false}
      whileHover={canDrag ? { scale: 1.05 } : undefined}
      whileDrag={{ scale: 1.1, rotate: rotate + 4, zIndex: 40 }}
      style={{ ...place(spot), rotate }}
      className={`absolute ${front ? "z-30" : "z-20"} ${canDrag ? "cursor-grab active:cursor-grabbing" : ""} ${className}`}
    >
      {children}
    </motion.div>
  );
}

const lift = { y: -6, scale: 1.035 };

const MUG_LINES = ["Please don't touch my coffee.", "I need it to function.", "Seriously. Hands off.", "...okay. One sip. Just one."];

/**
 * The mug, from above: latte art, and steam while it's on screen. Poke it (or try to move it) and it rattles and a
 * note pops up asking you not to; the notes run through a few lines.
 */
function Mug({ noteSide, onTalk }: { noteSide: "beside" | "above"; onTalk: (talking: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  const reduce = useReducedMotion();
  const rattle = useMotionValue(0);
  const [poke, setPoke] = useState(0);
  const [note, setNote] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const touched = () => {
    setPoke((n) => n + 1);
    setNote(true);
    onTalk(true);
    if (!reduce) animate(rattle, [0, -9, 7, -4, 2, 0], { duration: 0.5, ease: "easeOut" });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setNote(false);
      onTalk(false);
    }, 2400);
  };
  return (
    <motion.div ref={ref} className="relative" style={{ rotate: rattle }} onPointerDown={touched}>
      <span role="status" className="pointer-events-none absolute z-30 block w-max max-w-[min(11.5rem,15vw)] max-md:max-w-[11.5rem]" style={noteSide === "above" ? { right: "-10%", bottom: "112%" } : { left: "125%", top: "8%" }}>
        {note && (
          <motion.span
            key={poke}
            initial={{ opacity: 0, y: 8, scale: 0.85, rotate: -5 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: -2 }}
            transition={{ type: "spring", stiffness: 380, damping: 20 }}
            className="block rounded-[4px] bg-[#f1ece1] px-2.5 py-1.5 font-hand text-[17px] font-bold leading-tight text-[#2a2830] shadow-[0_6px_14px_rgb(0_0_0/0.4)]"
          >
            {MUG_LINES[(poke - 1) % MUG_LINES.length]}
          </motion.span>
        )}
      </span>
      <span className="absolute left-[80%] top-[36%] h-[28%] w-[34%] rounded-r-full border-[5px] border-l-0 border-[#e9e4d8]" />
      <span className="relative block aspect-square rounded-full bg-[#e9e4d8] shadow-[0_10px_24px_rgb(0_0_0/0.45)]">
        <svg viewBox="0 0 100 100" className="absolute inset-[11%] size-[78%] rounded-full" aria-hidden="true">
          <circle cx="50" cy="50" r="50" fill="#5a3a26" />
          <circle cx="50" cy="50" r="50" fill="url(#crema)" />
          <defs>
            <radialGradient id="crema" cx="40%" cy="35%" r="75%">
              <stop offset="0" stopColor="#8a5f41" />
              <stop offset="1" stopColor="#3a2417" />
            </radialGradient>
          </defs>
          {/* A rosetta: nested leaves and a stem, poured in milk. */}
          <g fill="none" stroke="#f3e6cf" strokeLinecap="round" opacity="0.92">
            <path d="M50 78 C24 62 22 38 50 24 C78 38 76 62 50 78Z" strokeWidth="5" />
            <path d="M50 70 C33 59 32 44 50 34 C68 44 67 59 50 70Z" strokeWidth="4" />
            <path d="M50 62 C41 56 41 49 50 44 C59 49 59 56 50 62Z" strokeWidth="3.5" />
            <path d="M50 20 L50 82" strokeWidth="2.5" />
          </g>
        </svg>
      </span>
      {seen &&
        !reduce &&
        [0, 1, 2].map((i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="pointer-events-none absolute top-[18%] size-[34%] rounded-full bg-white/70 blur-[7px]"
            style={{ left: `${22 + i * 16}%` }}
            initial={{ opacity: 0, y: 0, scale: 0.6 }}
            animate={{ opacity: [0, 0.5, 0], y: "-190%", x: [0, i % 2 ? -10 : 10, 0], scale: [0.6, 1.5] }}
            transition={{ duration: 3.4, repeat: Infinity, delay: i * 1.15, ease: "easeOut" }}
          />
        ))}
    </motion.div>
  );
}

/** A desk lamp, drawn at an angle so it reads as one. Clicking it switches the light: night and day. */
function Lamp({ day, onClick }: { day: boolean; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ rotate: -3 }}
      whileTap={{ scale: 0.96 }}
      aria-pressed={!day}
      aria-label={day ? "Turn the lamp on (night desk)" : "Turn the lamp off (day desk)"}
      className="block w-full origin-top-left"
    >
      <svg viewBox="0 0 220 150" className="block h-auto w-full overflow-visible" aria-hidden="true">
        <ellipse cx="36" cy="34" rx="30" ry="15" fill="#0b0a0e" opacity="0.35" transform="translate(6 10)" />
        <ellipse cx="36" cy="30" rx="30" ry="15" fill="#2a2831" stroke="#4a4753" strokeWidth="1.5" />
        <ellipse cx="36" cy="27" rx="9" ry="4.5" fill="#3d3a46" />
        <path d="M36 27 L104 78" stroke="#3d3a46" strokeWidth="7" strokeLinecap="round" />
        <path d="M104 78 L150 48" stroke="#3d3a46" strokeWidth="7" strokeLinecap="round" />
        <circle cx="104" cy="78" r="7" fill="#57545f" />
        <circle cx="150" cy="48" r="6" fill="#57545f" />
        <path d="M138 36 L164 30 L204 84 L158 108Z" fill="#2f2d37" stroke="#4a4753" strokeWidth="1.5" strokeLinejoin="round" />
        <ellipse cx="181" cy="96" rx="27" ry="11" transform="rotate(-27 181 96)" fill={day ? "#8d8a94" : "#ffe9c4"} />
        {!day && <ellipse cx="181" cy="96" rx="15" ry="6" transform="rotate(-27 181 96)" fill="#fffaf0" />}
      </svg>
    </motion.button>
  );
}

/**
 * The company ID, hanging from a pushpin on a stretchy lanyard: the way into the OJT portfolio. Pull it anywhere on
 * the desk and it grows big enough to read. Let go and it swings for a moment, like something flicked, then the
 * lanyard snaps it back with a bounce.
 */
function Badge({ spot, tilt, stage, short, big }: { spot: Spot; tilt: number; stage: RefObject<HTMLElement | null>; short: boolean; big: number }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const rotate = useMotionValue(tilt);
  const [out, setOut] = useState(false);
  const moved = useRef(false);
  const dragging = useRef(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const pin = { x: spot.x + spot.w / 2, y: spot.y - spot.w * 0.34 };
  const x2 = useTransform(x, (v) => pin.x + v);
  const y2 = useTransform(() => spot.y + y.get() + 2 - (scale.get() - 1) * spot.w * 0.78);
  const grab = () => {
    moved.current = true;
    dragging.current = true;
    window.clearTimeout(timer.current);
    timer.current = 0;
    setOut(true);
    animate(scale, big, { type: "spring", stiffness: 240, damping: 17 });
    animate(rotate, 0, { type: "spring", stiffness: 200, damping: 14 });
  };
  // The lanyard pulls it home, overshooting a little before it settles.
  const goHome = () => {
    timer.current = 0;
    const home = { type: "spring", stiffness: 150, damping: 11, mass: 0.9 } as const;
    animate(x, 0, home);
    animate(y, 0, home);
    animate(scale, 1, { type: "spring", stiffness: 170, damping: 15 });
    animate(rotate, [rotate.get(), tilt + 14, tilt - 8, tilt + 3, tilt], { duration: 1.2, ease: "easeOut" });
    setOut(false);
    window.setTimeout(() => (moved.current = false), 700);
  };
  const release = () => {
    dragging.current = false;
    // Flicked: a small dip and a light swing that dies away, then home.
    animate(scale, [big, big * 0.97, big * 1.01, big], { duration: 0.5, ease: "easeOut" });
    animate(rotate, [0, -3.5, 2.5, -1, 0], { duration: 0.95, ease: "easeOut" });
    timer.current = window.setTimeout(goHome, 1150);
  };
  // Pressing the ID stops its spring home (that's how drag takes hold of it). A press that never becomes a drag
  // fires no drag end, and framer then "resumes" it with a zero-velocity glide that keeps it where it is, so it would
  // stay frozen: send it on home just after that (the next task, once framer's own pointerup handler has run).
  const settle = () => {
    if (dragging.current || timer.current) return;
    if (x.get() !== 0 || y.get() !== 0 || scale.get() !== 1) timer.current = window.setTimeout(goHome, 0);
  };
  return (
    <>
      <svg aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full overflow-visible ${out ? "z-40" : ""}`}>
        <motion.line x1={pin.x} y1={pin.y} x2={x2} y2={y2} stroke="#23212a" strokeWidth={Math.max(5, spot.w * 0.09)} strokeLinecap="round" />
        <circle cx={pin.x} cy={pin.y} r={Math.max(5, spot.w * 0.07)} fill="#b9b6bf" stroke="#55525c" strokeWidth="1.5" />
      </svg>
      <motion.a
        href={OJT}
        draggable={false}
        drag
        dragConstraints={stage}
        dragElastic={0.12}
        dragMomentum={false}
        style={{ ...place(spot), x, y, scale, rotate, touchAction: "none" }}
        onDragStart={grab}
        onDragEnd={release}
        onPointerUp={settle}
        onPointerCancel={settle}
        onClick={(e) => {
          // A pull is not a click: only a plain tap opens the OJT portfolio.
          if (moved.current) e.preventDefault();
        }}
        className={`group/id absolute block cursor-grab rounded-md active:cursor-grabbing ${out ? "z-40" : "z-20"}`}
        aria-label="Open my OJT portfolio (or pull the ID for a closer look)"
      >
        <span className="block transition-transform duration-200 group-hover/id:-rotate-2 group-hover/id:scale-[1.04]">
          <span aria-hidden="true" className="absolute -top-[3%] left-[38%] z-10 h-[6%] w-[24%] rounded-sm bg-[linear-gradient(180deg,#d9d6d0,#8d8a94)]" />
          <img src="/ojt/id-card.webp" alt="" width={638} height={1004} draggable={false} className={`relative block h-auto w-full rounded-md ring-1 ring-white/10 ${SHADOW}`} />
          <Tag className="-bottom-3 left-1/2 -translate-x-1/2 -rotate-2">{short ? "my OJT →" : "OJT portfolio →"}</Tag>
        </span>
      </motion.a>
    </>
  );
}

function Desk({
  a,
  day,
  stage,
  scale,
  origin,
  preview,
  onLamp,
  canDrag,
}: {
  a: Arrangement;
  day: boolean;
  stage: RefObject<HTMLDivElement | null>;
  scale?: MotionValue<number>;
  origin?: string;
  preview: ReactNode;
  onLamp: () => void;
  canDrag: boolean;
}) {
  const sketches = works.filter((x) => x.room === "sketch");
  const posters = works.filter((x) => x.room === "posters");
  const { portrait } = a;
  const [mugTalking, setMugTalking] = useState(false);
  // The arrangement these positions belong to. When the screen is resized or zoomed, the loose things are put back
  // (otherwise a thing that had been dragged would keep its old offset on top of its new place).
  const home = `@${Math.round(a.screen.x)},${Math.round(a.screen.y)},${Math.round(a.screen.w)}`;
  const pool = portrait ? "85% 8%" : "20% 14%";
  return (
    <motion.div ref={stage} className="absolute inset-0" style={{ scale, transformOrigin: origin, willChange: scale ? "transform" : undefined }}>
      {/* The desk top and its grain. */}
      <div className="absolute inset-0 bg-[color:var(--desk)] bg-[repeating-linear-gradient(91deg,var(--grain)_0_2px,transparent_2px_11px)]" />
      {day ? (
        <>
          {/* Daylight through a window: a soft wash, and the shadows of its blinds. */}
          <div className="absolute inset-0 bg-[linear-gradient(118deg,rgb(255_255_255/0.5),transparent_46%)]" />
          {/* The blinds' shadows, fading out across the desk (the fade is a second gradient over them, not a mask). */}
          <div className="absolute inset-0 bg-[linear-gradient(118deg,transparent_10%,var(--desk)_58%),repeating-linear-gradient(118deg,rgb(60_40_10/0.07)_0_28px,transparent_28px_100px)] opacity-90" />
          <div className="absolute inset-0 bg-[radial-gradient(120%_110%_at_30%_20%,transparent_55%,rgb(60_40_10/0.22))]" />
        </>
      ) : (
        <>
          {/* The lamp's pool of light (it flickers on once), and the dark beyond it. */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.35, 1] }}
            transition={{ duration: 0.9, times: [0, 0.3, 0.45, 1], delay: 0.15 }}
            className="absolute inset-0"
            style={{ background: `radial-gradient(${portrait ? "110% 62%" : "66% 78%"} at ${pool}, rgb(255 231 194 / 0.3), transparent 72%)` }}
          />
          <div className="absolute inset-0" style={{ background: `radial-gradient(${portrait ? "160% 100%" : "125% 115%"} at ${pool}, transparent 45%, rgb(0 0 0 / 0.7))` }} />
        </>
      )}

      {/* The desk mat under the laptop, with a stitched edge. */}
      <div className="absolute rounded-[18px] bg-[color:var(--mat)] shadow-[0_10px_30px_rgb(0_0_0/0.35)]" style={box(a.mat)}>
        <span className="absolute inset-1.5 rounded-[13px] border border-dashed border-white/10" />
      </div>
      {a.hint && (
        <p className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.2em] text-dim" style={{ left: a.hint.x, top: a.hint.y }}>
          Scroll, or click the screen
        </p>
      )}

      {a.lamp && (
        <div className="absolute" style={place(a.lamp)}>
          <Lamp day={day} onClick={onLamp} />
        </div>
      )}

      {/* The title card. */}
      <div className="absolute" style={portrait ? place(a.title) : { left: a.title.x, bottom: "4%", width: a.title.w }}>
        <h1>
          <Sticker name="art_of_rain" alt="Art of Rain: the portfolio of Raineer Rosado" eager className="w-full -rotate-2" />
        </h1>
        {/* Who this is: a strip of label-maker tape and a tab, then one line with the three things highlighted. */}
        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <span className={`-rotate-1 rounded-[3px] bg-[#111014] font-mono font-semibold uppercase text-[#f4efe5] shadow-[0_3px_8px_rgb(0_0_0/0.4)] ring-1 ring-white/25 ${portrait ? "px-2 py-1 text-[10px] tracking-[0.16em]" : "px-2.5 py-1 text-[12px] tracking-[0.22em]"}`}>
            Raineer Rosado
          </span>
          <span className={`rotate-1 rounded-[3px] bg-lilac font-mono font-semibold uppercase text-night shadow-[0_3px_8px_rgb(0_0_0/0.3)] ${portrait ? "px-1.5 py-1 text-[10px] tracking-[0.12em]" : "px-2 py-1 text-[11px] tracking-[0.14em]"}`}>
            IT student
          </span>
        </p>
        <p className={`mt-2.5 text-cream/85 ${portrait ? "text-[0.95rem] leading-snug" : "text-[1.08rem]"}`}>
          I build <Mark>systems</Mark> and <Mark>websites</Mark>, and I <Mark>draw</Mark>.
        </p>
      </div>

      {/* The sketchbook: traditional work. Spiral rings, an elastic band. On a phone it is tucked under the laptop. */}
      <motion.a
        href="#sketchbook"
        onClick={(e) => {
          e.preventDefault();
          scrollToId("sketchbook");
        }}
        whileHover={{ ...lift, rotate: -3 }}
        whileTap={{ scale: 0.98 }}
        style={{ ...place(a.sketch), rotate: -6 }}
        className={`absolute block ${portrait ? "z-10" : ""}`}
        aria-label="Open the sketchbook"
      >
        <span className={`relative block aspect-[3/4] rounded-r-md rounded-l-sm bg-[#17161b] ring-1 ring-white/10 ${SHADOW}`}>
          <span className="absolute inset-y-[4%] left-[2.5%] w-[6%] bg-[repeating-linear-gradient(180deg,#a8a5ae_0_3px,#55525c_3px_4px,transparent_4px_10px)]" />
          <span className="absolute inset-[12%] left-[16%] block overflow-hidden rounded-sm bg-[#ece7dc] p-[5%]">
            {sketches[0] && <img src={pic(sketches[0].src).thumb} alt="" draggable={false} className="size-full object-cover" />}
          </span>
          <span className="absolute inset-y-0 right-[9%] w-[2.5%] bg-lilac/70" />
        </span>
        <Tag className="-bottom-2 left-[14%] rotate-2">sketchbook</Tag>
      </motion.a>

      {/* The scrapbook: digital art, posters, brands. Black and white until it opens. */}
      <motion.a
        href="#scrapbook"
        onClick={(e) => {
          e.preventDefault();
          scrollToId("scrapbook");
        }}
        whileHover={lift}
        whileTap={{ scale: 0.98 }}
        style={place(a.scrap)}
        className={`group absolute block ${portrait ? "z-10" : ""}`}
        aria-label="Open the scrapbook"
      >
        <span className="relative block aspect-[4/3]">
          {posters.slice(0, 3).map((x, i) => (
            <span
              key={x.id}
              className="absolute block w-[58%] bg-[#ece7dc] p-[3%] shadow-[0_14px_30px_rgb(0_0_0/0.45)] transition-transform duration-300 group-hover:[translate:var(--fan)]"
              style={{ left: `${i * 20}%`, top: `${[6, 0, 12][i]}%`, rotate: `${[-9, 3, 11][i]}deg`, "--fan": `${[-10, 0, 10][i]}% 0` } as CSSProperties}
            >
              <img src={pic(x.src).thumb} alt="" loading="lazy" draggable={false} className="aspect-[4/5] w-full object-cover grayscale" />
              <span className="absolute -top-[4%] left-[36%] h-[7%] w-[30%] -rotate-3 bg-lilac/55" />
            </span>
          ))}
        </span>
        <Tag className="-bottom-1 left-[6%] -rotate-3">scrapbook</Tag>
      </motion.a>

      {/* My resume, sliding off the edge of the desk. */}
      {a.resume && (
        <motion.a
          href={site.resume}
          target="_blank"
          rel="noreferrer"
          whileHover={{ y: -14, rotate: -2 }}
          style={{ ...place(a.resume), rotate: -5, aspectRatio: "1 / 1.414" }}
          className={`absolute block bg-[#f4f0e6] p-[1%] ${SHADOW}`}
          aria-label="View my resume (opens in a new tab)"
        >
          <span className="m-[8%] mb-0 block h-[5%] w-[62%] bg-[#1b1a1f]" />
          <span className="mx-[8%] mt-[5%] block h-[2%] w-[40%] bg-lilac-lo" />
          <span className="mx-[8%] mt-[8%] block h-[26%] bg-[repeating-linear-gradient(180deg,#b9b3a6_0_2px,transparent_2px_9px)]" />
          <span className="absolute -top-[4%] right-[14%] h-[13%] w-[7%] rounded-full border-2 border-[#8d8a94]" />
          <Tag className={`-top-3 -rotate-2 ${portrait ? "right-[26%]" : "left-[6%]"}`}>résumé</Tag>
        </motion.a>
      )}

      {/* Loose things: with a mouse they can be pushed around the desk. */}
      <Loose key={`mug${home}`} spot={a.mug} stage={stage} canDrag={canDrag} front={mugTalking}>
        <Mug noteSide={portrait ? "above" : "beside"} onTalk={setMugTalking} />
      </Loose>
      {a.mouse && (
        <Loose key={`mouse${home}`} spot={a.mouse} stage={stage} canDrag={canDrag} rotate={6}>
          <span className="relative block aspect-[3/5] rounded-[45%] bg-[linear-gradient(180deg,#2c2a33,#1b1a20)] shadow-[0_10px_20px_rgb(0_0_0/0.5)] ring-1 ring-white/10">
            <span className="absolute left-1/2 top-[8%] h-[30%] w-px bg-white/15" />
          </span>
        </Loose>
      )}
      {a.pencil && (
        <Loose key={`pencil${home}`} spot={a.pencil} stage={stage} canDrag={canDrag} rotate={38}>
          <span className="block h-[7px] rounded-full bg-[linear-gradient(90deg,#e7c66e_0_82%,#b9b3a6_82%_86%,#d98f9b_86%_94%,#2a2730_94%)] shadow-[0_6px_10px_rgb(0_0_0/0.35)]" />
        </Loose>
      )}
      {a.stickers.map((s, i) => (
        <Loose key={`${i}${home}`} spot={s} stage={stage} canDrag={canDrag} rotate={i ? -10 : 12}>
          <img src={pic(`/cute-icon-${i + 1}.png`).thumb} alt="" draggable={false} className="block h-auto w-full [filter:drop-shadow(0_6px_8px_rgb(0_0_0/0.35))]" />
        </Loose>
      ))}

      {/* The laptop. Its screen shows the Projects page; clicking it rides the camera in. */}
      <div className="absolute rounded-t-xl bg-[#1d1c23] ring-1 ring-white/10" style={box(a.bezel)}>
        <span className="absolute left-1/2 top-[3px] size-[5px] -translate-x-1/2 rounded-full bg-[#3a3842]" />
      </div>
      <div className="absolute rounded-b-2xl bg-[linear-gradient(180deg,#2a2931,#1a1920)] shadow-[0_30px_60px_rgb(0_0_0/0.55)] ring-1 ring-white/10" style={box(a.deck)}>
        <span className="absolute inset-x-[2%] top-0 h-[5%] rounded-b-sm bg-[#111015]" />
        <span className="absolute inset-x-[5%] top-[12%] h-[50%] rounded-sm bg-[repeating-linear-gradient(90deg,#121116_0_5.4%,transparent_5.4%_6.25%),repeating-linear-gradient(180deg,#121116_0_21%,transparent_21%_25%)]" />
        <span className="absolute bottom-[8%] left-[36%] h-[22%] w-[28%] rounded-sm bg-[#201f26] ring-1 ring-white/5" />
      </div>
      <div onClick={() => scrollToId("reel")} className="group absolute cursor-pointer overflow-clip bg-[#0d0c11]" style={box(a.screen)}>
        {preview}
        {/* A light passes over the glass when the pointer comes near. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-[45%] w-[40%] -skew-x-12 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.3),transparent)] opacity-0 transition-[translate,opacity] duration-700 ease-out group-hover:translate-x-[380%] group-hover:opacity-100"
        />
      </div>

      <Badge key={`id${home}`} spot={a.id} tilt={portrait ? 5 : 7} stage={stage} short={portrait} big={Math.min(2.8, Math.max(1.6, a.idBig / a.id.w))} />
    </motion.div>
  );
}

/** Scroll 1: from the whole desk into the laptop's screen. A light spring keeps the camera gliding. */
function DeskScene({ day, onLamp, view, onView }: { day: boolean; onLamp: () => void; view: View; onView: (v: View, keep?: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const size = useSize(pin);
  const a = arrange(size);
  const canDrag = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reduce = useReducedMotion();
  const p = useProgress(ref);
  const smooth = useSpring(p, { stiffness: 170, damping: 32, mass: 0.5 });

  // The page inside the laptop is the real page, drawn small, in a frame the shape of the visitor's screen.
  // The camera zooms until that frame is the screen, so it always lands on the page itself.
  const s = size.w / a.pane.w;
  const cx = a.pane.x + a.pane.w / 2;
  const cy = a.pane.y + a.pane.h / 2;
  const origin = `${(cx * s - size.w / 2) / (s - 1)}px ${(cy * s - size.h / 2) / (s - 1)}px`;
  // The scene is the zoom, then (in the tour) the row of projects sliding past inside the screen.
  const tour = view === "tour" && !reduce;
  const tourSvh = tour ? (PROJECT_COUNT - 1) * SLIDE_SVH : 0;
  const total = ZOOM_SVH + REEL_SVH + tourSvh;
  const scale = useTransform(smooth, (p01) => {
    const v = Math.min(1, (p01 * total) / ZOOM_SVH);
    const x = Math.min(1, Math.max(0, (v - 0.06) / (ARRIVE - 0.06)));
    const e = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    return 1 + (s - 1) * e;
  });
  // The desk is one layer, drawn once, for the whole zoom: redrawing it larger part-way through freezes the page
  // (up to a second, measured), on computers as well as phones. It goes soft as it grows, but it is leaving the
  // screen; the page inside the laptop is a layer of its own (below) and arrives sharp.
  // The camera lands on the demo reel; the projects come after it (scrolling on, Skip, or the reel's end).
  const landed = ZOOM_SVH * (ARRIVE + 0.03);
  const reelOut = landed + REEL_SVH;
  // The reel covers the projects until the last stretch of its hold, then gives way to them.
  const reelShown = useTransform(smooth, (p01) => Math.min(1, Math.max(0, (reelOut - 4 - p01 * total) / 22)));
  const projectsShown = useTransform(reelShown, (o) => 1 - o);
  const reelEvents = useTransform(reelShown, (o) => (o > 0.5 ? "auto" : "none"));
  // Where the camera is, for the reel: moving in (it may load), on it (it plays), or anywhere else.
  const where = (p01: number) => {
    const y = p01 * total;
    return { near: y > ZOOM_SVH * 0.15, on: y >= ZOOM_SVH * ARRIVE - 3 && y < reelOut - 14 };
  };
  // `down`: whether the camera came onto the reel scrolling down from the desk (it autoplays) or
  // back up from the projects, or on the way past it to another section (it waits).
  const [reel, setReel] = useState(() => ({ ...where(0), down: true }));
  const lastY = useRef(0);
  useMotionValueEvent(smooth, "change", (p01) => {
    const w = where(p01);
    // (Passing through on the way somewhere else, a menu link, doesn't count; going to the reel itself does.)
    const fromAbove = p01 >= lastY.current && (!travelling() || travelling("reel"));
    lastY.current = p01;
    setReel((r) =>
      r.on === w.on && (r.near || !w.near) ? r : { near: r.near || w.near, on: w.on, down: w.on && !r.on ? fromAbove : r.down },
    );
  });
  // A fast scroll down from the desk stops on the reel instead of flying past it, once on each way down, while
  // the reel still has something to play (a menu link or Skip travels through). The rest of that scroll is
  // soaked up for a moment, until the reel's own hold takes over.
  const reelAt = ZOOM_SVH * (ARRIVE + 0.04);
  const watched = useRef(false);
  // (Not in the first moment after load, when the browser may be putting the page back where it was.)
  const gate = useRef({ armed: true, prev: p.get() * total, until: 0, from: performance.now() + 800 });
  useMotionValueEvent(p, "change", (p01) => {
    if (reduce) return;
    const g = gate.current;
    const y = p01 * total;
    const prev = g.prev;
    g.prev = y;
    if (y < ZOOM_SVH * ARRIVE - 3) {
      g.armed = !watched.current;
      return;
    }
    const now = performance.now();
    const crossing = g.armed && prev <= reelAt && y > reelAt && now > g.from;
    if (crossing) g.armed = false;
    const catching = crossing && !travelling();
    if (catching) g.until = now + 700;
    if (!catching && !(now < g.until && y > reelAt && !travelling())) return;
    const el = document.getElementById("reel");
    if (el) holdAt(el.getBoundingClientRect().top + window.scrollY);
  });
  // 0 on the first project, 1 on the last: it starts once the reel has given way.
  const arrived = reelOut;
  const tp = useTransform(smooth, (p01) => (tour ? Math.min(1, Math.max(0, (p01 * total - arrived) / (total - arrived))) : 0));
  // Sideways swipes in the tour: one project per finger swipe, and a trackpad swipe scrolls through them.
  useSideways(ref, () => {
    const el = ref.current;
    if (!tour || !el) return null;
    return Array.from({ length: PROJECT_COUNT }, (_, j) => sceneY(el, (arrived + j * SLIDE_SVH) / total));
  }, deskScroller);
  // Switching between the tour and the grid changes how long the scene is, so the same scroll position would mean a
  // different moment of it. Before the switch, the camera's spring is put where it will be at the start of the
  // projects in the new length; the page is then moved there before it is drawn again (in DeskPage). Nothing swings.
  const change = (v: View) => {
    const next = ZOOM_SVH + REEL_SVH + (v === "tour" && !reduce ? (PROJECT_COUNT - 1) * SLIDE_SVH : 0);
    smooth.jump((ZOOM_SVH * (ARRIVE + 0.04) + REEL_SVH) / next);
    onView(v);
  };
  const toggle = <ViewToggle view={view} onChange={change} />;
  // Skipping the reel (or watching it to the end) goes straight to the project grid, for this visit only: the
  // visitor's own choice of tour or grid is left as it was.
  const skip = () => {
    if (!tour) return scrollToId("projects");
    smooth.jump((ZOOM_SVH * (ARRIVE + 0.04) + REEL_SVH) / (ZOOM_SVH + REEL_SVH));
    onView("grid", false);
  };

  const side = (i: number) => SITES.slice(i * 3, i * 3 + 3);
  const preview = (
    <div
      className="absolute"
      style={{ left: a.pane.x - a.screen.x, top: a.pane.y - a.screen.y, width: size.w, height: size.h, transform: `scale(${a.pane.w / size.w})`, transformOrigin: "0 0" }}
    >
      {a.portrait && !tour && (
        <motion.div className="absolute inset-0" style={{ opacity: reduce ? 1 : projectsShown }}>
          {[-2, -1, 1, 2].map((n) => (
            <div key={n} className="absolute top-0 h-full w-full" style={{ left: `${n * 100}%` }}>
              <ProjectsTop ghost items={side(n < 0 ? n + 2 : (n + 1) % 3)} />
            </div>
          ))}
        </motion.div>
      )}
      {/* will-change keeps this drawn at full size while it is shown small, so nothing has to be redrawn on arrival. */}
      <div className="absolute inset-0 [will-change:transform]">{tour ? <ProjectsTour tp={tp} width={size.w} toggle={toggle} /> : <ProjectsTop toggle={reduce ? undefined : toggle} />}</div>
      {/* The demo reel, over the projects until it gives way (with reduced motion it has a section of its own). */}
      {!reduce && (
        <motion.div className="absolute inset-0" style={{ opacity: reelShown, pointerEvents: reelEvents }}>
          <ReelScreen near={reel.near} on={reel.on} down={reel.down} onDone={skip} onWatched={(v) => (watched.current = v)} />
        </motion.div>
      )}
    </div>
  );

  if (reduce) {
    // No camera move: the desk, then the page.
    return (
      <>
        <div ref={pin} className="relative h-svh overflow-hidden">
          <Desk a={a} day={day} stage={stage} preview={preview} onLamp={onLamp} canDrag={canDrag} />
        </div>
        <div id="reel" className="relative h-svh">
          <ReelScreen near on={false} manual onDone={() => scrollToId("projects")} />
        </div>
        <div id="projects" className="h-svh">
          <ProjectsTop />
        </div>
      </>
    );
  }
  return (
    <div ref={ref} className="relative" style={{ height: `${100 + total}svh` }}>
      {/* Where the reel lands (the moment the camera is inside the screen), and where "Projects" lands after it. */}
      <span id="reel" aria-hidden="true" className="absolute left-0" style={{ top: `${ZOOM_SVH * (ARRIVE + 0.04)}svh` }} />
      <span id="projects" aria-hidden="true" className="absolute left-0" style={{ top: `${ZOOM_SVH * (ARRIVE + 0.04) + REEL_SVH}svh` }} />
      <div ref={pin} className="sticky top-0 h-svh overflow-clip bg-night">
        <Desk a={a} day={day} stage={stage} scale={scale} origin={origin} preview={preview} onLamp={onLamp} canDrag={canDrag} />
      </div>
    </div>
  );
}

// ---------- The sketchbook ----------

/** How many strips a turning sheet is cut into: each one bends a little more than the last, so the paper curves. */
const STRIPS = { mouse: 8, touch: 5 };

type Turn = { lead: MotionValue<number>; bend: MotionValue<number>; shade: MotionValue<number> };

/** One strip of a turning sheet, holding the next strip at its far edge. */
function Strip({ k, of, turn, front, back }: { k: number; of: number; turn: Turn; front: ReactNode; back: ReactNode }) {
  return (
    <motion.div
      style={{ rotateY: k === 0 ? turn.lead : turn.bend, transformOrigin: "0% 50%", left: k === 0 ? 0 : "100%", width: k === 0 ? `${100 / of}%` : "100%" }}
      className="absolute top-0 h-full [transform-style:preserve-3d]"
    >
      {/* A hair of overlap hides the seams between strips. */}
      <div className="absolute inset-0 [backface-visibility:hidden] [clip-path:inset(0_-1px_0_0)]">
        <div className="absolute top-0 h-full" style={{ width: `${of * 100}%`, left: `${-k * 100}%` }}>
          {front}
        </div>
        <motion.span style={{ opacity: turn.shade }} className="absolute inset-0 bg-black" />
      </div>
      <div className="absolute inset-0 [backface-visibility:hidden] [clip-path:inset(0_0_0_-1px)] [transform:rotateY(180deg)]">
        <div className="absolute top-0 h-full" style={{ width: `${of * 100}%`, left: `${-(of - 1 - k) * 100}%` }}>
          {back}
        </div>
        <motion.span style={{ opacity: turn.shade }} className="absolute inset-0 bg-black" />
      </div>
      {k < of - 1 && <Strip k={k + 1} of={of} turn={turn} front={front} back={back} />}
    </motion.div>
  );
}

/** One sheet: it lifts from its outer edge, curves over the spine and settles flat on the other side. */
function Leaf({ p, i, n, strips, front, back }: { p: MotionValue<number>; i: number; n: number; strips: number; front: ReactNode; back: ReactNode }) {
  const from = 0.08 + i * (0.84 / n);
  const t = useTransform(p, [from, from + 0.7 / n], [0, 1]);
  const curl = (v: number) => Math.sin(Math.PI * v);
  const turn: Turn = {
    // The spine strip trails, and every strip after it bends further ahead: the outer edge leads the turn.
    lead: useTransform(t, (v) => -180 * v + 26 * curl(v)),
    // The same total curl whatever the number of strips.
    bend: useTransform(t, (v) => (-55 / (strips - 1)) * curl(v)),
    shade: useTransform(t, (v) => 0.16 * curl(v)),
  };
  const zIndex = useTransform(t, (v) => (v < 0.5 ? n - i : i + 1));
  // Only a sheet that is in the air is cut into strips. One lying flat is a single page, so at any moment the
  // browser is bending one or two sheets, not all of them.
  const where = (v: number) => (v <= 0.001 ? "right" : v >= 0.999 ? "left" : "air");
  const [lying, setLying] = useState(() => where(t.get()));
  useMotionValueEvent(t, "change", (v) => {
    const next = where(v);
    if (next !== lying) setLying(next);
  });
  return (
    <motion.div style={{ zIndex }} className="absolute left-1/2 top-0 h-full w-1/2 [transform-style:preserve-3d]">
      {lying === "air" ? (
        <Strip k={0} of={strips} turn={turn} front={front} back={back} />
      ) : (
        <div className={`absolute top-0 h-full w-full ${lying === "left" ? "right-full" : "left-0"}`}>{lying === "left" ? back : front}</div>
      )}
    </motion.div>
  );
}

function Page({ id, side }: { id: number; side: "left" | "right" }) {
  const sketch = works.filter((x) => x.room === "sketch")[id];
  return (
    <div
      className={`flex size-full flex-col bg-[#f1ece1] p-[7%] text-[#1b1a1f] ${side === "left" ? "rounded-l-md bg-[linear-gradient(270deg,rgb(0_0_0/0.14),transparent_9%)]" : "rounded-r-md bg-[linear-gradient(90deg,rgb(0_0_0/0.14),transparent_9%)]"}`}
    >
      {sketch && (
        <>
          <img src={pic(sketch.src).src} alt={`${sketch.title}: ${sketch.meta}`} loading="lazy" className="min-h-0 w-full flex-1 object-contain" />
          <p className="mt-[4%] font-hand text-[clamp(0.9rem,2vw,1.5rem)] font-semibold leading-none text-[#3a3840]">{sketch.title}</p>
        </>
      )}
    </div>
  );
}

/** Scroll 2: the sketchbook lies open on the desk and its pages turn. */
function SketchbookScene({ day }: { day: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = useProgress(ref);
  // The spring lets a page finish its curve after the scroll has stopped, instead of freezing mid-air.
  const smooth = useSpring(p, { stiffness: 90, damping: 24, mass: 0.7 });
  const reduce = useReducedMotion();
  const strips = useMediaQuery("(hover: hover) and (pointer: fine)") ? STRIPS.mouse : STRIPS.touch;
  // Five sheets: with the title page and the last page, that's all eleven sketches.
  const n = 5;
  // Swipe the book sideways to turn a page: the resting points between the sheets' turns (see Leaf).
  useSideways(ref, () => {
    const el = ref.current;
    if (reduce || !el) return null;
    return Array.from({ length: n + 1 }, (_, k) => sceneY(el, 0.066 + k * (0.84 / n)));
  }, deskScroller);
  return (
    <div id="sketchbook" ref={ref} className="relative" style={{ height: reduce ? "auto" : "400svh" }}>
      <div
        className={`${reduce ? "" : "sticky top-0"} flex h-svh flex-col items-center justify-center overflow-hidden bg-[color:var(--desk)] px-4 ${day ? "bg-[linear-gradient(118deg,rgb(255_255_255/0.45),transparent_50%)]" : "bg-[radial-gradient(70%_60%_at_50%_42%,rgb(255_231_194/0.16),transparent_75%)]"}`}
      >
        <h2>
          <Sticker name="creative_works" alt="Creative Works" className="w-[min(24rem,70vw)] -rotate-2" />
        </h2>
        <p className="kicker mt-3">The sketchbook · graphite on paper</p>
        <div className="relative mt-6 aspect-[3/2] w-[min(92vw,58rem,calc((100svh-18rem)*1.5))] [perspective:2600px]">
          <span aria-hidden="true" className="absolute -inset-[1.6%] rounded-lg bg-[#17161b] shadow-[0_40px_80px_rgb(0_0_0/0.55)]" />
          <div className="absolute left-0 top-0 h-full w-1/2">
            <div className="flex size-full flex-col justify-center rounded-l-md bg-[#f1ece1] bg-[linear-gradient(270deg,rgb(0_0_0/0.14),transparent_9%)] p-[9%] text-[#1b1a1f]">
              <p className="font-hand text-[clamp(1.4rem,4vw,3rem)] font-semibold leading-none">Sketches</p>
              <p className="mt-[5%] font-mono text-[clamp(0.55rem,1vw,0.72rem)] uppercase tracking-[0.16em] text-[#55525c]">Traditional · pencil on paper</p>
            </div>
          </div>
          <div className="absolute left-1/2 top-0 h-full w-1/2">
            <Page id={2 * n} side="right" />
          </div>
          {Array.from({ length: n }, (_, i) => (
            <Leaf key={i} p={smooth} i={i} n={n} strips={strips} front={<Page id={2 * i} side="right" />} back={<Page id={2 * i + 1} side="left" />} />
          ))}
          {/* The spiral binding down the middle. */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-[3%] left-1/2 z-20 w-[1.6%] -translate-x-1/2 bg-[repeating-linear-gradient(180deg,#b9b6bf_0_4px,#55525c_4px_5px,transparent_5px_14px)]" />
        </div>
        <p className="kicker mt-6 text-dim">Scroll or swipe · turn the page</p>
      </div>
    </div>
  );
}

// ---------- The navigation: keycaps. They press like keys, and the number keys work ----------

const KEYS = [
  ["projects", "Projects"],
  ["sketchbook", "Art"],
  ["about", "About"],
  ["contact", "Contact"],
] as const;

function Keys({ day, onToggle, vars }: { day: boolean; onToggle: () => void; vars: CSSProperties }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    pauseScroll(open);
  }, [open]);
  // 1 to 4 jump to a section and L works the lamp, like shortcuts in an app.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]")) return;
      const k = KEYS[Number(e.key) - 1];
      if (k) scrollToId(k[0]);
      if (e.key.toLowerCase() === "l") onToggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onToggle]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (open) {
      // The tray locks the page while it's open: close it, then travel.
      setOpen(false);
      window.setTimeout(() => scrollToId(id), 120);
    } else scrollToId(id);
  };
  const section = (i: number, big = false) => {
    const [id, label] = KEYS[i]!;
    return (
      <a key={label} href={`#${id}`} onClick={go(id)} className={`${CAP} ${CAP_PAPER} ${CAP_FLASH} ${big ? "h-11 justify-start pl-8 text-[11px]" : "px-3.5"}`}>
        <span aria-hidden="true" className="absolute left-2 top-1.5 text-[8px] opacity-50">
          {i + 1}
        </span>
        {label}
      </a>
    );
  };
  const lamp = (
    <button type="button" onClick={onToggle} aria-pressed={day} aria-label={day ? "Switch to the night desk" : "Switch to the day desk"} className={`${CAP} ${CAP_PAPER} ${CAP_FLASH} w-10 md:w-11`}>
      {day ? <Moon className="size-[18px]" aria-hidden="true" /> : <Sun className="size-[18px]" aria-hidden="true" />}
    </button>
  );
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between gap-2 px-3 pt-2.5 md:px-6 md:pt-3">
      <a href="#top" onClick={go("top")} aria-label="Art of Rain, back to the desk" className={`${CAP} ${CAP_PAPER} ${CAP_FLASH} pointer-events-auto w-10 overflow-hidden p-0.5 md:w-11`}>
        <img src="/ojt/mark.webp" alt="" width={40} height={40} className="size-full rounded-lg object-cover" />
      </a>
      <div className="pointer-events-auto flex items-center gap-2">
        <nav aria-label="Sections" className="hidden items-center gap-2 md:flex">
          {KEYS.map((_, i) => section(i))}
        </nav>
        {lamp}
        {/* The wide key: the OJT portfolio. */}
        <a href={OJT} className={`${CAP} ${CAP_LILAC} px-3 md:px-4`}>
          OJT<span className="max-[389px]:hidden">&nbsp;portfolio</span> <CornerDownLeft className="size-4" aria-hidden="true" />
        </a>
        {/* Phones: one menu key opens a tray of keys. */}
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className={`${CAP} ${CAP_PAPER} ${CAP_FLASH} w-10 md:hidden`} aria-label="Open the menu">
            <Menu className="size-[18px]" aria-hidden="true" />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 animate-[fade-in_0.2s_ease-out] bg-black/60" />
            <Dialog.Content
              style={vars}
              className="fixed right-3 top-2.5 z-50 w-[13.5rem] animate-[enter-up_0.24s_ease-out] rounded-2xl bg-[#1d1c23] p-2.5 shadow-[0_30px_60px_rgb(0_0_0/0.6)] ring-1 ring-white/10"
            >
              <div className="flex items-center justify-between">
                <Dialog.Title className="pl-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#aba4b5]">Menu</Dialog.Title>
                <Dialog.Close className={`${CAP} ${CAP_PAPER} w-10`} aria-label="Close the menu">
                  <X className="size-[18px]" aria-hidden="true" />
                </Dialog.Close>
              </div>
              <Dialog.Description className="sr-only">Jump to a section of the portfolio.</Dialog.Description>
              <nav aria-label="Sections" className="mt-2.5 grid gap-2">
                {KEYS.map((_, i) => section(i, true))}
                <a href={site.resume} target="_blank" rel="noreferrer" className={`${CAP} ${CAP_PAPER} h-11 justify-start pl-8 text-[11px]`}>
                  Résumé <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </nav>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}

const THEME_KEY = "art-of-rain-desk";
const VIEW_KEY = "art-of-rain-projects";

export default function DeskPage() {
  // Night unless the visitor chose day last time (kept in their browser only).
  const [day, setDay] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === "day";
    } catch {
      return false;
    }
  });
  const [toggle] = useState(
    () => () =>
      setDay((d) => {
        try {
          localStorage.setItem(THEME_KEY, d ? "night" : "day");
        } catch {
          /* private mode: the choice just isn't remembered */
        }
        return !d;
      }),
  );
  const vars = day ? { ...NIGHT_VARS, ...DAY_VARS } : NIGHT_VARS;
  // Projects: the tour on a wide screen, the grid on a small one, unless the visitor has chosen.
  const wide = useMediaQuery("(min-width: 1024px)");
  const reduce = useReducedMotion();
  const [chosen, setChosen] = useState<View | null>(() => {
    try {
      const v = localStorage.getItem(VIEW_KEY);
      return v === "tour" || v === "grid" ? v : null;
    } catch {
      return null;
    }
  });
  const view: View = chosen ?? (wide ? "tour" : "grid");
  const switched = useRef(false);
  const [onView] = useState(() => (v: View, keep = true) => {
    switched.current = true;
    setChosen(v);
    if (!keep) return;
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* private mode: the choice just isn't remembered */
    }
  });
  // The page has changed length: be at the start of the projects before the new page is drawn, so it never shows
  // from the wrong place.
  useLayoutEffect(() => {
    if (!switched.current) return;
    switched.current = false;
    jumpToId("projects");
  }, [view]);
  // The page behind everything (it shows when the scroll bounces at either end) follows the theme.
  useEffect(() => {
    const ground = day ? "#e9e1d2" : "";
    document.documentElement.style.background = ground;
    document.body.style.background = ground;
    return () => {
      document.documentElement.style.background = "";
      document.body.style.background = "";
    };
  }, [day]);
  return (
    <ThemeProvider value={{ day, vars }}>
      <div className="bg-night text-cream" style={vars}>
        <CaseStudies>
          <Keys day={day} onToggle={toggle} vars={vars} />
          <div id="top" />
          <DeskScene day={day} onLamp={toggle} view={view} onView={onView} />
          {/* The tour shows every project itself; the grid continues below the first screen. */}
          {(view === "grid" || reduce) && <ProjectsMore />}
          <SketchbookScene day={day} />
          <Suspense fallback={<div className="min-h-svh" />}>
            <Game />
            <Friize />
            <Storyboard />
            <Scrapbook />
            <About />
            <Contact />
          </Suspense>
        </CaseStudies>
      </div>
    </ThemeProvider>
  );
}
