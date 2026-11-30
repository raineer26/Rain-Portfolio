# Art of Rain

Raineer Rosado's portfolio: illustration, branding, UI/UX design and front-end development. One deploy serves two
sites:

- **`/`, Art of Rain**: a night museum of folklore, brands and screens. Scrolling walks through its rooms: the folklore
  card hall, the map room, the brand room, the poster corridor, the screening room, the digital wing (web projects),
  the sculpture court (3D), the sketch room (graphite), the artist and the guestbook. `/collection` is the full
  catalogue. Code in `src/art`; plan and notes in `docs/personal-redesign.md`.
- **`/ojt/`, the OJT portfolio**: a twin-tower office building, floor by floor, for the 486-hour internship. Code in
  `src/ojt` (entry `ojt/index.html`), content in `src/content`.

The previous version of the personal site is saved on the `personal-portfolio-original` branch.

## Stack

React 19, TypeScript, Vite 8, Tailwind CSS 4, Framer Motion, Lenis, Radix UI. Fonts are self-hosted (Fontsource):
Fraunces, Geist, Geist Mono and Caveat for the museum; Bricolage Grotesque, Instrument Serif and Geist for the OJT
site.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | The museum at http://localhost:5173 |
| `npm run dev:ojt` | The OJT site on its own dev server |
| `npm run build` | Builds both into `dist/` (the OJT site into `dist/ojt`) |
| `npm run art:images` | Makes the 480 and 960 px WebP copies of the artwork and `src/art/sizes.json` (run after adding art) |
| `npm run art:sketches` | Redraws the blueprint "sketch" of each web project screenshot for the digital wing |
| `npm run check:content` | Lists the OJT content still to be written or confirmed |

## Adding work to the museum

1. Put the image in `public/` (or `public/cards`, `public/logos`, `public/maps`).
2. Add it to `src/art/catalog.ts` with a title, a short wall label, the medium and its room.
3. Run `npm run art:images`.

Deployed on Vercel; `vercel.json` sends `/ojt/*` to the OJT page and everything else to the museum.
