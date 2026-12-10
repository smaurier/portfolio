# Nahual

*[Français](README.md) · English*

A three-dimensional portfolio built on a cosmology: five directions, five
pages, one scene that never reloads.

The Centre is the hearth, where the paths begin. The East is the day rising
over a world of glass. The South is noon, and the fire serpent. The West is
the setting sun. The North is what is kept. Each page holds one idea, tells
it as you scroll, then hands over to the next through a cardinal journey,
without a cut: the deer, the ground and the light stay, only the direction
changes.

Site: https://nahual.fr

## Why

I wanted a portfolio that would not be a list of projects but a place. A
cosmology gives a structure I would not have invented alone: five
directions, one per page, and a world that stays when you change pages. The
rest is craft: measure before believing, test what makes the world, and
make it accessible, because a place nobody can enter is not a place.

## What you will find

- A persistent WebGL scene (three.js, react-three-fiber) shared by every
  page; the content changes, the world does not reload.
- One arc per page: two screen heights of scrolling that orbit the camera,
  raise the light and bring in the gesture of the direction (the sunrise,
  the strike, the sunset, the pool), then an exit towards the next page.
- Light, tested simulations: instanced grass under a wind grid, Verlet
  cloth for the bearers, waves and fluid for the pool of the North, leaves
  carried by the wind of the West.
- Generated sound, without samples: five elements, one drone per
  direction, a chord on departure, a motif on arrival. Off by default,
  offered at the veil.
- Accessibility as part of the design: keyboard and gamepad navigation, a
  skip link, focus moved to the title on each page, reduced motion
  respected and a pause for movement, a reading mode, a scene description,
  contrasts measured to the pixel, axe on all five pages in the end-to-end
  suite.
- One song per direction, taken from the *Cantares mexicanos* (16th
  century), in Nahuatl, with the song, the stanza and the folio cited, and
  a link to the open edition of the UNAM. Next to the Nahuatl, visitors read
  their own language: the Spanish of the León-Portilla edition (UNAM, 2011)
  if they speak Spanish, otherwise our translation, marked as such. Visible
  to everyone, never reserved for screen readers.
- Three languages: French, English, Spanish, with Nahuatl where it is
  attested.

## How it is made

| layer | choice |
| --- | --- |
| frame | Next.js (App Router, static pages), TypeScript |
| 3D | three.js, react-three-fiber, drei, postprocessing (desktop only) |
| motion | GSAP for the passages, Lenis for scrolling |
| models | GLB files cleaned and compressed (meshopt) by `scripts/optimise-models.mjs` |
| sound | Web Audio, generative |
| tests | Vitest (unit: the rules of the world are pure functions), Playwright (journeys, veil, transitions, keyboard, axe), measurement probes in `.scratch/` |

The rules that make the world (arcs, cameras, cloth, waves, calendar) live
in `src/lib`, as pure functions with their tests; the scene components live
in `src/app/components/stag-scene`. The Mexica year names come from the
`aztec-year` library, published separately.

## Measure before believing

The repository keeps its measurements in `docs/da`: the targeted state of
the art, the dashboard, the backlog, and for each technical decision the
figure that motivated it (late frames, programs compiled mid-arc, draw
calls, bytes of the first load). The rule: reproduce through the real path,
measure against the background noise, compare A/B on the same machine.

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test         # unit tests
pnpm run test:e2e # Playwright, against the dev server
pnpm run build    # production
```

## Sources

The pages cite their sources: `docs/da/centre-sources.md`,
`est-sources.md`, `sud-sources.md`, `ouest-sources.md`, `nord-sources.md`
(in French). Nothing is stated about Nahua cosmology that is not in them.
Sacred iconography is not copied. The songs come from the UNAM open
edition of the *Cantares mexicanos* (`docs/da/cantares-choix.md`).

## Author

Sylvain Maurier, senior front-end developer, hybrid UX and development.
Contact: bonjour@nahual.fr
