// MOCKUP, not linked from the site (open /desk): the personal portfolio as one desk, by night or by day.
// Scroll 1: the camera travels into the laptop, and its screen becomes the Projects page (IT first).
// Scroll 2: back on the desk, the sketchbook's pages turn, each sheet bending as it goes over.
// Sizes are in container units (cqw/cqh) of the pinned screen, so the device's screen is always the same shape as the
// visitor's own screen and fills it exactly at the end of the zoom: a laptop on wide screens, a phone on phones.
// Everything that moves is a transform or an opacity; the 3D is CSS (no WebGL to download or to heat a phone).
import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { screens, works } from "../catalog";
import { pic } from "../pic";
import { useLayerWhile, useMediaQuery, useProgress } from "../lib/motion";

const OJT = "/ojt/";

/** The device's screen, as fractions of the pinned view: width (and height), left, top. */
const WIDE = { W: 0.36, L: 0.32, T: 0.12 };
const NARROW = { W: 0.46, L: 0.27, T: 0.26 };

/** Day turns the same colour names around: paper becomes the ground and ink the text. */
const NIGHT_VARS = { "--desk": "#121016", "--grain": "rgb(255 255 255 / 0.014)", "--mat": "#18161d" } as CSSProperties;
const DAY_VARS = {
  "--desk": "#d9cbb1",
  "--grain": "rgb(70 45 10 / 0.055)",
  "--mat": "#24222a",
  "--color-night": "#e9e1d2",
  "--color-hall": "#f7f2e8",
  "--color-wall": "#ece5d6",
  "--color-cream": "#1c1a20",
  "--color-muted": "#514d58",
  "--color-dim": "#6a6672",
  "--color-hair": "rgb(28 26 32 / 0.16)",
  "--color-lilac": "oklch(0.5 0.17 274)",
  "--color-lilac-hi": "oklch(0.44 0.18 274)",
} as CSSProperties;

const at = (l: number, t: number, w: number): CSSProperties => ({ left: `${l}cqw`, top: `${t}cqh`, width: `${w}cqw` });
const SHADOW = "shadow-[0_18px_40px_rgb(0_0_0/0.5)]";

/** One of the hand-lettered title cards from the old portfolio (white cut-out stickers). */
function Sticker({ name, alt, className = "", eager = false }: { name: string; alt: string; className?: string; eager?: boolean }) {
  const p = pic(`/${name}.png`);
  return (
    <img
      src={p.src}
      srcSet={p.srcSet}
      sizes="(min-width: 768px) 42vw, 80vw"
      width={p.width}
      height={p.height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`block h-auto [filter:drop-shadow(0_3px_0_rgb(0_0_0/0.22))_drop-shadow(0_12px_18px_rgb(0_0_0/0.28))] ${className}`}
    />
  );
}

type Project = { name: string; kind: string; tech: string; shot: string };
const SYSTEMS: Project[] = [
  { name: "APG Onboard", kind: "HR system · built from scratch", tech: "React · TypeScript · Express · SQLite", shot: "/ojt/systems/onboard-interns.webp" },
  { name: "APG Certify", kind: "HR system · built from scratch", tech: "React · TypeScript · Express · SQLite", shot: "/ojt/systems/certify-editor.webp" },
  { name: "Alpha Premier Attendance", kind: "RFID kiosk · UI/UX overhaul", tech: "Tauri · React · SQLite", shot: "/ojt/systems/attendance-scan.webp" },
];
const SITES: Project[] = [
  { name: "Luxe Prime Realty", kind: "Company website · full redesign", tech: "OJT, Alpha Premier Group", shot: "/ojt/web-luxe-prime.webp" },
  { name: "Dynamic Tree Multimedia", kind: "Company website · full redesign", tech: "OJT, Alpha Premier Group", shot: "/ojt/web-dynamic-tree.webp" },
  { name: "Alpha Premier Realty", kind: "Company website · redesign", tech: "OJT, Alpha Premier Group", shot: "/ojt/web-alpha-premier-realty.webp" },
  { name: "Swift Clear", kind: "Company website · polish", tech: "OJT, Alpha Premier Group", shot: "/ojt/web-swift-clear.webp" },
  ...screens.map((s) => ({ name: s.title, kind: `${s.kind} · ${s.role}`, tech: s.tech.join(" · "), shot: s.shot })),
];

