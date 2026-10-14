// Synthesizes the reel's music bed (assets/audio/music.wav) and SFX layer (assets/audio/sfx.wav).
// Fully deterministic: seeded noise, fixed arrangement. 150 BPM -> beat 0.4s, 16th 0.1s, bar 1.6s.
// Section bars and SFX times mirror STORYBOARD.md; change both together.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "audio");
const SR = 44100;
const BPM = 150;
const BEAT = 60 / BPM;
const STEP = BEAT / 4;
const BAR = BEAT * 4;
const DURATION = 41.6;
const N = Math.ceil(DURATION * SR);
const at = (bar, step = 0) => bar * BAR + step * STEP;

function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let r = Math.imul(a ^ (a >>> 15), 1 | a);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261014);
const noise = () => rand() * 2 - 1;
const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
const TAU = Math.PI * 2;

// ---------- DSP primitives ----------
class Biquad {
  constructor(type, f, q = 0.707) {
    this.x1 = this.x2 = this.y1 = this.y2 = 0;
    this.set(type, f, q);
  }
  set(type, f, q) {
    const w = (TAU * Math.min(f, SR * 0.45)) / SR;
    const cs = Math.cos(w);
    const al = Math.sin(w) / (2 * q);
    const a0 = 1 + al;
    let b0, b1, b2;
    if (type === "lp") [b0, b1, b2] = [(1 - cs) / 2, 1 - cs, (1 - cs) / 2];
    else if (type === "hp") [b0, b1, b2] = [(1 + cs) / 2, -(1 + cs), (1 + cs) / 2];
    else [b0, b1, b2] = [al, 0, -al];
    this.b0 = b0 / a0;
    this.b1 = b1 / a0;
    this.b2 = b2 / a0;
    this.a1 = (-2 * cs) / a0;
    this.a2 = (1 - al) / a0;
  }
  run(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1;
    this.x1 = x;
    this.y2 = this.y1;
    this.y1 = y;
    return y;
  }
}

const buf = (sec) => new Float32Array(Math.max(1, Math.round(sec * SR)));
const stereoBuf = (sec) => ({ L: buf(sec), R: buf(sec) });
const bus = () => ({ L: new Float32Array(N), R: new Float32Array(N) });
const attack = (x, a) => (x < a ? x / a : 1);

const drums = bus();
const bass = bus();
const synths = bus();
const ambience = bus();
const verbSend = bus();
const delaySend = bus();
const sfx = bus();
const sfxVerbSend = bus();

// Mix a mono or stereo voice into a bus at time `t` with equal-power pan and optional sends.
function place(target, t, voice, gain = 1, pan = 0, sends = []) {
  const i0 = Math.round(t * SR);
  const gl = Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2 * gain;
  const gr = Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2 * gain;
  const stereo = !(voice instanceof Float32Array);
  const length = stereo ? voice.L.length : voice.length;
  for (let k = 0; k < length; k++) {
    const i = i0 + k;
    if (i < 0 || i >= N) continue;
    const l = (stereo ? voice.L[k] : voice[k]) * gl;
    const r = (stereo ? voice.R[k] : voice[k]) * gr;
    target.L[i] += l;
    target.R[i] += r;
    for (const [send, amount] of sends) {
      send.L[i] += l * amount;
      send.R[i] += r * amount;
    }
  }
}

// ---------- Drum voices ----------
function kick(v = 1) {
  const b = buf(0.5);
  const hp = new Biquad("hp", 1500);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    ph += (TAU * (48 + 135 * Math.exp(-x / 0.03) + 40 * Math.exp(-x / 0.006))) / SR;
    const body = Math.sin(ph) * attack(x, 0.003) * Math.exp(-x / 0.19);
    const click = hp.run(noise()) * Math.exp(-x / 0.004) * 0.5;
    b[i] = Math.tanh((body * 1.6 + click) * 1.2) * v;
  }
  return b;
}

function snare(v = 1) {
  const b = buf(0.35);
  const bp = new Biquad("bp", 2200, 0.6);
  const hp = new Biquad("hp", 700);
  let p1 = 0;
  let p2 = 0;
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    p1 += (TAU * (185 + 40 * Math.exp(-x / 0.01))) / SR;
    p2 += (TAU * 330) / SR;
    const tone = Math.sin(p1) * 0.6 * Math.exp(-x / 0.07) + Math.sin(p2) * 0.3 * Math.exp(-x / 0.045);
    const n = hp.run(bp.run(noise()) * 2.2 + noise() * 0.3) * Math.exp(-x / 0.13);
    b[i] = Math.tanh((tone + n * 0.9) * 1.3) * v;
  }
  return b;
}

