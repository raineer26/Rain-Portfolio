---
workflow: general-video
flow: automation
storyboard: no
message: "Art of Rain — a designer whose illustration, branding and UI work is rooted in Filipino culture and built with playful craft"
destination: youtube
aspect: 1920x1080
language: en
audience: portfolio visitors, recruiters, potential clients
length: 40s
angle: demo reel
---

## Intent

A fast-paced demo reel for Raineer Rosado's "Art of Rain" design portfolio. It lives on the
portfolio site and gets posted to YouTube and Instagram highlights. Upbeat, hyper, drum-heavy
music; no voiceover — motion and short on-screen words carry it (must read with sound off,
since site autoplay is muted). Lead with the most distinctive work (Filipino folklore game
cards), end on the cleverest moment (logo hidden-meaning reveals). Rain is the through-line:
raindrop / ripple transitions, the rain mascot popping in between sections.

Apply the 12 principles of animation (Thomas & Johnston, "The Illusion of Life"; Lasseter's
1987 SIGGRAPH paper for computer animation), then run two review passes against them.

## Assets

- ../../public/cards/*_CARD.webp, mythical_*.webp — folklore game cards; the hook section.
- ../../public/poster_*.webp, PARIS.png, gora_na_explorer_banner.webp — posters section.
- ../../public/{grape,lemon,lime,orange}_friize.webp, product_mockup.webp — Friize color swap.
- ../../public/maps/MAP_gora_na_explorer.webp, map_pixel_gora_na_explorer.webp — map pixelate.
- ../../public/storyboard_*.webp — storyboard flipbook.
- ../../public/rain_logo.png, logos/LOGO_mathpulse_ai.webp, logos/LOGO_gora_na_explorer.webp,
  logo_friize.png, logo_xandata_studios.png — logo finale.
- ../../public/cute-icon-*.png, art_of_rain.png — mascot / brand marks.

## Customizations

- Music generated in code (user choice): ~40s drum-heavy electronic track, copyright-safe.
- Rain-themed transitions; mascot as a section connector.
- Role captions on team web projects.
- 9:16 cut for IG highlights after the 16:9 main cut is approved.

## Notes

- Cut: 3D models, toolkit icons, moodboards, wireframe, separate title scene.
- No layered source files exist; no animated-short video file.
- Every artwork holds still at full size ≥ ~0.6s — fast but readable.
- Brand: warm dark bg oklch(0.26 0 0), lavender accent oklch(0.785 0.115 274),
  blue oklch(0.6 0.1 250), Plus Jakarta Sans, halftone dot grid, glass panels.
- Machine: C: drive nearly full (2.2 GB free), low free RAM — render at 30fps.

## Status (2026-10-14)

- Built and checked (`npx hyperframes check`: 0 errors, 0 warnings); two principle review passes done.
- NOT rendered — the user wants to come back to it later. Render only after they approve.
- Before resuming: run `node scripts/make-audio.mjs` (audio WAVs are gitignored), then
  `npx hyperframes preview --background` and let the user review.
- Open items for the user: listen to the generated music; review the headline copy and the
  "Creative designer" title; confirm the A·O·R ring placement on the logo.
- Next after approval: render 1920×1080 at 30fps (free disk space first), then the 9:16 cut for
  Instagram highlights.
