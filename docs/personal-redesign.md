# Art of Rain: personal portfolio redesign

The original personal site is saved on the branch `personal-portfolio-original` (and the tag
`personal-original-2026-11-30`). To go back to it: `git switch personal-portfolio-original`, or restore its files
onto this branch with `git checkout personal-portfolio-original -- src index.html`.

## Concept: a night museum, open late on a rainy evening

Rain on the glass outside; inside, warm halls where every room is one body of work. Scrolling walks you through the
museum. The mascot is the guide: his handwritten notes are pinned to the walls, so the place feels doodled-on and
personal rather than corporate. Built on the earlier "Gallery" direction (directions/d.html, d3.html).

- Palette: night violet-black walls, cream plaques and type, lavender light (the existing brand lavender
  oklch(0.785 0.115 274)), warm white spotlights. No gold (that's the OJT site's look).
- Type: Fraunces (variable, soft, for titles), Geist (text), Geist Mono (plaques, labels), Caveat (the guide's notes).
- Motion: compositor-only (transform, opacity), IntersectionObserver for visibility, no scroll handlers that read
  layout, reduced motion respected everywhere. Lenis smooth scrolling on fine pointers only.

## Rooms (home page, in order)

1. Entrance: the museum doors on a rainy night, "Art of Rain" on the banner, the featured card under a spotlight.
   Scrolling walks in.
2. Folklore hall: the board-game cards framed along a wall; the wall slides past as you scroll; click a card to see
   its skill cards.
3. Map room: the Gora Na Explorer board on a table under a lamp; scroll zooms in.
4. Brand room: logos with hidden letters as wall pieces; Friize packaging in a vitrine; the poster corridor.
5. Screening room: storyboards as a film strip, the animation on a small screen.
6. Digital wing: the five web projects on monitors; each screen starts as a wireframe sketch and inks into the real
   screenshot (UI/UX process).
7. Sculpture court: the 3D models on plinths.
8. Sketch room: traditional pencil work.
9. The artist: bio, tools as "materials", the mascot.
10. OJT annex: a link to the OJT portfolio at /ojt.
11. Guestbook: the contact form (EmailJS) and links.

`/collection` (and the old `/works`): the full catalogue, filterable, with a lightbox.

## Code

New code lives in `src/art/` (the old components in `src/components` and `src/pages` are left untouched and unused).
`src/main.tsx` mounts `src/art/App.tsx`. Data is in `src/art/data.ts` (ported from the old inline arrays, with unique
ids). Styles: `src/art/art.css` (Tailwind scans only `src/art`, so OJT classes no longer leak into this bundle).

## Progress

- [ ] Fonts, tokens, app shell, nav, data
- [ ] Entrance
- [ ] Folklore hall
- [ ] Map room
- [ ] Brand room and posters
- [ ] Screening room
- [ ] Digital wing (screenshots of the live projects)
- [ ] Sculpture court, sketch room
- [ ] The artist, OJT annex, guestbook, footer
- [ ] Collection page
- [ ] Phone and tablet pass, performance pass, accessibility pass, metadata
