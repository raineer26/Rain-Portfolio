// Home: the twin towers at night, with the name split either side of them on wide screens. Scrolling walks the
// camera up to the entrance; the glass doors fill the screen and slide open onto the lobby. With reduced motion it
// is a still hero.
import { motion, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { useRef, type CSSProperties, type RefObject } from "react";
import { T } from "@/components/tbd";
import { profile } from "@/content/profile";
import { ads, heroLede, internship, roles, webProjects } from "@/content/ojt";
import Towers, { DOOR_ORIGIN, GROUND } from "./Towers";
import Skyline from "./Skyline";
import { CeilingGrid, Plant } from "./kit";
import { useLayerWhile, useProgress, useViewport, useZoomLayer } from "../lib/motion";
import { useFloor } from "../lib/scroll";
import { BtnGlass } from "./Glass";

type Geo = ReturnType<typeof geometry>;

/** Where the towers sit (centred), and how far the camera has to travel to centre the entrance. */
function geometry(w: number, h: number) {
  const lg = w >= 1024;
  const H = lg ? Math.min(0.92 * h, 1.1 * w) : Math.min(0.56 * h, 1.4 * w);
  const W = 0.6 * H;
  const cx = 0.5 * w;
  const groundY = lg ? 0.9 * h : 0.93 * h;
  const top = groundY - GROUND * H;
  const doorY = top + DOOR_ORIGIN.y * H;
  // For the split name: the skybridge's height on screen, and half the towers' width (their outer walls are at
  // 110 and 490 in the drawing's 600-wide viewBox).
  const bridge = top + 0.44 * H;
  const half = (190 / 600) * W;
  return { lg, H, W, cx, left: cx - W / 2, top, groundY, bridge, half, tx: w / 2 - cx, ty: 0.5 * h - doorY };
}

const STATS = [
  { value: String(internship.hours), label: "Hours" },
  { value: String(webProjects.filter((p) => p.url).length), label: "Websites" },
  { value: String(ads.length), label: "Ads" },
  { value: String(roles.length), label: "Roles" },
];

/**
 * Phones and tablets: the name stacks above the towers ("Rosado" set to the right). Wide screens: the towers stand
 * in the middle and the name is split either side of them, level with the skybridge (positions in ojt.css, .split).
 * `spread` moves the two words apart as the camera walks in between them.
 */
function Intro({ geo, still = false, spread }: { geo: Geo; still?: boolean; spread?: [MotionValue<number>, MotionValue<number>] }) {
  return (
    <div
      className="split container-x flex h-full flex-col pt-[104px] lg:block lg:max-w-none lg:pt-0"
      style={{ "--bridge": `${geo.bridge}px`, "--half": `${geo.half}px` } as CSSProperties}
    >
      <div className="relative max-w-xl lg:static lg:max-w-none">
        {/* On short phones the tower tops rise behind the text; this dusk fade keeps it readable. */}
        <span
          aria-hidden="true"
          className="absolute -inset-x-5 -bottom-12 -top-[104px] -z-10 bg-[linear-gradient(180deg,#06070a_72%,transparent)] lg:hidden"
        />
        <p className="split-eyebrow eyebrow enter-up whitespace-nowrap">
          OJT Portfolio · 2026
        </p>
        <h1 id="top-title" tabIndex={-1} className="display mt-4 text-[clamp(3.3rem,8.2vw,8.4rem)] outline-none lg:mt-0 lg:text-[length:var(--fs)]">
          <motion.span style={{ x: spread?.[0] }} className="split-l enter-up block [animation-delay:80ms]">
            Raineer
          </motion.span>{" "}
          <motion.span style={{ x: spread?.[1] }} className="split-r enter-up block text-right [animation-delay:140ms]">
            <span className="gold-text pb-[0.06em]">Rosado</span>
          </motion.span>
        </h1>
        <div className="split-under-r">
          <p className="accent enter-up mt-4 text-[clamp(1.45rem,2.5vw,2.3rem)] leading-[1.12] lg:mt-0 lg:text-[clamp(1.3rem,1.8vw,2rem)] [animation-delay:200ms]">
            Front-end developer, UI/UX designer, and the face in the ads.
          </p>
          <p className="enter-up mt-5 hidden max-w-md text-muted sm:block lg:hidden [animation-delay:240ms]">
            <T value={heroLede} />
          </p>
          <dl className="enter-up mt-8 hidden gap-8 lg:flex [animation-delay:280ms]">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="eyebrow mt-1 text-[11px] text-dim">{s.label}</dt>
                <dd className="font-display text-3xl font-bold tabular-nums tracking-tight">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="split-under-l enter-up mt-7 flex flex-wrap gap-3 lg:mt-0 lg:justify-end [animation-delay:320ms]">
          <a className="btn btn-gold" href="#about"><BtnGlass gold refract />
            {still ? "Enter the lobby" : "Skip to the lobby"}
          </a>
          <a className="btn btn-line bg-ink/80" href={profile.resume.href} download><BtnGlass refract />
            Download resume
          </a>
        </div>
      </div>
    </div>
  );
}

type Layers = { towers: RefObject<HTMLDivElement | null>; skyline: RefObject<HTMLDivElement | null> };

/** Night sky, distant city, glossy ground and the towers. */
function Backdrop({
  geo,
  towers,
  skyline,
  layers,
  paused = false,
}: {
  geo: Geo;
  paused?: boolean;
  towers?: { x: MotionValue<number>; y: MotionValue<number>; scale: MotionValue<number>; opacity: MotionValue<number> };
  skyline?: { scale: MotionValue<number>; opacity: MotionValue<number> };
  layers?: Layers;
}) {
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse ${geo.W * 1.4}px ${geo.H * 0.55}px at ${geo.cx}px ${geo.groundY}px, rgb(201 161 74 / 0.17), transparent 70%), linear-gradient(180deg, #06070a 0%, #0c0d12 55%, #15120b 100%)`,
        }}
      />
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(1px 1px at 12% 18%, #fff9, transparent), radial-gradient(1px 1px at 28% 8%, #fff6, transparent), radial-gradient(1px 1px at 46% 22%, #fff7, transparent), radial-gradient(1px 1px at 63% 12%, #fff5, transparent), radial-gradient(1px 1px at 81% 26%, #fff8, transparent), radial-gradient(1px 1px at 92% 9%, #fff6, transparent), radial-gradient(1px 1px at 7% 38%, #fff4, transparent), radial-gradient(1px 1px at 55% 4%, #fff5, transparent)",
        }}
      />
      <motion.div
        ref={layers?.skyline}
        className="absolute inset-x-0"
        style={{ bottom: `calc(100% - ${geo.groundY}px)`, height: geo.H * 0.38, transformOrigin: `${geo.cx}px 100%`, ...skyline }}
      >
        <Skyline className="size-full" />
      </motion.div>
      <div className="absolute inset-x-0 bottom-0" style={{ top: geo.groundY, background: "linear-gradient(180deg, #131215, #09090a 70%)" }} />
      <div className="gold-rule absolute inset-x-0 opacity-70" style={{ top: geo.groundY }} />
      <motion.div
        ref={layers?.towers}
        className="absolute"
        style={{
          left: geo.left,
          top: geo.top,
          width: geo.W,
          height: geo.H,
          transformOrigin: `${DOOR_ORIGIN.x * 100}% ${DOOR_ORIGIN.y * 100}%`,
          ...towers,
        }}
      >
        <Towers className="size-full" paused={paused} />
      </motion.div>
    </>
  );
}