function clap(v = 1) {
  const b = buf(0.4);
  const bp = new Biquad("bp", 1300, 1.1);
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    let e = 0;
    for (const o of [0, 0.011, 0.023]) if (x >= o) e = Math.max(e, Math.exp(-(x - o) / 0.0045));
    if (x >= 0.031) e = Math.max(e, 0.75 * Math.exp(-(x - 0.031) / 0.11));
    b[i] = bp.run(noise()) * e * 2.5 * v;
  }
  return b;
}

const HAT_F = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0].map((f) => f * 1.7);
function hat(decay, v = 1, length = decay * 6) {
  const b = buf(length);
  const hp = new Biquad("hp", 7500, 0.8);
  const hp2 = new Biquad("hp", 9000);
  const ph = HAT_F.map(() => 0);
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    let m = 0;
    for (let j = 0; j < HAT_F.length; j++) {
      ph[j] += HAT_F[j] / SR;
      m += ph[j] % 1 < 0.5 ? 1 : -1;
    }
    const s = hp2.run(hp.run((m / 6) * 0.7 + noise() * 0.5));
    b[i] = s * Math.exp(-x / decay) * attack(x, 0.001) * v * 1.6;
  }
  return b;
}

function tom(f0, v = 1) {
  const b = buf(0.55);
  const lp = new Biquad("lp", 3000);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    ph += (TAU * f0 * (1 + 0.7 * Math.exp(-x / 0.035))) / SR;
    const s = Math.sin(ph) * Math.exp(-x / 0.24) + lp.run(noise()) * 0.25 * Math.exp(-x / 0.03);
    b[i] = Math.tanh(s * 1.4) * v;
  }
  return b;
}

function crash(v = 1, length = 2.4) {
  const out = stereoBuf(length);
  const hpL = new Biquad("hp", 4500);
  const hpR = new Biquad("hp", 4500);
  const F = HAT_F.map((f) => f * 1.9);
  const ph = F.map(() => 0);
  for (let i = 0; i < out.L.length; i++) {
    const x = i / SR;
    let m = 0;
    for (let j = 0; j < F.length; j++) {
      ph[j] += F[j] / SR;
      m += ph[j] % 1 < 0.5 ? 1 : -1;
    }
    const env = attack(x, 0.002) * Math.exp(-x / 0.85) * v;
    out.L[i] = hpL.run(noise() * 0.8 + (m / 6) * 0.4) * env;
    out.R[i] = hpR.run(noise() * 0.8 + (m / 6) * 0.4) * env;
  }
  return out;
}

function boom(v = 1) {
  const b = buf(1.6);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    ph += (TAU * (30 + 32 * Math.exp(-x / 0.25))) / SR;
    b[i] = Math.tanh(Math.sin(ph) * 1.5) * Math.exp(-x / 0.55) * attack(x, 0.005) * v;
  }
  return b;
}

function riser(length, v = 1) {
  const out = stereoBuf(length);
  const bpL = new Biquad("bp", 300, 2.5);
  const bpR = new Biquad("bp", 300, 2.5);
  let ph = 0;
  for (let i = 0; i < out.L.length; i++) {
    const u = i / out.L.length;
    if (i % 32 === 0) {
      const fc = 300 * Math.pow(25, u);
      bpL.set("bp", fc, 2.5);
      bpR.set("bp", fc * 1.06, 2.5);
    }
    ph += (TAU * (180 * Math.pow(6, u))) / SR;
    const amp = u * u * v;
    const tone = Math.sin(ph) * 0.12;
    out.L[i] = (bpL.run(noise()) * 2.2 + tone) * amp;
    out.R[i] = (bpR.run(noise()) * 2.2 + tone) * amp;
  }
  return out;
}

function reversed(voice) {
  const flip = (a) => Float32Array.from(a).reverse();
  return voice instanceof Float32Array ? flip(voice) : { L: flip(voice.L), R: flip(voice.R) };
}

// ---------- Tonal voices ----------
function bassNote(midi, length, v = 1) {
  const b = buf(length + 0.05);
  const f = hz(midi);
  const lp = new Biquad("lp", 400, 1.2);
  let ph = 0;
  let sub = 0;
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    ph += f / SR;
    sub += (TAU * f) / SR;
    if (i % 32 === 0) lp.set("lp", 180 + 1400 * Math.exp(-x / 0.05), 1.2);
    const release = x > length ? Math.max(0, 1 - (x - length) / 0.05) : 1;
    const env = attack(x, 0.003) * release * Math.exp(-x / 0.6);
    b[i] = Math.tanh((lp.run(2 * (ph % 1) - 1) * 0.8 + Math.sin(sub) * 0.9) * 1.5) * env * v;
  }
  return b;
}

