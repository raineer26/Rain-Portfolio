// Floor 04 · Screens & Scenes: sample OJT works. A screening room for the demo reel, the websites on workstation monitors,
// "now showing" posters for the ads, the QA log and the design-feedback board.
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Play } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { T } from "@/components/tbd";
import { isEmpty, str, type Text } from "@/content/tbd";
import { profile } from "@/content/profile";
import { ads, demoReel, feedbackNotes, qaLog, type Ad } from "@/content/ojt";
import { FloorHeader, Label } from "./kit";
import Workstations from "./Workstations";
import { Reveal } from "../lib/motion";

/** The YouTube video id from any kind of link (share, watch, Shorts, embed), or "" if it isn't a YouTube link. */
function youtubeId(url: string) {
  return url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:shorts\/|embed\/|live\/|watch\?(?:.*&)?v=))([\w-]{11})/)?.[1] ?? "";
}

/** The Instagram post id from a reel or post link (share-tracking parameters are ignored), or "". */
function instagramId(url: string) {
  return url.match(/instagram\.com\/(?:reels?|p|tv)\/([\w-]+)/)?.[1] ?? "";
}

/**
 * A video behind its poster: nothing loads from YouTube or Instagram (or downloads) until play is pressed, so the
 * page stays light. YouTube plays in privacy-enhanced mode (youtube-nocookie.com).
 */
function VideoPlayer({ video, title, poster }: { video: string; title: string; poster: ReactNode }) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(video);
  const ig = instagramId(video);
  if (!playing) {
    return (
      <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 block size-full text-left" aria-label={`Play ${title}`}>
        {poster}
        <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold-hi text-ink shadow-[0_0_40px_rgb(241_220_154/0.45)] transition-transform duration-200 group-hover:scale-110">
          <Play className="ml-1 size-7" aria-hidden="true" />
        </span>
      </button>
    );
  }
  if (id) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="absolute inset-0 size-full border-0 bg-black"
      />
    );
  }
  if (ig) {
    // The company's own post. Instagram's embed has no autoplay, so it opens ready to play.
    return (
      <iframe
        src={`https://www.instagram.com/reel/${ig}/embed/`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="absolute inset-0 size-full border-0 bg-white"
      />
    );
  }
  return <video src={video} controls autoPlay playsInline className="absolute inset-0 size-full bg-black" aria-label={title} />;
}

/** The demo reel on a cinema screen framed by marquee bulbs. Until the reel exists it shows a title card. */
function ScreeningRoom() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const bulbs = Array.from({ length: 18 });
  const video = str(demoReel.video);
  return (
    <div ref={ref} id="reel" data-paused={!inView} className="mx-auto max-w-[48rem] scroll-mt-24">
      <Label>Demo reel</Label>
      <div className="relative rounded-xl border border-gold/50 bg-[#0d0d0e] p-4 sm:p-6">
        <div aria-hidden="true" className="absolute inset-x-6 top-2 flex justify-between">
          {bulbs.map((_, i) => (
            <span key={i} className="bulb size-1.5 rounded-full bg-gold-hi shadow-[0_0_8px_#f1dc9a]" style={{ animationDelay: `${(i % 3) * 0.4}s` }} />
          ))}
        </div>
        <div aria-hidden="true" className="absolute inset-x-6 bottom-2 flex justify-between">
          {bulbs.map((_, i) => (
            <span key={i} className="bulb size-1.5 rounded-full bg-gold-hi shadow-[0_0_8px_#f1dc9a]" style={{ animationDelay: `${((i + 1) % 3) * 0.4}s` }} />
          ))}
        </div>
        <div className="relative aspect-video overflow-hidden rounded-md bg-black">
          {video ? (
            <VideoPlayer video={video} title={`${demoReel.title} (demo reel)`} poster={<ReelCard />} />
          ) : (
            <ReelCard />
          )}
        </div>
      </div>
    </div>
  );
}

