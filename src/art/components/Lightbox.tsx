// A closer look at any piece: the full-size original, its label, and the pieces around it (arrow keys or swipe).
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Work } from "../catalog";
import { pic } from "../pic";
import { pauseScroll } from "../lib/motion";

type Open = (list: Work[], index: number) => void;
const Ctx = createContext<Open>(() => {});
export const useLightbox = () => useContext(Ctx);

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Work[]>([]);
  const [index, setIndex] = useState(-1);
  const open: Open = useCallback((l, i) => {
    setList(l);
    setIndex(i);
  }, []);
  const isOpen = index >= 0;
  useEffect(() => {
    pauseScroll(isOpen);
  }, [isOpen]);
  const go = (d: number) => setIndex((i) => (i + d + list.length) % list.length);
  const work = list[index];
  const touch = useRef<number | null>(null);

  return (
    <Ctx.Provider value={open}>
      {children}
      <Dialog.Root open={isOpen} onOpenChange={(o) => !o && setIndex(-1)}>
        <Dialog.Portal>
          <Dialog.Overlay className="lightbox fixed inset-0 z-[60] bg-[#08070b]/95" />
          <Dialog.Content
            className="lightbox fixed inset-0 z-[61] flex flex-col outline-none"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(1);
              if (e.key === "ArrowLeft") go(-1);
            }}
            onTouchStart={(e) => (touch.current = e.touches[0]?.clientX ?? null)}
            onTouchEnd={(e) => {
              const start = touch.current;
              const end = e.changedTouches[0]?.clientX;
              if (start == null || end == null) return;
              if (Math.abs(end - start) > 50) go(end < start ? 1 : -1);
            }}
          >
            {work && (
              <>
                <div className="flex items-center justify-between gap-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6">
                  <p className="font-mono text-xs tabular-nums text-dim">
                    {index + 1} / {list.length}
                  </p>
                  <Dialog.Close className="grid size-11 place-items-center rounded-full border border-hair text-cream hover:border-lilac" aria-label="Close">
                    <X className="size-5" />
                  </Dialog.Close>
                </div>
                <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 py-4 sm:px-20">
                  {/* The web-sized copy shows at once; the original replaces it when it arrives. */}
                  <img
                    key={work.id}
                    src={work.src}
                    alt={work.title}
                    width={pic(work.src).width}
                    height={pic(work.src).height}
                    className="max-h-full w-auto max-w-full object-contain shadow-2xl shadow-black"
                    style={{ backgroundImage: `url(${pic(work.src).src})`, backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
                  />
                  {list.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => go(-1)}
                        aria-label="Previous piece"
                        className="absolute left-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-hair bg-night/70 text-cream hover:border-lilac sm:grid"
                      >
                        <ChevronLeft className="size-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => go(1)}
                        aria-label="Next piece"
                        className="absolute right-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-hair bg-night/70 text-cream hover:border-lilac sm:grid"
                      >
                        <ChevronRight className="size-5" />
                      </button>
                    </>
                  )}
                </div>
                <div className="mx-auto w-full max-w-2xl px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center">
                  <Dialog.Title className="display text-2xl sm:text-3xl">{work.title}</Dialog.Title>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-lilac">{work.meta}</p>
                  <Dialog.Description className="mt-2 text-sm text-muted">{work.note}</Dialog.Description>
                  {list.length > 1 && <p className="mt-2 text-xs text-dim sm:hidden">Swipe for the next piece</p>}
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Ctx.Provider>
  );
}
