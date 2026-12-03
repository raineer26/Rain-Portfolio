// Everything on the walls of the Art of Rain museum. Ported from the old works page (src/pages/works.tsx), with
// unique ids and each piece assigned to a room. `src` is the original file in public/; the web-sized copies are made by
// `npm run art:images` (see pic() in ./pic.ts).

export type Room = "folklore" | "maps" | "brand" | "concept" | "posters" | "story" | "sculpture" | "sketch";

export type Work = {
  id: string;
  title: string;
  /** The wall label: one or two sentences. */
  note: string;
  /** Medium or kind, shown small on the label. */
  meta: string;
  src: string;
  room: Room;
  /** A group inside a room (the card rarities). */
  set?: string;
  /** For skill cards: the character card they belong to. */
  of?: string;
  credit?: string;
};

const card = (id: string, title: string, note: string, meta: string, file: string, set: string, extra: Partial<Work> = {}): Work => ({
  id,
  title,
  note,
  meta,
  src: `/cards/${file}.webp`,
  room: "folklore",
  set,
  ...extra,
});

const CODESIGN = "Co-designed with Aleejah Tungala: I did the background illustration and the art direction.";

export const works: Work[] = [
  // ---------- Folklore hall: cards for "Gora Na Explorer", a board game about Filipino folklore ----------
  card("tarsier", "Tarsier", "A tarsier with oversized, glowing eyes: cute first, a little uncanny second.", "Character card", "tarsier_CARD", "Characters"),
  card("tarsier-1", "Tarsier: Skill 1", "First skill card for the Tarsier.", "Skill card", "skill_tarsier_1", "Characters", { of: "tarsier" }),
  card("tarsier-2", "Tarsier: Skill 2", "Second skill card for the Tarsier.", "Skill card", "skill_tarsier_2", "Characters", { of: "tarsier" }),
  card("tarsier-u", "Tarsier: Ultimate", "The Tarsier's ultimate ability.", "Skill card", "skill_tarsier_ultimate", "Characters", { of: "tarsier" }),
  card("carabao", "Carabao", "The Filipino water buffalo as a heavyweight: earthy tones, all muscle.", "Character card", "carabao_CARD", "Characters"),
  card("carabao-1", "Carabao: Skill 1", "First skill card for the Carabao.", "Skill card", "skill_carabao_1", "Characters", { of: "carabao" }),
  card("carabao-2", "Carabao: Skill 2", "Second skill card for the Carabao.", "Skill card", "skill_carabao_2", "Characters", { of: "carabao" }),
  card("carabao-u", "Carabao: Ultimate", "The Carabao's ultimate ability.", "Skill card", "skill_carabao_ultimate", "Characters", { of: "carabao" }),
  card("whale", "Whale Shark", "A gentle giant from the deep, lit with bioluminescent spots.", "Character card", "whale_CARD", "Characters"),
  card("whale-1", "Whale Shark: Swim", CODESIGN, "Skill card, co-designed", "skill_whale_1", "Characters", { of: "whale", credit: "Co-designed with Aleejah Tungala" }),
  card("whale-2", "Whale Shark: Bubble Trap", CODESIGN, "Skill card, co-designed", "skill_whale_2", "Characters", { of: "whale", credit: "Co-designed with Aleejah Tungala" }),
  card("whale-u", "Whale Shark: Tidal Reversal", CODESIGN, "Skill card, co-designed", "skill_whale_ultimate", "Characters", { of: "whale", credit: "Co-designed with Aleejah Tungala" }),
  card("eagle", "Philippine Eagle", "The national bird mid-strike: fierce detail, wings wide.", "Character card", "eagle_CARD", "Characters"),
  card("eagle-1", "Eagle: Dive Forward", CODESIGN, "Skill card, co-designed", "skill_eagle_1", "Characters", { of: "eagle", credit: "Co-designed with Aleejah Tungala" }),
  card("eagle-2", "Eagle: Gust of Wind", CODESIGN, "Skill card, co-designed", "skill_eagle_2", "Characters", { of: "eagle", credit: "Co-designed with Aleejah Tungala" }),
  card("eagle-u", "Eagle: Sky Soar", CODESIGN, "Skill card, co-designed", "skill_eagle_ultimate", "Characters", { of: "eagle", credit: "Co-designed with Aleejah Tungala" }),
  card("manananggal", "Manananggal", "The night flyer who leaves half of herself behind, drawn for dark fantasy.", "Mythical card", "mythical_1", "Mythical"),
  card("aswang", "Aswang", "The shapeshifter every Filipino child was warned about, as a high-tier card.", "Mythical card", "mythical_2", "Mythical"),
  card("maligno", "Maligno", "A malevolent spirit: the unseen thing in the dark corner.", "Mythical card", "mythical_maligno", "Mythical"),
  card("tikbalang", "Tikbalang", "The towering half-horse trickster of mountain trails.", "Mythical card", "mythical_tikbalang", "Mythical"),
  card("sirena", "Sirena", "The Filipino mermaid, beautiful and dangerous in equal parts.", "Mythical card", "mythical_sirena", "Mythical"),
  card("mount-uwe", "Mount Uwe", "A volcano with a temper: lava, smoke and dramatic light.", "Rare card", "rare_1", "Rare"),
  card("kulam", "Kulam", "Folk witchcraft: hands mid-spell, orbs of light.", "Rare card", "rare_2", "Rare"),
  card("bagyo", "Bagyo", "The raw power of a Philippine typhoon.", "Rare card", "rare_bagyo", "Rare"),
  card("fly-high", "Fly High, Pasakay", "A transport card: hitch a ride and soar across the board.", "Rare card", "rare_fly_high_pasakay", "Rare"),
  card("sa-kanto", "Sa Kanto Lang Po", "\"Just at the corner, please\": a movement card straight from a jeepney ride.", "Rare card", "rare_sa_kanto_lang_po", "Rare"),
  card("tumbang", "Tumbang Person", "An action card after a classic Filipino street game.", "Common card", "common_tumbang_person", "Common"),
  card("anting-anting", "Anting-Anting", "A protective amulet from folk belief.", "Common card", "common_anting_anting", "Common"),
  card("balikbayan", "Balikbayan Box", "The care package from family abroad, as a supply card.", "Common card", "common_balikbayan_box", "Common"),
  card("buwaya", "Buwaya", "A crocodile with snapping jaws.", "Common card", "common_buwaya", "Common"),
  card("lechon", "Lechon", "The roast pig at every Filipino celebration.", "Common card", "common_lechon", "Common"),
  card("forward-3", "3 Spaces Forward", "Advantage: move ahead.", "Mystery card, advantage", "mystery_advantage_3_spaces_forward", "Mystery"),
  card("get-common", "Get a Common Card", "Advantage: draw a free common card.", "Mystery card, advantage", "mystery_advantage_get_common", "Mystery"),
  card("get-rare", "Get a Rare Card", "Advantage: draw a free rare card.", "Mystery card, advantage", "mystery_advantage_get_rare", "Mystery"),
  card("plus-1", "+1 Card", "Advantage: an extra draw.", "Mystery card, advantage", "mystery_advantage_plus1", "Mystery"),
  card("back-3", "3 Spaces Back", "Disadvantage: move back.", "Mystery card, disadvantage", "mystery_disadvantage_3_spaces_back", "Mystery"),
  card("no-powerup", "Can't Use Powerup", "Disadvantage: no powerups this turn.", "Mystery card, disadvantage", "mystery_disadvantage_cant_use_powerup", "Mystery"),
  card("lose-powerup", "Lose Powerup", "Disadvantage: give up a held powerup.", "Mystery card, disadvantage", "mystery_disadvantage_lose_powerup", "Mystery"),
  card("minus-1", "-1 Card", "Disadvantage: discard a card.", "Mystery card, disadvantage", "mystery_disadvantage_minus1", "Mystery"),

  // ---------- Map room ----------
  { id: "map", title: "Gora Na Explorer: the board", note: "The hand-illustrated board for the folklore game: trails, terrain, and every stop where a card can change your luck.", meta: "Game map, digital", src: "/maps/MAP_gora_na_explorer.webp", room: "maps" },
  { id: "pixel-map", title: "Gora Na Explorer: pixel edition", note: "The same board, rebuilt as retro pixel art.", meta: "Pixel map", src: "/map_pixel_gora_na_explorer.webp", room: "maps" },

  // ---------- Brand room ----------
  { id: "aor-logo", title: "Art of Rain", note: "My own mark. The left ear is an A, the round head an O, the right ear an R: A·O·R, hiding in a face.", meta: "Logo, personal brand", src: "/rain_logo.png", room: "brand" },
  { id: "mathpulse-logo", title: "MathPulse AI", note: "A pulse line that is also an M; its peaks read as A and i, with the dot to finish the i. One mark, three readings.", meta: "Logo", src: "/logos/LOGO_mathpulse_ai.webp", room: "brand" },
  { id: "gora-logo", title: "Gora Na Explorer", note: "Adventure lettering for the folklore board game.", meta: "Logo", src: "/logos/LOGO_gora_na_explorer.webp", room: "brand" },
  { id: "friize-logo", title: "Friize", note: "A playful, frosty mark for a fruit-drink brand.", meta: "Logo", src: "/logo_friize.png", room: "brand" },
  { id: "xandata-logo", title: "Xandata Studios", note: "Sharp geometry and a sword for a game studio, with a line of Baybayin underneath.", meta: "Logo", src: "/logo_xandata_studios.png", room: "brand" },

  // ---------- Concept: packaging, moodboards, wireframes ----------
  { id: "friize-mockup", title: "Friize: the line-up", note: "All four flavours together in a product mockup.", meta: "Packaging mockup", src: "/product_mockup.webp", room: "concept" },
  { id: "friize-grape", title: "Friize: Grape", note: "Purple, cold and fizzy.", meta: "Packaging", src: "/grape_friize.webp", room: "concept" },
  { id: "friize-lemon", title: "Friize: Lemon", note: "Zesty yellow, citrus everything.", meta: "Packaging", src: "/lemon_friize.webp", room: "concept" },
  { id: "friize-lime", title: "Friize: Lime", note: "Cool greens and a clean finish.", meta: "Packaging", src: "/lime_friize.webp", room: "concept" },
  { id: "friize-orange", title: "Friize: Orange", note: "Warm citrus and plenty of energy.", meta: "Packaging", src: "/orange_friize.webp", room: "concept" },
  { id: "crafted-moodboard", title: "Crafted by Print Habit: moodboard", note: "The brand direction for a souvenir business: palette, type, texture.", meta: "Moodboard", src: "/moodboard_crafted_by.webp", room: "concept" },
  { id: "aor-moodboard", title: "Art of Rain: first moodboard", note: "An early pass at my own identity: wordmark, mascot, palette, type.", meta: "Moodboard", src: "/moodboard_old_ver_art_of_rain.png", room: "concept" },
  { id: "chroma-wireframe", title: "Chroma Ignite: app wireframes", note: "A social app for artists to share work, find inspiration and connect.", meta: "App wireframes", src: "/wireframe_art_app.webp", room: "concept" },

  // ---------- Poster corridor ----------
  { id: "poster-women", title: "Women's Day", note: "Celebrating Filipino women, in vivid colour.", meta: "Poster", src: "/poster_women.webp", room: "posters" },
  { id: "poster-paris", title: "Paris", note: "A travel poster that sells the romance.", meta: "Poster", src: "/PARIS.png", room: "posters" },
  { id: "poster-burger", title: "Bigger, Hotter", note: "A burger poster you can almost hear sizzling.", meta: "Poster", src: "/poster_burger.webp", room: "posters" },
  { id: "poster-artist", title: "Artist Profile", note: "A self-portrait poster: camera, film strip and pencil studies.", meta: "Poster", src: "/poster_artist_profile.webp", room: "posters" },
  { id: "poster-coffee", title: "Coffee", note: "Warm tones, a splash, and quiet type.", meta: "Poster", src: "/poster_coffee.webp", room: "posters" },
  { id: "gora-banner", title: "Gora Na Explorer banner", note: "A tall banner explaining the board game at a glance.", meta: "Banner", src: "/gora_na_explorer_banner.webp", room: "posters" },

  // ---------- Screening room ----------
  ...Array.from({ length: 12 }, (_, i): Work => ({
    id: `storyboard-${i + 1}`,
    title: `Storyboard, page ${i + 1}`,
    note: "Pencil storyboard for an original short.",
    meta: "Storyboard",
    src: `/storyboard_${i + 1}.webp`,
    room: "story",
  })),
  { id: "bayanihan", title: "Bayanihan", note: "A comic about the Filipino spirit of coming together.", meta: "Comic", src: "/bayanihan_comic.webp", room: "story" },

  // ---------- Sculpture court ----------
  { id: "castle", title: "Castle", note: "A castle with towers and walls, built in 3ds Max for a game development class.", meta: "3D model, 3ds Max", src: "/castle_model.webp", room: "sculpture" },
  { id: "ministop", title: "Ministop", note: "A convenience store, modelled from the street.", meta: "3D model, 3ds Max", src: "/ministop_model.webp", room: "sculpture" },
  { id: "room", title: "Room", note: "An interior, furnished piece by piece.", meta: "3D model, 3ds Max", src: "/room_model.webp", room: "sculpture" },

  // ---------- Sketch room (working titles: rename them in this file) ----------
  { id: "trad-1", title: "Open Collar", note: "Graphite on paper.", meta: "Traditional, graphite", src: "/traditional_1.webp", room: "sketch" },
  { id: "trad-4", title: "July 13", note: "Graphite on paper.", meta: "Traditional, graphite", src: "/traditional_4.webp", room: "sketch" },
  { id: "trad-2", title: "Little One", note: "Graphite on paper.", meta: "Traditional, graphite", src: "/traditional_2.webp", room: "sketch" },
  { id: "trad-7", title: "Between Fingers", note: "Graphite on paper.", meta: "Traditional, graphite", src: "/traditional_7.webp", room: "sketch" },
  { id: "trad-3", title: "Choker", note: "Graphite on paper.", meta: "Traditional, graphite", src: "/traditional_3.webp", room: "sketch" },
  { id: "trad-6", title: "Silver Earring", note: "Graphite on paper.", meta: "Traditional, graphite", src: "/traditional_6.webp", room: "sketch" },
  { id: "trad-5", title: "Smoke Break", note: "Graphite on paper.", meta: "Traditional, graphite", src: "/traditional_5.webp", room: "sketch" },
  { id: "trad-8", title: "Headband", note: "Graphite on paper.", meta: "Traditional, graphite", src: "/traditional_8.webp", room: "sketch" },
  { id: "trad-9", title: "Lying Down", note: "Graphite in a sketchbook.", meta: "Traditional, graphite", src: "/traditional_9.webp", room: "sketch" },
  { id: "trad-eyes", title: "Eyes", note: "A study in graphite.", meta: "Traditional, graphite", src: "/traditional_eyes.webp", room: "sketch" },
  { id: "trad-many-eyes", title: "Many Eyes", note: "Work in progress.", meta: "Traditional, pencil", src: "/traditional_art_header.webp", room: "sketch" },
];

