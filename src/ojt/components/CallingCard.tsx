// Floor 02 · Card Exchange: the digital calling card. It lies flat on the reception desk and stands up as you arrive;
// it flips for contact details, saves to a phone as a vCard, and links out to email and socials.
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { ConciergeBell, Download, Mail, RotateCw } from "lucide-react";
import { useRef, useState } from "react";
import { T } from "@/components/tbd";
import { str, type Text } from "@/content/tbd";
import { profile } from "@/content/profile";
import { internship } from "@/content/ojt";
import { Floor, FloorHeader } from "./kit";
import { useProgress } from "../lib/motion";
import { BtnGlass } from "./Glass";

/** Builds a vCard from whatever contact details are filled in, so "Save contact" always works. */
function vcardHref() {
  const [first = "", ...rest] = profile.name.split(" ");
  const email = str(profile.contact.email);
  const phone = str(profile.contact.phone);
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${rest.join(" ")};${first};;;`,
    `FN:${profile.name}`,
    `TITLE:${internship.role}`,
    email && `EMAIL:${email}`,
    phone && !phone.includes("X") && `TEL:${phone}`,
    ...profile.socials.map((s) => str(s.href)).filter(Boolean).map((href) => `URL:${href}`),
    "END:VCARD",
  ].filter(Boolean);
  return `data:text/vcard;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`;
}

// The card is sized in container units (cqw), so it keeps the same proportions from a phone to a wide screen.
const FACE =
  "calling-card-face overflow-hidden rounded-[2.2cqw] bg-[linear-gradient(135deg,#f1dc9a,#8a6420_45%,#c9a14a_70%,#f1dc9a)] p-[2px] shadow-2xl shadow-black/70";
const INK = "relative size-full overflow-hidden rounded-[calc(2.2cqw-2px)] bg-[radial-gradient(120%_90%_at_100%_0%,#1d1a14,#0b0b0c_60%)]";

function Card({ flipped }: { flipped: boolean }) {
  const rows: [string, Text][] = [
    ["Email", profile.contact.email],
    ["Phone", profile.contact.phone],
    ["Based in", profile.contact.city],
  ];
  return (
    <div className="calling-card-inner @container aspect-[7/4] w-full" data-flipped={flipped}>
      {/* Front: text and my mark only. The name in gold foil on the left; the mark in a gold ring on the right,
          set off by a double rule like the towers' gold trim. */}
      <div className={FACE} aria-hidden={flipped}>
        <div className={`${INK} flex`}>
          <div className="flex min-w-0 flex-1 flex-col justify-between py-[5.2cqw] pl-[6.4cqw] pr-[4cqw]">
            <p className="font-mono text-[1.8cqw] uppercase tracking-[0.28em] text-gold/80">Alpha Premier Group</p>
            <div>
              <p className="foil font-display text-[7.2cqw] font-bold leading-[0.95] tracking-tight">{profile.name}</p>
              <p className="accent mt-[1.6cqw] text-[3.8cqw] leading-tight text-paper/90">{internship.role}</p>
              <span aria-hidden="true" className="mt-[3cqw] block h-px w-[10cqw] bg-[linear-gradient(90deg,#f1dc9a,#8a6420)]" />
              <p className="mt-[2.2cqw] font-mono text-[1.8cqw] uppercase tracking-[0.2em] text-muted">
                {internship.department} · OJT 2026
              </p>
            </div>
          </div>
          <div aria-hidden="true" className="flex h-full w-[0.9cqw] shrink-0 justify-between py-[5cqw]">
            <span className="w-px bg-[linear-gradient(180deg,transparent,#c9a14a_18%,#c9a14a_82%,transparent)]" />
            <span className="w-px bg-[linear-gradient(180deg,transparent,#8a6420_18%,#8a6420_82%,transparent)]" />
          </div>
          <div className="flex w-[33%] shrink-0 flex-col items-center justify-center gap-[2.4cqw]">
            <span className="grid size-[17cqw] place-items-center rounded-full bg-[conic-gradient(from_200deg,#f1dc9a,#8a6420,#c9a14a,#f1dc9a)] p-[0.45cqw] shadow-[0_0_6cqw_rgb(241_220_154/0.12)]">
              <img src="/ojt/mark.webp" alt="" width={160} height={160} className="size-full rounded-full bg-[#f1ece1] p-[0.8cqw]" />
            </span>
            <p className="font-mono text-[1.6cqw] uppercase tracking-[0.32em] text-gold/80">Art of Rain</p>
          </div>
        </div>
      </div>
      {/* Back: the contact details, with my mark as a watermark. */}
      <div className={`${FACE} calling-card-back`} aria-hidden={!flipped}>
        <div className={`${INK} flex flex-col justify-center px-[7cqw]`}>
          <img
            src="/ojt/mark.webp"
            alt=""
            width={160}
            height={160}
            className="pointer-events-none absolute -right-[6cqw] top-1/2 size-[46cqw] -translate-y-1/2 rounded-full opacity-[0.06] grayscale"
          />
          <p className="font-mono text-[1.9cqw] uppercase tracking-[0.24em] text-gold">Contact</p>
          <p className="foil mt-[1cqw] font-display text-[4.2cqw] font-bold leading-none tracking-tight">{profile.name}</p>
          <dl className="mt-[4cqw] grid gap-[2.2cqw]">
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[15cqw_minmax(0,1fr)] items-baseline gap-[2.5cqw] border-b border-gold/15 pb-[1.6cqw]">
                <dt className="font-mono text-[1.8cqw] uppercase tracking-[0.16em] text-gold">{k}</dt>
                <dd className="min-w-0 break-words text-[3cqw] text-paper">
                  <T value={v} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

export default function FrontDesk() {
  const [flipped, setFlipped] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const p = useProgress(ref, ["start end", "start 0.35"]);
  const rotateX = useTransform(p, [0, 1], [78, 0]);
  const y = useTransform(p, [0, 1], [70, 0]);
  const shadow = useTransform(p, [0, 1], [0.15, 1]);
  const email = str(profile.contact.email);

  return (
    <Floor id="contact" className="bg-panel">
      <FloorHeader
        id="contact"
        n="02"
        place="Card Exchange"
        title="Digital"
        accent="calling card"
        intro="I also covered the front desk during the OJT, so let me hand you my card."
      />
      <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-20">
        <div ref={ref} className="mx-auto w-full max-w-[600px]">
          <div className="calling-card relative z-10 px-2 sm:px-6">
            <motion.div className="[transform-style:preserve-3d]" style={reduce ? undefined : { rotateX, y, transformOrigin: "50% 100%" }}>
              <Card flipped={flipped} />
            </motion.div>
          </div>
          {/* The reception desk the card stands on. */}
          <div aria-hidden="true" className="relative -mt-3">
            <motion.div style={reduce ? undefined : { opacity: shadow }} className="mx-auto h-5 w-[86%] rounded-[50%] bg-black/70 blur-md" />
            <div className="h-5 rounded-t-sm bg-[linear-gradient(180deg,#3a3326,#211e18)] shadow-[inset_0_1px_0_rgb(241_220_154/0.35)]" />
            <div className="fluted relative h-24 border-x border-b border-line">
              <div className="gold-rule absolute inset-x-0 top-3" />
              <p className="eyebrow absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[10px] text-gold/80">Reception</p>
            </div>
            <ConciergeBell className="absolute -top-9 right-6 size-8 text-gold transition-transform duration-200 hover:-rotate-12" strokeWidth={1.4} />
          </div>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-pressed={flipped}
            className="btn btn-line mx-auto mt-8 flex"
          ><BtnGlass />
            <RotateCw className="size-4" aria-hidden="true" />
            {flipped ? "Show the front" : "Flip for contact details"}
          </button>
        </div>

        <div>
          <p className="font-display text-[clamp(1.6rem,2.6vw,2.2rem)] font-semibold leading-tight tracking-tight">
            Save my details to your phone, or reach me directly.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a className="btn btn-gold" href={vcardHref()} download="Raineer-Rosado.vcf"><BtnGlass gold />
              <Download className="size-4" aria-hidden="true" />
              Save contact
            </a>
            {email && (
              <a className="btn btn-line" href={`mailto:${email}`}><BtnGlass />
                <Mail className="size-4" aria-hidden="true" />
                Email me
              </a>
            )}
          </div>
          <ul className="mt-10 grid border-t border-hair">
            {profile.socials.map((s) => {
              const href = str(s.href);
              if (!href) return null;
              return (
                <li key={s.label} className="border-b border-hair">
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-14 items-center justify-between text-paper no-underline"
                  >
                    <span className="font-display text-xl font-semibold tracking-tight group-hover:text-gold-hi">{s.label}</span>
                    <span aria-hidden="true" className="text-gold transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                      ↗
                    </span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Floor>
  );
}
