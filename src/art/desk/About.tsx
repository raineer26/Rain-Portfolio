// About: a photo taped down, a few lines, what I work with (the building tools first), my internship on an index
// card, and the resume to view or download.
import { ArrowUpRight, Download, Eye } from "lucide-react";
import { experience, profile, tools } from "@/content/profile";
import { isTbd, str } from "@/content/tbd";
import { Picture, Reveal } from "../components/Art";
import { pic } from "../pic";
import { CAP, CAP_LILAC, CAP_PAPER, Kicker, Mark, OJT, Sticker, Tape } from "./kit";

function Chips({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="grid gap-2 sm:grid-cols-[6.5rem_1fr] sm:gap-4">
      <dt className="pt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-dim">{label}</dt>
      <dd className="flex flex-wrap gap-1.5">
        {items.map((t) => (
          <span key={t} className="rounded-md border border-hair bg-night/40 px-2.5 py-1 font-mono text-[12px] text-cream">
            {t}
          </span>
        ))}
      </dd>
    </div>
  );
}

export default function About() {
  // Only what's been confirmed: placeholder entries in the shared profile are left out.
  const jobs = experience.filter((e) => !isTbd(e.title));
  return (
    <section id="about" className="scroll-mt-16 bg-hall py-20 md:py-28">
      <div className="wrap grid items-start gap-14 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-16">
        {/* The photo: a print taped to the page, with a sticker for company. */}
        <Reveal className="relative mx-auto w-[min(21rem,82%)] lg:sticky lg:top-24">
          <div className="relative -rotate-3 bg-[#f4f0e6] p-3 pb-14 shadow-[0_24px_50px_rgb(0_0_0/0.4)]">
            <Tape className="-top-2.5 left-1/2 -translate-x-1/2 rotate-2" />
            <Picture src={profile.photo} alt="Raineer Rosado" sizes="(min-width: 1024px) 22vw, 70vw" className="block aspect-[4/5] w-full object-cover object-top" />
            <p className="absolute inset-x-0 bottom-3 text-center font-hand text-[1.45rem] font-bold text-[#2a2830]">hi, I'm Rain</p>
          </div>
          <img src={pic("/cute-icon-2.png").src} alt="" loading="lazy" className="absolute -bottom-7 -right-6 w-24 rotate-12 [filter:drop-shadow(0_6px_8px_rgb(0_0_0/0.35))]" />
        </Reveal>

        <div>
          <h2>
            <Sticker name="about_me" alt="About me" className="-ml-1 w-[min(21rem,72%)] -rotate-2" />
          </h2>
          <Reveal>
            <p className="mt-7 text-[1.2rem] leading-relaxed text-cream">
              I'm <strong className="font-semibold">Raineer Rosado</strong>, an IT student. I <Mark>build</Mark> what I <Mark>design</Mark>. {str(profile.careerObjective)}
            </p>
          </Reveal>

          <Reveal>
            <Kicker className="mt-12">What I work with</Kicker>
            <dl className="mt-4 grid gap-4">
              <Chips label="Build" items={tools.development} />
              <Chips label="Design" items={tools.design} />
              <Chips label="Team" items={tools.collaboration} />
            </dl>
          </Reveal>

          {jobs.length > 0 && (
            <Reveal>
              <Kicker className="mt-12">Experience</Kicker>
              <ul className="mt-4 grid gap-5">
                {jobs.map((job) => (
                  <li
                    key={str(job.title)}
                    className="relative rotate-[0.6deg] bg-[#f4f0e6] bg-[repeating-linear-gradient(180deg,transparent_0_27px,rgb(27_26_31/0.1)_27px_28px)] p-5 pt-6 text-[#1b1a1f] shadow-[0_14px_30px_rgb(0_0_0/0.3)] sm:p-6"
                  >
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-2 bg-lilac-lo" />
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#55525c]">{str(job.dates)}</p>
                    <h3 className="mt-1 font-display text-2xl font-semibold tracking-tight">
                      {str(job.title)} <span className="font-normal text-[#55525c]">· {str(job.org)}</span>
                    </h3>
                    <p className="mt-2 leading-[28px]">{str(job.summary)}</p>
                    <a href={OJT} className="mt-3 inline-flex min-h-11 items-center gap-1 font-semibold text-[#4338b8] underline decoration-[#4338b8]/40 underline-offset-4 hover:decoration-[#4338b8]">
                      Open the OJT portfolio <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          <Reveal className="mt-10 flex flex-wrap gap-3">
            <a href={profile.resume.href} target="_blank" rel="noreferrer" className={`${CAP} ${CAP_LILAC} px-4`}>
              <Eye className="size-4" aria-hidden="true" /> View my résumé
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a href={profile.resume.href} download className={`${CAP} ${CAP_PAPER} px-4`}>
              <Download className="size-4" aria-hidden="true" /> Download (PDF)
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