/** Text etched on the glass, centred on the seam so each door carries half of it. */
function Etching() {
  return (
    <div className="flex h-full flex-col items-center justify-start pt-[16%] text-center">
      <p className="accent text-[clamp(4.5rem,15vw,13rem)] leading-none text-gold-hi/75">Welcome</p>
      <p className="eyebrow mt-6 text-gold/80">{profile.name} · OJT 2026</p>
    </div>
  );
}

function Doors({ left, right, willChange }: { left: MotionValue<string>; right: MotionValue<string>; willChange: MotionValue<string> }) {
  return (
    <>
      <div className="absolute inset-x-0 top-0 flex h-[12%] items-center justify-center border-b-2 border-gold/70 bg-[#0b0b0c]">
        <p className="eyebrow text-[10px] text-gold sm:text-xs">Entrance · Tower A &amp; B · Ground floor</p>
      </div>
      <div className="absolute inset-x-0 bottom-0 top-[12%] overflow-hidden border-x-[10px] border-[#1a1712]">
        <motion.div style={{ x: left, willChange }} className="glass-door absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r-2 border-gold">
          <div className="absolute inset-y-0 left-0 w-[200%]">
            <Etching />
          </div>
          <span className="absolute right-[7%] top-[56%] h-[22%] w-2.5 rounded-full bg-linear-to-b from-gold-hi via-gold to-gold-lo shadow-lg" />
        </motion.div>
        <motion.div style={{ x: right, willChange }} className="glass-door absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l-2 border-gold">
          <div className="absolute inset-y-0 right-0 w-[200%]">
            <Etching />
          </div>
          <span className="absolute left-[7%] top-[56%] h-[22%] w-2.5 rounded-full bg-linear-to-b from-gold-hi via-gold to-gold-lo shadow-lg" />
        </motion.div>
      </div>
    </>
  );
}

