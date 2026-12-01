// MOCKUP, not linked from the site (open /desk): the personal portfolio as one desk at night.
// Scroll 1: the lamp is on, the camera travels into the laptop, and the screen becomes the Projects page (IT first).
// Scroll 2: back on the desk, the sketchbook's pages turn.
// Sizes are in container units (cqw/cqh) of the pinned screen, so the device's screen is always the same shape as the
// visitor's own screen and fills it exactly at the end of the zoom: a laptop on wide screens, a phone on phones.
import { cubicBezier, motion, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { screens, works } from "../catalog";
import { pic } from "../pic";
import { useLayerWhile, useMediaQuery, useProgress } from "../lib/motion";

const OJT = "/ojt/";

/** The device's screen, as fractions of the pinned view: width (and height), left, top. */
const WIDE = { W: 0.36, L: 0.32, T: 0.13 };
const NARROW = { W: 0.5, L: 0.25, T: 0.25 };
const travel = cubicBezier(0.55, 0, 0.25, 1);

const at = (l: number, t: number, w: number): CSSProperties => ({ left: `${l}cqw`, top: `${t}cqh`, width: `${w}cqw` });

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
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-hair bg-wall">
        <img src={p.shot} alt="" loading={lazy ? "lazy" : "eager"} decoding="async" className="absolute inset-0 size-full object-cover object-top" />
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
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-hair px-4">
        <span className="size-2.5 rounded-full bg-cream/25" />
        <span className="size-2.5 rounded-full bg-cream/25" />
        <span className="size-2.5 rounded-full bg-cream/25" />
        <span className="ml-3 font-mono text-[11px] text-dim">rain / projects</span>
      </div>
      <div className="wrap flex min-h-0 flex-1 flex-col justify-center py-6">
        <p className="kicker">01 · Projects</p>
        <h2 className="display mt-3 text-[clamp(2.2rem,5.2vw,4.6rem)]">
          Systems and websites, <span className="serif-i text-lilac-hi">built and shipped</span>
        </h2>
        <p className="mt-3 max-w-xl text-muted max-md:text-[0.95rem]">
          I'm an IT student. These are the systems I built and the websites I designed and coded, most of them in use at a real company.
        </p>
        <div className="mt-7 grid gap-5 max-md:grid-cols-2 md:grid-cols-3">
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

function Desk({ wide, zoom }: { wide: boolean; zoom?: { scale: MotionValue<number>; layer: MotionValue<string> } }) {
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
      {/* The desk top, the lamp's pool of light (it flickers on once), and the dark beyond it. */}
      <div className="absolute inset-0 bg-[#121016] bg-[repeating-linear-gradient(91deg,rgb(255_255_255/0.014)_0_2px,transparent_2px_11px)]" />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0.35, 1] }}
        transition={{ duration: 0.9, times: [0, 0.3, 0.45, 1], delay: 0.25 }}
        className={`absolute inset-0 ${wide ? "bg-[radial-gradient(62%_70%_at_26%_18%,rgb(255_231_194/0.2),transparent_72%)]" : "bg-[radial-gradient(95%_60%_at_78%_10%,rgb(255_231_194/0.2),transparent_72%)]"}`}
      />
      <div className={`absolute inset-0 ${wide ? "bg-[radial-gradient(120%_110%_at_28%_20%,transparent_45%,rgb(0_0_0/0.7))]" : "bg-[radial-gradient(150%_95%_at_75%_12%,transparent_45%,rgb(0_0_0/0.7))]"}`} />

      {/* The lamp, from above: its arm and its shade. */}
      {wide && (
        <div className="absolute" style={at(17, -9, 12)}>
          <span className="absolute left-[18%] top-[30%] h-[10%] w-[80%] origin-left -rotate-[32deg] rounded-full bg-[#1d1b22]" />
          <span className="block aspect-square w-full rounded-full bg-[radial-gradient(circle_at_58%_60%,#fff3dc_0_18%,#e9c98f_19%_22%,#2a2730_23%_100%)] shadow-[0_0_80px_20px_rgb(255_231_194/0.16)]" />
        </div>
      )}

      {/* My name, on the desk itself. */}
      <div className="absolute" style={wide ? { left: "6cqw", bottom: "7cqh", width: "58cqw" } : { left: "6cqw", top: "9cqh", width: "88cqw" }}>
        <p className="kicker">IT student · designer · illustrator</p>
        <h1 className="display mt-2 text-[clamp(2.1rem,6cqw,5.2rem)]">
          Raineer <span className="serif-i text-lilac-hi">Rosado</span>
        </h1>
        <p className="mt-2 max-w-[34rem] text-muted max-md:text-[0.95rem]">I build systems and websites, and I draw. Everything on this desk opens.</p>
      </div>

      {/* The sketchbook: traditional work. */}
      <div className="absolute -rotate-6" style={wide ? at(7, 17, 19) : at(4, 78, 33)}>
        <div className="relative aspect-[3/4] rounded-r-md rounded-l-sm bg-[#17161b] shadow-[0_18px_40px_rgb(0_0_0/0.6)] ring-1 ring-white/10">
          <span className="absolute inset-y-[4%] left-[3%] w-[5%] bg-[repeating-linear-gradient(180deg,#8d8a94_0_3px,transparent_3px_9px)]" />
          <div className="absolute inset-[12%] left-[16%] overflow-hidden rounded-sm bg-[#ece7dc] p-[5%]">
            {sketches[0] && <img src={pic(sketches[0].src).src} alt="" className="size-full object-cover" />}
          </div>
        </div>
      </div>
      <Note style={wide ? { left: "9cqw", top: "9cqh" } : { left: "5cqw", top: "72.5cqh" }} className="-rotate-3">
        sketchbook
      </Note>
      {wide && <span className="absolute h-[0.9cqh] w-[17cqw] rotate-[38deg] rounded-full bg-[linear-gradient(90deg,#e7c66e_0_82%,#d9b8a0_82%_93%,#2a2730_93%)]" style={{ left: "19cqw", top: "58cqh" }} />}

      {/* The scrapbook: digital art, posters, brands. Black and white until it opens. */}
      <div className="absolute" style={wide ? at(71, 50, 22) : at(56, 79, 38)}>
        <div className="relative aspect-[4/3]">
          {posters.slice(0, 3).map((x, i) => (
            <div
              key={x.id}
              className="absolute w-[58%] bg-[#ece7dc] p-[3%] shadow-[0_14px_30px_rgb(0_0_0/0.55)]"
              style={{ left: `${i * 20}%`, top: `${[6, 0, 12][i]}%`, rotate: `${[-9, 3, 11][i]}deg` }}
            >
              <img src={pic(x.src).src} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover grayscale" />
              <span className="absolute -top-[4%] left-[36%] h-[7%] w-[30%] -rotate-3 bg-lilac/55" />
            </div>
          ))}
        </div>
      </div>
      <Note style={wide ? { left: "81cqw", top: "88cqh" } : { left: "60cqw", top: "76cqh" }} className="rotate-2">
        scrapbook
      </Note>

      {/* The company ID on its lanyard: the way into the OJT portfolio. */}
      <a
        href={OJT}
        className="group absolute block rotate-[7deg] rounded-md transition-transform duration-300 hover:rotate-[4deg] hover:scale-105"
        style={wide ? at(82, 9, 10.5) : at(78.5, 27, 17)}
        aria-label="Open my OJT portfolio"
      >
        <span aria-hidden="true" className={`absolute bottom-[97%] left-[44%] w-[12%] rounded-sm bg-[linear-gradient(90deg,#191820,#2b2933,#191820)] ${wide ? "h-[60cqh]" : "h-[9cqh] rounded-t-full"}`} />
        <img src="/ojt/id-card.webp" alt="" width={638} height={1004} className="relative block h-auto w-full rounded-md shadow-[0_16px_34px_rgb(0_0_0/0.6)] ring-1 ring-white/10" />
      </a>
      <Note style={wide ? { left: "69.5cqw", top: "20cqh" } : { left: "77cqw", top: "47cqh" }} className="-rotate-6">
        {wide ? "my OJT →" : "my OJT ↑"}
      </Note>

      {/* The device: a laptop on wide screens, a phone on phones. Its screen is the Projects page, drawn small. */}
      {wide ? (
        <>
          <div className="absolute rounded-t-xl bg-[#1d1c23] ring-1 ring-white/10" style={{ left: `${l - 0.7}cqw`, top: `${t - 1.2}cqh`, width: `${w + 1.4}cqw`, height: `${w + 2.2}cqh` }} />
          <div
            className="absolute rounded-b-2xl bg-[linear-gradient(180deg,#26252d,#1a1920)] shadow-[0_30px_60px_rgb(0_0_0/0.65)] ring-1 ring-white/10"
            style={{ left: `${l - 1.8}cqw`, top: `${t + w + 1}cqh`, width: `${w + 3.6}cqw`, height: "21cqh" }}
          >
            <span className="absolute inset-x-[5%] top-[10%] h-[52%] rounded-sm bg-[repeating-linear-gradient(90deg,#121116_0_5.4%,transparent_5.4%_6.25%),repeating-linear-gradient(180deg,#121116_0_21%,transparent_21%_25%)] opacity-90" />
            <span className="absolute bottom-[8%] left-[36%] h-[22%] w-[28%] rounded-sm bg-[#1f1e25] ring-1 ring-white/5" />
          </div>
        </>
      ) : (
        <div
          className="absolute rounded-[1.6rem] bg-[#1d1c23] shadow-[0_26px_50px_rgb(0_0_0/0.65)] ring-1 ring-white/10"
          style={{ left: `${l - 1.6}cqw`, top: `${t - 0.8}cqh`, width: `${w + 3.2}cqw`, height: `${w + 1.6}cqh` }}
        />
      )}
      <div className={`absolute overflow-hidden bg-hall ${wide ? "" : "rounded-[1.2rem]"}`} style={{ left: `${l}cqw`, top: `${t}cqh`, width: `${w}cqw`, height: `${w}cqh` }}>
        <div style={{ width: "100cqw", height: "100cqh", transform: `scale(${W})`, transformOrigin: "0 0" }}>
          <ProjectsTop />
        </div>
      </div>
      <Note style={wide ? { left: "52cqw", top: "5.5cqh" } : { left: "4cqw", top: "50cqh" }} className={wide ? "rotate-2" : "-rotate-6"}>
        {wide ? "projects ↓" : "projects →"}
      </Note>
    </motion.div>
  );
}