// Detuned supersaw chord with a plucky filter envelope.
function stab(notes, length, v = 1, bright = 1) {
  const out = stereoBuf(length + 0.3);
  const detune = [-0.12, 0, 0.12];
  const voices = notes.flatMap((n) => detune.map((d) => ({ fl: hz(n + d), fr: hz(n - d), pl: rand(), pr: rand() })));
  const lpL = new Biquad("lp", 4000, 0.9);
  const lpR = new Biquad("lp", 4000, 0.9);
  const norm = 1 / voices.length;
  for (let i = 0; i < out.L.length; i++) {
    const x = i / SR;
    if (i % 32 === 0) {
      const fc = 600 + 5200 * Math.exp(-x / 0.07) * bright;
      lpL.set("lp", fc, 0.9);
      lpR.set("lp", fc, 0.9);
    }
    let l = 0;
    let r = 0;
    for (const o of voices) {
      o.pl += o.fl / SR;
      o.pr += o.fr / SR;
      l += 2 * (o.pl % 1) - 1;
      r += 2 * (o.pr % 1) - 1;
    }
    const release = x > length ? Math.max(0, 1 - (x - length) / 0.3) : 1;
    const env = attack(x, 0.002) * Math.exp(-x / 0.16) * release * v;
    out.L[i] = lpL.run(l * norm) * env * 1.6;
    out.R[i] = lpR.run(r * norm) * env * 1.6;
  }
  return out;
}

function pad(notes, length, v = 1) {
  const out = stereoBuf(length + 0.8);
  const voices = notes.flatMap((n) => [-0.08, 0.08].map((d) => ({ fl: hz(n + d), fr: hz(n - d), pl: rand(), pr: rand() })));
  const lpL = new Biquad("lp", 900, 0.8);
  const lpR = new Biquad("lp", 900, 0.8);
  let sub = 0;
  const subF = hz(notes[0] - 12);
  const norm = 1 / voices.length;
  for (let i = 0; i < out.L.length; i++) {
    const x = i / SR;
    if (i % 64 === 0) {
      const fc = 800 + 350 * Math.sin(TAU * 0.4 * x);
      lpL.set("lp", fc, 0.8);
      lpR.set("lp", fc * 1.05, 0.8);
    }
    let l = 0;
    let r = 0;
    for (const o of voices) {
      o.pl += o.fl / SR;
      o.pr += o.fr / SR;
      l += 2 * (o.pl % 1) - 1;
      r += 2 * (o.pr % 1) - 1;
    }
    sub += (TAU * subF) / SR;
    const release = x > length ? Math.max(0, 1 - (x - length) / 0.8) : 1;
    const env = attack(x, 0.4) * release * v;
    const s = Math.sin(sub) * 0.25;
    out.L[i] = (lpL.run(l * norm) + s) * env;
    out.R[i] = (lpR.run(r * norm) + s) * env;
  }
  return out;
}

function pluck(midi, v = 1, length = 0.35) {
  const b = buf(length + 0.2);
  const f = hz(midi);
  const lp = new Biquad("lp", 6000, 1);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    ph += f / SR;
    if (i % 32 === 0) lp.set("lp", 800 + 6000 * Math.exp(-x / 0.06), 1);
    const p = ph % 1;
    const sq = p < 0.5 ? 0.5 : -0.5;
    const tri = 1 - 4 * Math.abs(p - 0.5);
    b[i] = lp.run(sq * 0.6 + tri * 0.5) * attack(x, 0.002) * Math.exp(-x / 0.18) * v;
  }
  return b;
}

// ---------- SFX voices ----------
// Water drop: a sine "bloop" whose pitch rises fast — the brand sound.
function drip(f0 = 900, v = 1) {
  const b = buf(0.25);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    ph += (TAU * f0 * (1 + 1.6 * (1 - Math.exp(-x / 0.02)))) / SR;
    b[i] = Math.sin(ph) * attack(x, 0.001) * Math.exp(-x / 0.05) * v;
  }
  return b;
}

function splash(v = 1) {
  const b = buf(0.3);
  const bp = new Biquad("bp", 4200, 0.8);
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    b[i] = bp.run(noise()) * Math.exp(-x / 0.05) * attack(x, 0.002) * v * 1.8;
  }
  return b;
}

function whoosh(length, v = 1) {
  const out = stereoBuf(length);
  const bpL = new Biquad("bp", 600, 1.4);
  const bpR = new Biquad("bp", 600, 1.4);
  for (let i = 0; i < out.L.length; i++) {
    const u = i / out.L.length;
    if (i % 32 === 0) {
      const fc = 500 + 3500 * Math.sin(Math.PI * u);
      bpL.set("bp", fc, 1.4);
      bpR.set("bp", fc * 1.1, 1.4);
    }
    const amp = Math.pow(Math.sin(Math.PI * u), 2) * v * 2;
    out.L[i] = bpL.run(noise()) * amp * (1 - u * 0.6);
    out.R[i] = bpR.run(noise()) * amp * (0.4 + u * 0.6);
  }
  return out;
}

