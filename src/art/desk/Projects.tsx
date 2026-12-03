// Inside the laptop: the Projects page. Systems first, then websites; every card opens its case study
// (screens or the whole page, what I did, the stack, and links to the live site, the code and the videos).
import * as Dialog from "@radix-ui/react-dialog";
import { motion, useMotionValueEvent, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, GalleryHorizontal, LayoutGrid, Maximize2, Play, X } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { webProjects } from "@/content/ojt";
import { str } from "@/content/tbd";
import { screens } from "../catalog";
import { pauseScroll } from "../lib/motion";
import { CAP, CAP_LILAC, CAP_PAPER, Kicker, OJT, Sticker, useTheme } from "./kit";

/** A screenshot with its 800px copy (made by `npm run shot:images`), so a phone loads the small one. */
const SHOT_DIRS = /^\/(ojt\/web-|ojt\/systems\/|art\/web\/)[^/]+\.webp$/;
function shotSet(src: string, sizes: string) {
  if (!SHOT_DIRS.test(src) || src.endsWith("-full.webp")) return { src };
  return { src, srcSet: `${src.replace(/\.webp$/, "-800.webp")} 800w, ${src} 1440w`, sizes };
}

export type Project = {
  id: string;
  name: string;
  group: "System" | "Website";
  kind: string;
  /** Where it was made, or my role on it. */
  where: string;
  about: string;
  tech: string[];
  shot: string;
  /** Tall capture of the whole page (websites). */
  full?: string;
  /** More screens (systems). Every one uses made-up demo data. */
  gallery?: { src: string; alt: string }[];
  video?: string;
  tutorial?: string;
  url?: string;
  repo?: string;
  credit?: string;
  ojt: boolean;
};

// The stacks of the systems, from their repositories.
const STACK: Record<string, string[]> = {
  "APG Onboard": ["React", "TypeScript", "Express", "SQLite"],
  "APG Certify": ["React", "TypeScript", "Express", "SQLite"],
  "Alpha Premier Attendance": ["Tauri", "React", "TypeScript", "SQLite"],
};
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// The OJT work comes from the OJT portfolio's own content, so the two sites never disagree.
const fromOjt: Project[] = webProjects.map((w) => ({
  id: slug(w.name),
  name: w.name,
  group: w.type,
  kind: w.kind,
  where: "OJT · Alpha Premier Group",
  about: str(w.contribution),
  tech: STACK[w.name] ?? [],
  shot: w.screenshot,
  full: w.full,
  gallery: w.gallery,
  video: str(w.video) || undefined,
  tutorial: str(w.tutorial) || undefined,
  url: w.url || undefined,
  repo: w.repo,
  credit: w.credits.map((c) => `${c.role}: ${str(c.name)}`).join(" · ") || undefined,
  ojt: true,
}));
const mine: Project[] = screens.map((s) => ({
  id: s.id,
  name: s.title,
  group: "Website",
  kind: s.kind,
  where: s.role,
  about: s.note,
  tech: s.tech,
  shot: s.shot,
  full: s.full,
  url: s.url,
  credit: s.credit,
  ojt: false,
}));

export const SYSTEMS = fromOjt.filter((p) => p.group === "System");
export const SITES = [...fromOjt.filter((p) => p.group === "Website"), ...mine];
const ALL = [...SYSTEMS, ...SITES];
/** How many projects there are (the tour gives each one a screen). */
export const PROJECT_COUNT = ALL.length;

const Case = createContext<(id: string) => void>(() => {});

/** A project card. `inert` cards are pictures only (the ones that fill the laptop's screen from the side). */
function Card({ p, lazy = true, inert = false }: { p: Project; lazy?: boolean; inert?: boolean }) {
  const open = useContext(Case);
  const body = (
    <>
      <span className="relative block aspect-[16/10] overflow-hidden rounded-lg border border-hair bg-wall transition-[translate,border-color] duration-300 group-hover:-translate-y-0.5 group-hover:border-lilac">
        <img {...shotSet(p.shot, "(min-width: 1024px) 34vw, (min-width: 640px) 46vw, 90vw")} alt="" loading={lazy ? "lazy" : "eager"} decoding="async" className="absolute inset-0 size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
        {p.video && !inert && (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white">
            <Play className="size-3" aria-hidden="true" /> Video
          </span>
        )}
      </span>
      <span className="mt-3 block font-mono text-[10px] uppercase tracking-[0.14em] text-lilac">{p.kind}</span>
      <span className="mt-1 block font-display text-xl font-semibold leading-tight tracking-tight text-cream">{p.name}</span>
      <span className="mt-1 block font-mono text-[11px] text-dim">{p.tech.length ? p.tech.join(" · ") : p.where}</span>
    </>
  );
  if (inert) return <div>{body}</div>;
  return (
    <button type="button" onClick={() => open(p.id)} className="group block w-full text-left" aria-label={`${p.name}: open the case study`}>
      {body}
    </button>
  );
}

