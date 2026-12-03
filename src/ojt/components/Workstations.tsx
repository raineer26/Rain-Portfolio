// The websites and systems, two ways. Tour: each on a workstation monitor; on wide screens the row of desks slides
// sideways as you scroll (a pinned horizontal track) and each site scrolls inside its monitor; on phones they stack.
// Grid: every project at once. Either way, a project opens in a spotlight: its screens, its video and its links.
import * as Dialog from "@radix-ui/react-dialog";
import { motion, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, GalleryHorizontal, LayoutGrid, Maximize2, Play, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { T } from "@/components/tbd";
import { isEmpty, str } from "@/content/tbd";
import { webProjects, type WebProject } from "@/content/ojt";
import { Label } from "./kit";
import { Reveal, useLayerWhile, useMediaQuery, useProgress } from "../lib/motion";
import { ojtScroller, pauseScroll } from "../lib/scroll";
import { sceneY, useSideways } from "@/lib/sideways";
import { BtnGlass } from "./Glass";
import VideoPlayer from "./Video";

type View = "tour" | "grid";
const VIEW_KEY = "ojt-works-view";
const N = webProjects.length;
const pad = (n: number) => String(n).padStart(2, "0");

/** The alt text for a project's main screen. */
const screenAlt = (p: WebProject) => (p.type === "System" ? `${p.name}: main screen (demo data)` : `${p.name} website, homepage`);

function Screen({ project, progress }: { project: WebProject; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  // How tall the full-page capture is relative to its width; set once the image loads.
  const [ratio, setRatio] = useState(2.9);
  const travel = Math.max(0, (1 - 0.625 / ratio) * 100);
  const y = useTransform(progress, [0.15, 0.85], ["0%", `-${travel}%`]);
  const moving = useLayerWhile(progress, 0.14, 0.86);
  if (!project.full || reduce) {
    return (
      <img
        src={project.screenshot}
        alt={screenAlt(project)}
        width={1600}
        height={900}
        loading="lazy"
        className="absolute inset-0 size-full object-cover object-top"
      />
    );
  }
  return (
    <motion.img
      src={project.full}
      alt={`${project.name} website, full homepage`}
      width={960}
      height={Math.round(960 * ratio)}
      loading="lazy"
      onLoad={(e) => setRatio(e.currentTarget.naturalHeight / e.currentTarget.naturalWidth)}
      style={{ y, willChange: moving }}
      className="absolute inset-x-0 top-0 h-auto w-full"
    />
  );
}

function Monitor({ project, progress }: { project: WebProject; progress: MotionValue<number> }) {
  return (
    <div>
      <div className="rounded-[14px] border border-gold/45 bg-[linear-gradient(180deg,#1b1b1e,#0d0d0f)] p-2 shadow-2xl shadow-black/60 sm:p-2.5">
        <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-panel-2">
          <Screen project={project} progress={progress} />
        </div>
      </div>
      <div aria-hidden="true" className="mx-auto h-8 w-[12%] bg-[linear-gradient(90deg,#1a1814,#3a3326,#1a1814)]" />
      <div aria-hidden="true" className="mx-auto h-2 w-[34%] rounded-t-md bg-[linear-gradient(90deg,#1a1814,#4a4130,#1a1814)]" />
    </div>
  );
}

/** Links out of a project: the live site, the tutorial, the source. */
function OutLinks({ project, className = "" }: { project: WebProject; className?: string }) {
  const tutorial = str(project.tutorial);
  return (
    <>
      {project.url && (
        <a href={project.url} target="_blank" rel="noopener noreferrer" className={`btn btn-line ${className}`}>
          <BtnGlass />
          Visit the live site <ArrowUpRight className="size-4" aria-hidden="true" />
          <span className="sr-only">: {project.name} (opens in a new tab)</span>
        </a>
      )}
      {tutorial && (
        <a href={tutorial} target="_blank" rel="noopener noreferrer" className={`btn btn-line ${className}`}>
          <BtnGlass />
          Watch the tutorial <ArrowUpRight className="size-4" aria-hidden="true" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
      {project.repo && (
        <a href={project.repo} target="_blank" rel="noopener noreferrer" className={`btn btn-line ${className}`}>
          <BtnGlass />
          Source on GitHub <ArrowUpRight className="size-4" aria-hidden="true" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </>
  );
}

function Credits({ project }: { project: WebProject }) {
  if (project.credits.length === 0) return null;
  return (
    <ul className="mt-4 grid gap-1 text-sm text-muted">
      {project.credits.map((c, j) => {
        const gh = str(c.github);
        return (
          <li key={j}>
            <span className="text-gold">{c.role}:</span> <T value={c.name} />
            {gh && (
              <>
                {" "}
                <a href={`https://github.com/${gh}`} target="_blank" rel="noopener noreferrer" className="text-dim underline-offset-4 hover:text-gold-hi hover:underline">
                  @{gh}
                </a>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Details({ project, i, onOpen }: { project: WebProject; i: number; onOpen: (i: number) => void }) {
  return (
    <div>
      <p className="font-mono text-xs tabular-nums text-dim">
        {pad(i + 1)} / {pad(N)}
      </p>
      <p className="eyebrow mt-3">
        {project.type} · {project.kind}
      </p>
      <h4 className="display mt-3 text-[clamp(2rem,3.4vw,3.2rem)]">{project.name}</h4>
      <p className="mt-4 leading-relaxed text-muted">
        <T value={project.contribution} />
      </p>
      <Credits project={project} />
      <div className="mt-7 flex flex-wrap gap-3">
        <button type="button" onClick={() => onOpen(i)} className="btn btn-gold">
          <BtnGlass gold />
          <Maximize2 className="size-4" aria-hidden="true" /> Spotlight
          <span className="sr-only">: {project.name}</span>
        </button>
        <OutLinks project={project} />
      </div>
    </div>
  );
}

/** Tour or grid: two glass buttons. */
function ViewToggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const item = (v: View, label: string, Icon: typeof LayoutGrid) => (
    <button
      type="button"
      aria-pressed={view === v}
      onClick={() => onChange(v)}
      className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-150 ${view === v ? "bg-gold-hi text-ink" : "text-muted hover:text-gold-hi"}`}
    >
      <Icon className="size-4" aria-hidden="true" /> {label}
    </button>
  );
  return (
    <div role="group" aria-label="How to show the projects" className="inline-flex rounded-full border border-line bg-black/50 p-1">
      {item("tour", "Tour", GalleryHorizontal)}
      {item("grid", "Grid", LayoutGrid)}
    </div>
  );
}

/** One slide of the wide-screen track; its screenshot scrolls while the slide is centred. */
function TrackSlide({ project, i, p, onOpen }: { project: WebProject; i: number; p: MotionValue<number>; onOpen: (i: number) => void }) {
  const step = 1 / (N - 1);
  const center = i * step;
  const progress = useTransform(p, [center - step * 0.55, center + step * 0.45], [0, 1]);
  return (
    <li className="grid w-[min(80vw,1120px)] shrink-0 grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-center gap-12">
      <Monitor project={project} progress={progress} />
      <Details project={project} i={i} onOpen={onOpen} />
    </li>
  );
}

function Track({ toggle, onOpen }: { toggle: React.ReactNode; onOpen: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [dist, setDist] = useState(0);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => setDist(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const p = useProgress(ref);
  const slideP = useTransform(p, [0.06, 0.94], [0, 1]);
  const x = useTransform(slideP, [0, 1], [0, -dist]);
  const sliding = useLayerWhile(p, 0.05, 0.95);
  // Sideways swipes move along the row: one site per finger swipe, and a trackpad swipe scrolls through them.
  useSideways(ref, () => {
    const el = ref.current;
    return el ? Array.from({ length: N }, (_, j) => sceneY(el, 0.06 + (0.88 * j) / (N - 1))) : null;
  }, ojtScroller);
  useMotionValueEvent(slideP, "change", (v) => {
    const next = Math.round(v * (N - 1));
    if (next !== active) setActive(next);
  });

  return (
    <div id="websites" ref={ref} className="relative scroll-mt-0" style={{ height: `${N * 80}svh` }}>
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden pt-16">
        <div className="container-x mb-8 flex items-end justify-between gap-6">
          <div className="flex items-center gap-5">
            <Label className="mb-0">Websites and systems</Label>
            {toggle}
          </div>
          <ol className="flex gap-2" aria-label="Projects">
            {webProjects.map((w, i) => (
              <li key={w.name}>
                <span
                  className={`block h-1 rounded-full transition-[width,background-color] duration-300 ${i === active ? "w-10 bg-gold" : "w-4 bg-white/20"}`}
                  aria-hidden="true"
                />
                <span className="sr-only">{w.name}</span>
              </li>
            ))}
          </ol>
        </div>
        <motion.ul
          ref={trackRef}
          style={{ x, willChange: sliding }}
          className="flex w-max gap-[8vw] pl-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))] pr-[12vw]"
        >
          {webProjects.map((project, i) => (
            <TrackSlide key={project.name} project={project} i={i} p={slideP} onOpen={onOpen} />
          ))}
        </motion.ul>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-[6vw] bg-linear-to-r from-ink to-transparent" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-[12vw] bg-linear-to-l from-ink via-ink/80 to-transparent" />
      </div>
    </div>
  );
}

/** Phones and tablets: a stack of workstations, each site scrolling inside its monitor as the page scrolls. */
function StackItem({ project, i, onOpen }: { project: WebProject; i: number; onOpen: (i: number) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const progress = useProgress(ref, ["start end", "end start"]);
  return (
    <li ref={ref} className="grid gap-8 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-center md:gap-10">
      <Reveal>
        <Monitor project={project} progress={progress} />
      </Reveal>
      <Details project={project} i={i} onOpen={onOpen} />
    </li>
  );
}

/** Every project at once, websites then systems; a card opens the spotlight. */
function Grid({ onOpen }: { onOpen: (i: number) => void }) {
  const groups = [
    { title: "Websites", type: "Website", cols: "lg:grid-cols-4" },
    { title: "Systems", type: "System", cols: "lg:grid-cols-3" },
  ] as const;
  return (
    <div className="mt-8 grid gap-12">
      {groups.map((g) => (
        <div key={g.type}>
          <h5 className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-dim">
            {g.title} · {webProjects.filter((p) => p.type === g.type).length}
          </h5>
          <ul className={`grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 ${g.cols}`}>
            {webProjects.map((project, i) =>
              project.type !== g.type ? null : (
                <li key={project.name}>
                  <button type="button" onClick={() => onOpen(i)} className="group block w-full text-left">
                    <span className="relative block aspect-[16/10] overflow-hidden rounded-lg border border-gold/30 bg-panel-2 shadow-xl shadow-black/50 transition-[border-color,translate] duration-300 group-hover:-translate-y-0.5 group-hover:border-gold-hi">
                      <img
                        src={project.screenshot}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      {!isEmpty(project.video) && (
                        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-gold-hi">
                          <Play className="size-3" aria-hidden="true" /> Video
                        </span>
                      )}
                    </span>
                    <span className="mt-3 block font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
                      {pad(i + 1)}
                      <span className="max-sm:hidden"> · {project.kind}</span>
                    </span>
                    <span className="mt-1 block font-display text-base font-bold leading-tight tracking-tight text-paper group-hover:text-gold-hi sm:text-xl">
                      {project.name}
                    </span>
                    <span className="mt-1.5 block text-sm leading-snug text-muted max-sm:hidden">
                      <T value={project.summary} />
                    </span>
                  </button>
                </li>
              ),
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}

type Slide = { kind: "video" } | { kind: "image"; src: string; alt: string };

/** The spotlight's picture: a website scrolls inside its frame; a system shows its video and screens to flip through. */
function Media({ project }: { project: WebProject }) {
  const video = str(project.video);
  const slides: Slide[] = [
    ...(video ? [{ kind: "video" } as const] : []),
    ...(project.gallery ?? [{ src: project.screenshot, alt: screenAlt(project) }]).map((g) => ({ kind: "image" as const, ...g })),
  ];
  const [at, setAt] = useState(0);
  const slide = slides[at] ?? slides[0]!;

  if (project.type === "Website") {
    return (
      <div>
        <div className="rounded-[14px] border border-gold/45 bg-[#111113] p-2 shadow-2xl shadow-black/60">
          <div data-lenis-prevent className="relative aspect-[16/10] overflow-y-auto overscroll-contain rounded-md bg-panel-2 [scrollbar-color:var(--color-gold)_transparent]">
            <img src={project.full ?? project.screenshot} alt={`${project.name} website, full homepage`} className="block h-auto w-full" />
          </div>
        </div>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-dim">Scroll inside the screen to see the whole page</p>
      </div>
    );
  }

  return (
    <div>
      <div className="rounded-[14px] border border-gold/45 bg-[#111113] p-2 shadow-2xl shadow-black/60">
        <div className="relative aspect-video overflow-hidden rounded-md bg-black">
          {slide.kind === "video" ? (
            <VideoPlayer
              key={video}
              video={video}
              title={`${project.name} ad`}
              poster={<img src={project.screenshot} alt="" className="absolute inset-0 size-full object-cover object-top opacity-55" />}
            />
          ) : (
            <img src={slide.src} alt={slide.alt} className="absolute inset-0 size-full object-contain" />
          )}
        </div>
      </div>
      {slides.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Screens">
          {slides.map((s, j) => (
            <li key={j} className="shrink-0">
              <button
                type="button"
                aria-pressed={j === at}
                aria-label={s.kind === "video" ? "The ad" : s.alt}
                onClick={() => setAt(j)}
                className={`relative block h-12 w-20 overflow-hidden rounded-md border transition-colors duration-150 sm:h-14 sm:w-24 ${j === at ? "border-gold-hi" : "border-line hover:border-gold"}`}
              >
                <img src={s.kind === "video" ? project.screenshot : s.src} alt="" loading="lazy" className="size-full bg-black object-cover object-top" />
                {s.kind === "video" && (
                  <span className="absolute inset-0 grid place-items-center bg-black/55 text-gold-hi">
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

/** One project, full screen: its screens and video, what I did, credits and links. ← and → step through them all. */
function Spotlight({ at, onChange }: { at: number | null; onChange: (i: number | null) => void }) {
  const open = at !== null;
  const project = at !== null ? webProjects[at] : undefined;
  const step = (d: number) => at !== null && onChange((at + d + N) % N);

  useEffect(() => {
    pauseScroll(open);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onChange(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink" />
        <Dialog.Content
          data-lenis-prevent
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]"
        >
          {project && at !== null && (
            <div className="container-x">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                  <span className="text-gold">Spotlight</span> · {pad(at + 1)} / {pad(N)}
                </p>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => step(-1)} className="btn btn-line size-11 p-0" aria-label="Previous project">
                    <BtnGlass />
                    <ChevronLeft className="size-5" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => step(1)} className="btn btn-line size-11 p-0" aria-label="Next project">
                    <BtnGlass />
                    <ChevronRight className="size-5" aria-hidden="true" />
                  </button>
                  <Dialog.Close className="btn btn-line size-11 p-0" aria-label="Close the spotlight">
                    <BtnGlass />
                    <X className="size-5" aria-hidden="true" />
                  </Dialog.Close>
                </div>
              </div>
              <div className="mt-6 grid items-start gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-12">
                <Media key={project.name} project={project} />
                <div>
                  <p className="eyebrow">
                    {project.type} · {project.kind}
                  </p>
                  <Dialog.Title className="display mt-3 text-[clamp(2rem,4vw,3.4rem)]">{project.name}</Dialog.Title>
                  <Dialog.Description className="mt-4 leading-relaxed text-muted">
                    <T value={project.contribution} />
                  </Dialog.Description>
                  <Credits project={project} />
                  <div className="mt-7 flex flex-wrap gap-3">
                    <OutLinks project={project} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** The visitor's last choice of view, if any (kept in this browser only). */
function savedView(): View | null {
  try {
    const v = localStorage.getItem(VIEW_KEY);
    return v === "tour" || v === "grid" ? v : null;
  } catch {
    return null;
  }
}

export default function Workstations() {
  const wide = useMediaQuery("(min-width: 1024px)");
  const reduce = useReducedMotion();
  // The tour is the showpiece on wide screens; on phones, where it's one long stack, the grid comes first.
  const [chosen, setChosen] = useState<View | null>(savedView);
  const view: View = chosen ?? (wide ? "tour" : "grid");
  const [spot, setSpot] = useState<number | null>(null);

  const change = (v: View) => {
    if (v === view) return;
    setChosen(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* private mode: the choice just isn't remembered */
    }
    // The section changes height a lot: keep its top in view.
    requestAnimationFrame(() => document.getElementById("websites")?.scrollIntoView({ behavior: "instant", block: "start" }));
  };
  const toggle = <ViewToggle view={view} onChange={change} />;

  return (
    <>
      {view === "tour" && wide && !reduce ? (
        <Track toggle={toggle} onOpen={setSpot} />
      ) : (
        <div id="websites" className="container-x scroll-mt-20 py-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Label className="mb-0">Websites and systems</Label>
            {toggle}
          </div>
          {view === "grid" ? (
            <Grid onOpen={setSpot} />
          ) : (
            <ol className="mt-8 grid gap-20">
              {webProjects.map((project, i) => (
                <StackItem key={project.name} project={project} i={i} onOpen={setSpot} />
              ))}
            </ol>
          )}
        </div>
      )}
      <Spotlight at={spot} onChange={setSpot} />
    </>
  );
}