function bubble(f0, v = 1) {
  const b = buf(0.3);
  const hp = new Biquad("hp", 5000);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    ph += (TAU * f0 * (1 + 2.2 * (1 - Math.exp(-x / 0.012)))) / SR;
    const pop = Math.sin(ph) * Math.exp(-x / 0.035);
    const fizz = hp.run(noise()) * Math.exp(-x / 0.12) * 0.25 * (1 + Math.sin(TAU * 37 * x));
    b[i] = (pop + fizz) * attack(x, 0.001) * v;
  }
  return b;
}

function flick(v = 1) {
  const b = buf(0.08);
  const bp = new Biquad("bp", 3500, 1.5);
  for (let i = 0; i < b.length; i++) b[i] = bp.run(noise()) * Math.exp(-i / SR / 0.012) * v * 2.5;
  return b;
}

function snap(v = 1) {
  const b = buf(0.14);
  const hp = new Biquad("hp", 1800);
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    b[i] = (hp.run(noise()) * Math.exp(-x / 0.008) * 1.2 + Math.sin(TAU * 140 * x) * Math.exp(-x / 0.03) * 0.6) * v;
  }
  return b;
}

function thump(v = 1) {
  const b = buf(0.3);
  const bp = new Biquad("bp", 1800, 0.9);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    ph += (TAU * (90 + 80 * Math.exp(-x / 0.02))) / SR;
    b[i] = (Math.sin(ph) * Math.exp(-x / 0.08) + bp.run(noise()) * Math.exp(-x / 0.03) * 0.8) * v;
  }
  return b;
}

function pop(f0 = 600, v = 1) {
  const b = buf(0.2);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    ph += (TAU * f0 * (1 + 1.4 * Math.exp(-x / 0.01))) / SR;
    b[i] = Math.sin(ph) * attack(x, 0.001) * Math.exp(-x / 0.06) * v;
  }
  return b;
}

function click(v = 1) {
  const b = buf(0.05);
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    b[i] = (Math.sin(TAU * 2400 * x) * 0.6 + noise() * 0.4) * Math.exp(-x / 0.006) * v;
  }
  return b;
}

function blip(midi, v = 1) {
  const b = buf(0.1);
  const f = hz(midi);
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    b[i] = ((x * f) % 1 < 0.5 ? 0.5 : -0.5) * Math.exp(-x / 0.04) * attack(x, 0.001) * v;
  }
  return b;
}

function scribble(length, v = 1) {
  const b = buf(length);
  const bp = new Biquad("bp", 2500, 2);
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    if (i % 32 === 0) bp.set("bp", 1800 + 1400 * Math.sin(TAU * 11 * x), 2);
    b[i] = bp.run(noise()) * Math.sin((Math.PI * i) / b.length) * v * 1.4;
  }
  return b;
}

function beep(f = 1000, v = 1) {
  const b = buf(0.18);
  for (let i = 0; i < b.length; i++) {
    const x = i / SR;
    b[i] = Math.sin(TAU * f * x) * attack(x, 0.004) * (x > 0.12 ? Math.max(0, 1 - (x - 0.12) / 0.04) : 1) * v;
  }
  return b;
}

function rainBed(length, v = 1) {
  const out = stereoBuf(length);
  const bpL = new Biquad("bp", 5200, 0.5);
  const bpR = new Biquad("bp", 4800, 0.5);
  const hp = new Biquad("hp", 2500);
  for (let i = 0; i < out.L.length; i++) {
    const x = i / SR;
    const fade = Math.min(1, x / 0.6, (length - x) / 0.8);
    const crackle = rand() < 0.0016 ? noise() * 2.5 : 0;
    const c = hp.run(crackle);
    out.L[i] = (bpL.run(noise()) * 0.35 + c * (rand() < 0.5 ? 1 : 0.3)) * fade * v;
    out.R[i] = (bpR.run(noise()) * 0.35 + c * (rand() < 0.5 ? 1 : 0.3)) * fade * v;
  }
  return out;
}

// ---------- Arrangement ----------
// Section bars: intro 0-2, cards 2-6, posters 6-9, friize 9-12, gora 12-15,
// pencil 15-18, web 18-20, logos 20-23, end 23-26.
const PROG = [
  [57, 60, 64], // Am
  [53, 57, 60], // F
  [55, 60, 64], // C
  [55, 59, 62], // G
];
const ROOT = [33, 29, 36, 31];
const chordAt = (bar) => (((bar - 2) % 4) + 4) % 4;
const HOOK = [
  [[0, 76], [3, 76], [6, 74], [8, 72], [10, 74], [14, 76]],
  [[0, 81], [3, 79], [6, 76], [8, 74], [11, 72]],
  [[0, 76], [3, 76], [6, 79], [8, 76], [10, 74], [12, 72]],
  [[0, 74], [3, 74], [6, 79], [8, 81], [11, 79], [14, 76]],
];