/** The demo reel's title card: on screen until the reel exists, then its poster. */
function ReelCard() {
  return (
            <div className="absolute inset-0">
              <div className="absolute inset-0 grid grid-cols-3 opacity-20">
                {["/ojt/web-luxe-prime.webp", "/ojt/web-dynamic-tree.webp", "/ojt/web-swift-clear.webp"].map((src) => (
                  <img key={src} src={src} alt="" loading="lazy" className="size-full object-cover" />
                ))}
              </div>
              <div className="absolute inset-0 bg-[radial-gradient(70%_70%_at_50%_50%,rgb(9_9_10/0.7),#09090a)]" />
              <div className="relative flex h-full flex-col items-center justify-center p-6 text-center">
                <p className="eyebrow text-[10px] sm:text-xs">Now showing · {str(demoReel.runtime)}</p>
                <p className="display mt-3 text-[clamp(2.2rem,7vw,5.5rem)]">
                  {demoReel.title.split(" ")[0]} <span className="accent font-normal">{demoReel.title.split(" ").slice(1).join(" ")}</span>
                </p>
                <p className="mt-3 max-w-md text-sm text-muted sm:text-base">The websites, the ads and the work in between, cut into one reel.</p>
              </div>
            </div>
  );
}

const POSTER_STYLES = [
  { bg: "bg-[radial-gradient(80%_60%_at_50%_30%,#3a2f17,#0b0b0c_70%)]", ink: "text-paper", accent: "text-gold-hi", rule: "bg-gold" },
  { bg: "bg-[linear-gradient(170deg,#c9a14a,#8a6420)]", ink: "text-ink", accent: "text-ink", rule: "bg-ink" },
  { bg: "bg-[linear-gradient(170deg,#f6f3ec,#d9d2c1)]", ink: "text-ink", accent: "text-gold-lo", rule: "bg-gold-lo" },
  { bg: "bg-[radial-gradient(90%_70%_at_50%_100%,#2a2418,#0b0b0c_70%)]", ink: "text-paper", accent: "text-gold-hi", rule: "bg-gold-hi" },
];

