// The top bar, and the museum map: a floor plan of every room, the one you're in marked "you are here".
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, Map as MapIcon, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ROOMS, site, type RoomId } from "../site";
import { pauseScroll, scrollToId, useRoom } from "../lib/motion";
import { pic } from "../pic";

// Where each room sits on the floor plan (a 6-column grid on wide screens, 2 columns on phones).
const PLAN: Record<RoomId, string> = {
  entrance: "col-span-2 sm:col-span-2 sm:row-span-1",
  folklore: "col-span-2 sm:col-span-3",
  maps: "col-span-1 sm:col-span-1",
  brand: "col-span-1 sm:col-span-2",
  posters: "col-span-2 sm:col-span-2",
  screening: "col-span-1 sm:col-span-2",
  digital: "col-span-1 sm:col-span-2",
  sculpture: "col-span-1 sm:col-span-2",
  sketches: "col-span-1 sm:col-span-2",
  artist: "col-span-1 sm:col-span-3",
  guestbook: "col-span-1 sm:col-span-3",
};

function FloorPlan({ onGo }: { onGo: (id: RoomId) => void }) {
  const here = useRoom();
  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-6 sm:gap-2">
      {ROOMS.map((r, i) => {
        const on = r.id === here;
        return (
          <button
            key={r.id}
            type="button"
            onClick={() => onGo(r.id)}
            className={`group relative min-h-[4.6rem] border p-3 text-left transition-colors sm:min-h-[5.5rem] ${PLAN[r.id]} ${
              on ? "border-lilac bg-lilac/12" : "border-hair bg-wall/60 hover:border-lilac/60 hover:bg-wall"
            }`}
          >
            <span className="font-mono text-[10px] tabular-nums text-dim">{String(i).padStart(2, "0")}</span>
            <span className="display mt-1 block text-lg leading-tight group-hover:text-lilac-hi sm:text-xl">{r.name}</span>
            {on && <span className="hand absolute right-2.5 top-1.5 text-base leading-none sm:text-lg">you are here</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Wide screens: which room you're in, like the sign over a gallery door. Only this re-renders on a room change. */
function HereSign() {
  const here = useRoom();
  const i = ROOMS.findIndex((r) => r.id === here);
  const home = useLocation().pathname === "/";
  if (!home || i <= 0) return null;
  return (
    <p aria-hidden="true" className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-dim lg:flex">
      <span className="size-1.5 rounded-full bg-lilac" />
      Room {i} · <span className="text-cream">{ROOMS[i]!.name}</span>
    </p>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pending = useRef<RoomId | null>(null);
  const home = useLocation().pathname === "/";

  useEffect(() => {
    const marker = document.createElement("div");
    marker.style.cssText = "position:absolute;top:0;left:0;width:1px;height:48px;pointer-events:none;visibility:hidden";
    document.body.prepend(marker);
    const io = new IntersectionObserver(([e]) => setScrolled(!e?.isIntersecting));
    io.observe(marker);
    return () => {
      io.disconnect();
      marker.remove();
    };
  }, []);
  useEffect(() => {
    pauseScroll(open);
  }, [open]);

  const go = (id: RoomId) => {
    pending.current = id;
    setOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled ? "border-b border-hair bg-night/90" : "border-b border-transparent"}`}
    >
      <div className="mx-auto flex min-h-16 max-w-[90rem] items-center justify-between gap-3 px-4 pt-[env(safe-area-inset-top)] sm:px-8">
        <Link to="/" className="group flex min-h-11 items-center gap-2.5 no-underline" onClick={() => home && window.scrollTo({ top: 0 })}>
          <img src={pic("/web_logo.png").src} alt="" width={36} height={36} className="size-9 transition-transform duration-300 group-hover:-rotate-12" />
          <span className="display text-[1.35rem] text-cream">{site.brand}</span>
        </Link>
        <HereSign />
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          <Link to="/collection" className="link-draw hidden px-2 py-2 text-sm text-muted hover:text-cream md:inline">
            Collection
          </Link>
          <a href={site.ojt} className="link-draw hidden items-center gap-1 px-2 py-2 text-sm text-muted hover:text-cream md:inline-flex">
            OJT <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
          <a href={site.resume} download className="btn btn-line hidden !min-h-10 !px-4 text-sm sm:inline-flex">
            Résumé
          </a>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger className="btn btn-lilac !min-h-10 !px-4 text-sm" aria-label="Open the museum map">
              <MapIcon className="size-4" aria-hidden="true" /> Map
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="lightbox fixed inset-0 z-[70] bg-night/96" />
              <Dialog.Content
                className="lightbox fixed inset-0 z-[71] overflow-y-auto px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-8"
                onCloseAutoFocus={(e) => {
                  const id = pending.current;
                  if (!id) return;
                  e.preventDefault();
                  pending.current = null;
                  if (home) window.setTimeout(() => scrollToId(id), 50);
                  else window.location.assign(`/#${id}`);
                }}
              >
                <div className="mx-auto max-w-5xl">
                  <div className="flex items-center justify-between">
                    <Dialog.Title className="kicker">Museum map</Dialog.Title>
                    <Dialog.Close className="grid size-11 place-items-center rounded-full border border-hair hover:border-lilac" aria-label="Close the map">
                      <X className="size-5" />
                    </Dialog.Close>
                  </div>
                  <Dialog.Description className="display mt-6 text-4xl sm:text-5xl">
                    Where to <span className="serif-i text-lilac-hi">next?</span>
                  </Dialog.Description>
                  <div className="mt-8">
                    <FloorPlan onGo={go} />
                  </div>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link to="/collection" onClick={() => setOpen(false)} className="btn btn-line">
                      The whole collection
                    </Link>
                    <a href={site.ojt} className="btn btn-line">
                      OJT portfolio <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                    <a href={site.resume} download className="btn btn-lilac">
                      Download résumé
                    </a>
                  </div>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </nav>
      </div>
    </header>
  );
}
