// Contact: a note to leave on the desk. The form writes on a notepad and is sent with EmailJS (the same account
// the site has always used); the links sit beside it as keys.
import emailjs from "@emailjs/browser";
import { ArrowUp, ArrowUpRight, Send } from "lucide-react";
import { useRef, useState } from "react";
import { Reveal } from "../components/Art";
import { scrollToId } from "../lib/motion";
import { site } from "../site";
import { CAP, CAP_LILAC, CAP_PAPER, OJT, Sticker } from "./kit";

const EMAILJS = { service: "service_qx2lv2g", template: "template_m7x5axk", key: "wpvnngz6B2O97-J5l" };
type Status = "idle" | "sending" | "sent" | "error";

const LINE = "mt-1 block w-full border-0 border-b-2 border-[#1b1a1f]/20 bg-transparent px-0 py-1.5 font-hand text-[1.55rem] leading-tight text-[#1b1a1f] placeholder:text-[#1b1a1f]/35 focus:border-[#4338b8] focus:outline-none";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#55525c]">{label}</span>
      {children}
    </label>
  );
}

function Notepad() {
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
    <form ref={form} onSubmit={send} className="relative rotate-1 bg-[#f4f0e6] p-6 pt-12 text-[#1b1a1f] shadow-[0_24px_50px_rgb(0_0_0/0.4)] sm:p-8 sm:pt-14">
      {/* The pad's binding. */}
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-7 bg-[#24222a] bg-[radial-gradient(circle,#f4f0e6_3px,transparent_3.5px)] [background-size:26px_28px]" />
      <div className="grid gap-5">
        <Field label="Your name">
          <input name="from_name" required autoComplete="name" placeholder="Juan dela Cruz" className={LINE} />
        </Field>
        <Field label="Your email">
          <input name="from_email" type="email" required autoComplete="email" placeholder="you@email.com" className={LINE} />
        </Field>
        <Field label="Your note">
          <textarea name="message" required rows={4} placeholder="I have a system that needs building..." className={`${LINE} resize-none`} />
        </Field>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status === "sending"} className={`${CAP} bg-[#24222a] px-5 text-[#f4efe5] shadow-[0_4px_0_#0e0d12,0_9px_14px_rgb(0_0_0/0.3)] hover:shadow-[0_2px_0_#0e0d12] active:shadow-none disabled:opacity-60`}>
          <Send className="size-4" aria-hidden="true" /> {status === "sending" ? "Sending..." : "Leave the note"}
        </button>
        <p role="status" className="min-h-6 text-sm">
          {status === "sent" && <span className="font-hand text-[1.45rem] font-bold text-[#4338b8]">Got it, thank you! I'll write back.</span>}
          {status === "error" && <span className="font-medium text-[#b3261e]">That didn't send. Try again, or reach me on LinkedIn.</span>}
        </p>
      </div>
    </form>
  );
}

export default function Contact() {
  return (
    <section id="contact" className="scroll-mt-16 bg-[color:var(--desk)] bg-[repeating-linear-gradient(91deg,var(--grain)_0_2px,transparent_2px_11px)] pt-20 md:pt-28">
      <div className="wrap grid items-start gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
        <div>
          <h2>
            <Sticker name="contact_me" alt="Contact me" className="-ml-1 w-[min(24rem,80%)] -rotate-2" />
          </h2>
          <p className="mt-7 max-w-md text-[1.2rem] leading-relaxed text-cream">
            A system to build, a site to design, or something to draw: leave a note on the desk and I'll write back.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={site.linkedin} target="_blank" rel="noreferrer" className={`${CAP} ${CAP_PAPER} px-4`}>
              LinkedIn <ArrowUpRight className="size-4" aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a href={site.github} target="_blank" rel="noreferrer" className={`${CAP} ${CAP_PAPER} px-4`}>
              GitHub <ArrowUpRight className="size-4" aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a href={OJT} className={`${CAP} ${CAP_LILAC} px-4`}>
              OJT portfolio <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
        <Reveal>
          <Notepad />
        </Reveal>
      </div>

      <footer className="wrap mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-hair py-7 md:mt-28">
        <p className="font-mono text-[11px] text-dim">© 2026 Raineer Rosado · Art of Rain. Designed, drawn and built by me.</p>
        <button type="button" onClick={() => scrollToId("top")} className={`${CAP} ${CAP_PAPER} px-4`}>
          <ArrowUp className="size-4" aria-hidden="true" /> Back to the desk
        </button>
      </footer>
    </section>
  );
}
