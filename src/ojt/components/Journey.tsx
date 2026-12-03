// The internship in photos, at the end of the experience floor. Pick a theme: one photo shows large with the rest
// as thumbnails beside it (under it on phones), and opening it steps through the theme full screen.
import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { journey, type JourneyPhoto, type JourneyTheme } from "@/content/ojt";
import { BtnGlass } from "./Glass";

const src = (file: string, small = false) => `/ojt/journey/${file}${small ? "-720" : ""}.webp`;

/** A photo that fills its box. A portrait one sits whole on a blurred copy of itself instead of being cropped. */
function Fill({ photo, sizes, alt }: { photo: JourneyPhoto; sizes: string; alt: string }) {
  const set = `${src(photo.file, true)} 720w, ${src(photo.file)} 1800w`;
  if (!photo.portrait) {
    return <img src={src(photo.file, true)} srcSet={set} sizes={sizes} alt={alt} decoding="async" className="peek-in size-full object-cover" />;
  }
  return (
    <>
      <img src={src(photo.file, true)} alt="" aria-hidden="true" className="absolute inset-0 size-full scale-110 object-cover opacity-40 blur-2xl" />
      <img src={src(photo.file, true)} srcSet={set} sizes={sizes} alt={alt} decoding="async" className="peek-in relative mx-auto h-full w-auto object-contain" />
    </>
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
          className="fixed inset-0 z-50 flex h-svh flex-col px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-8"
        >
          {photo && index !== null && (
            <>
              <div className="mx-auto flex w-full max-w-6xl items-start justify-between gap-4">
                <div className="min-w-0">
                  <Dialog.Title className="font-display text-lg font-semibold leading-snug sm:text-xl">{theme.title}</Dialog.Title>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-gold sm:text-[11px]">
                    Photo {index + 1} of {n}
                  </p>
                </div>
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
                  alt={photo.caption}
                  className="peek-in max-h-full max-w-full rounded-lg object-contain shadow-[0_30px_80px_rgb(0_0_0/0.7)] ring-1 ring-gold/40"
                />
              </div>
              <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 border-t border-hair pt-2">
                <Dialog.Description className="min-w-0 text-sm leading-snug text-muted">{photo.caption}</Dialog.Description>
                {n > 1 && (
                  <div className="flex shrink-0 items-center gap-2">
                    <button type="button" onClick={() => step(-1)} className="btn btn-line size-11 p-0" aria-label="Previous photo">
                      <BtnGlass />
                      <ChevronLeft className="size-5" aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => step(1)} className="btn btn-line size-11 p-0" aria-label="Next photo">
                      <BtnGlass />
                      <ChevronRight className="size-5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function Journey() {
  const reduce = useReducedMotion();
  const [t, setT] = useState(0);
  const [pick, setPick] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const theme = journey[t]!;
  const photo = theme.photos[pick]!;
  const n = theme.photos.length;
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

      {/* The themes wrap onto a second line on phones instead of scrolling sideways. */}
      <div role="group" aria-label="Photo themes" className="flex flex-wrap gap-2">
        {journey.map((th, i) => (
          <button
            key={th.id}
            type="button"
            aria-pressed={i === t}
            onClick={() => {
              setT(i);
              setPick(0);
            }}
            className={`relative min-h-11 rounded-full border px-3 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors sm:px-4 sm:tracking-[0.14em] ${
              i === t ? "border-transparent text-ink" : "border-white/15 text-paper/80 hover:border-gold hover:text-gold-hi"
            }`}
          >
            {i === t && (
              <motion.span
                layoutId="journey-theme"
                className="absolute inset-0 rounded-full bg-linear-to-b from-gold-hi to-gold"
                transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.2, duration: 0.4 }}
              />
            )}
            <span className="relative">
              {th.title} <span className="tabular-nums opacity-60">{th.photos.length}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-muted">{theme.blurb}</p>

      <div className="mt-6 grid gap-3 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-4">
        <figure>
          <button
            type="button"
            onClick={() => view(pick)}
            aria-label={`Open full screen: ${photo.caption}`}
            className="group relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-panel ring-1 ring-gold/30 lg:aspect-[16/10]"
          >
            <Fill key={photo.file} photo={photo} sizes="(min-width: 1024px) 60vw, 100vw" alt="" />
            <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-black/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gold-hi backdrop-blur-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
              <Maximize2 className="size-3.5" aria-hidden="true" /> View
            </span>
          </button>
          <figcaption className="mt-3 flex items-baseline justify-between gap-4">
            <span className="text-[15px] leading-snug text-paper/90">{photo.caption}</span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-dim">
              {pick + 1} / {n}
            </span>
          </figcaption>
        </figure>

        <ul className="grid grid-cols-4 content-start gap-2 sm:grid-cols-5 lg:grid-cols-3">
          {theme.photos.map((ph, i) => (
            <li key={ph.file}>
              <button
                type="button"
                onClick={() => setPick(i)}
                aria-pressed={i === pick}
                aria-label={`Show: ${ph.caption}`}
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
