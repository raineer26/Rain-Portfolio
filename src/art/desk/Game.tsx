// Gora Na Explorer: everything I drew for the board game, kept together on one card table instead of one long wall.
// Characters come with their skill cards; each rarity is a hand of cards; the board has its two versions; and the
// chest deals a mystery card. Any card opens large on a click.
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { Maximize2, Search, Undo2 } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { byRoom, type Work } from "../catalog";
import { Picture } from "../components/Art";
import { useLightbox } from "../components/Lightbox";
import { pic } from "../pic";
import { CAP, CAP_LILAC, CAP_PAPER, Kicker } from "./kit";

const cards = byRoom("folklore");
const heroes = cards.filter((c) => c.meta === "Character card");
const maps = byRoom("maps");
const banner = byRoom("posters").filter((w) => w.id === "gora-banner");
const HANDS = ["Mythical", "Rare", "Common", "Mystery"] as const;
type Tab = "Characters" | (typeof HANDS)[number] | "The board";
const TABS: Tab[] = ["Characters", ...HANDS, "The board"];
const POSES = ["explorer", "wink", "happy", "shades"];

/** One playing card. Cards are 11:18; the image is sized for where it sits. */
function Card({ card, onOpen, sizes, className = "", style }: { card: Work; onOpen: () => void; sizes: string; className?: string; style?: CSSProperties }) {
  return (
    <button type="button" onClick={onOpen} style={style} aria-label={`${card.title}: look closer`} className={`block overflow-hidden rounded-[5%/3%] shadow-[0_12px_26px_rgb(0_0_0/0.45)] ${className}`}>
      <Picture src={card.src} alt="" sizes={sizes} className="block aspect-[11/18] w-full object-cover" />
    </button>
  );
}

