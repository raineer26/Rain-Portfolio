// A distant city behind the towers. Heights come from a fixed seed so the skyline never changes between visits.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rand = seeded(26);
const BUILDINGS = Array.from({ length: 46 }, (_, i) => {
  const w = 22 + Math.round(rand() * 34);
  const h = 50 + Math.round(rand() * (i % 7 === 3 ? 230 : 150));
  return { w, h, shade: rand() > 0.5 ? "#121318" : "#16171c" };
});
let cursor = 0;
const PLACED = BUILDINGS.map((b) => {
  const x = cursor;
  cursor += b.w + 2;
  return { ...b, x };
});
const WIDTH = cursor;

export default function Skyline({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${WIDTH} 300`} preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="sk-win" width="9" height="12" patternUnits="userSpaceOnUse">
          <rect x="2" y="3" width="3" height="4" fill="#c9a14a" opacity="0.22" />
        </pattern>
        <pattern id="sk-win-2" width="27" height="36" patternUnits="userSpaceOnUse">
          <rect x="11" y="15" width="3" height="4" fill="#f1dc9a" opacity="0.5" />
        </pattern>
      </defs>
      {PLACED.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={300 - b.h} width={b.w} height={b.h} fill={b.shade} />
          <rect x={b.x + 3} y={300 - b.h + 8} width={b.w - 6} height={b.h - 8} fill={i % 3 === 0 ? "url(#sk-win-2)" : "url(#sk-win)"} />
        </g>
      ))}
    </svg>
  );
}
