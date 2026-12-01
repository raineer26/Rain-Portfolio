// Gora Na Explorer: everything I drew for the board game, kept together on one card table instead of one long wall.
// Characters come with their skill cards; each rarity is a hand of cards; the board has its two versions; and the
// chest deals a mystery card. Any card opens large on a click.
import { motion, useReducedMotion } from "framer-motion";
import { useState, type CSSProperties } from "react";
import { byRoom, type Work } from "../catalog";
import { Picture } from "../components/Art";
import { useLightbox } from "../components/Lightbox";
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

/** A hand of cards. On a phone it is a row to swipe; from a tablet up the cards fan out, and one lifts on hover. */
function Hand({ set }: { set: (typeof HANDS)[number] }) {
  const open = useLightbox();
  const hand = cards.filter((c) => c.set === set);
  const mid = (hand.length - 1) / 2;
  return (
    <div>
      <ul className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-4 pt-2 [scrollbar-width:none] sm:mx-0 sm:justify-center sm:gap-0 sm:overflow-visible sm:px-0 sm:pb-10 sm:pt-8">
        {hand.map((c, i) => (
          <li
            key={c.id}
            style={
              {
                "--turn": `${(i - mid) * 4}deg`,
                "--drop": `${Math.abs(i - mid) * Math.abs(i - mid) * 4}px`,
                // Every card overlaps the one before it by a fifth, and the whole hand fits the table.
                "--w": `min(10rem, calc(94% / ${(hand.length * 0.8 + 0.2).toFixed(2)}))`,
              } as CSSProperties
            }
            className="w-[40vw] max-w-44 shrink-0 snap-center transition-[translate,rotate] duration-300 sm:ml-[calc(var(--w)*-0.2)] sm:w-[var(--w)] sm:max-w-none sm:origin-bottom sm:[rotate:var(--turn)] sm:[translate:0_var(--drop)] sm:first:ml-0 sm:hover:z-10 sm:hover:[rotate:0deg] sm:hover:[translate:0_-22px]"
          >
            <Card card={c} onOpen={() => open(hand, i)} sizes="(min-width: 640px) 170px, 40vw" className="w-full" />
          </li>
        ))}
      </ul>
      {set === "Mystery" && <Chests hand={hand} />}
    </div>
  );
}

/** Open a chest and it deals a mystery card: it could help, it could hurt. */
function Chests({ hand }: { hand: Work[] }) {
  const open = useLightbox();
  const reduce = useReducedMotion();
  const [drawn, setDrawn] = useState<{ i: number; n: number } | null>(null);
  const draw = () => setDrawn((d) => ({ i: Math.floor(Math.random() * hand.length), n: (d?.n ?? 0) + 1 }));
  const card = drawn ? hand[drawn.i] : undefined;
  return (
    <div className="mt-2 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 border-t border-hair pt-6">
      <div className="flex items-end gap-2">
        {["gold", "wood"].map((k) => (
          <motion.button key={k} type="button" onClick={draw} whileHover={{ y: -6, rotate: k === "gold" ? -3 : 3 }} whileTap={{ scale: 0.92 }} aria-label="Open a chest: draw a mystery card" className="w-24 sm:w-28">
            <img src={`/art/game/chest-${k}.webp`} alt="" width={640} height={640} loading="lazy" className="block h-auto w-full" />
          </motion.button>
        ))}
      </div>
      <div className="flex min-h-28 items-center gap-4" role="status">
        {card ? (
          <>
            <motion.div key={drawn!.n} initial={reduce ? false : { y: 30, rotate: -14, scale: 0.6, opacity: 0 }} animate={{ y: 0, rotate: -4, scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}>
              <Card card={card} onOpen={() => open(hand, drawn!.i)} sizes="80px" className="w-16" />
            </motion.div>
            <p className="max-w-[13rem] font-hand text-[1.35rem] font-bold leading-tight text-cream">
              You drew “{card.title}”. <span className="text-lilac-hi">{card.meta.includes("disadvantage") ? "Ouch." : "Lucky!"}</span>
            </p>
          </>
        ) : (
          <p className="max-w-[14rem] font-hand text-[1.35rem] font-bold leading-tight text-cream">← Open a chest to draw a mystery card.</p>
        )}
      </div>
    </div>
  );
}

/** The game board, painted and in pixels, and the banner that explains the game. */
function Board() {
  const open = useLightbox();
  const all = [...maps, ...banner];
  return (
    <div className="grid gap-5 sm:grid-cols-[0.75fr_1fr_0.42fr]">
      {all.map((m, i) => (
        <button key={m.id} type="button" onClick={() => open(all, i)} className="group relative block overflow-hidden rounded-xl border border-hair bg-wall text-left" aria-label={`${m.title}: look closer`}>
          <Picture src={m.src} alt="" sizes="(min-width: 640px) 34vw, 90vw" className="block h-56 w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04] sm:h-[22rem]" />
          <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,rgb(0_0_0/0.82))] p-3 pt-10">
            <span className="block font-display text-lg font-semibold leading-tight text-white">{m.title}</span>
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-white/70">{m.meta}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

export default function Game() {
  const [tab, setTab] = useState<Tab>("Characters");
  const [pose, setPose] = useState(0);
  return (
    <section id="game" className="scroll-mt-16 bg-hall py-20 md:py-24">
      <div className="wrap">
        <div className="flex items-start justify-between gap-4 sm:items-end sm:gap-6">
          <div className="min-w-0 max-w-xl">
            <Kicker>Game art · a set of {cards.length} cards, a board and a mascot</Kicker>
            <h2 className="display mt-3 text-[clamp(2.1rem,5vw,4rem)]">
              Gora Na <span className="serif-i text-lilac-hi">Explorer</span>
            </h2>
            <p className="mt-4 text-muted">A board game about Filipino folklore. I drew its cards (a few with a teammate), its board and its star. Pick a deck, and click any card for a closer look.</p>
          </div>
          {/* The star: click it and it strikes another pose. */}
          <motion.button
            type="button"
            onClick={() => setPose((p) => (p + 1) % POSES.length)}
            whileHover={{ rotate: 6, scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            aria-label="The game's star (click for another pose)"
            className="w-20 shrink-0 sm:w-36"
          >
            <motion.img
              key={pose}
              src={`/art/game/star-${POSES[pose]}.webp`}
              alt=""
              width={640}
              height={640}
              initial={{ scale: 0.7, rotate: -12 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 14 }}
              className="block h-auto w-full"
            />
          </motion.button>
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
        <div key={tab} role="tabpanel" className="mt-6 min-h-[30rem] animate-[fade-in_0.3s_ease-out] rounded-2xl border border-hair bg-night/50 bg-[radial-gradient(var(--color-hair)_1px,transparent_1.5px)] p-5 [background-size:22px_22px] sm:p-8 md:min-h-[27rem]">
          {tab === "Characters" ? <Characters /> : tab === "The board" ? <Board /> : <Hand set={tab} />}
        </div>
      </div>
    </section>
  );
}