/** Scroll 1: from the whole desk into the device's screen. */
function DeskScene({ wide }: { wide: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = useProgress(ref);
  const reduce = useReducedMotion();
  const { W } = wide ? WIDE : NARROW;
  const scale = useTransform(p, [0.08, 0.9], [1, 1 / W], { ease: travel });
  const layer = useLayerWhile(p, 0.06, 0.92);
  const hint = useTransform(p, [0, 0.08], [1, 0]);

  if (reduce) {
    // No camera move: the desk, then the page.
    return (
      <>
        <div className="relative h-svh overflow-hidden [container-type:size]">
          <Desk wide={wide} />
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
        <Desk wide={wide} zoom={{ scale, layer }} />
        <motion.p style={{ opacity: hint }} className="kicker pointer-events-none absolute inset-x-0 bottom-5 text-center">
          Scroll · into the {wide ? "laptop" : "phone"}
        </motion.p>
      </div>
    </div>
  );
}

/** One sheet of the sketchbook: it turns over the spine as its part of the scroll passes. */
function Leaf({ p, i, n, front, back }: { p: MotionValue<number>; i: number; n: number; front: ReactNode; back: ReactNode }) {
  const from = 0.16 + i * (0.7 / n);
  const rotateY = useTransform(p, [from, from + 0.56 / n], [0, -180]);
  const zIndex = useTransform(rotateY, (r) => (r > -90 ? n - i : i + 1));
  return (
    <motion.div style={{ rotateY, zIndex, transformOrigin: "0% 50%" }} className="absolute left-1/2 top-0 h-full w-1/2 [transform-style:preserve-3d]">
      <div className="absolute inset-0 [backface-visibility:hidden]">{front}</div>
      <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">{back}</div>
    </motion.div>
  );
}

function Page({ id, side }: { id: number; side: "left" | "right" }) {
  const sketch = works.filter((x) => x.room === "sketch")[id];
  return (
    <div
      className={`flex size-full flex-col bg-[#ece7dc] p-[7%] text-[#1b1a1f] ${side === "left" ? "rounded-l-md bg-[linear-gradient(270deg,rgb(0_0_0/0.16),transparent_9%)]" : "rounded-r-md bg-[linear-gradient(90deg,rgb(0_0_0/0.16),transparent_9%)]"} bg-blend-multiply`}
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
function SketchbookScene() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useProgress(ref);
  const reduce = useReducedMotion();
  const n = 3;
  return (
    <div id="sketchbook" ref={ref} className="relative" style={{ height: reduce ? "auto" : "340svh" }}>
      <div className={`${reduce ? "" : "sticky top-0"} flex h-svh flex-col items-center justify-center overflow-hidden bg-[#121016] bg-[radial-gradient(70%_60%_at_50%_42%,rgb(255_231_194/0.16),transparent_75%)] px-4`}>
        <p className="kicker">02 · Sketchbook</p>
        <h2 className="display mt-2 text-center text-[clamp(1.8rem,4vw,3.2rem)]">
          Graphite, <span className="serif-i text-lilac-hi">on paper</span>
        </h2>
        <div className="relative mt-7 aspect-[3/2] w-[min(92vw,58rem,calc((100svh-15rem)*1.5))] [perspective:2400px]">
          <span aria-hidden="true" className="absolute -inset-[1.6%] rounded-lg bg-[#17161b] shadow-[0_40px_80px_rgb(0_0_0/0.7)]" />
          <div className="absolute left-0 top-0 h-full w-1/2">
            <div className="flex size-full flex-col justify-center rounded-l-md bg-[#ece7dc] bg-[linear-gradient(270deg,rgb(0_0_0/0.16),transparent_9%)] p-[9%] text-[#1b1a1f]">
              <p className="font-hand text-[clamp(1.4rem,4vw,3rem)] font-semibold leading-none">Sketches</p>
              <p className="mt-[5%] font-mono text-[clamp(0.55rem,1vw,0.72rem)] uppercase tracking-[0.16em] text-[#55525c]">Traditional · pencil on paper</p>
            </div>
          </div>
          <div className="absolute left-1/2 top-0 h-full w-1/2">
            <Page id={2 * n} side="right" />
          </div>
          {Array.from({ length: n }, (_, i) => (
            <Leaf key={i} p={p} i={i} n={n} front={<Page id={2 * i} side="right" />} back={<Page id={2 * i + 1} side="left" />} />
          ))}
        </div>
        <p className="kicker mt-6 text-dim">Scroll · turn the page</p>
      </div>
    </div>
  );
}

export default function DeskMockup() {
  const wide = useMediaQuery("(min-width: 768px)");
  return (
    <div className="bg-night">
      {/* Plain navigation: nobody has to use the desk to get around, and the OJT portfolio is always one tap away. */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between gap-3 px-5 md:px-8">
        <a href="#top" className="font-display text-lg font-semibold tracking-tight text-cream no-underline">
          Raineer Rosado
        </a>
        <nav aria-label="Sections" className="flex items-center gap-1 text-sm">
          {[
            ["#projects", "Projects"],
            ["#sketchbook", "Art"],
            ["#next", "About"],
            ["#next", "Contact"],
          ].map(([href, label]) => (
            <a key={label} href={href} className="hidden rounded-full px-3 py-2 text-muted no-underline hover:text-cream md:inline-flex">
              {label}
            </a>
          ))}
          <a href={OJT} className="inline-flex min-h-10 items-center gap-1 rounded-full border border-lilac/50 bg-night/70 px-4 font-medium text-lilac-hi no-underline hover:border-lilac">
            OJT portfolio <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </nav>
      </header>
      <div id="top" />
      <DeskScene wide={wide} />
      <ProjectsMore />
      <SketchbookScene />
      <section id="next" className="wrap py-24">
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
