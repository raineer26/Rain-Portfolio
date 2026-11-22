import { useId, useState } from "react";

/** Before/after comparison for a color grade, driven by a native range input (keyboard and touch work). */
export default function BeforeAfter({ before, after, label }: { before: string; after: string; label: string }) {
  const [pos, setPos] = useState(50);
  const id = useId();
  return (
    <figure className="m-0">
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-gold/50 bg-panel-2 shadow-2xl shadow-black/60 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-gold-hi">
        <img src={after} alt={`${label}, color graded`} width={800} height={1000} loading="lazy" className="absolute inset-0 size-full object-cover" />
        <img
          src={before}
          alt={`${label}, original`}
          width={800}
          height={1000}
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        />
        <span aria-hidden="true" className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-gold-hi shadow-[0_0_12px_#f1dc9a]" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-gold-hi bg-ink/80 text-sm text-gold-hi">
            ⇆
          </span>
        </span>
        <span className="eyebrow absolute left-3 top-3 rounded bg-ink/80 px-2 py-1 text-[10px]">Before</span>
        <span className="eyebrow absolute right-3 top-3 rounded bg-ink/80 px-2 py-1 text-[10px]">After</span>
        <label htmlFor={id} className="sr-only">
          Compare the {label.toLowerCase()} before and after the color grade
        </label>
        {/* The whole photo is the slider's hit area, so dragging anywhere works on touch screens. */}
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>
      <figcaption className="mt-3 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-dim">{label} · drag to compare</figcaption>
    </figure>
  );
}
