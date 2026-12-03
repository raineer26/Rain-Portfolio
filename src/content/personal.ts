// Curated personal (non-OJT) projects. The OJT site shows these and links to the full portfolio.
import type { Text } from "./tbd";

// The live personal portfolio, Art of Rain. (The repo's GitHub homepage, rain-portfolio-kappa.vercel.app, redirects here.)
export const mainPortfolioUrl = "https://art-of-rain.vercel.app";

export type PersonalProject = { title: string; kind: string; image: string; blurb: string; credit?: string };

export const personalProjects: PersonalProject[] = [
  {
    title: "Folklore game cards",
    kind: "Illustration",
    image: "/ojt/projects/folklore-cards.webp",
    blurb: "Card art for a Filipino board game: animals of the islands and spirits of the myths.",
    credit: "Some skill cards co-designed with Aleejah Tungala",
  },
  {
    title: "MathPulse AI",
    kind: "Branding and UI",
    image: "/ojt/projects/mathpulse.webp",
    blurb: "Design lead on a capstone math tutor: a logo whose pulse line reads as M, A and i.",
    credit: "Team: Faijah Nonoy (project lead), Deign Grey Lazaro (dev lead), Lorraine Isabel Cabigon (design lead) and Sean Mark Vasquesz (documentation and communications lead)",
  },
  {
    title: "Friize",
    kind: "Packaging",
    image: "/ojt/projects/friize.webp",
    blurb: "Four flavor labels and a can lineup for a frozen drink brand.",
  },
  {
    title: "Gora Na Explorer",
    kind: "Game world",
    image: "/ojt/projects/gora-map.webp",
    blurb: "An illustrated board-game map, remixed as pixel art.",
  },
  {
    title: "Poster design",
    kind: "Print",
    image: "/ojt/projects/poster-women.webp",
    blurb: "Food promos, travel and tribute posters built to stop a scroll.",
  },
  {
    title: "Storyboards and graphite",
    kind: "Traditional",
    image: "/ojt/projects/graphite.webp",
    blurb: "A 12-page storyboard and pencil portraits.",
  },
];

// None to add (owner, Dec 3, 2026): the personal work is already on the main portfolio.
export const newPersonalWork: Text[] = [];
