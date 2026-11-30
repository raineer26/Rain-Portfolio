// Room 1, the folklore hall: the cards for "Gora Na Explorer" hung along one long wall that slides past as you
// scroll (one transform on one layer). Each character card has its three skill cards tucked behind it; they fan out
// on hover. After the wall, a card table: the commons and the mystery cards dealt as two hands.
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import { byRoom, works, type Work } from "../catalog";
import { Label, Note, Picture, Reveal, RoomHeader, Squiggle } from "../components/Art";
import { useLightbox } from "../components/Lightbox";
import { useLayerWhile, useProgress } from "../lib/motion";

const ALL = byRoom("folklore");
const CHARACTERS = ALL.filter((w) => w.set === "Characters" && !w.of);
const skillsOf = (id: string) => ALL.filter((w) => w.of === id);
const SETS: { name: string; note: string; items: Work[] }[] = [
  { name: "Characters", note: "the four you play as", items: CHARACTERS },
  { name: "Mythical", note: "the ones lola warned you about", items: ALL.filter((w) => w.set === "Mythical") },
  { name: "Rare", note: "lucky draws", items: ALL.filter((w) => w.set === "Rare") },
];

/** A card in its float frame, under a spotlight, with its label. Characters carry their skill cards behind. */
function Hung({ work, onOpen }: { work: Work; onOpen: (w: Work) => void }) {
  const skills = skillsOf(work.id);
  return (
    <figure className="spot group/card relative flex shrink-0 flex-col items-center">
      <button
        type="button"
        onClick={() => onOpen(work)}
        className="relative block h-[var(--card-h)] w-[calc(var(--card-h)*0.611)] cursor-zoom-in"
        aria-label={`Look closer: ${work.title}`}
      >
        {skills.map((s, i) => (
          <span
            key={s.id}
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              transform: `translate(${(i + 1) * 9}px, ${(i + 1) * -6}px) rotate(${(i + 1) * 2.5}deg)`,
              zIndex: -1 - i,
              ["--fan" as string]: `translate(${(i + 1) * 34}%, ${(i + 1) * -3}%) rotate(${(i + 1) * 7}deg)`,
            }}
          >
            <Picture src={s.src} alt="" sizes="20vw" className="float size-full object-cover brightness-[0.82] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/card:[transform:var(--fan)] group-focus-within/card:[transform:var(--fan)]" />
          </span>
        ))}
        <Picture
          src={work.src}
          alt={work.title}
          sizes="(min-width: 1024px) 22vw, 50vw"
          className="float relative size-full object-cover transition-transform duration-300 group-hover/card:-translate-y-1.5"
        />
      </button>
      <figcaption className="mt-7 w-[calc(var(--card-h)*0.62)] min-w-44">
        <Label work={work} compact />
      </figcaption>
    </figure>
  );
}

/** A sign on the wall between the sets. */
function SetSign({ name, note, count }: { name: string; note: string; count: number }) {
  return (
    <div className="flex w-[min(62vw,16rem)] shrink-0 flex-col justify-center self-stretch">
      <p className="font-mono text-[11px] tabular-nums uppercase tracking-[0.16em] text-dim">{count} cards</p>
      <p className="display mt-2 text-[clamp(2.6rem,5vw,4.2rem)]">{name}</p>
      <Note rotate={-4} className="mt-3">
        {note}
      </Note>
    </div>
  );
}

