// Floor 04 Ã‚Â· Screens & Scenes: sample OJT works. A screening room for the demo reel, the websites on workstation monitors,
// "now showing" posters for the ads, the QA log and the design-feedback board.
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Play, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { T } from "@/components/tbd";
import { isEmpty, str, type Text } from "@/content/tbd";
import { profile } from "@/content/profile";
import { ads, demoReel, feedbackNotes, qaLog, type Ad } from "@/content/ojt";
import { FloorHeader, Label } from "./kit";
import Workstations from "./Workstations";
import VideoPlayer, { videoHost } from "./Video";
import { Reveal } from "../lib/motion";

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
        <div className="relative aspect-video overflow-hidden rounded-md bg-black">{video ? <ReelPlayer video={video} /> : <ReelCard />}</div>
      </div>
    </div>
  );
}

/**
 * The reel plays by itself, muted, once most of the screen is in view, and pauses when it leaves (browsers only allow
 * sound after a tap, so a button turns it on). Nothing downloads before that, and it streams: 1080p on a computer,
 * 720p on a phone. With reduced motion, or when the visitor's browser asks to save data, it waits for play instead.
 */
function ReelPlayer({ video }: { video: string }) {
  const box = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLVideoElement>(null);
  const inView = useInView(box, { amount: 0.6 });
  const reduce = useReducedMotion();
  const [file] = useState(() => (window.matchMedia("(max-width: 900px)").matches ? video.replace(/\.mp4$/, "-720.mp4") : video));
  const [auto] = useState(() => !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const [go, setGo] = useState(false);
  const [muted, setMuted] = useState(true);
  // Paused or watched to the end by the visitor: it is left alone until they press play again.
  const held = useRef(false);
  const ours = useRef(false);

  useEffect(() => {
    const v = el.current;
    if (!v) return;
    // Only scrolling in and out starts and stops it; whether it is muted stays the visitor's choice.
    if (inView && auto && !reduce && !held.current) {
      setGo(true);
      v.play().catch(() => {
        // Sound was turned on but the browser won't start it with sound by itself: muted, then.
        v.muted = true;
        v.play().catch(() => {});
      });
    } else if (!v.paused) {
      ours.current = true;
      v.pause();
    }
  }, [inView, auto, reduce]);

  const play = () => {
    const v = el.current;
    if (!v) return;
    held.current = false;
    setGo(true);
    // A tap or click: sound is allowed.
    v.muted = false;
    setMuted(false);
    v.play().catch(() => {});
  };
  const sound = () => {
    const v = el.current;
    if (!v) return;
    v.muted = false;
    setMuted(false);
  };

  return (
    <div ref={box} className="absolute inset-0">
      <video
        ref={el}
        src={file}
        muted
        playsInline
        controls={go}
        preload="none"
        aria-label={`${demoReel.title} (demo reel)`}
        className="absolute inset-0 size-full bg-black"
        onPlay={() => (held.current = false)}
        onPause={() => {
          // The browser pauses it by itself in a hidden tab; only a pause the visitor makes holds it.
          if (!ours.current && document.visibilityState === "visible") held.current = true;
          ours.current = false;
        }}
        onEnded={() => (held.current = true)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
      />
      {!go && (
        <button type="button" onClick={play} className="group absolute inset-0 block size-full text-left" aria-label={`Play ${demoReel.title} (demo reel)`}>
          <ReelCard />
          <span className="absolute left-1/2 top-[72%] grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold-hi text-ink shadow-[0_0_40px_rgb(241_220_154/0.45)] transition-transform duration-200 group-hover:scale-110 sm:size-16">
            <Play className="ml-1 size-6 sm:size-7" aria-hidden="true" />
          </span>
        </button>
      )}
      {go && muted && (
        <button
          type="button"
          onClick={sound}
          className="absolute left-1/2 top-3 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/70 px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-hi ring-1 ring-gold/50 backdrop-blur-sm transition-colors hover:bg-black/90 sm:text-xs"
        >
          <VolumeX className="size-4" aria-hidden="true" /> Sound on
        </button>
      )}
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
                <p className="eyebrow text-[10px] sm:text-xs">Now showing Ã‚Â· {str(demoReel.runtime)}</p>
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
  const thumb = ad.thumb;
  const video = str(ad.video);
  const soon = !video && ad.premieres;
  return (
    <li className="group">
      <button
        type="button"
        onClick={onShow}
        aria-pressed={onScreen}
        aria-label={`Put ${ad.title} on the screen`}
        className={`relative flex aspect-[4/5] w-full flex-col overflow-clip rounded-lg border p-4 text-left shadow-xl shadow-black/50 transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-1 sm:p-5 ${onScreen ? "border-gold-hi shadow-[0_0_30px_rgb(241_220_154/0.22)]" : "border-gold/40"} ${thumb ? "bg-black text-paper" : `${s.bg} ${s.ink}`}`}
      >
        {thumb && (
          <>
            <img src={thumb} alt="" loading="lazy" decoding="async" style={{ objectPosition: ad.thumbAt }} className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.55),transparent_30%,transparent_45%,rgb(0_0_0/0.85))]" />
          </>
        )}
        {/* A sheen that sweeps across on hover. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(105deg,transparent_35%,rgb(255_255_255/0.18)_50%,transparent_65%)] transition-transform duration-700 group-hover:translate-x-full" />
        <span className={`relative font-serif text-base italic leading-snug ${thumb ? "pr-10 text-gold-hi" : s.accent}`}>as the {ad.roles.join(" & ").toLowerCase()}</span>
        {/* The play badge: it's a video, at a glance. */}
        {video && (
          <span
            aria-hidden="true"
            className={`absolute grid place-items-center rounded-full border transition-transform duration-300 group-hover:scale-110 ${thumb ? "right-3 top-3 size-9 sm:right-4 sm:top-4" : "left-1/2 top-1/2 size-11 -translate-x-1/2 -translate-y-1/2"} ${onScreen ? "border-gold-hi bg-gold-hi text-ink" : "border-current bg-black/25"}`}
          >
            <Play className="ml-0.5 size-4.5" />
          </span>
        )}
        {/* Not aired yet: a "coming soon" stamp, like the one-sheets in a cinema lobby. */}
        {soon && (
          <span className="relative my-auto flex -rotate-6 flex-col items-center self-center whitespace-nowrap rounded-md border-2 border-current px-2.5 py-1.5 text-center font-mono uppercase sm:px-3 sm:py-2">
            <span className="text-[10px] font-semibold tracking-[0.18em] sm:text-[11px] sm:tracking-[0.2em]">Coming soon</span>
            <span className="mt-0.5 text-[9px] tracking-[0.14em] opacity-75 sm:mt-1">
              <span className="max-sm:hidden">Posts {ad.premieres!.day}, </span>
              {ad.premieres!.date}
            </span>
          </span>
        )}
        <span className={`relative block font-display ${soon ? "" : "mt-auto"} text-[clamp(1.35rem,2.1vw,2.1rem)] font-extrabold uppercase leading-[0.88] tracking-tight [font-stretch:75%]`}>
          {ad.title}
        </span>
        <span className="relative mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="whitespace-nowrap opacity-70">
            {soon ? (
              "In the edit"
            ) : (
              <>
                {video ? "Reel Ã‚Â· " : ""}
                <T value={ad.runtime} />
              </>
            )}
          </span>
          {onScreen && <span className="rounded-full bg-gold-hi px-1.5 py-px text-[9px] font-semibold text-ink">On screen</span>}
        </span>
      </button>
    </li>
  );
}

