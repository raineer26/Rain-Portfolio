// The internship in photos, at the end of the experience floor. Pick a theme: one photo shows large with the rest
// as thumbnails beside it (under it on phones), and opening it steps through the theme full screen.
import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Clapperboard, Laptop, Maximize2, Presentation, Trophy, Wrench, X, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { journey, type JourneyPhoto, type JourneyTheme } from "@/content/ojt";
import { BtnGlass } from "./Glass";

const src = (file: string, small = false) => `/ojt/journey/${file}${small ? "-720" : ""}.webp`;

const ICONS: Record<string, LucideIcon> = {
  shoots: Clapperboard,
  desk: Laptop,
  meetings: Presentation,
  fixing: Wrench,
  milestones: Trophy,
};

/** A photo that fills its box. A portrait one sits whole on a blurred copy of itself instead of being cropped. */
function Fill({ photo, sizes }: { photo: JourneyPhoto; sizes: string }) {
  const set = `${src(photo.file, true)} 720w, ${src(photo.file)} 1800w`;
  if (!photo.portrait) {
    return <img src={src(photo.file, true)} srcSet={set} sizes={sizes} alt={photo.alt} decoding="async" className="peek-in size-full object-cover" />;
  }
  return (
    <>
      <img src={src(photo.file, true)} alt="" aria-hidden="true" className="absolute inset-0 size-full scale-110 object-cover opacity-40 blur-2xl" />
      <img src={src(photo.file, true)} srcSet={set} sizes={sizes} alt={photo.alt} decoding="async" className="peek-in relative mx-auto h-full w-auto object-contain" />
    </>
  );
}

/**
 * The themes as one segmented bar that never wraps: five equal tiles across a phone (icon over a short name),
 * the short names in a row on tablets, the full titles from wide screens up. The gold pill slides to the pick.
 */
function Themes({ active, onPick }: { active: number; onPick: (i: number) => void }) {
  const reduce = useReducedMotion();
  return (
    <div role="group" aria-label="Photo themes" className="flex w-full rounded-2xl border border-gold/30 bg-black/40 p-1 sm:inline-flex sm:w-auto sm:rounded-full">
      {journey.map((th, i) => {
        const Icon = ICONS[th.id] ?? Clapperboard;
        const on = i === active;
        return (
          <button
            key={th.id}
            type="button"
            aria-pressed={on}
            aria-label={`${th.title}, ${th.photos.length} photos`}
            onClick={() => onPick(i)}
            className={`relative flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 max-[359px]:px-0 transition-colors sm:min-h-11 sm:flex-none sm:flex-row sm:gap-2 sm:rounded-full sm:px-4 ${
              on ? "text-ink" : "text-paper/75 hover:text-gold-hi"
            }`}
          >
            {on && (
              <motion.span
                layoutId="journey-theme"
                className="absolute inset-0 rounded-[inherit] bg-linear-to-b from-gold-hi to-gold"
                transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.2, duration: 0.4 }}
              />
            )}
            <Icon className="relative size-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span className="relative truncate text-[11px] font-medium max-[359px]:text-[10px] sm:font-mono sm:uppercase sm:tracking-[0.12em]">
              <span className="xl:hidden">{th.short}</span>
              <span className="hidden xl:inline">{th.title}</span>
            </span>
            <span className={`relative hidden font-mono text-[11px] tabular-nums sm:inline ${on ? "text-ink/60" : "text-dim"}`}>{th.photos.length}</span>
          </button>
        );
      })}
    </div>
  );
}

