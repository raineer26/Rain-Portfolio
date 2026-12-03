// The demo reel on the laptop's screen. The camera rides into the laptop and lands on it: it plays first, before
// Featured Projects, like an ad with a Skip button. Skipping it, or letting it end, goes to the project grid.
// Nothing downloads until the camera starts moving in, and it streams (it starts before it has all arrived): 8 MB at
// 1080p on a computer, 4 MB at 720p on a phone. It plays with sound when the browser allows it (the visitor has
// already clicked or tapped the page), otherwise muted with a button to turn the sound on.
import { Maximize, Play, RotateCcw, SkipForward, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const REEL = {
  src: "/reel/art-of-rain-reel.mp4",
  small: "/reel/art-of-rain-reel-720.mp4",
  poster: "/reel/art-of-rain-reel-poster.webp",
  runtime: "0:45",
};
/** The 720p copy for small screens, where 1080p would only cost data. */
const reelFile = () => (window.matchMedia("(max-width: 900px)").matches ? REEL.small : REEL.src);

const CHIP = "inline-flex items-center gap-2 rounded-full bg-black/60 px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] text-[#f2ece1] ring-1 ring-white/15 backdrop-blur-sm";

/**
 * on: the camera is on the reel, so it plays (unless it was already skipped or watched: then it waits to be asked).
 * near: the camera has started moving in, so the video may start loading.
 * manual: no camera (reduced motion): it plays only when its button is pressed.
 */
export default function ReelScreen({ on, near, manual = false, onDone }: { on: boolean; near: boolean; manual?: boolean; onDone: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [file] = useState(reelFile);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  // Once skipped or watched to the end, coming back shows it ready to play again instead of starting by itself.
  const [seen, setSeen] = useState(false);
  const [asked, setAsked] = useState(false);
  const want = (on && !seen && !manual) || asked;

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!want) {
      v.pause();
      return;
    }
    // With sound if the browser allows it, else muted (browsers block sound until the visitor has interacted).
    v.muted = false;
    v.play().then(
      () => setMuted(false),
      () => {
        v.muted = true;
        setMuted(true);
        v.play().catch(() => {});
      },
    );
  }, [want]);

  // Leaving the reel (scrolling on, or the Skip button) stops an asked-for replay too.
  useEffect(() => {
    if (!on && !manual) setAsked(false);
  }, [on, manual]);

  const finish = () => {
    setSeen(true);
    setAsked(false);
    onDone();
  };
  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };
  const full = () => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!v) return;
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
    else v.webkitEnterFullscreen?.();
  };
  const again = () => {
    const v = video.current;
    if (v && v.ended) v.currentTime = 0;
    setAsked(true);
  };

  const showControls = playing && (want || on);
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#09080c]">
      <video
        ref={video}
        src={near || manual ? file : undefined}
        poster={REEL.poster}
        preload={manual ? "none" : "auto"}
        playsInline
        aria-label="Art of Rain demo reel"
        className="absolute inset-0 size-full object-contain"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={finish}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
        }}
      />

      {/* Before it plays: the poster with its title, and (when it can be asked for) a play button. */}
      {!playing && (
        <div className="absolute inset-0 grid place-items-center bg-black/35">
          <div className="flex flex-col items-center gap-5 text-center">
            {manual || seen ? (
              <button
                type="button"
                onClick={again}
                className="grid size-24 place-items-center rounded-full bg-[oklch(0.89_0.065_274)] text-[#0c0b10] shadow-[0_0_50px_rgb(0_0_0/0.5)] transition-transform hover:scale-105"
                aria-label={seen ? "Watch the demo reel again" : "Play the demo reel"}
              >
                {seen ? <RotateCcw className="size-10" aria-hidden="true" /> : <Play className="ml-1.5 size-11" aria-hidden="true" />}
              </button>
            ) : (
              <span className="grid size-24 place-items-center rounded-full bg-[oklch(0.89_0.065_274)] text-[#0c0b10] shadow-[0_0_50px_rgb(0_0_0/0.5)]" aria-hidden="true">
                <Play className="ml-1.5 size-11" />
              </span>
            )}
            <span className={CHIP}>Demo reel · {REEL.runtime}</span>
          </div>
        </div>
      )}

      {/* While it plays: what it is, the sound, full screen, and Skip. */}
      <div className={`transition-opacity duration-300 ${showControls ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <span className={`${CHIP} absolute left-5 top-20 md:left-8 md:top-24`}>Demo reel · {REEL.runtime}</span>
        <div className="absolute bottom-7 left-5 flex gap-2 md:bottom-9 md:left-8">
          <button type="button" onClick={toggleSound} className={`${CHIP} hover:bg-black/80`} aria-label={muted ? "Turn the sound on" : "Mute"}>
            {muted ? <VolumeX className="size-4" aria-hidden="true" /> : <Volume2 className="size-4" aria-hidden="true" />}
            {muted ? "Sound on" : "Mute"}
          </button>
          <button type="button" onClick={full} className={`${CHIP} hover:bg-black/80`} aria-label="Full screen">
            <Maximize className="size-4" aria-hidden="true" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            video.current?.pause();
            finish();
          }}
          className="absolute bottom-7 right-5 inline-flex items-center gap-2.5 rounded-lg bg-black/70 px-5 py-3 text-sm font-semibold text-[#f2ece1] ring-1 ring-white/25 backdrop-blur-sm transition-colors hover:bg-black/90 md:bottom-9 md:right-8 md:text-base"
        >
          Skip reel <SkipForward className="size-4" aria-hidden="true" />
        </button>
        <span className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
          <span ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-[oklch(0.89_0.065_274)] transition-transform duration-300 ease-linear" />
        </span>
      </div>
    </div>
  );
}
