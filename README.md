# Art of Rain

The portfolio of Raineer Rosado, an IT student who builds, designs and draws. One deploy serves two sites:

- **`/`, Art of Rain**: a desk seen from above, by night or by day (the lamp switches it). The camera scrolls into the
  laptop, whose screen is the Projects page: the systems and websites, each with a case study. Then the creative work
  (a sketchbook whose pages turn, a scrapbook with index tabs), About and Contact. The company ID on the desk leads to
  the OJT portfolio. Code in `src/art/pages/Desk.tsx` and `src/art/desk`.
- **`/museum`**: the version before it, a night museum with rooms, kept but not linked (its catalogue is
  `/collection`). Notes in `docs/personal-redesign.md`.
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
| `npm run dev` | The personal site at http://localhost:5173 |
| `npm run dev:ojt` | The OJT site on its own dev server |
| `npm run build` | Builds both into `dist/` (the OJT site into `dist/ojt`) |
| `npm run art:images` | Makes the 480 and 960 px WebP copies of the artwork and `src/art/sizes.json` (run after adding art) |
| `npm run art:sketches` | Redraws the blueprint "sketch" of each web project screenshot (the museum's digital wing) |
| `npm run check:content` | Lists the OJT content still to be written or confirmed |

## Adding work

- **Artwork** (sketchbook and scrapbook): put the image in `public/` (or `public/cards`, `public/logos`,
  `public/maps`), add it to `src/art/catalog.ts` with a title, a short label, the medium and its room (`sketch` goes
  in the sketchbook; the others are scrapbook tabs), then run `npm run art:images`.
- **Projects**: OJT work comes from `webProjects` in `src/content/ojt.ts` (both sites read it); personal web projects
  are `screens` in `src/art/catalog.ts`.

Deployed on Vercel; `vercel.json` sends `/ojt/*` to the OJT page and everything else to the personal site.
