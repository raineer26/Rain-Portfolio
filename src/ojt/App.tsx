// OJT portfolio: one page, sections in the order the OJT Website Portfolio Guidelines list them.
// Structure-only skeleton; visual design comes after the design direction is chosen.
import type { ReactNode } from "react";
import { T, TbdBox } from "@/components/tbd";
import { isTbd, type Text } from "@/content/tbd";
import { certifications, competencies, experience, profile, tools } from "@/content/profile";
import { ads, colorGradeApp, colorGrades, demoReel, internship, reflections, webProjects } from "@/content/ojt";
import { mainPortfolioUrl, personalProjects } from "@/content/personal";

const SECTIONS = [
  { id: "intro", label: "Introduction" },
  { id: "card", label: "Contact" },
  { id: "ojt", label: "OJT experience" },
  { id: "works", label: "OJT works" },
  { id: "reflections", label: "Reflections" },
  { id: "projects", label: "Personal projects" },
  { id: "certifications", label: "Certifications" },
] as const;

function Section({ id, index, title, children }: { id: string; index: number; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-border py-16 md:py-24">
      <p className="mb-2 font-mono text-xs tracking-[0.25em] text-primary uppercase">{String(index).padStart(2, "0")}</p>
      <h2 className="mb-10 text-3xl font-extrabold tracking-tight md:text-5xl">{title}</h2>
      {children}
    </section>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <h3 className="mb-3 text-xs font-bold tracking-widest text-muted-foreground uppercase">{children}</h3>;
}

function TextList({ items }: { items: Text[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 text-foreground/80">
          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
          <span>
            <T value={item} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Chips({ items }: { items: Text[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) =>
        isTbd(item) ? (
          <T key={i} value={item} />
        ) : (
          <span key={i} className="rounded-full border border-border bg-white/5 px-3 py-1 text-sm text-foreground/80">
            {item}
          </span>
        ),
      )}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: Text }) {
  return (
    <div className="rounded-xl border border-border bg-white/[0.03] p-4">
      <p className="mb-1 text-xs tracking-widest text-muted-foreground uppercase">{label}</p>
      <p className="font-semibold">
        <T value={value} />
      </p>
    </div>
  );
}

function Credits({ credits }: { credits: { role: string; name: Text; github?: Text }[] }) {
  if (credits.length === 0) return null;
  return (
    <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
      {credits.map((c, i) => (
        <li key={i}>
          {c.role}: <T value={c.name} />
          {c.github !== undefined && (
            <>
              {" "}
              (GitHub <T value={c.github} />)
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <div className="relative z-10 min-h-screen font-[Plus_Jakarta_Sans,sans-serif]">
      <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3 md:px-8">
          <a href="#intro" className="flex shrink-0 items-center gap-2 font-extrabold">
            <img src="/rain_logo.png" alt="" className="h-8 w-8 rounded-full bg-white" />
            <span>OJT Portfolio</span>
          </a>
          <nav className="flex gap-1 overflow-x-auto text-sm text-muted-foreground" aria-label="Sections">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="shrink-0 rounded-full px-3 py-1.5 hover:bg-white/5 hover:text-foreground">
                {s.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 md:px-8">
        {/* 1. Home: professional introduction */}
        <section id="intro" className="scroll-mt-24 py-16 md:py-28">
          <p className="mb-4 font-mono text-xs tracking-[0.25em] text-primary uppercase">
            {internship.role} · OJT {internship.start} to <T value={internship.end} />
          </p>
          <h1 className="mb-6 text-5xl font-extrabold tracking-tight md:text-7xl">{profile.name}</h1>
          <p className="max-w-2xl text-lg text-foreground/80 md:text-xl">
            <T value={profile.careerObjective} />
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={profile.resume.href} download className="rounded-full bg-primary px-5 py-2.5 font-bold text-background">
              Download resume
            </a>
            <a href={mainPortfolioUrl} className="rounded-full border border-border px-5 py-2.5 font-bold">
              Main portfolio
            </a>
          </div>
          <p className="mt-3 text-sm">
            <T value={profile.resume.status} />
          </p>

          <div className="mt-16 grid gap-10 md:grid-cols-2">
            <div>
              <Label>Skills and competencies</Label>
              <Chips items={competencies} />
            </div>
            <div className="space-y-5">
              <div>
                <Label>Design tools</Label>
                <Chips items={tools.design} />
              </div>
              <div>
                <Label>Development</Label>
                <Chips items={tools.development} />
              </div>
            </div>
          </div>

          <div className="mt-12">
            <Label>Work experience</Label>
            <ol className="space-y-4">
              {experience.map((job, i) => (
                <li key={i} className="rounded-xl border border-border bg-white/[0.03] p-5">
                  <p className="font-bold">
                    <T value={job.title} /> · <T value={job.org} />
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <T value={job.dates} />
                  </p>
                  <p className="mt-2 text-foreground/80">
                    <T value={job.summary} />
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 2. Digital calling card */}
        <Section id="card" index={2} title="Digital calling card">
          <div className="grid max-w-3xl gap-8 rounded-3xl border border-border bg-white/[0.04] p-6 sm:grid-cols-[180px_1fr] md:p-8">
            <img src={profile.photo} alt={profile.name} className="aspect-square w-full rounded-2xl bg-white/5 object-cover" />
            <div>
              <p className="text-2xl font-extrabold">{profile.name}</p>
              <p className="mb-5 text-primary">
                {profile.headline} · {internship.role}
              </p>
              <dl className="grid gap-2 text-sm">
                {(
                  [
                    ["Email", profile.contact.email],
                    ["Phone", profile.contact.phone],
                    ["City", profile.contact.city],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="flex gap-3">
                    <dt className="w-16 shrink-0 text-muted-foreground">{k}</dt>
                    <dd>
                      <T value={v} />
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 flex flex-wrap gap-3 text-sm">
                {profile.socials.map((s) =>
                  isTbd(s.href) ? (
                    <T key={s.label} value={s.href} />
                  ) : (
                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                      {s.label}
                    </a>
                  ),
                )}
              </div>
            </div>
          </div>
        </Section>

        {/* 3. OJT experience */}
        <Section id="ojt" index={3} title="OJT experience">
          <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Fact label="Company" value={internship.company} />
            <Fact label="Department" value={internship.department} />
            <Fact label="Role" value={internship.role} />
            <Fact label="Hours" value={internship.hours} />
          </div>
          <div className="grid gap-10 md:grid-cols-2">
            <div className="space-y-8">
              <div>
                <Label>About the company</Label>
                <p className="text-foreground/80">
                  <T value={internship.companyBackground} />
                </p>
              </div>
              <div>
                <Label>Supervisor</Label>
                <p className="text-foreground/80">
                  <T value={internship.supervisor} />
                </p>
              </div>
              <div>
                <Label>Responsibilities</Label>
                <TextList items={internship.responsibilities} />
              </div>
            </div>
            <div className="space-y-8">
              <div>
                <Label>Tools and technologies</Label>
                <Chips items={internship.tools} />
              </div>
              <div>
                <Label>Skills developed</Label>
                <TextList items={internship.skillsDeveloped} />
              </div>
            </div>
          </div>
        </Section>

        {/* 4. Sample works on OJT */}
        <Section id="works" index={4} title="Sample OJT works">
          <Label>Demo reel</Label>
          {isTbd(demoReel) ? <TbdBox note={demoReel.note} className="mb-14 aspect-video" /> : null}

          <Label>Websites and systems</Label>
          <div className="mb-14 grid gap-6 md:grid-cols-2">
            {webProjects.map((p) => (
              <article key={p.name} className="overflow-hidden rounded-2xl border border-border bg-white/[0.03]">
                {p.screenshot ? (
                  <img src={p.screenshot} alt={`${p.name} website`} className="aspect-[16/10] w-full object-cover object-top" />
                ) : (
                  <TbdBox note="Screenshot" className="aspect-[16/10] rounded-none border-0 border-b-2" />
                )}
                <div className="p-5">
                  <h4 className="text-xl font-bold">{p.name}</h4>
                  <p className="mt-2 text-foreground/80">
                    <T value={p.contribution} />
                  </p>
                  <Credits credits={p.credits} />
                  {p.before !== undefined && (
                    <p className="mt-3 text-sm">
                      <T value={p.before} />
                    </p>
                  )}
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-bold text-primary">
                      Visit the live site
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>

          <Label>Marketing videos</Label>
          <div className="mb-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ads.map((ad) => (
              <article key={ad.title} className="rounded-2xl border border-border bg-white/[0.03] p-4">
                {isTbd(ad.video) ? <TbdBox note={ad.video.note} className="mb-4 aspect-[9/16]" /> : null}
                <h4 className="font-bold">{ad.title}</h4>
                <p className="text-sm text-primary">{ad.roles.join(" · ")}</p>
                <Credits credits={ad.credits} />
              </article>
            ))}
          </div>

          <Label>Color grading</Label>
          <div className="grid gap-4 sm:grid-cols-3">
            {colorGrades.map((g, i) => (
              <div key={i} className="grid grid-cols-2 gap-2">
                {isTbd(g.before) && <TbdBox note={g.before.note} className="aspect-[4/5]" />}
                {isTbd(g.after) && <TbdBox note={g.after.note} className="aspect-[4/5]" />}
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm">
            <T value={colorGradeApp} />
          </p>
        </Section>

        {/* 5. Reflections */}
        <Section id="reflections" index={5} title="Reflections">
          <div className="grid gap-6 md:grid-cols-2">
            {reflections.map((r) => (
              <article key={r.prompt} className="rounded-2xl border border-border bg-white/[0.03] p-6">
                <Label>{r.prompt}</Label>
                <p className="text-foreground/80">
                  <T value={r.answer} />
                </p>
              </article>
            ))}
          </div>
        </Section>

        {/* 6. Personal projects portfolio */}
        <Section id="projects" index={6} title="Personal projects">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {personalProjects.map((p) => (
              <article key={p.title} className="overflow-hidden rounded-2xl border border-border bg-white/[0.03]">
                <img src={p.image} alt={p.title} className="aspect-[4/3] w-full bg-white/5 object-cover" />
                <div className="p-5">
                  <p className="text-xs tracking-widest text-primary uppercase">{p.kind}</p>
                  <h4 className="mt-1 text-lg font-bold">{p.title}</h4>
                  <p className="mt-2 text-sm text-foreground/70">{p.blurb}</p>
                </div>
              </article>
            ))}
          </div>
          <a href={mainPortfolioUrl} className="mt-8 inline-block font-bold text-primary">
            See the full portfolio
          </a>
        </Section>

        {/* 7. Certification, achievements and training */}
        <Section id="certifications" index={7} title="Certifications and training">
          <ul className="divide-y divide-border rounded-2xl border border-border">
            {certifications.map((c, i) => (
              <li key={i} className="grid gap-1 p-5 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="font-bold">
                    <T value={c.name} />
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <T value={c.issuer} />
                  </p>
                </div>
                <p className="text-sm text-muted-foreground">
                  <T value={c.date} />
                </p>
              </li>
            ))}
          </ul>
        </Section>
      </main>

      <footer className="border-t border-border py-10 text-center text-sm text-muted-foreground">
        {profile.name} · {profile.brand}
      </footer>
    </div>
  );
}