const duck = new Float32Array(N).fill(1);
function sidechain(t, depth = 0.55, release = 0.13) {
  const i0 = Math.round(t * SR);
  for (let k = 0; k < SR * 0.4; k++) {
    const i = i0 + k;
    if (i >= N) break;
    const g = 1 - depth * attack(k / SR, 0.002) * Math.exp(-k / SR / release);
    duck[i] = Math.min(duck[i], g);
  }
}

const K = kick();
const SN = snare();
const CL = clap();
const HC = hat(0.025, 1, 0.12);
const HO = hat(0.16, 1, 0.5);
const drumVerb = [[verbSend, 0.18]];

function hitKick(t, v = 1) {
  place(drums, t, K, v);
  sidechain(t, 0.55 * v);
}
function hitSnare(t, v = 1, withClap = true) {
  place(drums, t, SN, 0.8 * v, 0, drumVerb);
  if (withClap) place(drums, t + 0.004, CL, 0.55 * v, 0.1, drumVerb);
}
const HAT_ACCENT = [1, 0.4, 0.7, 0.4];
function hats(bar, density = 16, v = 1, open = true) {
  for (let s = 0; s < 16; s += 16 / density) {
    if (open && s % 4 === 2) place(drums, at(bar, s), HO, 0.32 * v, 0.25);
    else place(drums, at(bar, s), HC, 0.38 * HAT_ACCENT[s % 4] * v, -0.2);
  }
}
const TOM = { hi: tom(210), mid: tom(150), low: tom(105) };
function tomFill(bar, from = 12) {
  const seq = ["hi", "hi", "mid", "low"];
  for (let s = from; s < 16; s++) place(drums, at(bar, s), TOM[seq[(s - from) % 4]], 0.75, (s % 2 ? 0.3 : -0.3), drumVerb);
}
function snareFill(bar, from = 12) {
  for (let s = from; s < 16; s++) hitSnare(at(bar, s), 0.45 + 0.12 * (s - from), false);
}
function crashAt(t, v = 1) {
  place(drums, t, crash(v), 0.42, 0, [[verbSend, 0.1]]);
}
function boomAt(t, v = 1) {
  place(drums, t, boom(v), 0.8);
}

function fullBar(bar, { fill = null, extraClaps = false } = {}) {
  const fillFrom = fill ? 12 : 16;
  for (const s of [0, 4, 8, 12]) if (s < fillFrom || s === 12) hitKick(at(bar, s));
  if (bar % 2 === 1 && !fill) hitKick(at(bar, 14), 0.7);
  for (const s of [4, 12]) if (s < fillFrom) hitSnare(at(bar, s));
  if (!fill) {
    place(drums, at(bar, 7), SN, 0.18, 0.1);
    if (bar % 2 === 0) place(drums, at(bar, 15), SN, 0.15, -0.1);
  }
  if (extraClaps) for (const s of [2, 10]) place(drums, at(bar, s), CL, 0.3, 0.3, drumVerb);
  hats(bar, 16, fill ? 0.7 : 1);
  if (fill === "tom") tomFill(bar);
  if (fill === "snare") snareFill(bar);
}

function tribalBar(bar, { lastBar = false } = {}) {
  const cut = lastBar ? 12 : 16;
  for (const s of [0, 3, 8, 11]) if (s < cut) hitKick(at(bar, s), s % 8 === 0 ? 1 : 0.8);
  if (!lastBar) hitKick(at(bar, 14), 0.6);
  for (const s of [4, 12]) if (s < cut) hitSnare(at(bar, s), 0.9);
  const pattern = [
    [2, "low"], [6, "mid"], [7, "mid"], [10, "low"], [13, "hi"], [15, "mid"],
  ];
  for (const [s, k] of pattern) if (s < cut) place(drums, at(bar, s), TOM[k], 0.55, s % 2 ? 0.35 : -0.35, drumVerb);
  for (let s = 0; s < cut; s += 2) place(drums, at(bar, s), HC, 0.34 * (s % 4 ? 0.6 : 1), 0.3);
}

function bassBar(bar, pattern = "bounce", v = 1) {
  const root = ROOT[chordAt(bar)];
  if (pattern === "bounce") {
    [0, 2, 4, 6, 8, 10, 12, 14].forEach((s, i) => place(bass, at(bar, s), bassNote(root + (i % 2 ? 12 : 0), STEP * 1.7, v), 1));
  } else if (pattern === "tribal") {
    for (const s of [0, 3, 6, 8, 11, 14]) place(bass, at(bar, s), bassNote(root, STEP * 2.5, v), 1);
  } else if (pattern === "hold") {
    place(bass, at(bar, 0), bassNote(root, BAR * 0.95, v * 0.8), 1);
  }
}

