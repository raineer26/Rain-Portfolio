// Art of Rain. Home is the desk: projects inside the laptop, then the sketchbook, the scrapbook, About and Contact.
// The night museum it replaced is still at /museum, with its catalogue at /collection (not linked from the desk).
import { MotionConfig } from "framer-motion";
import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Nav from "./components/Nav";
import { LightboxProvider } from "./components/Lightbox";
import Desk from "./pages/Desk";
import { startSmoothScroll } from "./lib/motion";

const Collection = lazy(() => import("./pages/Collection"));
const Closed = lazy(() => import("./pages/Closed"));
const Museum = lazy(() => import("./pages/Home"));

/** New page: start at the top, unless the address names a room. */
function ScrollReset() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "instant" }), 60);
    } else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  return null;
}

/** The museum's top bar, on the museum's own pages only (the desk has its keys). */
function SiteNav() {
  return useLocation().pathname === "/" ? null : <Nav />;
}

export default function App() {
  useEffect(() => startSmoothScroll(), []);
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <LightboxProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-lilac focus:px-4 focus:py-3 focus:text-night"
          >
            Skip to content
          </a>
          <ScrollReset />
          <SiteNav />
          <main id="main">
            <Suspense fallback={<div className="min-h-svh" />}>
              <Routes>
                <Route path="/" element={<Desk />} />
                <Route path="/museum" element={<Museum />} />
                <Route path="/collection" element={<Collection />} />
                <Route path="/desk" element={<Navigate to="/" replace />} />
                <Route path="/works" element={<Navigate to="/collection" replace />} />
                <Route path="*" element={<Closed />} />
              </Routes>
            </Suspense>
          </main>
        </LightboxProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