function Lobby() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-ink">
      <div className="absolute inset-x-0 top-0 h-3/4 bg-[radial-gradient(55%_65%_at_50%_0%,rgb(241_220_154/0.2),transparent)]" />
      <CeilingGrid uid="lobby-grid" className="absolute inset-x-0 top-0 h-[34%] w-full" />
      {/* Three pendant lights over the reception */}
      <div className="absolute inset-x-[22%] top-0 flex justify-between">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col items-center" style={{ marginTop: i === 1 ? "4svh" : 0 }}>
            <span className="h-[11svh] w-px bg-gold/50" />
            <span className="h-3 w-12 rounded-b-full bg-linear-to-b from-gold-hi to-gold sm:w-16" />
            <span className="-mt-1 h-10 w-24 rounded-full bg-[radial-gradient(closest-side,rgb(241_220_154/0.35),transparent)] sm:w-32" />
          </div>
        ))}
      </div>
      {/* Polished stone floor, with faint veins and the lights' reflection */}
      <div className="absolute inset-x-0 bottom-0 h-[26%] border-t border-gold/20 bg-[linear-gradient(180deg,#14120e,#0b0a09)]">
        <div className="absolute inset-0 bg-[repeating-linear-gradient(115deg,transparent_0_46px,rgb(246_243_236/0.03)_46px_47px)]" />
        <div className="absolute inset-x-[30%] top-0 h-1/2 bg-[radial-gradient(closest-side,rgb(241_220_154/0.12),transparent)]" />
      </div>
      {/* The reception desk */}
      <div className="absolute bottom-[12%] left-1/2 w-[min(520px,74%)] -translate-x-1/2">
        <span className="block h-1.5 rounded-t-sm bg-linear-to-r from-gold-lo via-gold-hi to-gold-lo" />
        <div className="flex h-[clamp(44px,8svh,72px)] items-center justify-center border-x border-b border-gold/30 bg-[#121110]">
          <span className="eyebrow text-[10px] text-gold/70">Reception</span>
        </div>
      </div>
      <Plant className="bottom-[10%] left-[6%] w-[clamp(36px,6vw,72px)]" />
      <Plant className="bottom-[10%] right-[6%] w-[clamp(36px,6vw,72px)]" />
      <div className="relative flex h-full flex-col items-center justify-center px-6 pb-[10svh] text-center">
        <p className="eyebrow">Ground floor · Lobby</p>
        <p className="display mt-4 text-[clamp(3.4rem,11vw,9.5rem)]">
          Come <span className="accent font-normal">in.</span>
        </p>
        <p className="mt-5 max-w-md text-muted">Six roles, one IT Department and {internship.hours} hours. The tour starts in the lobby.</p>
      </div>
    </div>
  );
}