/** A marketing ad's poster, as a compact program card: pressing it puts the ad on the screen. */
function Poster({ ad, i, onScreen, onShow }: { ad: Ad; i: number; onScreen: boolean; onShow: () => void }) {
  const s = POSTER_STYLES[i % POSTER_STYLES.length]!;
  return (
    <li className="group">
      <button
        type="button"
        onClick={onShow}
        aria-pressed={onScreen}
        aria-label={`Put ${ad.title} on the screen`}
        className={`relative flex aspect-[4/5] w-full flex-col overflow-clip rounded-lg border p-4 text-left shadow-xl shadow-black/50 transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-1 sm:p-5 ${onScreen ? "border-gold-hi shadow-[0_0_30px_rgb(241_220_154/0.22)]" : "border-gold/40"} ${s.bg} ${s.ink}`}
      >
        {/* A sheen that sweeps across on hover. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(105deg,transparent_35%,rgb(255_255_255/0.18)_50%,transparent_65%)] transition-transform duration-700 group-hover:translate-x-full" />
        <span className={`font-serif text-base italic leading-snug ${s.accent}`}>as the {ad.roles.join(" & ").toLowerCase()}</span>
        <span className="mt-auto block font-display text-[clamp(1.35rem,2.1vw,2.1rem)] font-extrabold uppercase leading-[0.88] tracking-tight [font-stretch:75%]">
          {ad.title}
        </span>
        <span className="mt-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="opacity-70">
            <T value={ad.runtime} />
          </span>
          {str(ad.video) && !onScreen && <span className="rounded-full border border-current px-1.5 py-px text-[9px] font-semibold">▶ Watch</span>}
          {onScreen && <span className="rounded-full bg-gold-hi px-1.5 py-px text-[9px] font-semibold text-ink">On screen</span>}
        </span>
      </button>
    </li>
  );
}

/**
 * The ads' own little cinema, shaped for reels: a portrait (9:16) screen the chosen ad is projected onto, beam and all.
 * Until an ad's video link is in src/content/ojt.ts, the screen shows its full poster: title, logline and credits.
 * The beam is one gradient whose opacity flickers (no repainting), and it stops while off-screen.
 */
function Projection({ ad, i }: { ad: Ad; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const video = str(ad.video);
  return (
    <div ref={ref} id="ads-screen" data-paused={!inView} className="relative mx-auto w-full max-w-[19rem] scroll-mt-28 pt-14 lg:max-w-[20rem]">
      <span aria-hidden="true" className="absolute left-1/2 top-0 size-2.5 -translate-x-1/2 rounded-full bg-gold-hi shadow-[0_0_22px_7px_rgb(241_220_154/0.5)]" />
      <div className="relative aspect-[9/16] overflow-hidden rounded-[10px] border border-white/10 bg-black shadow-[0_40px_90px_-30px_rgb(0_0_0/0.9)]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={ad.title}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: reduce ? 1 : [0, 1, 0.5, 1] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, times: [0, 0.35, 0.55, 1] }}
            className="absolute inset-0"
          >
            {video ? (
              <VideoPlayer video={video} title={ad.title} poster={<AdCard ad={ad} i={i} />} />
            ) : (
              <AdCard ad={ad} i={i} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {/* The projector's beam, from the lens down onto the screen, fading out before the picture's lower half. */}
      <span
        aria-hidden="true"
        className="beam pointer-events-none absolute -inset-x-[30%] top-1 bottom-[45%] bg-[conic-gradient(from_160deg_at_50%_0%,transparent_0deg,rgb(241_220_154/0.1)_10deg,rgb(241_220_154/0.17)_20deg,rgb(241_220_154/0.1)_30deg,transparent_40deg)] [mask-image:linear-gradient(180deg,#000_35%,transparent)]"
      />
    </div>
  );
}

/** An ad's full poster on the screen: title, logline and credits. */
function AdCard({ ad, i }: { ad: Ad; i: number }) {
  const s = POSTER_STYLES[i % POSTER_STYLES.length]!;
  return (
              <div className={`absolute inset-0 flex h-full flex-col p-6 ${s.bg} ${s.ink}`}>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-75">
                  Now projecting · <T value={ad.runtime} />
                </p>
                <div className="mt-auto">
                  <p className={`font-serif text-lg italic ${s.accent}`}>
                    {profile.name} as the {ad.roles.join(" & ").toLowerCase()}
                  </p>
                  <h5 className="mt-2 font-display text-[clamp(2.4rem,9vw,3.4rem)] font-extrabold uppercase leading-[0.86] tracking-tight [font-stretch:75%]">
                    {ad.title}
                  </h5>
                  <span className={`mt-4 block h-px w-12 ${s.rule}`} />
                  <p className="mt-3 text-sm leading-snug opacity-85">
                    <T value={ad.logline} />
                  </p>
                  <p className="mt-4 font-mono text-[10px] uppercase leading-relaxed tracking-[0.12em] opacity-70">
                    <T value={ad.cast} />
                    {ad.credits
                      .filter((c) => !isEmpty(c.name))
                      .map((c) => ` · ${c.role} ${str(c.name)}`)
                      .join("")}
                  </p>
                </div>
              </div>
  );
}

/** "Now showing": the portrait screen, and the four ad posters that choose what's on it. */
function NowShowing() {
  const [picked, setPicked] = useState(0);
  const ad = ads[picked];
  const show = (i: number) => {
    setPicked(i);
    // On a phone the posters sit below the screen: bring the screen back into view to watch.
    const screen = document.getElementById("ads-screen");
    const r = screen?.getBoundingClientRect();
    if (screen && r && (r.top < 0 || r.bottom > innerHeight)) {
      const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
      screen.scrollIntoView({ behavior: instant ? "instant" : "smooth", block: "start" });
    }
  };
  return (
    // overflow-x-clip: the projector beam spreads wider than a phone screen and must not widen the page.
    <div id="ads" className="scroll-mt-24 overflow-x-clip">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <Label className="mb-3">Marketing ads</Label>
          <h4 className="display text-[clamp(2rem,4.4vw,3.6rem)]">
            Now <span className="accent font-normal">showing</span>
          </h4>
        </div>
        <p className="max-w-sm text-muted">
          I acted in four reels for the virtual office and wrote the script for one. A co-intern edited them. Pick a poster to put it on the screen.
        </p>
      </div>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-14">
        {ad && <Projection ad={ad} i={picked} />}
        <ul className="grid grid-cols-2 gap-4 sm:gap-5 lg:pt-14">
          {ads.map((a, i) => (
            <Poster key={a.title} ad={a} i={i} onScreen={i === picked} onShow={() => show(i)} />
          ))}
        </ul>
      </div>
    </div>
  );
}

function QaRow({ row, i }: { row: (typeof qaLog)[number]; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduce = useReducedMotion();
  // Each bug flips from Open to Fixed in turn, like a test run finishing.
  const [fixed, setFixed] = useState(false);
  useEffect(() => {
    if (!inView) return;
    const t = window.setTimeout(() => setFixed(true), 350 + i * 160);
    return () => window.clearTimeout(t);
  }, [inView, i]);
  const done = reduce || fixed;
  return (
    <li ref={ref} className="grid grid-cols-[2.6rem_minmax(0,1fr)] gap-x-3 gap-y-1 border-b border-white/5 px-4 py-3.5 sm:grid-cols-[2.6rem_minmax(0,1fr)_10rem_6.5rem] sm:items-center">
      <span className="text-dim">#{String(i + 1).padStart(2, "0")}</span>
      <span className="text-paper">
        <T value={row.issue} />
      </span>
      <span className="col-start-2 text-dim sm:col-start-auto">{row.where}</span>
      <span className="col-start-2 sm:col-start-auto sm:text-right">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] uppercase tracking-[0.12em] transition-colors duration-300 ${
            done ? "bg-gold/20 text-gold-hi" : "bg-white/5 text-dim"
          }`}
        >
          {done ? `✓ ${row.status}` : "Open"}
        </span>
      </span>
    </li>
  );
}

function QaLog() {
  return (
    <div id="qa" className="scroll-mt-24">
      <Label>Quality assurance</Label>
      <div className="overflow-hidden rounded-xl border border-line bg-[#0c0c0d] font-mono text-[13px] shadow-2xl shadow-black/50">
        <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-white/15" />
          <span aria-hidden="true" className="size-2.5 rounded-full bg-white/15" />
          <span aria-hidden="true" className="size-2.5 rounded-full bg-gold/70" />
          <span className="ml-3 text-dim">qa-log · bugs I found and checked after the fix</span>
        </div>
        <ol>
          {qaLog.map((row, i) => (
            <QaRow key={i} row={row} i={i} />
          ))}
        </ol>
      </div>
    </div>
  );
}

function Note({ kind, note, i }: { kind: string; note: Text; i: number }) {
  const reduce = useReducedMotion();
  const tilt = [-2.5, 1.8, -1.2, 2.4, -1.8][i % 5] ?? 0;
  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: -40, rotate: tilt * 3 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      whileHover={reduce ? undefined : { rotate: 0, y: -4 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ type: "spring", bounce: 0.2, visualDuration: 0.6, delay: reduce ? 0 : i * 0.08 }}
      className="relative rounded-sm bg-[#f3ead2] p-5 pt-7 text-ink shadow-lg shadow-black/40"
    >
      <span aria-hidden="true" className="absolute left-1/2 top-2 size-3 -translate-x-1/2 rounded-full bg-gold-lo shadow" />
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6f4f17]">{kind}</p>
      <p className="mt-2 font-serif text-xl italic leading-snug">
        <T value={note} />
      </p>
    </motion.li>
  );
}

function FeedbackBoard() {
  return (
    <div id="feedback" className="scroll-mt-24 rounded-xl border border-line bg-[linear-gradient(180deg,#1b1915,#131210)] p-6 sm:p-10">
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <Label className="mb-3">Design feedback</Label>
          <h4 className="display text-[clamp(1.9rem,3.6vw,3rem)]">
            The second <span className="accent font-normal">opinion</span>
          </h4>
        </div>
        <p className="max-w-sm text-muted">The team asked me to look over pubmats and video edits before they went out. A few notes I left:</p>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {feedbackNotes.map((n, i) => (
          <Note key={i} kind={n.kind} note={n.note} i={i} />
        ))}
      </ul>
    </div>
  );
}

const FLOOR_PARTS = [
  ["reel", "Demo reel"],
  ["websites", "Websites"],
  ["ads", "Reels"],
  ["qa", "QA log"],
  ["feedback", "Feedback"],
] as const;

export default function Works() {
  return (
    <section id="works" aria-labelledby="works-title" className="relative bg-ink py-20 md:py-24">
      <div className="container-x">
        <FloorHeader
          id="works"
          n="04"
          place="Screens & Scenes"
          title="OJT"
          accent="works"
          intro="What I made during the OJT, what I personally did on each piece, and who I made it with."
        />
        {/* Floor 04 is long: jump straight to any part of it. One swipeable row on phones. */}
        <nav aria-label="On this floor" className="-mx-6 mb-10 flex gap-2 overflow-x-auto px-6 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {FLOOR_PARTS.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-line px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted no-underline transition-colors duration-150 hover:border-gold hover:text-gold-hi sm:min-h-9"
            >
              {label}
            </a>
          ))}
        </nav>
        <Reveal>
          <ScreeningRoom />
        </Reveal>
      </div>

      <div className="mt-16 lg:mt-8">
        <Workstations />
      </div>

      <div className="container-x mt-20 grid gap-28 lg:mt-12">
        <NowShowing />

        <QaLog />
        <FeedbackBoard />
      </div>
    </section>
  );
}