/**
 * The first screen of the Projects page: what the camera arrives on. As a `ghost` it keeps the same layout but shows
 * only its cards: on a portrait screen, ghosts stand to either side of the real one to fill the laptop's screen.
 */
/**
 * The title and the Tour / Grid switch. Both views use this one row, the same size and in the same place (clear of the
 * keys above it), so switching views changes what is under it and moves nothing else.
 */
function Head({ toggle, ghost = false }: { toggle?: ReactNode; ghost?: boolean }) {
  return (
    <div className={`wrap flex shrink-0 items-center justify-between gap-3 pb-2 ${ghost ? "invisible" : ""}`}>
      <h2 className="min-w-0 shrink">
        <Sticker name="featured_projects" alt="Featured Projects" eager className="-ml-1 w-40 -rotate-1 sm:w-64 md:w-[24rem]" />
      </h2>
      {toggle}
    </div>
  );
}

export function ProjectsTop({ items = SYSTEMS, ghost = false, toggle }: { items?: Project[]; ghost?: boolean; toggle?: ReactNode }) {
  return (
    <div className="flex h-full flex-col bg-hall pt-16 md:pt-24" aria-hidden={ghost || undefined}>
      <Head toggle={toggle} ghost={ghost} />
      <div className="wrap flex min-h-0 flex-1 flex-col justify-center pb-5">
        <p className={`max-w-xl text-muted max-md:text-[0.95rem] ${ghost ? "invisible" : ""}`}>
          I'm an IT student. These are the systems I built and the websites I designed and coded, most of them in use at a real company.
        </p>
        <div className="mt-6 grid gap-5 max-md:grid-cols-2 md:grid-cols-3">
          {items.slice(0, 3).map((p, i) => (
            <div key={p.id} className={i === 2 ? "max-md:hidden" : ""}>
              <Card p={p} lazy={false} inert={ghost} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The rest of the Projects page: it simply continues below once the camera is inside. */
export function ProjectsMore() {
  return (
    <section className="bg-hall pb-24 pt-4" aria-label="More projects">
      <div className="wrap">
        <div className="md:hidden">
          <Card p={SYSTEMS[2]!} />
        </div>
        <div className="mt-14 flex flex-wrap items-end justify-between gap-3 border-b border-hair pb-3">
          <Kicker>Websites · {SITES.length}</Kicker>
          <p className="font-mono text-[11px] text-dim">Click any project for its screens, my role and the links.</p>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3">
          {SITES.map((p) => (
            <Card key={p.id} p={p} />
          ))}
        </div>
        <p className="mt-12 max-w-xl text-muted">
          The systems and the first four websites are from my internship. The whole story (the hours, the roles, the ads I acted in) is in the{" "}
          <a href={OJT} className="font-semibold text-lilac-hi underline decoration-lilac/50 underline-offset-4 hover:decoration-lilac">
            OJT portfolio
          </a>
          .
        </p>
      </div>
    </section>
  );
}

// ---------- The case study ----------

const youtubeId = (url: string) => url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:shorts\/|embed\/|watch\?(?:.*&)?v=))([\w-]{11})/)?.[1] ?? "";

type Slide = { kind: "video" } | { kind: "image"; src: string; alt: string };

/** A website scrolls inside its frame; a system shows its video (loaded only when played) and screens to flip through. */
function Media({ p }: { p: Project }) {
  const slides: Slide[] = [...(p.video ? [{ kind: "video" } as const] : []), ...(p.gallery ?? []).map((g) => ({ kind: "image" as const, ...g }))];
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const frame = "rounded-[14px] border border-hair bg-[#111014] p-2 shadow-[0_30px_60px_rgb(0_0_0/0.45)]";
  if (slides.length === 0) {
    return (
      <div>
        <div className={frame}>
          <div data-lenis-prevent className="relative aspect-[16/10] overflow-y-auto overscroll-contain rounded-md bg-wall [scrollbar-color:var(--color-lilac)_transparent]">
            <img src={p.full ?? p.shot} alt={`${p.name}: the whole page`} className="block h-auto w-full" />
          </div>
        </div>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-dim">Scroll inside the screen to see the whole page</p>
      </div>
    );
  }
  const slide = slides[at] ?? slides[0]!;
  const id = p.video ? youtubeId(p.video) : "";
  return (
    <div>
      <div className={frame}>
        <div className="relative aspect-video overflow-hidden rounded-md bg-black">
          {slide.kind === "image" ? (
            <img src={slide.src} alt={slide.alt} className="absolute inset-0 size-full object-contain" />
          ) : playing && id ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
              title={`${p.name}: the ad`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 size-full border-0"
            />
          ) : (
            <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 block size-full" aria-label={`Play the ${p.name} ad`}>
              <img src={p.shot} alt="" className="absolute inset-0 size-full object-cover object-top opacity-55" />
              <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-lilac text-night shadow-[0_0_40px_rgb(160_150_255/0.45)] transition-transform duration-200 group-hover:scale-110">
                <Play className="ml-1 size-7" aria-hidden="true" />
              </span>
            </button>
          )}
        </div>
      </div>
      {slides.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Screens">
          {slides.map((s, j) => (
            <li key={j}>
              <button
                type="button"
                aria-pressed={j === at}
                aria-label={s.kind === "video" ? "The ad" : s.alt}
                onClick={() => setAt(j)}
                className={`relative block h-12 w-20 overflow-hidden rounded-md border transition-colors duration-150 sm:h-14 sm:w-24 ${j === at ? "border-lilac" : "border-hair hover:border-lilac/60"}`}
              >
                <img {...shotSet(s.kind === "video" ? p.shot : s.src, "96px")} alt="" loading="lazy" className="size-full bg-black object-cover object-top" />
                {s.kind === "video" && (
                  <span className="absolute inset-0 grid place-items-center bg-black/55 text-white">
                    <Play className="size-5" aria-hidden="true" />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Out({ href, children, lilac = false }: { href: string; children: ReactNode; lilac?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${CAP} ${lilac ? CAP_LILAC : CAP_PAPER} px-4`}>
      {children} <ArrowUpRight className="size-4" aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Holds which case study is open, and draws it full screen. Left and right arrows step through every project. */
export function CaseStudies({ children }: { children: ReactNode }) {
  const [at, setAt] = useState<number | null>(null);
  const { vars } = useTheme();
  const open = at !== null;
  const p = at !== null ? ALL[at] : undefined;
  const step = (d: number) => setAt((i) => (i === null ? i : (i + d + ALL.length) % ALL.length));
  const [show] = useState(() => (id: string) => {
    const i = ALL.findIndex((x) => x.id === id);
    if (i >= 0) setAt(i);
  });
  useEffect(() => {
    pauseScroll(open);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  return (
    <Case.Provider value={show}>
      {children}
      <Dialog.Root open={open} onOpenChange={(o) => !o && setAt(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
          <Dialog.Content
            data-lenis-prevent
            style={vars}
            className="fixed inset-0 z-50 animate-[fade-in_0.25s_ease-out] overflow-y-auto overscroll-contain bg-night pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(0.9rem,env(safe-area-inset-top))] text-cream"
          >
            {p && at !== null && (
              <div className="wrap">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                    <span className="text-lilac">Case study</span> · {String(at + 1).padStart(2, "0")} / {String(ALL.length).padStart(2, "0")}
                  </p>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => step(-1)} className={`${CAP} ${CAP_PAPER} w-10 md:w-11`} aria-label="Previous project">
                      <ChevronLeft className="size-5" aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => step(1)} className={`${CAP} ${CAP_PAPER} w-10 md:w-11`} aria-label="Next project">
                      <ChevronRight className="size-5" aria-hidden="true" />
                    </button>
                    <Dialog.Close className={`${CAP} ${CAP_PAPER} w-10 md:w-11`} aria-label="Close the case study">
                      <X className="size-5" aria-hidden="true" />
                    </Dialog.Close>
                  </div>
                </div>
                <div className="mt-6 grid items-start gap-8 lg:mt-9 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-12">
                  <Media key={p.id} p={p} />
                  <div>
                    <Kicker>
                      {p.group} · {p.kind}
                    </Kicker>
                    <Dialog.Title className="display mt-3 text-[clamp(2rem,4vw,3.3rem)]">{p.name}</Dialog.Title>
                    <Dialog.Description className="mt-4 leading-relaxed text-muted">{p.about}</Dialog.Description>
                    <dl className="mt-6 grid gap-3 border-t border-hair pt-5 text-sm">
                      <div className="grid grid-cols-[5.5rem_1fr] gap-3">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">{p.ojt ? "Made at" : "My role"}</dt>
                        <dd>{p.where}</dd>
                      </div>
                      {p.tech.length > 0 && (
                        <div className="grid grid-cols-[5.5rem_1fr] gap-3">
                          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">Built with</dt>
                          <dd className="flex flex-wrap gap-1.5">
                            {p.tech.map((t) => (
                              <span key={t} className="rounded-md border border-hair px-2 py-0.5 font-mono text-[11px]">
                                {t}
                              </span>
                            ))}
                          </dd>
                        </div>
                      )}
                      {p.credit && (
                        <div className="grid grid-cols-[5.5rem_1fr] gap-3">
                          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">Credit</dt>
                          <dd>{p.credit}</dd>
                        </div>
                      )}
                    </dl>
                    <div className="mt-7 flex flex-wrap gap-3">
                      {p.url && (
                        <Out href={p.url} lilac>
                          Visit the live site
                        </Out>
                      )}
                      {p.tutorial && <Out href={p.tutorial}>Watch the tutorial</Out>}
                      {p.repo && <Out href={p.repo}>Source on GitHub</Out>}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Case.Provider>
  );
}

// ---------- Two ways to look through the projects ----------

export type View = "tour" | "grid";

/** Tour (one project per screen, sliding sideways as you scroll) or Grid (all of them at once). */
export function ViewToggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  // A flat pill, not keycaps: it changes the view, it doesn't take you anywhere, so it shouldn't read as navigation.
  const side = (v: View, label: string, Icon: typeof LayoutGrid) => (
    <button
      type="button"
      aria-pressed={view === v}
      onClick={() => onChange(v)}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-200 ${view === v ? "bg-lilac text-night" : "text-muted hover:text-cream"}`}
    >
      <Icon className="size-4" aria-hidden="true" /> <span className="max-[420px]:sr-only">{label}</span>
    </button>
  );
  return (
    <div role="group" aria-label="How to show the projects" className="inline-flex shrink-0 gap-1 rounded-full border border-hair bg-night/60 p-1">
      {side("tour", "Tour", GalleryHorizontal)}
      {side("grid", "Grid", LayoutGrid)}
    </div>
  );
}

/** A project's screen in a browser window. A website's whole page rolls past while its slide is in the middle. */
function Shot({ p, lp }: { p: Project; lp: MotionValue<number> }) {
  // How tall the full-page capture is relative to its width; set once the image loads.
  const [ratio, setRatio] = useState(2.6);
  const y = useTransform(lp, [0.5, 1], ["0%", `-${Math.max(0, (1 - 0.625 / ratio) * 100)}%`]);
  return (
    <div className="rounded-xl border border-hair bg-[#111014] p-1.5 shadow-[0_30px_60px_rgb(0_0_0/0.45)]">
      <div className="flex h-5 items-center gap-1.5 px-1.5">
        <span className="size-2 rounded-full bg-white/20" />
        <span className="size-2 rounded-full bg-white/20" />
        <span className="size-2 rounded-full bg-white/20" />
      </div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-wall">
        {p.full ? (
          <motion.img
            src={p.full}
            alt=""
            loading="lazy"
            onLoad={(e) => setRatio(e.currentTarget.naturalHeight / e.currentTarget.naturalWidth)}
            style={{ y }}
            className="absolute inset-x-0 top-0 h-auto w-full"
          />
        ) : (
          <img {...shotSet(p.shot, "(min-width: 1024px) 60vw, 92vw")} alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-top" />
        )}
      </div>
    </div>
  );
}

/** One project, filling the screen: its window on one side, what it is and what I did on the other. */
function Slide({ p, i, tp, width, inert = false }: { p: Project; i: number; tp: MotionValue<number>; width: number; inert?: boolean }) {
  const open = useContext(Case);
  const n = ALL.length;
  const lp = useTransform(tp, [(i - 0.3) / (n - 1), (i + 0.3) / (n - 1)], [0, 1]);
  return (
    <li className="h-full shrink-0 overflow-hidden" style={{ width }} aria-hidden={inert || undefined}>
      <div className="wrap grid h-full min-h-0 content-center items-center gap-3.5 pb-3 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-12 md:pb-5">
        {/* On an upright screen the window is sized from the height left over, so the text always fits below it. */}
        <div className="mx-auto w-full max-md:max-w-[min(100%,44svh)]">
          <Shot p={p} lp={lp} />
        </div>
        <div className="min-w-0">
          <p className="font-mono text-[11px] tabular-nums text-dim">
            {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · {p.group}
          </p>
          <Kicker className="mt-1.5 md:mt-2">{p.kind}</Kicker>
          <h3 className="display mt-1.5 text-[clamp(1.4rem,3.3vw,3rem)] md:mt-2">{p.name}</h3>
          <p className="mt-2 line-clamp-4 text-muted max-md:line-clamp-3 max-md:text-[0.9rem] max-md:leading-snug md:mt-3 [@media(max-height:700px)]:line-clamp-2">{p.about}</p>
          {p.tech.length > 0 && (
            <ul className="mt-2.5 flex flex-wrap gap-1.5 [@media(max-height:620px)]:hidden">
              {p.tech.map((t) => (
                <li key={t} className="rounded-md border border-hair px-2 py-0.5 font-mono text-[11px] text-cream">
                  {t}
                </li>
              ))}
            </ul>
          )}
          {!inert && (
            <div className="mt-3.5 flex flex-wrap gap-2.5 md:mt-5">
              <button type="button" onClick={() => open(p.id)} className={`${CAP} ${CAP_LILAC} px-4`}>
                <Maximize2 className="size-4" aria-hidden="true" /> Case study
              </button>
              {p.url && (
                <a href={p.url} target="_blank" rel="noopener noreferrer" className={`${CAP} ${CAP_PAPER} px-4`}>
                  Live site <ArrowUpRight className="size-4" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

/**
 * The tour: what the camera arrives on when it is chosen. Every project gets the whole screen in turn, and the row
 * slides sideways as the page scrolls (`tp` runs from 0 on the first project to 1 on the last).
 */
export function ProjectsTour({ tp, width, toggle }: { tp: MotionValue<number>; width: number; toggle: ReactNode }) {
  const n = ALL.length;
  // The row doesn't glide evenly: it rests on each project for a while, then eases across to the next, so every
  // one gets a clear look (and a website's page has time to roll past). The crossing takes most of a project's
  // scroll and starts and ends slowly; a soft spring on top lets the row keep gliding after the wheel stops, so a
  // flick of the wheel is a smooth pass rather than a jump.
  const glide = useSpring(tp, { stiffness: 46, damping: 19, mass: 1 });
  const rest = (v: number) => {
    const u = v * (n - 1);
    const i = Math.floor(u);
    const t = Math.min(1, Math.max(0, (u - i - 0.16) / 0.68));
    return i + t * t * t * (t * (6 * t - 15) + 10);
  };
  const x = useTransform(glide, (v) => -rest(v) * width);
  const [at, setAt] = useState(0);
  useMotionValueEvent(glide, "change", (v) => {
    const k = Math.round(rest(v));
    if (k !== at) setAt(k);
  });
  return (
    <div className="flex h-full flex-col bg-hall pt-16 md:pt-24">
      <Head toggle={toggle} />
      <motion.ul style={{ x }} className="relative flex min-h-0 flex-1 [will-change:transform]">
        {/* Before the first project: the last two, as pictures. They fill the laptop's screen on an upright phone. */}
        <li aria-hidden="true" className="absolute right-full top-0 h-full">
          <ul className="flex h-full">
            {ALL.slice(-2).map((p, k) => (
              <Slide key={p.id} p={p} i={n - 2 + k} tp={tp} width={width} inert />
            ))}
          </ul>
        </li>
        {ALL.map((p, i) => (
          <Slide key={p.id} p={p} i={i} tp={tp} width={width} />
        ))}
      </motion.ul>
      {/* Where we are in the row. */}
      <ol className="wrap flex shrink-0 gap-1.5 pb-3 md:pb-5" aria-label={`Project ${at + 1} of ${n}`}>
        {ALL.map((p, i) => (
          <li key={p.id} className={`h-1 flex-1 rounded-full transition-colors duration-200 ${i === at ? "bg-lilac" : i < at ? "bg-lilac/40" : "bg-cream/15"}`} />
        ))}
      </ol>
    </div>
  );
}