/** The wall: sticky for as long as it takes to slide its whole length past. */
function Wall() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const open = useLightbox();
  const [travel, setTravel] = useState(0);
  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setTravel(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const p = useProgress(ref);
  const x = useTransform(p, (v) => -v * travel);
  const layer = useLayerWhile(p, 0, 1);
  const onOpen = (w: Work) => open(ALL, ALL.indexOf(w));

  const content = (
    <div ref={track} className="flex w-max items-center gap-[clamp(3rem,7vw,7rem)] px-[max(1.25rem,6vw)]">
      <div className="w-[min(80vw,26rem)] shrink-0">
        <p className="kicker">The game</p>
        <p className="mt-4 text-[1.05rem] leading-relaxed text-muted">
          <span className="text-cream">Gora Na Explorer</span> is a board game about Filipino folklore. I illustrated its cards: four characters
          with their skills, the creatures of our lola's stories, and the luck you draw along the way.
        </p>
        <div className="mt-6 flex items-center gap-2 text-lilac-hi">
          <Note rotate={-3}>hover a character to see its skills</Note>
          <Squiggle className="h-7 w-14" />
        </div>
      </div>
      {SETS.map((s) => (
        <div key={s.name} className="flex items-center gap-[clamp(2.5rem,5vw,5rem)]">
          <SetSign name={s.name} note={s.note} count={s.name === "Characters" ? s.items.length * 4 : s.items.length} />
          {s.items.map((w) => (
            <Hung key={w.id} work={w} onOpen={onOpen} />
          ))}
        </div>
      ))}
      <div className="w-[min(70vw,20rem)] shrink-0">
        <Note rotate={-5}>end of the wall. the table's next ↓</Note>
      </div>
    </div>
  );

  // Phones without the scroll scene (reduced motion): a plain sideways-scrolling wall.
  if (reduce) {
    return (
      <div className="wall overflow-x-auto py-16 [--card-h:min(52svh,380px)]">
        {content}
      </div>
    );
  }
  return (
    <section ref={ref} aria-label="The folklore wall" style={{ height: `calc(100svh + ${travel}px)` }} className="relative">
      <div className="wall sticky top-0 flex h-svh items-center overflow-hidden [--card-h:min(50svh,27rem)] max-sm:[--card-h:min(46svh,21rem)]">
        <motion.div style={{ x, willChange: layer }}>{content}</motion.div>
      </div>
    </section>
  );
}

/** A hand of cards, fanned; each lifts on hover and opens on click. */
function Hand({ items, title, note }: { items: Work[]; title: string; note: string }) {
  const open = useLightbox();
  const n = items.length;
  return (
    <Reveal className="flex flex-col items-center">
      <div className="relative h-[clamp(13rem,30vw,20rem)] w-full max-w-[34rem]">
        {items.map((w, i) => {
          // Evenly fanned; a small hand spreads wider than a big one, so both fit the same width.
          const t = i - (n - 1) / 2;
          const step = Math.min(52, 230 / Math.max(1, n - 1));
          const turn = Math.min(7, 32 / Math.max(1, n - 1));
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => open(items, i)}
              aria-label={`Look closer: ${w.title}`}
              className="group/c absolute bottom-0 left-1/2 w-[clamp(5.5rem,13vw,8.5rem)] origin-[50%_120%] cursor-zoom-in transition-transform duration-300 hover:z-10"
              style={{ transform: `translateX(calc(-50% + ${t * step}%)) rotate(${t * turn}deg)`, zIndex: i }}
            >
              <Picture src={w.src} alt={w.title} sizes="9rem" className="float aspect-[0.611] w-full object-cover transition-transform duration-300 group-hover/c:-translate-y-6 group-focus-visible/c:-translate-y-6" />
            </button>
          );
        })}
      </div>
      <p className="display mt-8 text-3xl">{title}</p>
      <p className="mt-1 text-sm text-muted">{note}</p>
    </Reveal>
  );
}

export default function Folklore() {
  const commons = works.filter((w) => w.set === "Common");
  const mystery = works.filter((w) => w.set === "Mystery");
  return (
    <section id="folklore" aria-labelledby="folklore-title" className="relative overflow-x-clip bg-hall">
      {/* Picture rail and wainscot, so it reads as a gallery wall */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[40svh] bg-[radial-gradient(60%_80%_at_50%_0%,rgb(255_231_194/0.08),transparent_70%)]" />
      <div className="wrap pt-[18svh]">
        <RoomHeader
          n="1"
          name="Folklore Hall"
          title={
            <span id="folklore-title">
              Creatures of the <span className="serif-i text-lilac-hi">islands.</span>
            </span>
          }
        >
          Thirty-nine cards for a board game about Filipino folklore: four heroes, the mythical beasts, rare twists of fate,
          and the everyday luck in between.
        </RoomHeader>
      </div>
      <Wall />
      <div className="wrap pb-[16svh] pt-[6svh]">
        <Reveal className="text-center">
          <p className="kicker">The card table</p>
          <h3 className="display mt-4 text-[clamp(2.2rem,5vw,4rem)]">
            And every turn, <span className="serif-i text-lilac-hi">a draw.</span>
          </h3>
        </Reveal>
        <div className="mt-14 grid gap-16 md:grid-cols-2 md:gap-8">
          <Hand items={commons} title="Commons" note={`${commons.length} cards from everyday life`} />
          <Hand items={mystery} title="Mystery" note={`${mystery.length} cards: half luck, half trouble`} />
        </div>
      </div>
    </section>
  );
}
