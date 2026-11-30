// Room 2, the map room: the game board laid on a table under a lamp. Scrolling leans in (the board grows); a switch
// swaps it for the pixel-art edition.
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { byId } from "../catalog";
import { Note, Reveal, RoomHeader, Squiggle } from "../components/Art";
import { useLightbox } from "../components/Lightbox";
import { useProgress, useZoomLayer } from "../lib/motion";
import { pic } from "../pic";

const BOARD = byId("map")!;
const PIXEL = byId("pixel-map")!;

export default function MapRoom() {
  const ref = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const open = useLightbox();
  const [pixel, setPixel] = useState(false);
  const p = useProgress(ref, ["start end", "end start"]);
  const scale = useTransform(p, [0.15, 0.75], [0.92, 1.18]);
  const rotate = useTransform(p, [0.15, 0.75], [-4, 0]);
  useZoomLayer(board, scale);
  const work = pixel ? PIXEL : BOARD;

  return (
    <section id="maps" aria-labelledby="maps-title" className="relative overflow-x-clip bg-[#100e15] py-[16svh]">
      <div className="wrap">
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
          <RoomHeader
            n="2"
            name="Map Room"
            title={
              <span id="maps-title">
                The whole <span className="serif-i text-lilac-hi">board.</span>
              </span>
            }
          >
            Every trail, island and stop of Gora Na Explorer, painted by hand. The cards in the hall are what you draw;
            this is where you play them.
          </RoomHeader>
          <Reveal>
            <div role="radiogroup" aria-label="Edition" className="inline-flex rounded-full border border-hair bg-wall p-1">
              {[
                { on: false, label: "Painted" },
                { on: true, label: "Pixel" },
              ].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  role="radio"
                  aria-checked={pixel === o.on}
                  onClick={() => setPixel(o.on)}
                  className={`min-h-11 rounded-full px-5 text-sm font-semibold transition-colors ${pixel === o.on ? "bg-lilac text-night" : "text-muted hover:text-cream"}`}
                >
                  {o.label} edition
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      {/* The table: dark wood, lit by one lamp from above */}
      <div ref={ref} className="relative mt-12 sm:mt-16">
        <div aria-hidden="true" className="absolute inset-x-0 -top-10 bottom-0 bg-[radial-gradient(42%_55%_at_50%_42%,rgb(255_231_194/0.17),transparent_72%),repeating-linear-gradient(90deg,#1a1410_0_3px,#1d1712_3px_7px,#181310_7px_11px)] opacity-90" />
        <div className="wrap relative flex justify-center py-12 sm:py-16">
          <motion.div ref={board} style={reduce ? undefined : { scale, rotate }} className="relative w-[min(88vw,34rem)]">
            <button type="button" onClick={() => open([BOARD, PIXEL], pixel ? 1 : 0)} className="block w-full cursor-zoom-in" aria-label={`Look closer: ${work.title}`}>
              <img
                key={work.id}
                src={pic(work.src).src}
                srcSet={`${pic(work.src).srcSet}, ${work.src} ${pic(work.src).width}w`}
                sizes="(min-width: 640px) 34rem, 88vw"
                width={pic(work.src).width}
                height={pic(work.src).height}
                alt={work.title}
                loading="lazy"
                decoding="async"
                className={`float w-full ${pixel ? "[image-rendering:pixelated]" : ""}`}
              />
            </button>
            <div className="pointer-events-none absolute -left-6 top-[12%] hidden -translate-x-full lg:block">
              <Note rotate={-5} className="w-48 text-right">
                start at the bottom, find the hidden stars
              </Note>
              <Squiggle className="ml-auto mt-1 h-8 w-16 text-lilac-hi" />
            </div>
            <div className="pointer-events-none absolute -right-6 bottom-[16%] hidden translate-x-full lg:block">
              <Squiggle flip className="mb-1 h-8 w-16 text-lilac-hi" />
              <Note rotate={4} className="w-48">
                click to see every corner
              </Note>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
