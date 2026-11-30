// Room 6, the digital wing: the web projects on monitors. Each screen first shows the design as a wireframe sketch,
// then inks into the finished site as it comes into view (UI/UX: sketch to screen). Hover a screen to scroll the page.
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { screens, type Screen } from "../catalog";
import { Note, Reveal, RoomHeader } from "../components/Art";

/** A desktop monitor. The page is a tall capture that scrolls inside the screen on hover. */
function Monitor({ s }: { s: Screen }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.55 });
  const reduce = useReducedMotion();
  const inked = reduce || seen;
  return (
    <div ref={ref} className="relative">
      <div className="rounded-[14px] bg-[linear-gradient(180deg,#2a2631,#1b1820)] p-[1.6%] shadow-[0_0_0_1px_rgb(242_236_225/0.08),0_40px_70px_-30px_rgb(0_0_0/0.9)]">
        <div className="group/screen relative aspect-[16/10] overflow-hidden rounded-[6px] bg-[#0d0c11] [container-type:size]">
          {/* The finished page: a tall capture that scrolls on hover */}
          <img
            src={s.full}
            alt={`${s.title}, the finished site`}
            loading="lazy"
            decoding="async"
            className="absolute inset-x-0 top-0 w-full transition-transform duration-[2600ms] ease-in-out group-hover/screen:[transform:translateY(calc(-100%+100cqh))]"
          />
          {/* The sketch: the same screen as a lilac wireframe, wiped away left to right once it's on screen */}
          <img
            src={s.shot}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="pointer-events-none absolute inset-0 size-full object-cover object-top [filter:grayscale(1)_contrast(1.8)_brightness(1.25)_invert(1)] mix-blend-luminosity transition-[clip-path] duration-[1400ms] ease-[cubic-bezier(.65,0,.35,1)]"
            style={{ clipPath: inked ? "inset(0 0 0 100%)" : "inset(0 0 0 0)" }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[oklch(0.585_0.17_274)] mix-blend-multiply transition-[clip-path] duration-[1400ms] ease-[cubic-bezier(.65,0,.35,1)]"
            style={{ clipPath: inked ? "inset(0 0 0 100%)" : "inset(0 0 0 0)" }}
          />
          {/* The pen, riding the edge of the wipe */}
          {!reduce && (
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ x: inked ? "102%" : "-2%", opacity: inked ? [1, 1, 0] : 0 }}
              transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }}
              className="pointer-events-none absolute inset-y-0 left-0 w-full"
            >
              <span className="absolute inset-y-0 left-0 w-[2px] bg-lilac-hi shadow-[0_0_18px_4px_rgb(200_205_255/0.6)]" />
            </motion.span>
          )}
        </div>
      </div>
      {/* Stand */}
      <div aria-hidden="true" className="mx-auto h-[6%] min-h-5 w-[16%] bg-[linear-gradient(180deg,#221e28,#16131b)]" />
      <div aria-hidden="true" className="mx-auto h-2 w-[30%] rounded-full bg-[#221e28]" />
    </div>
  );
}

function Project({ s, i }: { s: Screen; i: number }) {
  const flip = i % 2 === 1;
  return (
    <article className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14">
      <Reveal className={flip ? "lg:order-2" : ""}>
        <Monitor s={s} />
      </Reveal>
      <Reveal delay={0.08} className={flip ? "lg:order-1" : ""}>
        <p className="kicker">
          {String(i + 1).padStart(2, "0")} · {s.kind}
        </p>
        <h3 className="display mt-3 text-[clamp(2rem,3.8vw,3.1rem)]">{s.title}</h3>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-lilac-hi">{s.role}</p>
        <p className="mt-4 max-w-md leading-relaxed text-muted">{s.note}</p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Built with">
          {s.tech.map((t) => (
            <li key={t} className="rounded-full border border-hair px-3 py-1 text-[13px] text-muted">
              {t}
            </li>
          ))}
        </ul>
        <a href={s.url} target="_blank" rel="noreferrer" className="btn btn-line mt-7">
          Visit the live site <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </Reveal>
    </article>
  );
}

export default function Digital() {
  return (
    <section id="digital" aria-labelledby="digital-title" className="relative bg-hall py-[16svh]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgb(242_236_225/0.025)_1px,transparent_1px),linear-gradient(90deg,rgb(242_236_225/0.025)_1px,transparent_1px)] bg-[size:48px_48px]" />
      <div className="wrap relative">
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_auto]">
          <RoomHeader
            n="6"
            name="Digital Wing"
            title={
              <span id="digital-title">
                Sketch to <span className="serif-i text-lilac-hi">screen.</span>
              </span>
            }
          >
            The same hands, different canvas. Five web projects I designed and built: every screen starts as a sketch and
            ends up live.
          </RoomHeader>
          <Note rotate={-4} className="lg:mb-4">
            hover a screen to scroll it
          </Note>
        </div>
        <div className="mt-16 grid gap-[14svh]">
          {screens.map((s, i) => (
            <Project key={s.id} s={s} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
