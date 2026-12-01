// The résumé, on the visitor's terms: a small menu to view it (the browser's PDF viewer, in a new tab) or download it,
// instead of a link that downloads on every click.
import { ChevronDown, Download, Eye } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { site } from "../site";

const ITEM = "flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm text-cream no-underline hover:bg-white/6 focus-visible:bg-white/6";

export function ResumeMenu({ className = "btn btn-line", label = "Résumé", up = false }: { className?: string; label?: string; up?: boolean }) {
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
    <div ref={wrap} className="relative">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className={className}>
        {label} <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <div
          id={id}
          className={`absolute right-0 z-50 w-56 rounded-xl border border-hair bg-wall p-1.5 shadow-2xl shadow-black/60 ${up ? "bottom-full mb-2" : "top-full mt-2"}`}
        >
          <a href={site.resume} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className={ITEM}>
            <Eye className="size-4 text-lilac" aria-hidden="true" /> View it
            <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-dim">new tab</span>
          </a>
          <a href={site.resume} download onClick={() => setOpen(false)} className={ITEM}>
            <Download className="size-4 text-lilac" aria-hidden="true" /> Download
            <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-dim">PDF</span>
          </a>
        </div>
      )}
    </div>
  );
}

/** The same choice as two plain links, for places with room for both. */
export function ResumeLinks({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-5 gap-y-2 ${className}`}>
      <a href={site.resume} target="_blank" rel="noreferrer" className="link-draw inline-flex items-center gap-1.5">
        <Eye className="size-4" aria-hidden="true" /> View my résumé
      </a>
      <a href={site.resume} download className="link-draw inline-flex items-center gap-1.5">
        <Download className="size-4" aria-hidden="true" /> Download it (PDF)
      </a>
    </span>
  );
}