/**
 * The ads play in a reel frame: a phone drawn in the site's black and gold, with the video's 9:16 screen between a
 * thin top bar and a credits bar, lit by the projector above. The video itself loads only when play is pressed.
 * Until an ad's video link is in src/content/ojt.ts, the screen shows its full poster: title, logline and credits.
 * The beam is one gradient whose opacity flickers (no repainting), and it stops while off-screen.
 */
function Projection({ ad, i }: { ad: Ad; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const video = str(ad.video);
  const host = videoHost(video);
  return (
    <div ref={ref} id="ads-screen" data-paused={!inView} className="relative mx-auto w-full max-w-[19rem] scroll-mt-28 pt-14 lg:max-w-[20rem]">
      <span aria-hidden="true" className="absolute left-1/2 top-0 size-2.5 -translate-x-1/2 rounded-full bg-gold-hi shadow-[0_0_22px_7px_rgb(241_220_154/0.5)]" />
      {/* The phone: a gold hairline bezel around a black screen. */}
      <div className="relative rounded-[2.1rem] border border-gold/45 bg-[#0b0b0c] p-[7px] shadow-[0_40px_90px_-30px_rgb(0_0_0/0.9)]">
        <div className="overflow-hidden rounded-[1.65rem] bg-black">
          <div className="relative flex h-9 items-center justify-between px-4 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/75">
            <span>Reels</span>
            {/* The camera cut-out. */}
            <span aria-hidden="true" className="absolute left-1/2 top-2 h-[18px] w-[4.5rem] -translate-x-1/2 rounded-full bg-[#111113] ring-1 ring-white/5" />
            <span className="led">
              {String(i + 1).padStart(2, "0")}/{String(ads.length).padStart(2, "0")}
            </span>
          </div>
          <div className="relative aspect-[9/16] overflow-hidden bg-black">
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
                  <VideoPlayer key={video} video={video} title={ad.title} poster={<AdCard ad={ad} i={i} />} playAt="top-[47%]" />
                ) : (
                  <AdCard ad={ad} i={i} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-2.5">
            <p className="min-w-0 truncate font-serif text-sm italic text-gold-hi">
              {ad.title} <span className="not-italic text-dim">Ã‚Â·</span>{" "}
              {!video && ad.premieres ? `Posts ${ad.premieres.day}, ${ad.premieres.date}` : <T value={ad.runtime} />}
            </p>
            {host && (
              <a
                href={video}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/80 underline-offset-4 hover:text-gold-hi hover:underline"
              >
                On {host} <ArrowUpRight className="size-3.5" aria-hidden="true" />
                <span className="sr-only">(opens the original post in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </div>
      {/* The projector's beam, from the lens down onto the screen, fading out before the picture's lower half. */}
      <span
        aria-hidden="true"
        className="beam pointer-events-none absolute -inset-x-[30%] top-1 bottom-[45%] bg-[conic-gradient(from_160deg_at_50%_0%,transparent_0deg,rgb(241_220_154/0.1)_10deg,rgb(241_220_154/0.17)_20deg,rgb(241_220_154/0.1)_30deg,transparent_40deg)] [mask-image:linear-gradient(180deg,#000_35%,transparent)]"
      />
    </div>
  );
}

/** An ad's full poster on the screen: its thumbnail (when there is one), title, logline and credits. */
function AdCard({ ad, i }: { ad: Ad; i: number }) {
  const s = POSTER_STYLES[i % POSTER_STYLES.length]!;
  const thumb = ad.thumb;
  return (
    <div className={`absolute inset-0 flex h-full flex-col p-6 ${thumb ? "bg-black text-paper" : `${s.bg} ${s.ink}`}`}>
      {thumb && (
        <>
          <img src={thumb} alt="" decoding="async" className="absolute inset-0 size-full object-cover" />
          <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.5),transparent_25%,transparent_40%,rgb(0_0_0/0.92)_78%)]" />
        </>
      )}
      {/* Over a still, the video's own captions take the top of the frame. */}
      {!thumb &&
        (!str(ad.video) && ad.premieres ? (
          <p className="relative self-start -rotate-3 rounded-md border-2 border-current px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em]">
            Coming soon Ã‚Â· Posts {ad.premieres.day}, {ad.premieres.date}
          </p>
        ) : (
          <p className="relative font-mono text-[10px] uppercase tracking-[0.18em] opacity-75">
            Now projecting Ã‚Â· <T value={ad.runtime} />
          </p>
        ))}
      <div className="relative mt-auto">
        <p className={`font-serif text-lg italic ${thumb ? "text-gold-hi" : s.accent}`}>
          {profile.name} as the {ad.roles.join(" & ").toLowerCase()}
        </p>
        <h5 className="mt-2 font-display text-[clamp(2.4rem,9vw,3.4rem)] font-extrabold uppercase leading-[0.86] tracking-tight [font-stretch:75%]">
          {ad.title}
        </h5>
        <span className={`mt-4 block h-px w-12 ${thumb ? "bg-gold" : s.rule}`} />
        <p className="mt-3 text-sm leading-snug opacity-85">
          <T value={ad.logline} />
        </p>
        <p className="mt-4 font-mono text-[10px] uppercase leading-relaxed tracking-[0.12em] opacity-70">
          <T value={ad.cast} />
          {ad.credits
            .filter((c) => !isEmpty(c.name))
            .map((c) => ` Ã‚Â· ${c.role} ${str(c.name)}`)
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
          {done ? `Ã¢Å“â€œ ${row.status}` : "Open"}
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
          <span className="ml-3 text-dim">qa-log Ã‚Â· bugs I found and checked after the fix</span>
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

// The demo reel shows only once its video exists (until then the floor starts at the websites).
const HAS_REEL = Boolean(str(demoReel.video));
const FLOOR_PARTS = [
  ...(HAS_REEL ? ([["reel", "Demo reel"]] as const) : []),
  ["websites", "Websites & systems"],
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
        {HAS_REEL && (
          <Reveal>
            <ScreeningRoom />
          </Reveal>
        )}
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
