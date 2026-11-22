// OJT portfolio: a walk through a twin-tower office building. Sections follow the order of the
// OJT Website Portfolio Guidelines: home and professional introduction, digital calling card, OJT experience,
// sample OJT works, reflections, personal projects, certifications. All copy lives in src/content/.
import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import Header from "./components/Header";
import ElevatorPanel from "./components/ElevatorPanel";
import Arrival from "./components/Arrival";
import Lobby from "./components/Lobby";
import FrontDesk from "./components/CallingCard";
import ElevatorRide from "./components/ElevatorRide";
import Experience from "./components/Experience";
import Works from "./components/Works";
import { Certifications, Projects, Reflections } from "./components/Upper";
import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";
import { startFloorTracking, startSmoothScroll } from "./lib/scroll";

export default function App() {
  useEffect(() => {
    const stopScroll = startSmoothScroll();
    const stopFloors = startFloorTracking();
    return () => {
      stopFloors();
      stopScroll();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-gold focus:px-4 focus:py-3 focus:text-ink"
      >
        Skip to content
      </a>
      <Header />
      <ElevatorPanel />
      <main id="main">
        {/* Outside: the towers, then through the glass doors */}
        <Arrival />
        {/* Ground floor */}
        <Lobby />
        <FrontDesk />
        {/* Up to the office */}
        <ElevatorRide />
        <Experience />
        <Works />
        <Reflections />
        <Projects />
        <Certifications />
      </main>
      <Footer />
      <BackToTop />
    </MotionConfig>
  );
}
