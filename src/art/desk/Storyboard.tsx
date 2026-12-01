// From storyboard to screen. The twelve pencil pages play like a flipbook as you scroll (the section holds still for
// a short stretch while they do), and the finished animated short is one key away, loaded from YouTube only when
// played.
import { useMotionValueEvent, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { animation, byRoom } from "../catalog";
import { Picture } from "../components/Art";
import { useLightbox } from "../components/Lightbox";
import { useProgress } from "../lib/motion";
import { CAP, CAP_LILAC, CAP_PAPER, Kicker } from "./kit";

const pages = byRoom("story").filter((w) => w.id.startsWith("storyboard-"));
const N = pages.length;

export default function Storyboard() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useProgress(ref);
  const reduce = useReducedMotion();
  const open = useLightbox();
  const [mode, setMode] = useState<"pages" | "film">("pages");
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rolling, setRolling] = useState(false);
  // The scroll turns the pages (unless the flipbook is playing by itself).
  useMotionValueEvent(p, "change", (v) => {
    if (mode !== "pages" || rolling) return;
    const next = Math.min(N - 1, Math.max(0, Math.floor(((v - 0.08) / 0.84) * N)));
    if (next !== at) setAt(next);
  });
  // "Play" runs through the pages at a storyboard's pace, then stops on the last one.
  useEffect(() => {
    if (!rolling) return;
    const t = window.setInterval(() => setAt((i) => (i >= N - 1 ? (setRolling(false), i) : i + 1)), 850);
    return () => window.clearInterval(t);
  }, [rolling]);
  const pinned = mode === "pages" && !reduce;

  return (
    <div id="storyboard" ref={ref} className="relative scroll-mt-0 bg-hall" style={{ height: pinned ? "230svh" : "auto" }}>
      <section className={`${pinned ? "sticky top-0 h-svh" : "py-20"} flex flex-col justify-center overflow-hidden`}>
        <div className="wrap grid items-center gap-7 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-12">
          <div>
            <Kicker>Storyboard and animation</Kicker>
            <h2 className="display mt-3 text-[clamp(1.9rem,4.4vw,3.6rem)]">
              From pencil <span className="serif-i text-lilac-hi">to screen</span>
            </h2>
            <p className="mt-3 max-w-md text-muted max-lg:text-[0.95rem]">{animation.note} Scroll to flip through the storyboard, or watch the finished film.</p>
            <div className="mt-5 flex flex-wrap gap-2.5" role="group" aria-label="What to show">
              <button type="button" aria-pressed={mode === "pages"} onClick={() => setMode("pages")} className={`${CAP} ${mode === "pages" ? CAP_LILAC : CAP_PAPER} px-4`}>
                The storyboard
              </button>
              <button
                type="button"
                aria-pressed={mode === "film"}
                onClick={() => {
                  setRolling(false);
                  setMode("film");
                }}
                className={`${CAP} ${mode === "film" ? CAP_LILAC : CAP_PAPER} px-4`}
              >
                <Play className="size-3.5" aria-hidden="true" /> The film
              </button>
            </div>
          </div>

          <div>
            {/* The screen: a sheet of storyboard paper, or the film. */}
            <div className="relative aspect-[3/2] overflow-hidden rounded-lg border border-hair bg-[#e9e4d8] shadow-[0_30px_60px_rgb(0_0_0/0.4)] max-lg:max-h-[42svh] max-lg:w-full">
              {mode === "film" ? (
                playing ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${animation.youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                    title="The animated short"
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    className="absolute inset-0 size-full border-0 bg-black"
                  />
                ) : (
                  <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 block size-full" aria-label="Play the animated short">
                    <Picture src={pages[0]!.src} alt="" sizes="(min-width: 1024px) 52vw, 92vw" className="absolute inset-0 size-full object-cover opacity-45" />
                    <span className="absolute inset-0 bg-black/45" />
                    <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-lilac text-night transition-transform duration-200 group-hover:scale-110">
                      <Play className="ml-1 size-7" aria-hidden="true" />
                    </span>
                  </button>
                )
              ) : (
                <button type="button" onClick={() => open(pages, at)} className="absolute inset-0 block size-full" aria-label={`Storyboard page ${at + 1} of ${N}: look closer`}>
                  {/* Only the pages around the current one are in the page, so a flip never waits on a download. */}
                  {pages.map((pg, i) =>
                    Math.abs(i - at) <= 1 ? (
                      <Picture
                        key={pg.id}
                        src={pg.src}
                        alt=""
                        eager
                        sizes="(min-width: 1024px) 52vw, 92vw"
                        className={`absolute inset-0 size-full object-contain transition-opacity duration-150 ${i === at ? "opacity-100" : "opacity-0"}`}
                      />
                    ) : null,
                  )}
                </button>
              )}
            </div>
            {mode === "pages" && (
              <div className="mt-4 flex items-center gap-3">
                <button type="button" onClick={() => (rolling ? setRolling(false) : (at >= N - 1 && setAt(0), setRolling(true)))} className={`${CAP} ${CAP_PAPER} w-10 shrink-0 md:w-11`} aria-label={rolling ? "Pause the flipbook" : "Play the flipbook"}>
                  {rolling ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
                </button>
                {/* The film strip: one frame per page. */}
                <ol className="flex flex-1 gap-1" aria-label="Storyboard pages">
                  {pages.map((pg, i) => (
                    <li key={pg.id} className="flex-1">
                      <button
                        type="button"
                        onClick={() => {
                          setRolling(false);
                          setAt(i);
                        }}
                        aria-label={`Page ${i + 1}`}
                        aria-current={i === at}
                        className="flex h-9 w-full items-center"
                      >
                        <span className={`block h-1.5 w-full rounded-full transition-colors duration-150 ${i === at ? "bg-lilac" : i < at ? "bg-lilac/40" : "bg-cream/15"}`} />
                      </button>
                    </li>
                  ))}
                </ol>
                <p className="w-14 shrink-0 text-right font-mono text-[11px] tabular-nums text-dim">
                  {String(at + 1).padStart(2, "0")} / {N}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