function stabsBar(bar, steps = [3, 6, 11], v = 1) {
  const chord = PROG[chordAt(bar)];
  for (const s of steps) place(synths, at(bar, s), stab(chord, STEP * 1.6, v), 0.5, 0, [[verbSend, 0.25]]);
}

function hookBar(bar, v = 1) {
  for (const [s, m] of HOOK[chordAt(bar)]) {
    place(synths, at(bar, s), pluck(m, v), 0.42, 0.15, [[delaySend, 0.35], [verbSend, 0.2]]);
  }
}

function padBars(bar, count, v = 1) {
  for (let b = bar; b < bar + count; b++) place(synths, at(b, 0), pad(PROG[chordAt(b)], BAR, v), 0.5, 0, [[verbSend, 0.4]]);
}

// Intro (bars 0-1): rain, pad, snare roll and riser into the drop.
place(ambience, 0, rainBed(3.6, 1), 0.5);
padBars(0, 2, 0.6);
for (const s of [0, 2, 4, 6]) hitSnare(at(1, s), 0.22 + s * 0.03, false);
for (let s = 8; s < 12; s++) hitSnare(at(1, s), 0.4 + (s - 8) * 0.06, false);
for (let s = 12; s < 16; s += 0.5) hitSnare(at(1, s), 0.65 + (s - 12) * 0.08, false);
place(drums, at(1, 0), riser(BAR, 0.6), 0.6);
const revCrash = reversed(crash(1, 1.2));
place(drums, at(2) - 1.2, revCrash, 0.3);

// Drop: cards (bars 2-5).
for (let bar = 2; bar <= 5; bar++) {
  fullBar(bar, { fill: bar === 5 ? "tom" : null });
  bassBar(bar);
  stabsBar(bar);
  if (bar >= 4) hookBar(bar);
}
crashAt(at(2));
boomAt(at(2));

// Posters (bars 6-8).
for (let bar = 6; bar <= 8; bar++) {
  fullBar(bar, { fill: bar === 8 ? "snare" : null });
  bassBar(bar);
  stabsBar(bar);
  hookBar(bar);
}
crashAt(at(6), 0.8);

// Friize (bars 9-11).
for (let bar = 9; bar <= 11; bar++) {
  fullBar(bar, { fill: bar === 11 ? "tom" : null, extraClaps: true });
  bassBar(bar);
  stabsBar(bar, [0, 3, 6, 10, 12], 0.85);
  hookBar(bar, 0.9);
}
crashAt(at(9));
boomAt(at(9), 0.6);

// Gora Na Explorer (bars 12-14): tom-driven adventure groove.
for (let bar = 12; bar <= 14; bar++) {
  tribalBar(bar, { lastBar: bar === 14 });
  bassBar(bar, "tribal");
  stabsBar(bar, [0, 8], 0.7);
}
crashAt(at(12));
boomAt(at(12), 0.8);

// Pencil (bars 15-17): breakdown, then a build into the web drop.
boomAt(at(15));
padBars(15, 3, 0.7);
for (let bar = 15; bar <= 16; bar++) {
  hitKick(at(bar, 0), 0.8);
  hitKick(at(bar, 8), 0.6);
  hats(bar, 8, 0.45, false);
  bassBar(bar, "hold", 0.7);
  hookBar(bar, 0.45);
}
for (const s of [0, 4, 8, 12]) hitKick(at(17, s), 0.85);
for (let s = 0; s < 8; s += 2) hitSnare(at(17, s), 0.3 + s * 0.03, false);
for (let s = 8; s < 16; s++) hitSnare(at(17, s), 0.45 + (s - 8) * 0.06, false);
place(drums, at(17, 0), riser(BAR, 0.7), 0.6);
bassBar(17, "bounce", 0.7);

// Web (bars 18-19).
for (let bar = 18; bar <= 19; bar++) {
  fullBar(bar, { fill: bar === 19 ? "tom" : null });
  bassBar(bar);
  stabsBar(bar);
  hookBar(bar);
}
crashAt(at(18));
boomAt(at(18), 0.8);

// Logos (bars 20-22): peak energy, big fill and riser into the end card.
for (let bar = 20; bar <= 22; bar++) {
  fullBar(bar, { fill: bar === 22 ? "snare" : null, extraClaps: true });
  bassBar(bar);
  stabsBar(bar, [0, 3, 6, 10, 12]);
  hookBar(bar);
}
tomFill(22, 8);
place(drums, at(22, 0), riser(BAR, 0.8), 0.6);
crashAt(at(20));
boomAt(at(20), 0.8);

