// A thin gold line along the bottom edge of the header that fills from left to right as you scroll down the page.
// Only its transform changes, so it costs next to nothing per scrolled frame.
import { motion, useScroll } from "framer-motion";

export default function ScrollLine() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress }}
      className="pointer-events-none absolute inset-x-0 -bottom-px h-0.5 origin-left bg-linear-to-r from-gold-lo via-gold to-gold-hi"
    />
  );
}
