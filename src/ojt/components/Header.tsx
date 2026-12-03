import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { internship } from "@/content/ojt";
import { profile } from "@/content/profile";
import { FLOORS, pauseScroll, scrollToId, useFloor } from "../lib/scroll";
import { BtnGlass } from "./Glass";
import ScrollLine from "./ScrollLine";
import ResumeMenu from "./Resume";
import { ArrowLeft } from "lucide-react";

/** The personal portfolio: the same site, one level up from /ojt/ (so it also works on preview deploys). */
const HOME = "/";

/** A regular hexagon, so a 60° turn lands exactly where it started. */
const RING = "43,22 32.5,40.19 11.5,40.19 1,22 11.5,3.81 32.5,3.81";

function Badge() {
  return (
    <a href="#top" className="group/badge flex min-h-11 items-center gap-2.5 no-underline sm:gap-3">
      <span className="relative grid size-10 shrink-0 place-items-center sm:size-11">
        {/* A thin gold ring that turns one notch on hover, while the mascot tips its head. */}
        <svg
          viewBox="0 0 44 44"
          aria-hidden="true"
          className="absolute inset-0 size-full text-gold transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/badge:rotate-60 group-focus-visible/badge:rotate-60 motion-reduce:transition-none"
        >
          <polygon points={RING} fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
        </svg>
        <img
          src="/ojt/mark.webp"
          alt=""
          width={34}
          height={34}
          // Regular, like the ring, so the gap between them is even all round.
          className="relative block size-[31px] bg-paper [clip-path:polygon(25%_6.7%,75%_6.7%,100%_50%,75%_93.3%,25%_93.3%,0_50%)] object-cover transition-transform duration-300 group-hover/badge:-rotate-6 motion-reduce:transition-none sm:size-[34px]"
        />
      </span>
      <span className="leading-tight">
        <span className="block whitespace-nowrap font-display text-[15px] font-bold tracking-tight text-paper sm:text-base">{profile.name}</span>
        <span className="block whitespace-nowrap text-[10.5px] text-muted sm:text-[11px]">
          OJT portfolio<span className="max-[399px]:hidden"><span className="mx-1 text-gold" aria-hidden="true">·</span>{internship.department}</span>
        </span>
      </span>
    </a>
  );
}

/** The elevator's floor display: travel arrow, floor number and where you are. */
export function Readout({ compact = false }: { compact?: boolean }) {
  const { floor, dir } = useFloor();
  return (
    <div
      className="flex items-center gap-2.5 rounded-md border border-line bg-black/70 px-3 py-1.5 max-[459px]:hidden"
      // Decorative: the same information is in the floor links.
      aria-hidden="true"
    >
      <span aria-hidden="true" className="led text-xs">
        {dir === "up" ? "▲" : "▼"}
      </span>
      <span aria-hidden="true" className="led min-w-[2ch] text-lg font-semibold leading-none">
        {floor.n}
      </span>
      {!compact && (
        <span aria-hidden="true" className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-muted sm:inline">
          {floor.place}
        </span>
      )}
    </div>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // The dialog locks page scroll while open, so a menu link closes it first and scrolls once it's gone.
  const pending = useRef<string | null>(null);

  // "Scrolled" = a 40px marker at the very top of the page has left the screen. An observer costs nothing per frame,
  // where reading window.scrollY in a scroll handler would make the browser recalculate the layout on every scroll.
  useEffect(() => {
    const marker = document.createElement("div");
    marker.setAttribute("aria-hidden", "true");
    marker.style.cssText = "position:absolute;top:0;left:0;width:1px;height:40px;pointer-events:none;visibility:hidden";
    document.body.prepend(marker);
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry?.isIntersecting));
    io.observe(marker);
    return () => {
      io.disconnect();
      marker.remove();
    };
  }, []);

  useEffect(() => {
    pauseScroll(open);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    pending.current = id;
    setOpen(false);
  };
  const afterClose = (e: Event) => {
    const id = pending.current;
    if (!id) return;
    e.preventDefault();
    pending.current = null;
    history.replaceState(null, "", `#${id}`);
    document.getElementById(`${id}-title`)?.focus({ preventScroll: true });
    // The dialog's scroll lock is released just after this callback runs.
    window.setTimeout(() => scrollToId(id), 60);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${scrolled ? "border-b border-hair bg-ink/[0.94]" : "border-b border-transparent"}`}
    >
      <ScrollLine />
      <div className="mx-auto flex min-h-[68px] max-w-[88rem] items-center justify-between gap-3 px-6 pt-[env(safe-area-inset-top)] md:px-10">
        <Badge />
        <div className="flex items-center gap-2 sm:gap-3">
          <Readout />
          {/* The way back to the personal portfolio (the desk), on every screen: an icon until there is room for words (lg). */}
          <a href={HOME} className="btn btn-line max-lg:size-11 max-lg:px-0 lg:px-4" aria-label="Back to my main portfolio"><BtnGlass />
            <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
            <span className="max-lg:hidden">Main portfolio</span>
          </a>
          <div className="hidden md:block">
            <ResumeMenu className="btn btn-line" glass={<BtnGlass />} />
          </div>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger className="btn btn-gold px-4 xl:hidden" aria-label="Open the building directory"><BtnGlass gold />
              Floors
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/95 backdrop-blur-sm" />
              <Dialog.Content
                onCloseAutoFocus={afterClose}
                className="fixed inset-0 z-50 flex flex-col overflow-y-auto px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))]"
              >
                <div className="flex items-center justify-between">
                  <Dialog.Title className="eyebrow">Building directory</Dialog.Title>
                  <Dialog.Close className="btn btn-line" aria-label="Close the building directory"><BtnGlass />
                    Close
                  </Dialog.Close>
                </div>
                <Dialog.Description className="sr-only">Jump to a floor of the OJT portfolio.</Dialog.Description>
                <ul className="mt-8 grid gap-1">
                  {FLOORS.slice(1).map((f) => (
                    <li key={f.id}>
                      <a
                        href={`#${f.id}`}
                        onClick={go(f.id)}
                        className="group flex min-h-16 items-center gap-4 border-b border-hair py-3 text-paper no-underline"
                      >
                        <span className="led grid size-11 shrink-0 place-items-center rounded-full border border-line text-sm">{f.n}</span>
                        <span className="min-w-0">
                          <span className="block font-display text-2xl font-bold tracking-tight group-hover:text-gold-hi">{f.title}</span>
                          <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-dim">{f.place}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 grid gap-3">
                  <ResumeMenu className="btn btn-gold" label="My resume" glass={<BtnGlass gold />} up wide />
                  <a href={HOME} className="btn btn-line w-full"><BtnGlass />
                    <ArrowLeft className="size-4" aria-hidden="true" /> Back to my main portfolio
                  </a>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