// End (bars 23-25): big hit, one half-time bar, final hit, rain tail.
crashAt(at(23));
boomAt(at(23));
hitKick(at(23, 0));
hitKick(at(23, 8), 0.8);
hitSnare(at(23, 12), 0.8);
hats(23, 8, 0.6, false);
place(synths, at(23, 0), stab(PROG[0], BEAT, 1, 1.2), 0.6, 0, [[verbSend, 0.4]]);
place(bass, at(23, 0), bassNote(ROOT[0], BAR * 0.9), 1);
crashAt(at(24), 0.9);
hitKick(at(24, 0));
place(synths, at(24, 0), stab(PROG[0], BEAT * 2, 1, 1.2), 0.6, 0, [[verbSend, 0.5]]);
place(bass, at(24, 0), bassNote(ROOT[0], BAR * 1.5, 0.8), 1);
padBars(24, 2, 0.5);
place(ambience, at(23, 8), rainBed(DURATION - at(23, 8), 1), 0.45);

// ---------- SFX layer (times mirror STORYBOARD.md) ----------
const S = (t, voice, gain = 1, pan = 0, verb = 0.2) => place(sfx, t, voice, gain, pan, [[sfxVerbSend, verb]]);
// Intro: first drop lands, two small drops, wordmark pops.
S(0.8, drip(880, 1), 0.9);
S(0.8, splash(0.7), 0.5);
S(1.2, drip(1320, 0.5), 0.7, 0.4);
S(1.4, drip(1050, 0.4), 0.6, -0.4);
S(1.6, pop(520, 1), 0.8);
// Scene-entry ripples (each new scene starts with a raindrop splash).
for (const [t, f] of [[3.2, 700], [14.4, 780], [19.2, 660], [28.8, 880], [32.0, 990], [36.8, 660]]) {
  S(t, drip(f, 1), 0.85);
  S(t, splash(0.5), 0.4);
}
// Rain-streak wipes.
S(9.6 - 0.2, whoosh(0.45, 1), 0.7);
S(24.0 - 0.2, whoosh(0.5, 1), 0.7);
// Cards: four land, then four flip.
[3.6, 4.0, 4.4, 4.8].forEach((t, i) => S(t, snap(1), 0.8, -0.5 + i * 0.33));
[6.4, 6.8, 7.2, 7.6].forEach((t, i) => {
  S(t, flick(1), 0.7, -0.5 + i * 0.33);
  S(t + 0.12, snap(0.8), 0.6, -0.5 + i * 0.33);
});
// Posters: four slams, then the grid assembles.
[9.6, 10.4, 11.2, 12.0].forEach((t) => S(t, thump(1), 0.8));
S(12.75, whoosh(0.3, 0.8), 0.5);
[12.85, 12.95, 13.05, 13.15].forEach((t, i) => S(t, pop(700 + i * 120, 0.7), 0.5, -0.45 + i * 0.3));
// Friize: a bubble pop per flavor, fizz on the mockup.
[14.4, 15.2, 16.0, 16.8].forEach((t, i) => S(t + 0.02, bubble(420 + i * 110, 1), 0.75));
S(17.6, bubble(900, 1), 0.8);
S(17.6, splash(0.6), 0.5);
// Gora: logo pop, then 8-bit blips while the map pixelates.
S(19.6, pop(480, 1), 0.8);
[69, 72, 76, 79, 81, 84, 88, 93].forEach((m, i) => S(21.6 + i * 0.1, blip(m, 1), 0.35, 0, 0.1));
// Pencil: page flicks for the flipbook, soft slides for the portraits.
for (let i = 0; i < 12; i++) S(24.15 + i * 0.18, flick(0.9), 0.55, i % 2 ? 0.2 : -0.2, 0.1);
[26.4, 26.8, 27.2].forEach((t, i) => S(t, whoosh(0.25, 0.6), 0.45, -0.4 + i * 0.4));
// Web: a UI click as each browser frame lands.
[29.0, 29.4, 29.8].forEach((t, i) => S(t, click(1), 0.6, -0.4 + i * 0.4));
// Logos: heartbeat beep at the pulse peak, letter pops, marker scribbles for A, R, O.
S(32.3, scribble(0.7, 0.6), 0.4);
S(32.95, beep(1046, 0.8), 0.4);
[[33.2, 1047], [33.45, 1319], [33.7, 1568]].forEach(([t, f]) => S(t, pop(f / 2, 1), 0.7));
S(34.4 - 0.15, whoosh(0.3, 0.7), 0.5);
[34.8, 35.2, 35.6].forEach((t, i) => {
  S(t, scribble(0.3, 0.7), 0.4, -0.3 + i * 0.3);
  S(t + 0.28, pop(620 + i * 140, 0.8), 0.6, -0.3 + i * 0.3);
});
// End: wordmark slam, mascot pop on the final hit, gentle drips as the rain returns.
S(38.4, pop(560, 1), 0.7);
[[39.0, 1175], [39.6, 880], [40.2, 1320], [40.9, 990]].forEach(([t, f], i) => S(t, drip(f, 0.55), 0.55, i % 2 ? 0.45 : -0.45, 0.35));