export const byRoom = (room: Room) => works.filter((w) => w.room === room);
export const byId = (id: string) => works.find((w) => w.id === id);

/** The animated short the storyboards were drawn for. */
export const animation = {
  title: "Animated short: storyboard and assets",
  note: "I drew the storyboard and the visual assets for this animated short.",
  youtubeId: "i5E9uWphUD8",
};

/** The web projects, for the digital wing. Screenshots are captured from the live sites. */
export type Screen = {
  id: string;
  title: string;
  kind: string;
  role: string;
  note: string;
  tech: string[];
  url: string;
  shot: string;
  full: string;
  /** The same first screen as a lilac blueprint (npm run art:sketches). */
  sketch: string;
  /** Who else worked on it. */
  credit?: string;
};

export const screens: Screen[] = [
  {
    id: "printhabit",
    title: "Crafted by Print Habit",
    kind: "Client website",
    role: "UI/UX designer and front-end developer",
    note: "A storefront for a personalised-keepsakes business. I co-designed the high-fidelity wireframes and built the front end.",
    tech: ["HTML", "CSS", "JavaScript"],
    url: "https://crafted-by-print-habit.vercel.app/",
    shot: "/art/web/printhabit.webp",
    full: "/art/web/printhabit-full.webp",
    sketch: "/art/web/printhabit-sketch.webp",
  },
  {
    id: "mathpulse",
    title: "MathPulse AI",
    kind: "Capstone project",
    role: "Design lead and front-end developer",
    note: "An AI math tutor, built as our capstone project. I led the design, drew its mascot logo and built the interface.",
    tech: ["React", "TypeScript", "Tailwind CSS", "Krita"],
    url: "https://deign86-mathpulse-ai.static.hf.space",
    credit: "Faijah Nonoy (project lead), Deign Grey Lazaro (dev lead), Lorraine Isabel Cabigon (design lead) and Sean Mark Vasquesz (documentation and communications lead)",
    shot: "/art/web/mathpulse.webp",
    full: "/art/web/mathpulse-full.webp",
    sketch: "/art/web/mathpulse-sketch.webp",
  },
  {
    id: "cinesense",
    title: "CineSense",
    kind: "UI design",
    role: "UI/UX designer",
    note: "A movie discovery platform: browse, filter and find tonight's film.",
    tech: ["Figma", "React", "Tailwind CSS"],
    url: "https://cinesense-dusky.vercel.app/",
    shot: "/art/web/cinesense.webp",
    full: "/art/web/cinesense-full.webp",
    sketch: "/art/web/cinesense-sketch.webp",
  },
  {
    id: "barangay",
    title: "Barangay Equipment Borrowing",
    kind: "Web application",
    role: "Scrum master, UI/UX designer and developer",
    note: "A system for borrowing and tracking a barangay's equipment, from request to return.",
    tech: ["JavaScript", "HTML", "CSS", "Firebase"],
    url: "https://barangaymapulanglupa.vercel.app/user.html",
    shot: "/art/web/barangay.webp",
    full: "/art/web/barangay-full.webp",
    sketch: "/art/web/barangay-sketch.webp",
  },
  {
    id: "vserve",
    title: "V-Serve",
    kind: "Web application",
    role: "UI/UX designer",
    note: "A client satisfaction form for the City Government of Valenzuela (ARTA): quick to fill in, easy to read back.",
    tech: ["Figma", "Wireframes"],
    url: "https://v-serve-arta-feedback.vercel.app",
    shot: "/art/web/vserve.webp",
    full: "/art/web/vserve-full.webp",
    sketch: "/art/web/vserve-sketch.webp",
  },
];
