// A word that shows what it's talking about: hover it (or tap it on a phone) and a small card of thumbnails pops up
// above it; the card links down to that work. Used sparingly, on a few words in the reflections.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ads, webProjects } from "@/content/ojt";
import { certifications } from "@/content/profile";
import { str } from "@/content/tbd";
import { scrollToId } from "../lib/scroll";

type Thumb = { src: string; label: string };
export type PeekKind = "websites" | "systems" | "ads" | "award";

/** The thumbnails for each kind of peek, and where its card leads. */
const small = (src: string) => src.replace(/\.webp$/, "-800.webp");
const PEEKS: Record<PeekKind, { title: string; to: string; go?: string; thumbs: Thumb[] }> = {
  websites: {
    title: "The websites I redesigned",
    to: "websites",
    thumbs: webProjects.filter((p) => p.type === "Website").map((p) => ({ src: small(p.screenshot), label: p.name })),
  },
  systems: {
    title: "The two systems I proposed and built",
    to: "websites",
    thumbs: webProjects.filter((p) => p.name === "APG Onboard" || p.name === "APG Certify").map((p) => ({ src: small(p.screenshot), label: p.name })),
  },
  ads: {
    title: "Some of the video shoots",
    to: "ads",
    thumbs: ads.filter((a) => a.thumb).map((a) => ({ src: a.thumb!, label: a.title })),
  },
  award: {
    title: "Best in Listing, October 2026",
    to: "certifications",
    go: "See it on the certifications floor",
    thumbs: certifications
      .filter((c) => c.image?.includes("best-in-listing"))
      .map((c) => ({ src: c.image!.replace(/\.webp$/, "-900.webp"), label: str(c.name) })),
  },
};

export function Peek({ kind, children }: { kind: PeekKind; children: ReactNode }) {
  const peek = PEEKS[kind];
  const word = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ left: 0, top: 0, below: false });
  const closing = useRef(0);
  const show = () => {
    window.clearTimeout(closing.current);
    setOpen(true);
  };
  const hide = () => {
    window.clearTimeout(closing.current);
    closing.current = window.setTimeout(() => setOpen(false), 160);
  };

  // Place the card above the word (below it when there's no room), kept inside the screen.
  useLayoutEffect(() => {
    if (!open || !word.current || !card.current) return;
    const w = word.current.getBoundingClientRect();
    const c = card.current.getBoundingClientRect();
    const below = w.top < c.height + 16;
    const left = Math.min(Math.max(12, w.left + w.width / 2 - c.width / 2), innerWidth - c.width - 12);
    setPos({ left, top: below ? w.bottom + 10 : w.top - c.height - 10, below });
  }, [open]);

  // It closes on scroll, on Escape and on a tap elsewhere.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    // Smooth scrolling eases on for a moment after the wheel stops: only a real move of the page closes it.
    const y0 = window.scrollY;
    const scrolled = () => Math.abs(window.scrollY - y0) > 40 && close();
    const away = (e: PointerEvent) => {
      if (!word.current?.contains(e.target as Node) && !card.current?.contains(e.target as Node)) close();
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("scroll", scrolled, { passive: true });
    addEventListener("pointerdown", away);
    addEventListener("keydown", esc);
    return () => {
      removeEventListener("scroll", scrolled);
      removeEventListener("pointerdown", away);
      removeEventListener("keydown", esc);
    };
  }, [open]);
  useEffect(() => () => window.clearTimeout(closing.current), []);

  return (
    <>
      <span
        ref={word}
        onPointerEnter={(e) => e.pointerType === "mouse" && show()}
        onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
        onClick={() => (open ? setOpen(false) : show())}
        className="cursor-help underline decoration-gold/70 decoration-dotted decoration-2 underline-offset-[0.18em] hover:text-gold-hi"
      >
        {children}
      </span>
      {open &&
        createPortal(
          <div
            ref={card}
            onPointerEnter={(e) => e.pointerType === "mouse" && show()}
            onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
            style={{ left: pos.left, top: pos.top }}
            className="peek-in fixed z-[60] w-[min(20rem,calc(100vw-24px))] rounded-xl border border-gold/50 bg-[#0d0d0e]/95 p-3 font-sans text-paper shadow-[0_20px_50px_rgb(0_0_0/0.6)] backdrop-blur-sm"
          >
            <p className="eyebrow mb-2 text-[10px]">{peek.title}</p>
            <ul className={`grid gap-2 ${peek.thumbs.length === 1 ? "grid-cols-1" : peek.thumbs.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
              {peek.thumbs.map((t) => (
                <li key={t.src}>
                  <img src={t.src} alt="" loading="lazy" className={`w-full rounded-md object-cover object-top ${kind === "ads" ? "aspect-[4/5]" : kind === "award" ? "aspect-[842/595]" : "aspect-[16/10]"}`} />
                  <p className="mt-1 truncate text-[11px] text-muted">{t.label}</p>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                scrollToId(peek.to);
              }}
              className="mt-2 min-h-9 w-full rounded-md border border-line text-[11px] uppercase tracking-[0.14em] text-gold-hi hover:border-gold"
            >
              {peek.go ?? "See them in my OJT works"}
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