function Viewer({ theme, index, onIndex }: { theme: JourneyTheme; index: number | null; onIndex: (i: number | null) => void }) {
  const n = theme.photos.length;
  const photo = index === null ? null : theme.photos[index];
  const step = useCallback((d: number) => index !== null && onIndex((index + d + n) % n), [index, n, onIndex]);
  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [index, step]);
  // A sideways swipe on the photo steps through the theme on phones.
  const touch = useRef<number | null>(null);

  return (
    <Dialog.Root open={photo !== null} onOpenChange={(o) => !o && onIndex(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[radial-gradient(60%_55%_at_50%_52%,#1c1913,#080808_75%)]" />
        <Dialog.Content
          data-lenis-prevent
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex h-svh flex-col px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-8"
        >
          {photo && index !== null && (
            <>
              <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
                <Dialog.Title className="min-w-0 font-display text-lg font-semibold leading-snug sm:text-xl">{theme.title}</Dialog.Title>
                <Dialog.Close className="btn btn-line size-11 shrink-0 p-0" aria-label="Close the photo">
                  <BtnGlass />
                  <X className="size-5" aria-hidden="true" />
                </Dialog.Close>
              </div>
              {/* The photo always fits the screen: the stage takes what's left and the photo fits inside it. */}
              <div
                className="flex min-h-0 flex-1 items-center justify-center py-4 sm:py-6"
                onTouchStart={(e) => (touch.current = e.touches[0]?.clientX ?? null)}
                onTouchEnd={(e) => {
                  const start = touch.current;
                  const end = e.changedTouches[0]?.clientX;
                  touch.current = null;
                  if (start !== null && end !== undefined && Math.abs(end - start) > 50) step(end < start ? 1 : -1);
                }}
              >
                <img
                  key={photo.file}
                  src={src(photo.file)}
                  alt={photo.alt}
                  className="peek-in max-h-full max-w-full rounded-lg object-contain shadow-[0_30px_80px_rgb(0_0_0/0.7)] ring-1 ring-gold/40"
                />
              </div>
              {n > 1 && (
                <div className="flex items-center justify-center gap-4">
                  <button type="button" onClick={() => step(-1)} className="btn btn-line size-11 p-0" aria-label="Previous photo">
                    <BtnGlass />
                    <ChevronLeft className="size-5" aria-hidden="true" />
                  </button>
                  <p className="min-w-16 text-center font-mono text-[11px] uppercase tabular-nums tracking-[0.16em] text-gold">
                    {index + 1} / {n}
                  </p>
                  <button type="button" onClick={() => step(1)} className="btn btn-line size-11 p-0" aria-label="Next photo">
                    <BtnGlass />
                    <ChevronRight className="size-5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function Journey() {
  const [t, setT] = useState(0);
  const [pick, setPick] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const theme = journey[t]!;
  const photo = theme.photos[pick]!;
  // Stepping in the viewer moves the large photo along with it, so closing lands where you stopped.
  const view = useCallback((i: number | null) => {
    setOpen(i);
    if (i !== null) setPick(i);
  }, []);

  return (
    <div className="mt-28">
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <h3 className="display text-[clamp(2rem,4.4vw,3.6rem)]">
          The internship, <span className="accent font-normal">in photos</span>
        </h3>
        <p className="max-w-sm text-muted">Pick a theme, then a photo. Open it to see it whole and step through the rest.</p>
      </div>

      <Themes
        active={t}
        onPick={(i) => {
          setT(i);
          setPick(0);
        }}
      />
      <p className="mt-4 text-muted">
        <span className="font-medium text-paper xl:hidden">{theme.title}. </span>
        {theme.blurb}
      </p>

      <div className="mt-6 grid gap-3 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-4">
        <button
          type="button"
          onClick={() => view(pick)}
          aria-label="Open this photo full screen"
          className="group relative block aspect-[4/3] w-full self-start overflow-hidden rounded-lg bg-panel ring-1 ring-gold/30 lg:aspect-[16/10]"
        >
          <Fill key={photo.file} photo={photo} sizes="(min-width: 1024px) 60vw, 100vw" />
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-black/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gold-hi backdrop-blur-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
            <Maximize2 className="size-3.5" aria-hidden="true" /> View
          </span>
        </button>

        <ul className="grid grid-cols-4 content-start gap-2 sm:grid-cols-5 lg:grid-cols-3">
          {theme.photos.map((ph, i) => (
            <li key={ph.file}>
              <button
                type="button"
                onClick={() => setPick(i)}
                aria-pressed={i === pick}
                aria-label={`Show photo ${i + 1}: ${ph.alt}`}
                className={`block aspect-[4/3] w-full overflow-hidden rounded-md ring-2 transition ${
                  i === pick ? "ring-gold-hi" : "ring-transparent opacity-60 hover:opacity-100 focus-visible:opacity-100"
                }`}
              >
                <img
                  src={src(ph.file, true)}
                  alt=""
                  width={720}
                  height={540}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
                  style={ph.portrait ? { objectPosition: "50% 30%" } : undefined}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Viewer theme={theme} index={open} onIndex={view} />
    </div>
  );
}