// ---------- Effects + master ----------
function freeverb(input, room, damp, spread = 0) {
  const out = new Float32Array(N);
  const combs = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116].map((n) => ({ b: new Float32Array(n + spread), i: 0, f: 0 }));
  const aps = [556, 441, 341, 225].map((n) => ({ b: new Float32Array(n + spread), i: 0 }));
  for (let n = 0; n < N; n++) {
    const x = input[n] * 0.015;
    let s = 0;
    for (const c of combs) {
      const y = c.b[c.i];
      c.f = y * (1 - damp) + c.f * damp;
      c.b[c.i] = x + c.f * room;
      c.i = (c.i + 1) % c.b.length;
      s += y;
    }
    for (const a of aps) {
      const bo = a.b[a.i];
      a.b[a.i] = s + bo * 0.5;
      a.i = (a.i + 1) % a.b.length;
      s = bo - s;
    }
    out[n] = s;
  }
  return out;
}

function pingPong(send, time, feedback) {
  const d = Math.round(time * SR);
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  const lpL = new Biquad("lp", 3500);
  const lpR = new Biquad("lp", 3500);
  for (let n = d; n < N; n++) {
    L[n] = lpL.run(send.R[n - d] + R[n - d] * feedback);
    R[n] = lpR.run(send.L[n - d] + L[n - d] * feedback);
  }
  return { L, R };
}

const rms = (a) => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length);
function scaled(wet, ref, ratio) {
  const g = (rms(ref) * ratio) / (rms(wet) || 1);
  return wet.map((x) => x * g);
}

function render(name, layers, { peak = 0.92, drive = 1.25, fadeOut = 1.2 } = {}) {
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  for (const { src, gain = 1, duckIt = false } of layers) {
    for (let n = 0; n < N; n++) {
      const g = gain * (duckIt ? duck[n] : 1);
      L[n] += src.L[n] * g;
      R[n] += src.R[n] * g;
    }
  }
  const hpL = new Biquad("hp", 28);
  const hpR = new Biquad("hp", 28);
  let maxIn = 0;
  for (let n = 0; n < N; n++) {
    L[n] = hpL.run(L[n]);
    R[n] = hpR.run(R[n]);
    maxIn = Math.max(maxIn, Math.abs(L[n]), Math.abs(R[n]));
  }
  const pre = 1.15 / (maxIn || 1);
  let maxOut = 0;
  for (let n = 0; n < N; n++) {
    L[n] = Math.tanh(L[n] * pre * drive) / Math.tanh(drive);
    R[n] = Math.tanh(R[n] * pre * drive) / Math.tanh(drive);
    maxOut = Math.max(maxOut, Math.abs(L[n]), Math.abs(R[n]));
  }
  const fadeStart = N - Math.round(fadeOut * SR);
  for (let n = 0; n < N; n++) {
    let g = peak / maxOut;
    if (n < 441) g *= n / 441;
    if (n > fadeStart) g *= Math.max(0, 1 - (n - fadeStart) / (N - fadeStart));
    L[n] *= g;
    R[n] *= g;
  }
  writeWav(join(OUT, name), L, R);
}

function writeWav(path, L, R) {
  const data = Buffer.alloc(N * 4);
  for (let n = 0; n < N; n++) {
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[n])) * 32767), n * 4);
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[n])) * 32767), n * 4 + 2);
  }
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(2, 22);
  h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 4, 28);
  h.writeUInt16LE(4, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(data.length, 40);
  writeFileSync(path, Buffer.concat([h, data]));
  console.log(`wrote ${path}`);
}

mkdirSync(OUT, { recursive: true });
const verb = {
  L: scaled(freeverb(verbSend.L, 0.84, 0.3), verbSend.L, 0.5),
  R: scaled(freeverb(verbSend.R, 0.84, 0.3, 23), verbSend.R, 0.5),
};
const echo = pingPong(delaySend, STEP * 3, 0.35);
render("music.wav", [
  { src: drums, gain: 1 },
  { src: bass, gain: 0.75, duckIt: true },
  { src: synths, gain: 0.6, duckIt: true },
  { src: verb, gain: 0.8 },
  { src: echo, gain: 0.5, duckIt: true },
  { src: ambience, gain: 0.6 },
]);
const sfxVerb = {
  L: scaled(freeverb(sfxVerbSend.L, 0.8, 0.35), sfxVerbSend.L, 0.6),
  R: scaled(freeverb(sfxVerbSend.R, 0.8, 0.35, 23), sfxVerbSend.R, 0.6),
};
render("sfx.wav", [{ src: sfx, gain: 1 }, { src: sfxVerb, gain: 0.8 }], { peak: 0.85, drive: 1.0, fadeOut: 0.3 });
