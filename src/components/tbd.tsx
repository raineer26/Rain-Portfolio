import { isTbd, type Text } from "@/content/tbd";
import { cn } from "@/lib/utils";

/**
 * Renders content text. A tbd() with a sample shows the sample (outlined when the URL has `?tbd`);
 * a tbd() without one shows a dashed amber marker that can't be missed.
 */
export function T({ value }: { value: Text }) {
  if (!isTbd(value)) return <>{value}</>;
  if (value.sample !== undefined) return <span data-tbd={value.note}>{value.sample}</span>;
  return (
    <span className="inline-flex items-baseline gap-1.5 rounded-md border border-dashed border-amber-400/70 bg-amber-400/10 px-1.5 py-0.5 text-[0.85em] font-medium text-amber-200">
      <b className="text-[0.75em] tracking-widest">TBD</b>
      {value.note}
    </span>
  );
}

/** Block placeholder for missing media (screenshots, videos, photos). */
export function TbdBox({ note, className }: { note: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-amber-400/60 bg-amber-400/5 p-4 text-center text-amber-200",
        className,
      )}
    >
      <b className="text-xs tracking-widest">TBD</b>
      <p className="text-sm">{note}</p>
    </div>
  );
}