function Scene({ geo }: { geo: Geo }) {
  const ref = useRef<HTMLElement>(null);
  const p = useProgress(ref);

  // 1. The intro steps aside.
  const textOpacity = useTransform(p, [0, 0.14], [1, 0]);
  const textY = useTransform(p, [0, 0.14], [0, -70]);
  const textEvents = useTransform(() => (p.get() > 0.12 ? "none" : "auto"));
  // The two halves of the name drift apart as the camera walks in between them.
  const spreadL = useTransform(p, [0, 0.14], [0, -90]);
  const spreadR = useTransform(p, [0, 0.14], [0, 90]);
  const cueOpacity = useTransform(p, [0, 0.04], [1, 0]);
  // 2. The camera walks up to the entrance (scale grows roughly exponentially so the approach feels steady).
  const towerScale = useTransform(p, [0.05, 0.2, 0.34, 0.5], [1, 1.8, 3.6, 9]);
  const towerX = useTransform(p, [0.05, 0.42], [0, geo.tx]);
  const towerY = useTransform(p, [0.05, 0.42], [0, geo.ty]);
  const towerOpacity = useTransform(p, [0.4, 0.5], [1, 0]);
  const skyScale = useTransform(p, [0.05, 0.5], [1, 1.35]);
  const skyOpacity = useTransform(p, [0.3, 0.46], [1, 0]);
  // 3. The doors fill the screen, then slide open onto the lobby.
  // Not quite 0 before they appear: the browser then prepares the doors' drawing while the page loads,
  // instead of stalling for a moment the first time they fade in.
  const doorsOpacity = useTransform(p, [0.36, 0.47], [0.002, 1]);
  const doorsScale = useTransform(p, [0.3, 0.52, 0.86], [0.62, 1, 1.14]);
  const leftDoor = useTransform(p, [0.56, 0.82], ["0%", "-101%"]);
  const rightDoor = useTransform(p, [0.56, 0.82], ["0%", "101%"]);
  const lobbyOpacity = useTransform(p, [0.57, 0.7], [0, 1]);
  const lobbyScale = useTransform(p, [0.5, 0.95], [0.9, 1]);

  // Keep each moving piece on its own layer while it moves, so a frame only re-composites instead of repainting the scene.
  const towersRef = useRef<HTMLDivElement>(null);
  const skylineRef = useRef<HTMLDivElement>(null);
  const layers: Layers = { towers: towersRef, skyline: skylineRef };
  const doorsRef = useRef<HTMLDivElement>(null);
  const lobbyRef = useRef<HTMLDivElement>(null);
  useZoomLayer(layers.towers, towerScale, 2.3);
  useZoomLayer(layers.skyline, skyScale);
  useZoomLayer(doorsRef, doorsScale);
  useZoomLayer(lobbyRef, lobbyScale);
  const textLayer = useLayerWhile(p, 0, 0.14);
  const { floor } = useFloor();
  const leavesLayer = useLayerWhile(p, 0.55, 0.83);

  return (
    <section id="top" ref={ref} aria-label="Home" className="relative h-[260svh] lg:h-[300svh]">
      <div className="sticky top-0 h-svh overflow-hidden [contain:paint]">
        <Backdrop
          geo={geo}
          towers={{ x: towerX, y: towerY, scale: towerScale, opacity: towerOpacity }}
          skyline={{ scale: skyScale, opacity: skyOpacity }}
          layers={layers}
          paused={floor.id !== "top"}
        />
        <motion.div style={{ opacity: textOpacity, y: textY, pointerEvents: textEvents, willChange: textLayer }} className="absolute inset-0 z-10">
          <Intro geo={geo} spread={[spreadL, spreadR]} />
        </motion.div>
        <motion.p
          style={{ opacity: cueOpacity }}
          className="eyebrow absolute bottom-[2.2svh] left-1/2 z-10 -translate-x-1/2 text-[11px] text-muted lg:left-auto lg:right-8 lg:translate-x-0"
          aria-hidden="true"
        >
          Scroll to walk in ↓
        </motion.p>
        {/* Decorative overlays: they never take clicks, or they would cover the intro's buttons while invisible. */}
        <motion.div ref={lobbyRef} aria-hidden="true" style={{ opacity: lobbyOpacity, scale: lobbyScale }} className="pointer-events-none absolute inset-0 z-20">
          <Lobby />
        </motion.div>
        <motion.div ref={doorsRef} aria-hidden="true" style={{ opacity: doorsOpacity, scale: doorsScale }} className="pointer-events-none absolute inset-0 z-30">
          <Doors left={leftDoor} right={rightDoor} willChange={leavesLayer} />
        </motion.div>
      </div>
    </section>
  );
}

export default function Arrival() {
  const reduce = useReducedMotion();
  const vp = useViewport();
  const geo = geometry(vp.w, vp.h);
  if (reduce) {
    return (
      <section id="top" aria-label="Home" className="relative h-svh min-h-[640px] overflow-hidden">
        <Backdrop geo={geo} />
        <div className="absolute inset-0 z-10">
          <Intro geo={geo} still />
        </div>
      </section>
    );
  }
  // Remount on resize so every camera move is recomputed for the new screen.
  return <Scene key={`${vp.w}x${vp.h}`} geo={geo} />;
}
