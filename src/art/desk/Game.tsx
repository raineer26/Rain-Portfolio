// Gora Na Explorer: everything I drew for the board game, kept together on one card table instead of one long wall.
// Characters come with their skill cards; each rarity is a hand of cards; the board has its two versions; and the
// chest deals a mystery card. Any card opens large on a click.
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { Maximize2, Search, Undo2, ZoomIn } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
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
    <div className="grid items-center gap-6 md:max-lg:grid-cols-[auto_minmax(0,1fr)] md:max-lg:gap-10">
      <div className="mx-auto flex items-end [--big:min(38vw,12.5rem)] [--small:min(21vw,7.5rem)]">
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
      <div className="flex min-h-[inherit] flex-col">
        {/* The mat: the card that's been played, large, and what it says. */}
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 sm:gap-7">
          <div className="relative w-[34vw] max-w-40 sm:w-44 sm:max-w-none lg:w-48">
            <div className="aspect-[11/18] rounded-[7%/4.5%] border-2 border-dashed border-cream/25" />
            {!card && <p className="absolute inset-0 grid place-items-center px-3 text-center font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-dim">Play a card here</p>}
            {card && (
              <>
                {/* The landing: a flash behind the card, two rings and a scatter of sparks. Drawn once per card played. */}
                {!reduce && (
                  <span key={played!.n} aria-hidden="true" className="pointer-events-none absolute inset-0">
                    <motion.span className="absolute -inset-x-[55%] -inset-y-[28%]" style={{ background: `radial-gradient(ellipse closest-side, ${glow}, transparent)` }} initial={{ opacity: 0 }} animate={{ opacity: [0, 0.9, 0.3] }} transition={{ duration: 0.9, delay: 0.28, times: [0, 0.25, 1] }} />
                    {[0, 1].map((k) => (
                      <motion.span key={k} className="absolute inset-0 rounded-[7%/4.5%] border-2" style={{ borderColor: glow }} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: [0.9, 1.7], opacity: [0.9, 0] }} transition={{ duration: 0.75, delay: 0.3 + k * 0.16, ease: "easeOut" }} />
                    ))}
                    {Array.from({ length: 8 }, (_, k) => {
                      const a = (k / 8) * Math.PI * 2 + 0.4;
                      return (
                        <motion.span key={k} className="absolute left-1/2 top-1/2 size-1.5 rounded-full" style={{ backgroundColor: glow }} initial={{ x: 0, y: 0, opacity: 0 }} animate={{ x: Math.cos(a) * 130, y: Math.sin(a) * 170, opacity: [0, 1, 0] }} transition={{ duration: 0.7, delay: 0.32, ease: "easeOut" }} />
                      );
                    })}
                  </span>
                )}
                <motion.button key={card.id} layoutId={card.id} type="button" onClick={() => open(hand, hand.indexOf(card))} aria-label={`${card.title}: look closer`} className="absolute inset-0 block overflow-hidden rounded-[5%/3%] shadow-[0_18px_40px_rgb(0_0_0/0.55)]" transition={{ type: "spring", stiffness: 240, damping: 24 }}>
                  <Picture src={card.src} alt="" sizes="(min-width: 640px) 200px, 34vw" className="block size-full object-cover" />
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
                <h3 className="display mt-1 text-[clamp(1.5rem,3.2vw,2.5rem)]">{card.title}</h3>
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
              <p className="max-w-xs font-hand text-[1.3rem] font-bold leading-tight text-cream sm:text-[1.45rem]">{set === "Mystery" ? "Pick a card from the hand, or open a chest and see what it deals." : "Pick a card from the hand and play it."}</p>
            )}
          </div>
        </div>

        {/* Along the bottom: the chests (for the mystery deck) on the left, the hand, small, on the right. */}
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div className="flex shrink-0 items-end gap-1">
            {set === "Mystery" &&
              ["gold", "wood"].map((k) => (
                <motion.button
                  key={k}
                  type="button"
                  onClick={() => play(rest[Math.floor(Math.random() * rest.length)]!.id)}
                  whileHover={{ y: -6, rotate: k === "gold" ? -3 : 3 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label="Open a chest: it deals a mystery card"
                  className="w-14 sm:w-20"
                >
                  <img src={`/art/game/chest-${k}.webp`} alt="" width={640} height={640} loading="lazy" className="block h-auto w-full" />
                </motion.button>
              ))}
          </div>
          <ul className="flex min-w-0 flex-1 justify-end pb-1 pt-3">
            {rest.map((c, i) => (
              <li
                key={c.id}
                style={
                  {
                    "--turn": `${(i - mid) * 4}deg`,
                    "--drop": `${Math.abs(i - mid) * Math.abs(i - mid) * 2.5}px`,
                    // Small cards, each overlapping the one before by a quarter, and the whole hand fits its corner.
                    "--w": `min(5.25rem, calc(100% / ${(rest.length * 0.75 + 0.25).toFixed(2)}))`,
                  } as CSSProperties
                }
                className="ml-[calc(var(--w)*-0.25)] w-[var(--w)] shrink-0 origin-bottom transition-[translate,rotate] duration-300 [rotate:var(--turn)] [translate:0_var(--drop)] first:ml-0 hover:z-10 hover:[rotate:0deg] hover:[translate:0_-14px]"
              >
                <motion.button layoutId={c.id} type="button" onClick={() => play(c.id)} aria-label={`Play ${c.title}`} className="block w-full overflow-hidden rounded-[5%/3%] shadow-[0_8px_18px_rgb(0_0_0/0.45)]" transition={{ type: "spring", stiffness: 240, damping: 24 }}>
                  <Picture src={c.src} alt="" sizes="90px" className="block aspect-[11/18] w-full object-cover" />
                </motion.button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </LayoutGroup>
  );
}

/**
 * One map. With the magnifying glass on, a lens follows the pointer (or a finger) and shows that spot much larger;
 * the mouse wheel or a trackpad pinch over the map makes it stronger or weaker.
 */
function MapView({ map, glass, zoom, size, onWheelZoom, onOpen }: { map: Work; glass: boolean; zoom: number; size: number; onWheelZoom: (dir: number) => void; onOpen: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLSpanElement>(null);
  const last = useRef<{ x: number; y: number; touch: boolean } | null>(null);
  // The glass is moved by writing its position directly (no re-render per pointer move).
  const draw = () => {
    const el = box.current;
    const l = lens.current;
    const at = last.current;
    if (!el || !l) return;
    if (!glass || !at) {
      l.style.opacity = "0";
      return;
    }
    const r = el.getBoundingClientRect();
    const x = Math.min(r.width, Math.max(0, at.x - r.left));
    const y = Math.min(r.height, Math.max(0, at.y - r.top));
    const half = size / 2;
    // Under a finger the lens sits just above it, so the finger doesn't cover what it shows.
    const lift = at.touch ? half + 28 : 0;
    l.style.opacity = "1";
    l.style.transform = `translate(${x - half}px, ${y - half - lift}px)`;
    l.style.backgroundSize = `${r.width * zoom}px ${r.height * zoom}px`;
    l.style.backgroundPosition = `${half - x * zoom}px ${half - y * zoom}px`;
  };
  // A new size or strength shows at once, where the glass already is.
  useEffect(draw);
  // The wheel must be heard before the page scrolls, so it is listened to directly.
  useEffect(() => {
    const el = box.current;
    if (!el || !glass) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      onWheelZoom(e.deltaY < 0 ? 1 : -1);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [glass, onWheelZoom]);
  const look = (e: React.PointerEvent) => {
    last.current = { x: e.clientX, y: e.clientY, touch: e.pointerType === "touch" };
    draw();
  };
  const away = () => {
    last.current = null;
    draw();
  };
  return (
    <div
      ref={box}
      data-lenis-prevent={glass || undefined}
      onPointerMove={look}
      onPointerDown={look}
      onPointerLeave={away}
      onPointerUp={(e) => e.pointerType === "touch" && away()}
      className={`group relative rounded-xl border border-hair bg-wall ${glass ? "cursor-none touch-none" : ""}`}
    >
      <button type="button" onClick={() => !glass && onOpen()} className="block w-full overflow-hidden rounded-xl" aria-label={`${map.title}: look closer`}>
        <Picture src={map.src} alt="" sizes="(min-width: 1024px) 30vw, 90vw" className="block h-auto w-full" />
      </button>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-xl bg-[linear-gradient(transparent,rgb(0_0_0/0.8))] px-2.5 pb-1.5 pt-7">
        <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-white/85">{map.meta}</span>
      </span>
      <span
        ref={lens}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-10 rounded-full border-4 border-[#f1ece1] bg-no-repeat opacity-0 shadow-[0_10px_30px_rgb(0_0_0/0.55)] transition-opacity duration-150"
        style={{ width: size, height: size, backgroundImage: `url(${pic(map.src).src})`, backgroundColor: "#111014" }}
      >
        <i className="absolute -bottom-[26%] -right-[12%] block h-[36%] w-[9%] -rotate-45 rounded-full bg-[#2a2830] ring-2 ring-[#f1ece1]" />
      </span>
    </div>
  );
}

const ZOOM = { min: 1.5, max: 6, step: 0.4, start: 2.6 };
const GLASS = { min: 100, max: 280, start: 160 };

/** The board, painted and in pixels, and the banner that explains the game: all three under one magnifying glass. */
function Board() {
  const open = useLightbox();
  const [glass, setGlass] = useState(false);
  const [zoom, setZoom] = useState(ZOOM.start);
  const [size, setSize] = useState(GLASS.start);
  // On a phone the three take turns at full width; from a tablet up they stand side by side.
  const [shown, setShown] = useState(0);
  const all = [...maps, ...banner];
  const [wheelZoom] = useState(() => (dir: number) => setZoom((z) => Math.min(ZOOM.max, Math.max(ZOOM.min, +(z + dir * ZOOM.step).toFixed(1)))));
  const slider = "h-1.5 w-24 cursor-pointer appearance-none rounded-full bg-cream/20 accent-[var(--color-lilac)] sm:w-28";
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <button type="button" onClick={() => setGlass((g) => !g)} aria-pressed={glass} className={`${CAP} ${glass ? CAP_LILAC : CAP_PAPER} px-3.5`}>
          <Search className="size-4" aria-hidden="true" /> Magnifying glass
        </button>
        {glass ? (
          <>
            <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              Size
              <input type="range" min={GLASS.min} max={GLASS.max} step={10} value={size} onChange={(e) => setSize(+e.target.value)} className={slider} />
            </label>
            <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              <ZoomIn className="size-4" aria-hidden="true" />
              <span className="sr-only">Zoom</span>
              <input type="range" min={ZOOM.min} max={ZOOM.max} step={0.1} value={zoom} onChange={(e) => setZoom(+e.target.value)} className={slider} />
              <span className="w-8 tabular-nums text-cream">{zoom.toFixed(1)}×</span>
            </label>
            <p className="font-hand text-[1.05rem] font-bold leading-tight text-cream max-sm:basis-full">Move over a map. Scroll (or pinch a trackpad) to zoom.</p>
          </>
        ) : (
          <p className="font-hand text-[1.1rem] font-bold leading-tight text-cream">← pick up the glass</p>
        )}
      </div>
      <div className="mb-3 inline-flex gap-1 rounded-full border border-hair bg-night/60 p-1 sm:hidden" role="group" aria-label="Which one">
        {["Painted", "Pixel", "Banner"].map((label, i) => (
          <button key={label} type="button" aria-pressed={shown === i} onClick={() => setShown(i)} className={`min-h-9 rounded-full px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] ${shown === i ? "bg-lilac text-night" : "text-muted"}`}>
            {label}
          </button>
        ))}
      </div>
      {/* The three are 3:4, 4:3 and a tall strip: in columns as wide as their shapes they stand at the same height. */}
      <div className="grid items-start gap-3 sm:grid-cols-[0.75fr_1.333fr_0.395fr] sm:gap-4">
        {all.map((m, i) => (
          <div key={m.id} className={i === shown ? `max-sm:mx-auto max-sm:w-full ${i === 0 ? "max-sm:max-w-[min(100%,44svh)]" : i === 2 ? "max-sm:max-w-[24svh]" : ""}` : "max-sm:hidden"}>
            <MapView map={m} glass={glass} zoom={zoom} size={size} onWheelZoom={wheelZoom} onOpen={() => open(all, i)} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Game() {
  const [tab, setTab] = useState<Tab>("Characters");
  const [pose, setPose] = useState(0);
  const star = (k: number, className: string) => (
    <motion.button
      key={k}
      type="button"
      onClick={() => setPose((p) => (p + 1) % POSES.length)}
      whileHover={{ y: -6, rotate: k === 1 ? 4 : k ? 8 : -8 }}
      whileTap={{ scale: 0.9 }}
      aria-label="The game's star (click for another pose)"
      className={className}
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
  );
  return (
    <section id="game" className="scroll-mt-16 bg-hall py-14 md:py-16">
      {/* Wide: the title, the stars and the decks on the left; the table on the right. Narrower: one above the other. */}
      <div className="wrap grid gap-5 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:items-center lg:gap-12">
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Kicker>Game art · {cards.length} cards, a board and a mascot</Kicker>
              <h2 className="display mt-3 text-[clamp(2.1rem,5vw,4.2rem)]">
                Gora Na <span className="serif-i text-lilac-hi">Explorer</span>
              </h2>
            </div>
            {/* One star beside the title on smaller screens. */}
            {star(1, "w-[4.5rem] shrink-0 sm:w-24 lg:hidden")}
          </div>
          <p className="mt-2.5 max-w-md text-muted max-sm:text-[0.88rem] max-sm:leading-snug">A board game about Filipino folklore. I drew its cards (a few with a teammate), its board and its star. Pick a deck and play a card.</p>
          {/* Three stars on a wide screen: click one and they all strike another pose. */}
          <div className="mt-6 hidden items-end lg:flex">
            {star(0, "-mr-3 w-24 -rotate-12")}
            {star(1, "z-10 w-32")}
            {star(2, "-ml-3 w-24 rotate-12")}
          </div>
          <div role="tablist" aria-label="Decks" className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
            {TABS.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={t === tab} onClick={() => setTab(t)} className={`${CAP} ${t === tab ? CAP_LILAC : CAP_PAPER} shrink-0 px-3.5`}>
                {t}
                {t !== "Characters" && t !== "The board" && <span className="opacity-60">{cards.filter((c) => c.set === t).length}</span>}
              </button>
            ))}
          </div>
        </div>

        {/* The table. Its height is held steady so switching decks doesn't move the page. */}
        <div key={tab} role="tabpanel" className="min-h-[25rem] animate-[fade-in_0.3s_ease-out] rounded-2xl border border-hair bg-night/50 bg-[radial-gradient(var(--color-hair)_1px,transparent_1.5px)] p-4 [background-size:22px_22px] sm:min-h-[31rem] sm:p-6">
          {tab === "Characters" ? <Characters /> : tab === "The board" ? <Board /> : <Hand set={tab} />}
        </div>
      </div>
    </section>
  );
}