function Card({ p, lazy = true }: { p: Project; lazy?: boolean }) {
  return (
    <article className="group">
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-hair bg-wall transition-transform duration-300 group-hover:-translate-y-0.5">
        <img src={p.shot} alt="" loading={lazy ? "lazy" : "eager"} decoding="async" className="absolute inset-0 size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
      </div>
      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-lilac">{p.kind}</p>
      <h3 className="mt-1 font-display text-xl font-semibold tracking-tight text-cream">{p.name}</h3>
      <p className="mt-1 font-mono text-[11px] text-dim">{p.tech}</p>
    </article>
  );
}

/** The first screen of the Projects page. It is drawn inside the device, small, and is the real page once zoomed in. */
function ProjectsTop() {
  return (
    <div id="projects" className="flex h-full flex-col bg-hall pt-14">
      <div className="flex h-9 shrink-0 items-center gap-2 border-y border-hair px-4">
        <span className="size-2.5 rounded-full bg-cream/25" />
        <span className="size-2.5 rounded-full bg-cream/25" />
        <span className="size-2.5 rounded-full bg-cream/25" />
        <span className="ml-3 font-mono text-[11px] text-dim">rain / projects</span>
      </div>
      <div className="wrap flex min-h-0 flex-1 flex-col justify-center py-5">
        <h2>
          <Sticker name="featured_projects" alt="Featured Projects" eager className="-ml-2 w-[min(34rem,78%)] -rotate-1" />
        </h2>
        <p className="mt-4 max-w-xl text-muted max-md:text-[0.95rem]">
          I'm an IT student. These are the systems I built and the websites I designed and coded, most of them in use at a real company.
        </p>
        <div className="mt-6 grid gap-5 max-md:grid-cols-2 md:grid-cols-3">
          {SYSTEMS.map((p, i) => (
            <div key={p.name} className={i === 2 ? "max-md:hidden" : ""}>
              <Card p={p} lazy={false} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The rest of the Projects page: it simply continues below the screen once the camera is inside. */
function ProjectsMore() {
  return (
    <section className="bg-hall pb-28 pt-4">
      <div className="wrap">
        <div className="md:hidden">
          <Card p={SYSTEMS[2]!} />
        </div>
        <h3 className="mt-14 font-mono text-[11px] uppercase tracking-[0.18em] text-dim">Websites · {SITES.length}</h3>
        <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3">
          {SITES.map((p) => (
            <Card key={p.name} p={p} />
          ))}
        </div>
        <p className="mt-12 font-mono text-[11px] text-dim">Mockup: in the real build each card opens its case study (screens, role, stack, live link, code).</p>
      </div>
    </section>
  );
}

/** A handwritten label next to something on the desk. */
function Note({ children, style, className = "" }: { children: ReactNode; style: CSSProperties; className?: string }) {
  return (
    <p className={`hand pointer-events-none absolute whitespace-nowrap text-[clamp(1rem,2.2cqw,1.6rem)] ${className}`} style={style}>
      {children}
    </p>
  );
}

function Desk({ wide, day, zoom }: { wide: boolean; day: boolean; zoom?: { scale: MotionValue<number>; layer: MotionValue<string> } }) {
  const { W, L, T } = wide ? WIDE : NARROW;
  const w = W * 100;
  const l = L * 100;
  const t = T * 100;
  const sketches = works.filter((x) => x.room === "sketch");
  const posters = works.filter((x) => x.room === "posters");
  return (
    <motion.div
      className="absolute inset-0"
      style={{ scale: zoom?.scale, willChange: zoom?.layer, transformOrigin: `${(L / (1 - W)) * 100}% ${(T / (1 - W)) * 100}%` }}
    >
      {/* The desk top and its grain. */}
      <div className="absolute inset-0 bg-[color:var(--desk)] bg-[repeating-linear-gradient(91deg,var(--grain)_0_2px,transparent_2px_11px)]" />
      {day ? (
        <>
          {/* Daylight through a window: a soft wash, and the shadows of its blinds. */}
          <div className="absolute inset-0 bg-[linear-gradient(118deg,rgb(255_255_255/0.5),transparent_46%)]" />
          <div className="absolute inset-0 bg-[repeating-linear-gradient(118deg,rgb(60_40_10/0.07)_0_2.2cqw,transparent_2.2cqw_8cqw)] [mask-image:linear-gradient(118deg,#000_10%,transparent_58%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(120%_110%_at_30%_20%,transparent_55%,rgb(60_40_10/0.22))]" />
        </>
      ) : (
        <>
          {/* The lamp's pool of light (it flickers on once), and the dark beyond it. */}
          <motion.div
            key="lamp"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.35, 1] }}
            transition={{ duration: 0.9, times: [0, 0.3, 0.45, 1], delay: 0.2 }}
            className={`absolute inset-0 ${wide ? "bg-[radial-gradient(64%_72%_at_38%_12%,rgb(255_231_194/0.3),transparent_72%)]" : "bg-[radial-gradient(95%_60%_at_78%_10%,rgb(255_231_194/0.22),transparent_72%)]"}`}
          />
          <div className={`absolute inset-0 ${wide ? "bg-[radial-gradient(120%_110%_at_38%_16%,transparent_45%,rgb(0_0_0/0.7))]" : "bg-[radial-gradient(150%_95%_at_75%_12%,transparent_45%,rgb(0_0_0/0.7))]"}`} />
        </>
      )}

      {/* The lamp, from above: its arm and its shade (off by day). */}
      {wide && (
        <div className="absolute" style={at(35, -12, 11)}>
          <span className="absolute left-[18%] top-[30%] h-[10%] w-[80%] origin-left -rotate-[32deg] rounded-full bg-[#1d1b22]" />
          <span
            className={`block aspect-square w-full rounded-full ${day ? "bg-[radial-gradient(circle_at_58%_60%,#d9d4c8_0_18%,#b9b3a6_19%_22%,#2a2730_23%_100%)] shadow-[0_14px_30px_rgb(0_0_0/0.35)]" : "bg-[radial-gradient(circle_at_58%_60%,#fff3dc_0_18%,#e9c98f_19%_22%,#2a2730_23%_100%)] shadow-[0_0_80px_20px_rgb(255_231_194/0.16)]"}`}
          />
        </div>
      )}

      {/* The desk mat under the laptop, with a stitched edge. */}
      {wide && (
        <div className="absolute rounded-[1.4cqw] bg-[color:var(--mat)] shadow-[0_10px_30px_rgb(0_0_0/0.35)]" style={{ left: "26cqw", top: "6cqh", width: "48cqw", height: "70cqh" }}>
          <span className="absolute inset-[0.5cqw] rounded-[1cqw] border border-dashed border-white/10" />
        </div>
      )}

      {/* The title card. */}
      <div className="absolute" style={wide ? { left: "5cqw", bottom: "5cqh", width: "min(36cqw, 54cqh)" } : { left: "6cqw", top: "8.5cqh", width: "70cqw" }}>
        <h1>
          <Sticker name="art_of_rain" alt="Art of Rain: the portfolio of Raineer Rosado" eager className="w-full -rotate-2" />
        </h1>
        <p className="mt-3 text-muted max-md:text-[0.95rem]">
          <strong className="font-semibold text-cream">Raineer Rosado</strong>, IT student. I build systems and websites, and I draw.
        </p>
      </div>

      {/* The sketchbook: traditional work. Spiral rings, an elastic band, a pencil beside it. */}
      <div className="absolute -rotate-6" style={wide ? at(7, 17, 19) : at(4, 75, 30)}>
        <div className={`relative aspect-[3/4] rounded-r-md rounded-l-sm bg-[#17161b] ring-1 ring-white/10 ${SHADOW}`}>
          <span className="absolute inset-y-[4%] left-[2.5%] w-[6%] bg-[repeating-linear-gradient(180deg,#a8a5ae_0_3px,#55525c_3px_4px,transparent_4px_10px)]" />
          <div className="absolute inset-[12%] left-[16%] overflow-hidden rounded-sm bg-[#ece7dc] p-[5%]">
            {sketches[0] && <img src={pic(sketches[0].src).src} alt="" className="size-full object-cover" />}
          </div>
          <span className="absolute inset-y-0 right-[9%] w-[2.5%] bg-lilac/70" />
        </div>
      </div>
      <Note style={wide ? { left: "9cqw", top: "9cqh" } : { left: "5cqw", top: "70.5cqh" }} className="-rotate-3">
        sketchbook
      </Note>
      {wide && (
        <span
          className="absolute h-[0.9cqh] w-[17cqw] rotate-[38deg] rounded-full bg-[linear-gradient(90deg,#e7c66e_0_82%,#b9b3a6_82%_86%,#d98f9b_86%_94%,#2a2730_94%)] shadow-[0_6px_10px_rgb(0_0_0/0.35)]"
          style={{ left: "19cqw", top: "58cqh" }}
        />
      )}

      {/* The scrapbook: digital art, posters, brands. Black and white until it opens. */}
      <div className="absolute" style={wide ? at(71, 50, 22) : at(57, 76.5, 36)}>
        <div className="relative aspect-[4/3]">
          {posters.slice(0, 3).map((x, i) => (
            <div
              key={x.id}
              className="absolute w-[58%] bg-[#ece7dc] p-[3%] shadow-[0_14px_30px_rgb(0_0_0/0.45)]"
              style={{ left: `${i * 20}%`, top: `${[6, 0, 12][i]}%`, rotate: `${[-9, 3, 11][i]}deg` }}
            >
              <img src={pic(x.src).src} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover grayscale" />
              <span className="absolute -top-[4%] left-[36%] h-[7%] w-[30%] -rotate-3 bg-lilac/55" />
            </div>
          ))}
        </div>
      </div>
      <Note style={wide ? { left: "81cqw", top: "88cqh" } : { left: "74cqw", top: "72cqh" }} className="rotate-2">
        scrapbook
      </Note>

      {/* The company ID on its lanyard: the way into the OJT portfolio. */}
      <a
        href={OJT}
        className="group absolute block rotate-[7deg] rounded-md transition-transform duration-300 hover:rotate-[4deg] hover:scale-105"
        style={wide ? at(82, 9, 10.5) : at(78.5, 29, 17)}
        aria-label="Open my OJT portfolio"
      >
        <span aria-hidden="true" className={`absolute bottom-[99%] left-[44%] w-[12%] rounded-sm bg-[linear-gradient(90deg,#191820,#2b2933,#191820)] ${wide ? "h-[60cqh]" : "h-[9cqh] rounded-t-full"}`} />
        <span aria-hidden="true" className="absolute -top-[3%] left-[38%] z-10 h-[6%] w-[24%] rounded-sm bg-[linear-gradient(180deg,#d9d6d0,#8d8a94)]" />
        <img src="/ojt/id-card.webp" alt="" width={638} height={1004} className={`relative block h-auto w-full rounded-md ring-1 ring-white/10 ${SHADOW}`} />
      </a>
      <Note style={wide ? { left: "69.5cqw", top: "20cqh" } : { left: "77cqw", top: "49cqh" }} className="-rotate-6">
        {wide ? "my OJT →" : "my OJT ↑"}
      </Note>

      {wide && (
        <>
          {/* A mug of coffee, the mouse, and my resume sliding off the edge. */}
          <div className="absolute" style={at(86, 38, 6.4)}>
            <span className="absolute left-[80%] top-[36%] h-[28%] w-[34%] rounded-r-full border-[0.45cqw] border-l-0 border-[#e9e4d8]" />
            <span className="relative block aspect-square rounded-full bg-[#e9e4d8] shadow-[0_10px_24px_rgb(0_0_0/0.45)]">
              <span className="absolute inset-[13%] rounded-full bg-[radial-gradient(circle_at_38%_32%,#7a5238,#3a2417_72%)]" />
            </span>
          </div>
          <div className="absolute aspect-[3/5] rounded-[45%] bg-[linear-gradient(180deg,#2c2a33,#1b1a20)] shadow-[0_10px_20px_rgb(0_0_0/0.5)] ring-1 ring-white/10" style={at(76.5, 38, 3)}>
            <span className="absolute left-1/2 top-[8%] h-[30%] w-px bg-white/15" />
          </div>
          <div className={`absolute -rotate-[5deg] bg-[#f4f0e6] p-[1cqw] ${SHADOW}`} style={{ ...at(57, 79, 11.5), aspectRatio: "1 / 1.414" }}>
            <span className="block h-[5%] w-[62%] bg-[#1b1a1f]" />
            <span className="mt-[5%] block h-[2%] w-[40%] bg-lilac-lo" />
            <span className="mt-[8%] block h-[26%] w-full bg-[repeating-linear-gradient(180deg,#b9b3a6_0_2px,transparent_2px_9px)]" />
            <span className="absolute -top-[4%] right-[14%] h-[13%] w-[7%] rounded-full border-2 border-[#8d8a94]" />
          </div>
          <Note style={{ left: "49.5cqw", top: "89cqh" }} className="-rotate-3">
            résumé →
          </Note>
        </>
      )}

      {/* The device: a laptop on wide screens, a phone on phones. Its screen is the Projects page, drawn small. */}
      {wide ? (
        <>
          <div className="absolute rounded-t-xl bg-[#1d1c23] ring-1 ring-white/10" style={{ left: `${l - 0.7}cqw`, top: `${t - 1.6}cqh`, width: `${w + 1.4}cqw`, height: `${w + 2.6}cqh` }}>
            <span className="absolute left-1/2 top-[0.5cqh] size-[0.5cqh] -translate-x-1/2 rounded-full bg-[#3a3842]" />
          </div>
          <div
            className="absolute rounded-b-2xl bg-[linear-gradient(180deg,#2a2931,#1a1920)] shadow-[0_30px_60px_rgb(0_0_0/0.55)] ring-1 ring-white/10"
            style={{ left: `${l - 1.8}cqw`, top: `${t + w + 1}cqh`, width: `${w + 3.6}cqw`, height: "21cqh" }}
          >
            <span className="absolute inset-x-[2%] top-0 h-[5%] rounded-b-sm bg-[#111015]" />
            <span className="absolute inset-x-[5%] top-[12%] h-[50%] rounded-sm bg-[repeating-linear-gradient(90deg,#121116_0_5.4%,transparent_5.4%_6.25%),repeating-linear-gradient(180deg,#121116_0_21%,transparent_21%_25%)]" />
            <span className="absolute bottom-[8%] left-[36%] h-[22%] w-[28%] rounded-sm bg-[#201f26] ring-1 ring-white/5" />
            <img src={pic("/cute-icon-1.png").src} alt="" className="absolute bottom-[4%] right-[6%] w-[11%] rotate-12" />
          </div>
        </>
      ) : (
        <div
          className="absolute rounded-[1.6rem] bg-[#1d1c23] shadow-[0_26px_50px_rgb(0_0_0/0.55)] ring-1 ring-white/10"
          style={{ left: `${l - 1.6}cqw`, top: `${t - 0.8}cqh`, width: `${w + 3.2}cqw`, height: `${w + 1.6}cqh` }}
        />
      )}
      <div className={`absolute overflow-hidden bg-hall ${wide ? "" : "rounded-[1.2rem]"}`} style={{ left: `${l}cqw`, top: `${t}cqh`, width: `${w}cqw`, height: `${w}cqh` }}>
        <div style={{ width: "100cqw", height: "100cqh", transform: `scale(${W})`, transformOrigin: "0 0" }}>
          <ProjectsTop />
        </div>
      </div>
      <Note style={wide ? { left: "49cqw", top: "1.5cqh" } : { left: "4cqw", top: "52cqh" }} className={wide ? "rotate-2" : "-rotate-6"}>
        {wide ? "scroll into the laptop ↓" : "scroll ↓"}
      </Note>
    </motion.div>
  );
}

/** Scroll 1: from the whole desk into the device's screen. A light spring keeps the camera gliding. */
function DeskScene({ wide, day }: { wide: boolean; day: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = useProgress(ref);
  const smooth = useSpring(p, { stiffness: 170, damping: 32, mass: 0.5 });
  const reduce = useReducedMotion();
  const { W } = wide ? WIDE : NARROW;
  // Ease in and out along the way, and arrive before the pin lets go.
  const scale = useTransform(smooth, (v) => {
    const x = Math.min(1, Math.max(0, (v - 0.06) / 0.78));
    const e = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    return 1 + (1 / W - 1) * e;
  });
  const layer = useLayerWhile(smooth, 0.04, 0.86);

  if (reduce) {
    // No camera move: the desk, then the page.
    return (
      <>
        <div className="relative h-svh overflow-hidden [container-type:size]">
          <Desk wide={wide} day={day} />
        </div>
        <div className="h-svh">
          <ProjectsTop />
        </div>
      </>
    );
  }
  return (
    <div ref={ref} className="relative" style={{ height: "360svh" }}>
      <div className="sticky top-0 h-svh overflow-hidden bg-night [container-type:size]">
        <Desk wide={wide} day={day} zoom={{ scale, layer }} />
      </div>
    </div>
  );
}

// ---------- The sketchbook ----------

/** How many strips a turning sheet is cut into: each one bends a little more than the last, so the paper curves. */
const STRIPS = 10;

type Turn = { lead: MotionValue<number>; bend: MotionValue<number>; shade: MotionValue<number> };

/** One strip of a turning sheet, holding the next strip at its far edge. */
function Strip({ k, turn, front, back }: { k: number; turn: Turn; front: ReactNode; back: ReactNode }) {
  return (
    <motion.div
      style={{ rotateY: k === 0 ? turn.lead : turn.bend, transformOrigin: "0% 50%", left: k === 0 ? 0 : "100%", width: k === 0 ? `${100 / STRIPS}%` : "100%" }}
      className="absolute top-0 h-full [transform-style:preserve-3d]"
    >
      {/* A hair of overlap to the right hides the seams between strips. */}
      <div className="absolute inset-0 [backface-visibility:hidden] [clip-path:inset(0_-1px_0_0)]">
        <div className="absolute top-0 h-full" style={{ width: `${STRIPS * 100}%`, left: `${-k * 100}%` }}>
          {front}
        </div>
        <motion.span style={{ opacity: turn.shade }} className="absolute inset-0 bg-black" />
      </div>
      <div className="absolute inset-0 [backface-visibility:hidden] [clip-path:inset(0_0_0_-1px)] [transform:rotateY(180deg)]">
        <div className="absolute top-0 h-full" style={{ width: `${STRIPS * 100}%`, left: `${-(STRIPS - 1 - k) * 100}%` }}>
          {back}
        </div>
        <motion.span style={{ opacity: turn.shade }} className="absolute inset-0 bg-black" />
      </div>
      {k < STRIPS - 1 && <Strip k={k + 1} turn={turn} front={front} back={back} />}
    </motion.div>
  );
}

/** One sheet: it lifts from its outer edge, curves over the spine and settles flat on the other side. */
function Leaf({ p, i, n, front, back }: { p: MotionValue<number>; i: number; n: number; front: ReactNode; back: ReactNode }) {
  const from = 0.14 + i * (0.72 / n);
  const t = useTransform(p, [from, from + 0.62 / n], [0, 1]);
  const curl = (v: number) => Math.sin(Math.PI * v);
  const turn: Turn = {
    // The spine strip trails, and every strip after it bends further ahead: the outer edge leads the turn.
    lead: useTransform(t, (v) => -180 * v + 26 * curl(v)),
    bend: useTransform(t, (v) => -6.2 * curl(v)),
    shade: useTransform(t, (v) => 0.16 * curl(v)),
  };
  const zIndex = useTransform(t, (v) => (v < 0.5 ? n - i : i + 1));
  return (
    <motion.div style={{ zIndex }} className="absolute left-1/2 top-0 h-full w-1/2 [transform-style:preserve-3d]">
      <Strip k={0} turn={turn} front={front} back={back} />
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
  const n = 3;
  return (
    <div id="sketchbook" ref={ref} className="relative" style={{ height: reduce ? "auto" : "360svh" }}>
      <div
        className={`${reduce ? "" : "sticky top-0"} flex h-svh flex-col items-center justify-center overflow-hidden bg-[color:var(--desk)] px-4 ${day ? "bg-[linear-gradient(118deg,rgb(255_255_255/0.45),transparent_50%)]" : "bg-[radial-gradient(70%_60%_at_50%_42%,rgb(255_231_194/0.16),transparent_75%)]"}`}
      >
        <h2>
          <Sticker name="creative_works" alt="Creative Works" className="w-[min(24rem,70vw)] -rotate-2" />
        </h2>
        <p className="kicker mt-3">The sketchbook · graphite on paper</p>
        <div className="relative mt-6 aspect-[3/2] w-[min(92vw,58rem,calc((100svh-17rem)*1.5))] [perspective:2600px]">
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
            <Leaf key={i} p={smooth} i={i} n={n} front={<Page id={2 * i} side="right" />} back={<Page id={2 * i + 1} side="left" />} />
          ))}
          {/* The spiral binding down the middle. */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-[3%] left-1/2 z-20 w-[1.6%] -translate-x-1/2 bg-[repeating-linear-gradient(180deg,#b9b6bf_0_4px,#55525c_4px_5px,transparent_5px_14px)]" />
        </div>
        <p className="kicker mt-6 text-dim">Scroll · turn the page</p>
      </div>
    </div>
  );
}

// ---------- The navigation: index tabs, like the dividers of a scrapbook ----------

const TABS = [
  ["#projects", "Projects"],
  ["#sketchbook", "Art"],
  ["#next", "About"],
  ["#next", "Contact"],
] as const;

function Tabs({ day, onToggle }: { day: boolean; onToggle: () => void }) {
  const tilt = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];
  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between gap-3 px-4 md:px-7">
        <div className="pointer-events-auto flex items-start gap-2">
          <a href="#top" aria-label="Art of Rain, back to the desk" className="mt-2 block size-12 shrink-0 rounded-full bg-[#f1ece1] p-0.5 shadow-[0_6px_16px_rgb(0_0_0/0.4)] transition-transform duration-200 hover:-rotate-6 hover:scale-105">
            <img src="/ojt/mark.webp" alt="" width={44} height={44} className="size-full rounded-full object-cover" />
          </a>
          {/* Tabs hang from the top edge; each one slides down a little when touched. */}
          <nav aria-label="Sections" className="hidden items-start gap-1.5 md:flex">
            {TABS.map(([href, label], i) => (
              <a
                key={label}
                href={href}
                className={`${tilt[i]} origin-top rounded-b-xl bg-cream px-4 pb-2 pt-4 font-hand text-[1.35rem] font-bold leading-none text-night no-underline shadow-[0_8px_18px_rgb(0_0_0/0.35)] transition-transform duration-200 hover:translate-y-1.5`}
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
        <div className="pointer-events-auto mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={onToggle}
            aria-pressed={day}
            aria-label={day ? "Switch to the night desk" : "Switch to the day desk"}
            className="grid size-11 place-items-center rounded-full border border-hair bg-hall text-cream shadow-[0_6px_16px_rgb(0_0_0/0.3)] transition-transform duration-200 hover:rotate-12"
          >
            {day ? <Moon className="size-5" aria-hidden="true" /> : <Sun className="size-5" aria-hidden="true" />}
          </button>
          {/* The OJT portfolio, as a small badge on a clip. */}
          <a
            href={OJT}
            className="relative inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-lilac px-4 font-hand text-[1.3rem] font-bold leading-none text-night no-underline shadow-[0_8px_18px_rgb(0_0_0/0.35)] transition-transform duration-200 hover:-rotate-2 hover:scale-105"
          >
            <span aria-hidden="true" className="absolute -top-1.5 left-1/2 h-3 w-6 -translate-x-1/2 rounded-sm bg-[linear-gradient(180deg,#d9d6d0,#8d8a94)]" />
            OJT portfolio <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </header>
      {/* Phones: the same tabs, standing up from the bottom edge where a thumb reaches them. */}
      <nav aria-label="Sections" className="fixed inset-x-0 bottom-0 z-40 flex items-end justify-center gap-1.5 px-3 md:hidden">
        {TABS.map(([href, label], i) => (
          <a
            key={label}
            href={href}
            className={`${tilt[i]} origin-bottom rounded-t-xl bg-cream px-3.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2.5 font-hand text-[1.25rem] font-bold leading-none text-night no-underline shadow-[0_-6px_16px_rgb(0_0_0/0.35)]`}
          >
            {label}
          </a>
        ))}
      </nav>
    </>
  );
}

export default function DeskMockup() {
  const wide = useMediaQuery("(min-width: 768px)");
  const [day, setDay] = useState(false);
  return (
    <div className="bg-night text-cream" style={day ? DAY_VARS : NIGHT_VARS}>
      <Tabs day={day} onToggle={() => setDay((d) => !d)} />
      <div id="top" />
      <DeskScene wide={wide} day={day} />
      <ProjectsMore />
      <SketchbookScene day={day} />
      <section id="next" className="wrap py-24 pb-32">
        <p className="kicker">Still to come in the full build</p>
        <ul className="mt-5 grid gap-3 text-muted">
          <li>The scrapbook opens: digital art, posters and brands on black-and-white cut paper, the artworks in colour.</li>
          <li>About: the ID and a photo. The resume is a sheet of paper (view or download).</li>
          <li>Contact: a note to leave on the desk.</li>
          <li>Each project opens a case study: screens, my role, the stack, the live site and the code.</li>
        </ul>
      </section>
    </div>
  );
}
