// The museum's front, drawn in SVG: pediment with the mascot as its crest, six columns lit from below, two banners
// for what's showing, glass doors glowing warm, the steps, two street lamps and the wet plaza.
// The doors' centre is at (500, 486) in the 1000 x 680 viewBox: the entrance scene zooms in on that point.
import { pic } from "../pic";

export const DOORS = { x: 0.5, y: 486 / 680 };

const COLS = [196, 318, 440, 560, 682, 804];

function Column({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 25} y={262} width={50} height={12} fill="#2e2938" />
      <rect x={x - 21} y={274} width={42} height={8} fill="#28232f" />
      <rect x={x - 18} y={282} width={36} height={290} fill="url(#col)" />
      {[-9, 0, 9].map((d) => (
        <line key={d} x1={x + d} y1={286} x2={x + d} y2={568} stroke="#000" strokeOpacity="0.22" />
      ))}
      <rect x={x - 23} y={572} width={46} height={10} fill="#2e2938" />
    </g>
  );
}

function Banner({ x, label, img, imgH }: { x: number; label: string; img: string; imgH: number }) {
  return (
    <g>
      <line x1={x - 26} y1={262} x2={x - 26} y2={270} stroke="#8d86a0" />
      <line x1={x + 26} y1={262} x2={x + 26} y2={270} stroke="#8d86a0" />
      <path d={`M${x - 30} 270 h60 v190 l-30 -14 l-30 14 z`} style={{ fill: "var(--color-lilac)" }} />
      <path d={`M${x - 30} 270 h60 v190 l-30 -14 l-30 14 z`} fill="url(#bannerShade)" />
      <text x={x} y={287} textAnchor="middle" fontSize="6" letterSpacing="0.8" fill="#1b1726" fontFamily="'Geist Mono Variable', monospace">
        NOW SHOWING
      </text>
      <image href={img} x={x - 22} y={296} width={44} height={imgH} preserveAspectRatio="xMidYMid meet" />
      <text x={x} y={430} textAnchor="middle" fontSize="13" fill="#1b1726" fontFamily="'Fraunces Variable', serif" fontWeight="700">
        {label}
      </text>
    </g>
  );
}

function Lamp({ x }: { x: number }) {
  return (
    <g>
      <ellipse cx={x} cy={640} rx={90} ry={16} fill="url(#pool)" />
      <rect x={x - 2} y={470} width={4} height={170} fill="#1b1822" />
      <rect x={x - 9} y={452} width={18} height={20} rx={3} fill="#ffe7c2" />
      <rect x={x - 11} y={448} width={22} height={5} fill="#1b1822" />
      <circle cx={x} cy={462} r={60} fill="url(#lampGlow)" />
    </g>
  );
}

export default function Facade({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 680" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="col" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#25212d" />
          <stop offset="0.65" stopColor="#3a3341" />
          <stop offset="1" stopColor="#6a5a4c" />
        </linearGradient>
        <linearGradient id="doorGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe7c2" stopOpacity="0.75" />
          <stop offset="1" stopColor="#e4b876" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="winGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe7c2" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ffe7c2" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="bannerShade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.18" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="steps" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#24202b" />
          <stop offset="0.5" stopColor="#5a4b3f" />
          <stop offset="1" stopColor="#24202b" />
        </linearGradient>
        <radialGradient id="lampGlow">
          <stop offset="0" stopColor="#ffe7c2" stopOpacity="0.32" />
          <stop offset="1" stopColor="#ffe7c2" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pool">
          <stop offset="0" stopColor="#ffe7c2" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ffe7c2" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="spill" cx="0.5" cy="0" r="0.8">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pediment" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f1c27" />
          <stop offset="1" stopColor="#2a2532" />
        </linearGradient>
      </defs>

      {/* Back wall of the portico, windows and doors */}
      <rect x={150} y={262} width={700} height={312} fill="#15121b" />
      {[379, 621].map((x) => (
        <g key={x}>
          <rect x={x - 17} y={330} width={34} height={190} rx={17} fill="url(#winGlow)" />
          <line x1={x} y1={330} x2={x} y2={520} stroke="#15121b" strokeWidth="2" />
          <line x1={x - 17} y1={420} x2={x + 17} y2={420} stroke="#15121b" strokeWidth="2" />
        </g>
      ))}
      <rect x={462} y={392} width={76} height={180} fill="url(#doorGlow)" />
      <rect x={462} y={392} width={76} height={180} fill="none" stroke="#2e2938" strokeWidth="4" />
      <line x1={500} y1={392} x2={500} y2={572} stroke="#7a5f3e" strokeWidth="2" />
      <line x1={492} y1={470} x2={492} y2={500} stroke="#7a5f3e" strokeWidth="2" />
      <line x1={508} y1={470} x2={508} y2={500} stroke="#7a5f3e" strokeWidth="2" />
      <path d="M456 392 h88 l-6 -14 h-76 z" fill="#2e2938" />

      {/* Pediment, with the mascot as its crest */}
      <polygon points="120,200 880,200 500,84" fill="url(#pediment)" />
      <polygon points="120,200 880,200 500,84" fill="none" stroke="#3a3446" strokeWidth="3" />
      <polygon points="168,192 832,192 500,98" fill="none" stroke="#2f2a39" strokeWidth="2" />
      <circle cx={500} cy={152} r={34} fill="#f2ece1" />
      <image href={pic("/web_logo.png").src} x={466} y={118} width={68} height={68} />
      {/* Entablature and inscription */}
      <rect x={104} y={200} width={792} height={10} fill="#3a3446" />
      <rect x={120} y={210} width={760} height={46} fill="#221e2a" />
      <text x={500} y={241} textAnchor="middle" fontSize="19" letterSpacing="9" fill="#e9e2d6" fillOpacity="0.85" fontFamily="'Fraunces Variable', serif" fontWeight="600">
        ILLUSTRATION · BRANDS · SCREENS
      </text>
      <rect x={110} y={256} width={780} height={6} fill="#3a3446" />

      {COLS.map((x) => (
        <Column key={x} x={x} />
      ))}
      <Banner x={257} label="Folklore" img={pic("/cards/mythical_tikbalang.webp").src} imgH={120} />
      <Banner x={743} label="Screens" img={pic("/logos/LOGO_mathpulse_ai.webp").src} imgH={80} />

      {/* Steps, lit by the doors */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={140 - i * 22} y={582 + i * 11} width={720 + i * 44} height={11} fill="url(#steps)" stroke="#0d0b11" strokeOpacity="0.6" />
      ))}
      <ellipse cx={500} cy={586} rx={200} ry={70} fill="url(#spill)" />
      <Lamp x={44} />
      <Lamp x={956} />
    </svg>
  );
}
