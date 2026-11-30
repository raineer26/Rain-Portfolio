// The personal site: Art of Rain (src/art). The previous version of the site is saved on the
// personal-portfolio-original branch; its components are still in src/components and src/pages, unused.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource-variable/caveat";
import "./art/art.css";
import App from "./art/App";

window.history.scrollRestoration = "manual";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
