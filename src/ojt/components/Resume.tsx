// The resume button: a small menu to view the PDF (in a new tab) or download it, instead of downloading on every click.
import { ChevronDown, Download, Eye } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { profile } from "@/content/profile";

const ITEM = "flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm text-paper no-underline hover:bg-white/6 focus-visible:bg-white/6";

export default function ResumeMenu({
  className = "btn btn-line",
  label = "Resume",
  glass,
  up = false,
  wide = false,
}: {
  className?: string;
  label?: string;
  /** The liquid-glass layer to put inside the button. */
  glass?: ReactNode;
  up?: boolean;
  /** Stretch to the parent's width (the floors menu on phones). */
  wide?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={wrap} className={`relative ${wide ? "w-full" : ""}`}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className={`${className} ${wide ? "w-full" : ""}`}>
        {glass}
        {label} <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <div
          id={id}
          className={`absolute z-50 rounded-xl border border-line bg-panel p-1.5 shadow-2xl shadow-black/70 ${wide ? "inset-x-0" : "right-0 w-56"} ${up ? "bottom-full mb-2" : "top-full mt-2"}`}
        >
          <a href={profile.resume.href} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className={ITEM}>
            <Eye className="size-4 text-gold" aria-hidden="true" /> View it
            <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-dim">new tab</span>
          </a>
          <a href={profile.resume.href} download onClick={() => setOpen(false)} className={ITEM}>
            <Download className="size-4 text-gold" aria-hidden="true" /> Download
            <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-dim">PDF</span>
          </a>
        </div>
      )}
    </div>
  );
}
