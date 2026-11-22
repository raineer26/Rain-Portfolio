// Curated personal (non-OJT) projects. The OJT site shows these and links to the full portfolio.
import { tbd, type Text } from "./tbd";

export const mainPortfolioUrl = "https://rain-portfolio.vercel.app";

export type PersonalProject = { title: string; kind: string; image: string; blurb: string };

export const personalProjects: PersonalProject[] = [
  {
    title: "Folklore game cards",
    kind: "Illustration",
    image: "/cards/tarsier_CARD.webp",
    blurb: "Card art for a Filipino board game: animals of the islands and spirits of the myths.",
  },
  {
    title: "MathPulse AI",
    kind: "Branding and UI",
    image: "/logos/LOGO_mathpulse_ai.webp",
    blurb: "Design lead on a capstone math tutor: a logo whose pulse line reads as M, A and i.",
  },
  {
    title: "Friize",
    kind: "Packaging",
    image: "/product_mockup.webp",
    blurb: "Four flavor labels and a can lineup for a frozen drink brand.",
  },
  {
    title: "Gora Na Explorer",
    kind: "Game world",
    image: "/maps/MAP_gora_na_explorer.webp",
    blurb: "An illustrated board-game map, remixed as pixel art.",
  },
  {
    title: "Poster design",
    kind: "Print",
    image: "/poster_women.webp",
    blurb: "Food promos, travel and tribute posters built to stop a scroll.",
  },
  {
    title: "Storyboards and graphite",
    kind: "Traditional",
    image: "/traditional_3.webp",
    blurb: "A 12-page storyboard and pencil portraits.",
  },
];

export const newPersonalWork: Text[] = [tbd("New personal work that isn't on the site yet (or remove this)")];
