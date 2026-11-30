// Facts about the artist, shown across the site. (The old site kept these inline in its components.)

export const site = {
  name: "Raineer Rosado",
  brand: "Art of Rain",
  roles: ["Illustrator", "UI/UX designer", "Front-end developer"],
  tagline: "I draw folklore, design brands, and build the screens they live on.",
  resume: "/Rosado_Resume.pdf",
  github: "https://github.com/raineer26",
  linkedin: "https://www.linkedin.com/in/raineer-rosado-390a1b412",
  ojt: "/ojt/",
};

/** The artist's materials (tools), for the artist's room. Icons are the existing ones in public/. */
export const materials = {
  draw: [
    { name: "Krita", icon: "/krita_icon.png" },
    { name: "ibisPaint", icon: "/ibis_paint_icon.png" },
    { name: "Photoshop", icon: "/photoshop_icon.png" },
    { name: "Illustrator", icon: "/illustrator_icon.png" },
    { name: "Canva", icon: "/canva_icon.png" },
    { name: "Figma", icon: "/figma_icon.png" },
  ],
  build: ["React", "TypeScript", "Tailwind CSS", "Vite", "HTML", "CSS", "JavaScript", "Node.js", "Firebase"],
  team: ["GitHub", "Jira", "Figma Make", "Claude"],
  analog: ["Graphite", "Sketchbook", "3ds Max"],
};

/** The rooms of the museum, in walking order: the floor plan and the nav use this. */
export const ROOMS = [
  { id: "entrance", name: "Entrance", short: "Entrance" },
  { id: "folklore", name: "Folklore Hall", short: "Folklore" },
  { id: "maps", name: "Map Room", short: "Maps" },
  { id: "brand", name: "Brand Room", short: "Brands" },
  { id: "posters", name: "Poster Corridor", short: "Posters" },
  { id: "screening", name: "Screening Room", short: "Story" },
  { id: "digital", name: "Digital Wing", short: "Screens" },
  { id: "sculpture", name: "Sculpture Court", short: "3D" },
  { id: "sketches", name: "Sketch Room", short: "Sketches" },
  { id: "artist", name: "The Artist", short: "About" },
  { id: "guestbook", name: "Guestbook", short: "Contact" },
] as const;

export type RoomId = (typeof ROOMS)[number]["id"];
