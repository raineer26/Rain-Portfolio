// The twin towers, drawn in SVG. Tower B is tower A mirrored, so the pair reads as one building.
// The entrance doors sit at (300, 823) in the 600×1000 viewBox: the hero zooms in on that point.
export const DOOR_ORIGIN = { x: 0.5, y: 0.823 };
export const GROUND = 0.85;

const LIT_A: [number, number, number][] = [
  [0, 0, 0.95], [3, 0, 0.7], [1, 1, 0.85], [4, 1, 0.6], [5, 1, 0.9], [2, 2, 0.75],
  [0, 3, 0.6], [3, 3, 0.95], [5, 3, 0.7], [1, 4, 0.65], [4, 4, 0.9],
];
const LIT_B: [number, number, number][] = [
  [2, 0, 0.7], [5, 0, 0.5], [0, 1, 0.6], [3, 2, 0.8], [1, 3, 0.55], [4, 4, 0.75],
  [2, 5, 0.6], [5, 5, 0.8], [0, 6, 0.7], [3, 6, 0.5],
];

/**
 * `uid` keeps SVG ids unique when the towers appear twice on the page.
 * `lights`: "on" plays the lights-coming-on animation; "var" lets a parent switch them off via the --off CSS variable.
 */
export default function Towers({
  className,
  uid = "tw",
  lights = "on",
  ground = ["#131215", "#09090a"],
  paused = false,
}: {
  className?: string;
  uid?: string;
  lights?: "on" | "var";
  /** The colours of the ground under the reflection (top, bottom), so the veil blends into it. */
  ground?: [string, string];
  /** Stops the blinking roof lights while the towers are off-screen (an endless SVG animation costs work every frame). */
  paused?: boolean;
}) {
  return (
    <svg viewBox="0 0 600 1000" className={className} aria-hidden="true" focusable="false" data-paused={paused}>
      <defs>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1dc9a" />
          <stop offset="0.5" stopColor="#c9a14a" />
          <stop offset="1" stopColor="#8a6420" />
        </linearGradient>
        <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#111114" />
          <stop offset="0.7" stopColor="#1c1c21" />
          <stop offset="1" stopColor="#24242a" />
        </linearGradient>
        {/* The lit crown band under the roof line, and the faint light the towers throw on each other's inner faces */}
        <linearGradient id={`${uid}-crown`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1dc9a" stopOpacity="0.26" />
          <stop offset="1" stopColor="#f1dc9a" stopOpacity="0.03" />
        </linearGradient>
        <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f1dc9a" stopOpacity="0" />
          <stop offset="1" stopColor="#f1dc9a" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id={`${uid}-door`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e7b8" />
          <stop offset="1" stopColor="#c9a14a" />
        </linearGradient>
        {/* The reflection fades into the ground under a ground-coloured veil. (A mask or a group opacity would make
            the browser redraw the whole building off-screen on every frame of the zoom.) */}
        <linearGradient id={`${uid}-veil`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ground[0]} stopOpacity="0.84" />
          <stop offset="0.53" stopColor={ground[1]} stopOpacity="0.925" />
          <stop offset="1" stopColor={ground[1]} stopOpacity="1" />
        </linearGradient>
        <clipPath id={`${uid}-below`}>
          <rect x="0" y="850" width="600" height="150" />
        </clipPath>
        <clipPath id={`${uid}-clip`}>
          <polygon points="110,780 110,170 250,120 250,780" />
        </clipPath>
        <pattern id={`${uid}-dim`} x="120" y="124" width="20" height="14" patternUnits="userSpaceOnUse">
          <rect x="3" y="3" width="14" height="8" fill="#25262d" />
        </pattern>
        <pattern id={`${uid}-lit-a`} x="120" y="124" width="120" height="70" patternUnits="userSpaceOnUse">
          {LIT_A.map(([c, r, o]) => (
            <rect key={`${c}-${r}`} x={c * 20 + 3} y={r * 14 + 3} width="14" height="8" fill="#f1dc9a" opacity={o} />
          ))}
        </pattern>
        <pattern id={`${uid}-lit-b`} x="120" y="124" width="120" height="98" patternUnits="userSpaceOnUse">
          {LIT_B.map(([c, r, o]) => (
            <rect key={`${c}-${r}`} x={c * 20 + 3} y={r * 14 + 3} width="14" height="8" fill="#d9b25e" opacity={o} />
          ))}
        </pattern>

        <g id={`${uid}-tower`}>
          <polygon points="110,780 110,170 250,120 250,780" fill={`url(#${uid}-body)`} />
          <g clipPath={`url(#${uid}-clip)`}>
            <rect x="110" y="120" width="140" height="660" fill={`url(#${uid}-dim)`} />
            <g className={lights === "on" ? "lights-on" : "lights-var"}>
              <rect x="110" y="120" width="140" height="660" fill={`url(#${uid}-lit-a)`} />
              <rect x="110" y="120" width="140" height="660" fill={`url(#${uid}-lit-b)`} />
            </g>
            {/* Mullion fins every two columns */}
            {[140, 180, 220].map((x) => (
              <rect key={x} x={x - 0.5} y="120" width="1" height="660" fill="#f6f3ec" opacity="0.05" />
            ))}
            {/* Mechanical floors, with a gold trim */}
            {[306, 488, 670].map((y) => (
              <g key={y}>
                <rect x="110" y={y} width="140" height="6" fill="#0c0c0e" />
                <rect x="110" y={y} width="140" height="1" fill="#c9a14a" opacity="0.35" />
              </g>
            ))}
            {/* Crown: a lit band with fins, following the roof line */}
            <polygon points="110,170 250,120 250,150 110,200" fill={`url(#${uid}-crown)`} />
            {Array.from({ length: 13 }, (_, i) => {
              const x = 120 + i * 10;
              const y = 170 - ((x - 110) * 50) / 140;
              return <line key={x} x1={x} y1={y} x2={x} y2={y + 30} stroke="#f1dc9a" strokeOpacity="0.3" />;
            })}
            <line x1="110" y1="200" x2="250" y2="150" stroke="#c9a14a" strokeOpacity="0.45" />
            <rect x="236" y="120" width="14" height="660" fill={`url(#${uid}-rim)`} />
          </g>
          <line x1="110" y1="170" x2="250" y2="120" stroke={`url(#${uid}-gold)`} strokeWidth="2.5" />
          <line x1="250" y1="120" x2="250" y2="780" stroke={`url(#${uid}-gold)`} strokeWidth="1.6" />
          <line x1="110" y1="170" x2="110" y2="780" stroke="#c9a14a" strokeOpacity="0.28" />
          <line x1="232" y1="128" x2="232" y2="54" stroke="#c9a14a" strokeWidth="1.5" />
          <circle cx="232" cy="52" r="2.6" fill="#f1dc9a" className="blink" />
        </g>

        <g id={`${uid}-building`}>
          <use href={`#${uid}-tower`} />
          <use href={`#${uid}-tower`} transform="translate(600 0) scale(-1 1)" />
          {/* Skybridge between the towers */}
          <rect x="250" y="428" width="100" height="24" fill="#17171b" stroke="#c9a14a" strokeOpacity="0.65" />
          <rect x="255" y="435" width="90" height="9" fill="#f1dc9a" opacity="0.6" />
          {[265, 280, 295, 310, 325].map((x) => (
            <rect key={x} x={x} y="435" width="1.5" height="9" fill="#17171b" />
          ))}
          {/* The bridge's two legs, braced against the towers */}
          <path d="M300 452 L252 528 M300 452 L348 528" fill="none" stroke="#c9a14a" strokeOpacity="0.5" strokeWidth="2" />
          {/* Podium and entrance */}
          <rect x="62" y="780" width="476" height="70" fill="#101013" />
          <rect x="62" y="779" width="476" height="2" fill={`url(#${uid}-gold)`} />
          {[96, 140, 184, 416, 460, 504].map((x) => (
            <rect key={x} x={x} y="790" width="2" height="60" fill="#c9a14a" opacity="0.35" />
          ))}
          {/* Lobby glass either side of the door, lit from inside */}
          {[200, 340].map((x) => (
            <g key={x}>
              <rect x={x} y="800" width="60" height="50" fill="#f1dc9a" opacity="0.07" />
              <rect x={x} y="800" width="60" height="1" fill="#c9a14a" opacity="0.4" />
            </g>
          ))}
          <rect x="268" y="797" width="64" height="53" fill={`url(#${uid}-door)`} opacity="0.92" />
          <rect x="268" y="797" width="64" height="53" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="2" />
          <line x1="300" y1="797" x2="300" y2="850" stroke="#8a6420" strokeWidth="1.5" />
          <line x1="295" y1="812" x2="295" y2="834" stroke="#8a6420" strokeWidth="1.5" />
          <line x1="305" y1="812" x2="305" y2="834" stroke="#8a6420" strokeWidth="1.5" />
          <path d="M240 792 h120 l-10 -9 h-100 z" fill={`url(#${uid}-gold)`} />
        </g>
      </defs>

      <use href={`#${uid}-building`} />
      <g clipPath={`url(#${uid}-below)`}>
        <use href={`#${uid}-building`} transform="translate(0 1700) scale(1 -1)" />
      </g>
      <rect x="0" y="850" width="600" height="150" fill={`url(#${uid}-veil)`} />
    </svg>
  );
}