/** A character and the three skill cards that belong to it, with the other characters to pick from. */
function Characters() {
  const [at, setAt] = useState(0);
  const open = useLightbox();
  const hero = heroes[at]!;
  const skills = cards.filter((c) => c.of === hero.id);
  const set = [hero, ...skills];
  return (
    <div className="grid items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-12">
      <div className="mx-auto flex items-end [--big:min(40vw,15rem)] [--small:min(22vw,8.75rem)]">
        <Card key={hero.id} card={hero} onOpen={() => open(set, 0)} sizes="(min-width: 768px) 260px, 42vw" className="relative z-10 w-[var(--big)] shrink-0 animate-[fade-in_0.3s_ease-out] transition-transform duration-300 hover:-translate-y-2" />
        {/* Its skills, fanned out beside it: each one overlaps the last by nearly half. */}
        {skills.map((s, i) => (
          <Card
            key={s.id}
            card={s}
            onOpen={() => open(set, i + 1)}
            sizes="(min-width: 768px) 150px, 22vw"
            style={{ rotate: `${3 + i * 5}deg`, translate: `0 ${i * 4}%`, marginLeft: i === 0 ? "calc(var(--small) * -0.22)" : "calc(var(--small) * -0.46)" }}
            className="w-[var(--small)] shrink-0 origin-bottom-left transition-[translate,rotate] duration-300 hover:z-20 hover:[translate:0_-8%]"
          />
        ))}
      </div>
      <div>
        <Kicker>Character · {String(at + 1).padStart(2, "0")} of {String(heroes.length).padStart(2, "0")}</Kicker>
        <h3 className="display mt-2 text-[clamp(2rem,4.4vw,3.4rem)]">{hero.title}</h3>
        <p className="mt-3 max-w-md text-muted">{hero.note}</p>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">One character card · three skill cards</p>
        <div className="mt-6 flex gap-3" role="group" aria-label="Choose a character">
          {heroes.map((h, i) => (
            <button
              key={h.id}
              type="button"
              onClick={() => setAt(i)}
              aria-pressed={i === at}
              aria-label={h.title}
              className={`size-14 overflow-hidden rounded-full border-2 transition-[border-color,scale] duration-200 hover:scale-110 sm:size-16 ${i === at ? "border-lilac" : "border-hair"}`}
            >
              {/* The portrait is the top of the card. */}
              <Picture src={h.src} alt="" sizes="64px" className="aspect-square w-full scale-[1.9] object-cover object-[50%_26%]" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The colour each deck glows when one of its cards is played. */
const GLOW: Record<(typeof HANDS)[number], string> = { Mythical: "#a77bff", Rare: "#58d06c", Common: "#f0c14b", Mystery: "#ff7350" };

/**
 * A deck on the table. Pick a card from the hand (or let a chest deal one) and it is played onto the mat: it flies to
 * its place, lands with a flash, and then says what it does. From a tablet up the hand fans out; on a phone it is a
 * row to swipe.
 */
function Hand({ set }: { set: (typeof HANDS)[number] }) {
  const open = useLightbox();
  const reduce = useReducedMotion();
  const hand = cards.filter((c) => c.set === set);
  const [played, setPlayed] = useState<{ id: string; n: number } | null>(null);
  const play = (id: string) => setPlayed((p) => ({ id, n: (p?.n ?? 0) + 1 }));
  const card = played ? hand.find((c) => c.id === played.id) : undefined;
  const rest = hand.filter((c) => c.id !== card?.id);
  const mid = (rest.length - 1) / 2;
  const glow = GLOW[set];
  return (
    <LayoutGroup id={set}>
      {/* The mat: where a card is played, and what it says. */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 sm:gap-7">
        <div className="relative w-[25vw] max-w-28 sm:w-28">
          <div className="aspect-[11/18] rounded-[7%/4.5%] border-2 border-dashed border-cream/25" />
          {!card && <p className="absolute inset-0 grid place-items-center px-2 text-center font-mono text-[9px] uppercase leading-relaxed tracking-[0.16em] text-dim">Play a card here</p>}
          {card && (
            <>
              {/* The landing: a flash behind the card, two rings and a scatter of sparks. Drawn once per card played. */}
              {!reduce && (
                <span key={played!.n} aria-hidden="true" className="pointer-events-none absolute inset-0">
                  <motion.span className="absolute -inset-[30%] rounded-full" style={{ background: `radial-gradient(circle, ${glow}, transparent 62%)` }} initial={{ opacity: 0 }} animate={{ opacity: [0, 0.9, 0.3] }} transition={{ duration: 0.9, delay: 0.28, times: [0, 0.25, 1] }} />
                  {[0, 1].map((k) => (
                    <motion.span key={k} className="absolute inset-0 rounded-[7%/4.5%] border-2" style={{ borderColor: glow }} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: [0.9, 1.9], opacity: [0.9, 0] }} transition={{ duration: 0.75, delay: 0.3 + k * 0.16, ease: "easeOut" }} />
                  ))}
                  {Array.from({ length: 8 }, (_, k) => {
                    const a = (k / 8) * Math.PI * 2 + 0.4;
                    return (
                      <motion.span key={k} className="absolute left-1/2 top-1/2 size-1.5 rounded-full" style={{ backgroundColor: glow }} initial={{ x: 0, y: 0, opacity: 0 }} animate={{ x: Math.cos(a) * 95, y: Math.sin(a) * 120, opacity: [0, 1, 0] }} transition={{ duration: 0.7, delay: 0.32, ease: "easeOut" }} />
                    );
                  })}
                </span>
              )}
              <motion.button layoutId={card.id} type="button" onClick={() => open(hand, hand.indexOf(card))} aria-label={`${card.title}: look closer`} className="absolute inset-0 block overflow-hidden rounded-[5%/3%] shadow-[0_14px_30px_rgb(0_0_0/0.5)]" transition={{ type: "spring", stiffness: 260, damping: 24 }}>
                <Picture src={card.src} alt="" sizes="150px" className="block size-full object-cover" />
              </motion.button>
            </>
          )}
        </div>
        <div role="status" className="min-w-0">
          {card ? (
            <motion.div key={card.id} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: reduce ? 0 : 0.45 }}>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: glow }}>
                {card.meta}
              </p>
              <h3 className="display mt-1 text-[clamp(1.5rem,3.6vw,2.6rem)]">{card.title}</h3>
              <p className="mt-2 max-w-md text-[0.95rem] leading-snug text-muted sm:text-base">{card.note}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => open(hand, hand.indexOf(card))} className={`${CAP} ${CAP_PAPER} px-3.5`}>
                  <Maximize2 className="size-4" aria-hidden="true" /> Look closer
                </button>
                <button type="button" onClick={() => setPlayed(null)} className={`${CAP} ${CAP_PAPER} px-3.5`}>
                  <Undo2 className="size-4" aria-hidden="true" /> Take it back
                </button>
              </div>
            </motion.div>
          ) : (
            <p className="max-w-xs font-hand text-[1.3rem] font-bold leading-tight text-cream sm:text-[1.45rem]">{set === "Mystery" ? "Pick a card, or open a chest and see what it deals." : "Pick a card from the hand and play it."}</p>
          )}
        </div>
      </div>

      {/* The hand. */}
      <ul className="-mx-5 mt-5 flex snap-x gap-2.5 overflow-x-auto px-5 pb-3 pt-2 [scrollbar-width:none] sm:mx-0 sm:mt-2 sm:justify-center sm:gap-0 sm:overflow-visible sm:px-0 sm:pb-8 sm:pt-7">
        {rest.map((c, i) => (
          <li
            key={c.id}
            style={
              {
                "--turn": `${(i - mid) * 4}deg`,
                "--drop": `${Math.abs(i - mid) * Math.abs(i - mid) * 4}px`,
                // Every card overlaps the one before it by a fifth, and the whole hand fits the table.
                "--w": `min(7.5rem, calc(94% / ${(rest.length * 0.8 + 0.2).toFixed(2)}))`,
              } as CSSProperties
            }
            className="w-[27vw] max-w-28 shrink-0 snap-center transition-[translate,rotate] duration-300 sm:ml-[calc(var(--w)*-0.2)] sm:w-[var(--w)] sm:max-w-none sm:origin-bottom sm:[rotate:var(--turn)] sm:[translate:0_var(--drop)] sm:first:ml-0 sm:hover:z-10 sm:hover:[rotate:0deg] sm:hover:[translate:0_-18px]"
          >
            <motion.button layoutId={c.id} type="button" onClick={() => play(c.id)} aria-label={`Play ${c.title}`} className="block w-full overflow-hidden rounded-[5%/3%] shadow-[0_12px_26px_rgb(0_0_0/0.45)]" transition={{ type: "spring", stiffness: 260, damping: 24 }}>
              <Picture src={c.src} alt="" sizes="(min-width: 640px) 140px, 27vw" className="block aspect-[11/18] w-full object-cover" />
            </motion.button>
          </li>
        ))}
      </ul>
      {set === "Mystery" && (
        <div className="flex items-center justify-center gap-3 border-t border-hair pt-4">
          {["gold", "wood"].map((k) => (
            <motion.button
              key={k}
              type="button"
              onClick={() => play(rest[Math.floor(Math.random() * rest.length)]!.id)}
              whileHover={{ y: -6, rotate: k === "gold" ? -3 : 3 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Open a chest: it deals a mystery card"
              className="w-[4.5rem] sm:w-24"
            >
              <img src={`/art/game/chest-${k}.webp`} alt="" width={640} height={640} loading="lazy" className="block h-auto w-full" />
            </motion.button>
          ))}
          <p className="font-hand text-[1.2rem] font-bold leading-tight text-cream">← open a chest</p>
        </div>
      )}
    </LayoutGroup>
  );
}

/** One map. With the magnifying glass on, a lens follows the pointer (or a finger) and shows that spot much larger. */
function MapView({ map, glass, onOpen }: { map: Work; glass: boolean; onOpen: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLSpanElement>(null);
  const ZOOM = 2.6;
  const look = (e: React.PointerEvent) => {
    const el = box.current;
    const l = lens.current;
    if (!glass || !el || !l) return;
    const r = el.getBoundingClientRect();
    const x = Math.min(r.width, Math.max(0, e.clientX - r.left));
    const y = Math.min(r.height, Math.max(0, e.clientY - r.top));
    const half = l.offsetWidth / 2;
    // Under a finger the lens sits just above it, so the finger doesn't cover what it shows.
    const lift = e.pointerType === "touch" ? half + 28 : 0;
    l.style.opacity = "1";
    l.style.transform = `translate(${x - half}px, ${y - half - lift}px)`;
    l.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
    l.style.backgroundPosition = `${half - x * ZOOM}px ${half - y * ZOOM}px`;
  };
  const away = () => lens.current && (lens.current.style.opacity = "0");
  return (
    <div
      ref={box}
      onPointerMove={look}
      onPointerDown={look}
      onPointerLeave={away}
      onPointerUp={(e) => e.pointerType === "touch" && away()}
      className={`group relative rounded-xl border border-hair bg-wall ${glass ? "cursor-none touch-none" : ""}`}
    >
      <button type="button" onClick={() => !glass && onOpen()} className="block w-full overflow-hidden rounded-xl" aria-label={`${map.title}: look closer`}>
        <Picture src={map.src} alt="" sizes="(min-width: 640px) 44vw, 90vw" className="block h-auto w-full" />
      </button>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-xl bg-[linear-gradient(transparent,rgb(0_0_0/0.8))] px-3 pb-2 pt-8">
        <span className="block font-display text-base font-semibold leading-tight text-white">{map.title}</span>
        <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-white/70">{map.meta}</span>
      </span>
      {/* The glass. It is moved by writing its position directly (no re-render per pointer move). */}
      <span
        ref={lens}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-10 size-28 rounded-full border-4 border-[#f1ece1] bg-no-repeat opacity-0 shadow-[0_10px_30px_rgb(0_0_0/0.55)] transition-opacity duration-150 sm:size-40"
        style={{ backgroundImage: `url(${pic(map.src).src})`, backgroundColor: "#111014" }}
      >
        <i className="absolute -bottom-9 -right-4 block h-12 w-3 -rotate-45 rounded-full bg-[#2a2830] ring-2 ring-[#f1ece1]" />
      </span>
    </div>
  );
}

/** The game board, painted and in pixels, with a magnifying glass to look closer, and the banner that explains the game. */
function Board() {
  const open = useLightbox();
  const [glass, setGlass] = useState(false);
  // On a phone the two boards take turns at full width; from a tablet up they stand side by side.
  const [shown, setShown] = useState(0);
  const all = [...maps, ...banner];
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={() => setGlass((g) => !g)} aria-pressed={glass} className={`${CAP} ${glass ? CAP_LILAC : CAP_PAPER} px-3.5`}>
          <Search className="size-4" aria-hidden="true" /> <span className="max-sm:hidden">Magnifying&nbsp;</span>glass
        </button>
        {banner[0] && (
          <button type="button" onClick={() => open(all, maps.length)} className={`${CAP} ${CAP_PAPER} px-3.5`}>
            <span className="max-sm:hidden">The game's&nbsp;</span>banner
          </button>
        )}
        <p className="font-hand text-[1.1rem] font-bold leading-tight text-cream max-sm:basis-full">{glass ? "Move over the map (or drag a finger) to look closer." : "← pick up the glass"}</p>
      </div>
      <div className="mb-3 inline-flex gap-1 rounded-full border border-hair bg-night/60 p-1 sm:hidden" role="group" aria-label="Which board">
        {["Painted", "Pixel"].map((label, i) => (
          <button key={label} type="button" aria-pressed={shown === i} onClick={() => setShown(i)} className={`min-h-9 rounded-full px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] ${shown === i ? "bg-lilac text-night" : "text-muted"}`}>
            {label}
          </button>
        ))}
      </div>
      {/* The two boards are 3:4 and 4:3: in columns of 9 and 16 they stand at the same height. */}
      <div className="grid items-start gap-3 sm:grid-cols-[9fr_16fr] sm:gap-5">
        {maps.map((m, i) => (
          <div key={m.id} className={i === shown ? "max-sm:mx-auto max-sm:w-full" + (i === 0 ? " max-sm:max-w-[min(100%,42svh)]" : "") : "max-sm:hidden"}>
            <MapView map={m} glass={glass} onOpen={() => open(all, i)} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Game() {
  const [tab, setTab] = useState<Tab>("Characters");
  const [pose, setPose] = useState(0);
  return (
    <section id="game" className="scroll-mt-16 bg-hall py-14 md:py-16">
      <div className="wrap">
        <div className="flex items-start justify-between gap-4 sm:items-end sm:gap-6">
          <div className="min-w-0 max-w-xl">
            <Kicker>Game art · a set of {cards.length} cards, a board and a mascot</Kicker>
            <h2 className="display mt-3 text-[clamp(2.1rem,5vw,4rem)]">
              Gora Na <span className="serif-i text-lilac-hi">Explorer</span>
            </h2>
            <p className="mt-2.5 text-muted max-sm:text-[0.88rem] max-sm:leading-snug">A board game about Filipino folklore. I drew its cards (a few with a teammate), its board and its star. Pick a deck and play a card.</p>
          </div>
          {/* The stars: click one and they all strike another pose. One on a phone, three from a tablet up. */}
          <div className="flex shrink-0 items-end">
            {[0, 1, 2].map((k) => (
              <motion.button
                key={k}
                type="button"
                onClick={() => setPose((p) => (p + 1) % POSES.length)}
                whileHover={{ y: -6, rotate: k === 1 ? 4 : k ? 8 : -8 }}
                whileTap={{ scale: 0.9 }}
                aria-label="The game's star (click for another pose)"
                className={`${k === 1 ? "z-10 w-[4.5rem] sm:w-32" : "-mx-3 w-24 max-sm:hidden"} ${k === 0 ? "-rotate-12" : k === 2 ? "rotate-12" : ""}`}
              >
                <motion.img
                  key={pose}
                  src={`/art/game/star-${POSES[(pose + k + 3) % POSES.length]}.webp`}
                  alt=""
                  width={640}
                  height={640}
                  initial={{ scale: 0.7, rotate: -12 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 14, delay: k * 0.05 }}
                  className="block h-auto w-full"
                />
              </motion.button>
            ))}
          </div>
        </div>

        <div role="tablist" aria-label="Decks" className="-mx-5 mt-9 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {TABS.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={t === tab} onClick={() => setTab(t)} className={`${CAP} ${t === tab ? CAP_LILAC : CAP_PAPER} shrink-0 px-4`}>
              {t}
              {t !== "Characters" && t !== "The board" && <span className="opacity-60">{cards.filter((c) => c.set === t).length}</span>}
            </button>
          ))}
        </div>

        {/* The table. Its height is held steady so switching decks doesn't move the page. */}
        <div key={tab} role="tabpanel" className="mt-5 min-h-[26rem] animate-[fade-in_0.3s_ease-out] rounded-2xl border border-hair bg-night/50 bg-[radial-gradient(var(--color-hair)_1px,transparent_1.5px)] p-4 [background-size:22px_22px] sm:p-7 md:min-h-[26rem]">
          {tab === "Characters" ? <Characters /> : tab === "The board" ? <Board /> : <Hand set={tab} />}
        </div>
      </div>
    </section>
  );
}
