import { FLOORS, useFloor } from "../lib/scroll";

/** Desktop navigation styled as an elevator's call panel: top floor first, the current floor lit. */
export default function ElevatorPanel() {
  const { floor } = useFloor();
  const floors = [...FLOORS].reverse();
  return (
    <nav
      aria-label="Floors"
      className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 xl:block"
    >
      <ul className="brushed grid gap-2 rounded-[22px] border border-line p-2.5 shadow-2xl shadow-black/60">
        {floors.map((f) => {
          const active = f.id === floor.id;
          return (
            <li key={f.id} className="group relative">
              <a
                href={`#${f.id}`}
                aria-label={f.id === "top" ? "Ground floor: back to the top" : `Floor ${f.n}: ${f.title}`}
                aria-current={active ? "location" : undefined}
                className={`grid size-11 place-items-center rounded-full border font-mono text-[13px] font-semibold tabular-nums no-underline transition-[color,border-color,background-color,box-shadow] duration-200 ${
                  active
                    ? "border-gold-hi bg-gold/15 text-gold-hi shadow-[0_0_14px_rgb(241_220_154/0.45),inset_0_0_8px_rgb(241_220_154/0.25)]"
                    : "border-white/15 bg-black/40 text-muted hover:border-gold hover:text-gold-hi"
                }`}
              >
                {f.n}
              </a>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-md border border-line bg-ink/95 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-paper opacity-0 transition duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100"
              >
                {f.n === "G" ? "Entrance" : `${f.title} · ${f.place}`}
              </span>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
