// Room 10, the guestbook: the contact form (sent with EmailJS, the same account as before) on a ruled page, the
// links, and the way out.
import emailjs from "@emailjs/browser";
import { ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Note, Reveal } from "../components/Art";
import { site } from "../site";

const EMAILJS = { service: "service_qx2lv2g", template: "template_m7x5axk", key: "wpvnngz6B2O97-J5l" };

type Status = "idle" | "sending" | "sent" | "error";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6b6478]">{label}</span>
      {children}
    </label>
  );
}

const INPUT =
  "mt-1 block w-full border-0 border-b border-[#1e1a24]/25 bg-transparent px-0 py-2 font-hand text-2xl text-[#1e1a24] placeholder:text-[#1e1a24]/35 focus:border-[#5b4fd0] focus:outline-none focus:ring-0";

function GuestbookForm() {
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.current) return;
    setStatus("sending");
    emailjs
      .sendForm(EMAILJS.service, EMAILJS.template, form.current, EMAILJS.key)
      .then(() => {
        setStatus("sent");
        form.current?.reset();
      })
      .catch(() => setStatus("error"));
  };
  return (
    <form
      ref={form}
      onSubmit={send}
      className="relative rounded-[3px] bg-cream p-6 text-[#1e1a24] shadow-[0_40px_70px_-30px_rgb(0_0_0/0.9)] sm:p-9"
      style={{ backgroundImage: "repeating-linear-gradient(180deg, transparent 0 39px, rgb(91 79 208 / 0.12) 39px 40px)" }}
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-12 hidden w-px bg-[rgb(220_90_90/0.35)] sm:block" />
      <div className="grid gap-6 sm:pl-10">
        <Field label="Your name">
          <input name="from_name" required autoComplete="name" placeholder="Juan dela Cruz" className={INPUT} />
        </Field>
        <Field label="Your email">
          <input name="from_email" type="email" required autoComplete="email" placeholder="you@email.com" className={INPUT} />
        </Field>
        <Field label="Your note">
          <textarea name="message" required rows={4} placeholder="Loved the tikbalang. Can we talk about a project?" className={`${INPUT} resize-none`} />
        </Field>
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={status === "sending"} className="btn bg-[#1e1a24] text-cream hover:bg-[#2c2635] disabled:opacity-60">
            {status === "sending" ? "Sending…" : "Sign the guestbook"}
          </button>
          <p role="status" className="text-sm">
            {status === "sent" && <span className="font-hand text-2xl text-[#5b4fd0]">Got it, thank you! I'll write back.</span>}
            {status === "error" && <span className="text-[#b3261e]">That didn't send. Try again, or reach me on LinkedIn.</span>}
          </p>
        </div>
      </div>
    </form>
  );
}

export default function Guestbook() {
  return (
    <section id="guestbook" aria-labelledby="guestbook-title" className="relative overflow-x-clip bg-[#0e0c12] pt-[16svh]">
      <div className="wrap grid items-start gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <Reveal>
          <p className="kicker">Room 10 · Guestbook</p>
          <h2 id="guestbook-title" className="display mt-4 text-[clamp(2.6rem,6vw,5.2rem)]">
            Sign the <span className="serif-i text-lilac-hi">guestbook.</span>
          </h2>
          <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-muted">
            An internship, a commission, a project, or just a hello. Leave a note and I'll write back.
          </p>
          <ul className="mt-8 grid gap-3">
            {[
              { label: "GitHub", href: site.github },
              { label: "LinkedIn", href: site.linkedin },
            ].map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noreferrer" className="link-draw inline-flex items-center gap-1.5 text-lg">
                  {l.label} <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </li>
            ))}
            <li>
              <a href={site.resume} download className="link-draw inline-flex items-center gap-1.5 text-lg">
                Download my résumé (PDF)
              </a>
            </li>
          </ul>
        </Reveal>
        <Reveal delay={0.08}>
          <GuestbookForm />
        </Reveal>
      </div>

      {/* The way out */}
      <footer className="relative mt-[18svh] overflow-hidden border-t border-hair">
        <div className="rain opacity-60" aria-hidden="true" />
        <div className="wrap relative py-16 text-center">
          <Note rotate={-2} className="mx-auto">
            thanks for visiting. mind the rain on your way out
          </Note>
          <p className="display mt-6 text-[clamp(4rem,17vw,13rem)] leading-none text-cream/95">Art of Rain</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted">
            <Link to="/collection" className="link-draw">
              The whole collection
            </Link>
            <a href={site.ojt} className="link-draw">
              OJT portfolio
            </a>
            <button type="button" onClick={() => window.scrollTo({ top: 0 })} className="link-draw">
              Back to the entrance ↑
            </button>
          </div>
          <p className="mt-10 text-xs text-dim">
            © 2026 {site.name}. All artwork is mine unless the label says co-designed. Type: Fraunces, Geist and Caveat (SIL Open
            Font License). Icons: Lucide.
          </p>
        </div>
      </footer>
    </section>
  );
}
