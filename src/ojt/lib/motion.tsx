import { motion, useReducedMotion, useScroll, useTransform, type HTMLMotionProps } from "framer-motion";
import { useEffect, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";

// Corporate-premium motion: decelerating entrances, no overshoot.
export const EASE = [0.05, 0.7, 0.1, 1] as const;

type Offset = NonNullable<Parameters<typeof useScroll>[0]>["offset"];

/**
 * Scroll progress through an element, driven from JavaScript. Framer Motion would otherwise hand opacity
 * to the browser's scroll timeline, which maps it wrongly inside these sticky scenes.
 */
export function useProgress(ref: RefObject<HTMLElement | null>, offset: Offset = ["start start", "end end"]) {
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return useTransform(() => scrollYProgress.get());
}

/** Fades and lifts its children into place the first time they scroll into view. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
  ...rest
}: { children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" | "article" } & Omit<
  HTMLMotionProps<"div">,
  "children"
>) {
  const reduce = useReducedMotion();
  const Tag = as === "li" ? motion.li : as === "article" ? motion.article : motion.div;
  if (reduce) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      {...(rest as object)}
    >
      {children}
    </Tag>
  );
}

/** True while a media query matches (for example, a layout that only exists on wide screens). */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
  );
}

/** Window size, updated on resize; used by the scroll scenes to size their camera moves. */
export function useViewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [vp, setVp] = useState(read);
  useEffect(() => {
    let t = 0;
    const onResize = () => {
      window.clearTimeout(t);
      // Ignore the small height changes a phone makes when its address bar slides away.
      t = window.setTimeout(() => {
        const next = read();
        setVp((prev) => (prev.w !== next.w || Math.abs(prev.h - next.h) > 140 ? next : prev));
      }, 120);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return vp;
}
