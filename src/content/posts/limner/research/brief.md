# limner: domain brief

Authority: `E:\github2\strudle\limner` (a folder in strudel-bench). Brief produced 2026-10-25 by the authority agent; claims verified against code, `npm test` in `limner/` passed 107/107.

## What it is and is not

limner is a zero-dependency, pure-ESM JavaScript library that draws one person. You give it parameters and it returns a posed portrait as a flat list of drawing ops, which it can print as SVG or paint on a canvas. It can also invent a plausible member of a given "people" from a seed. Its style is editorial vector illustration rather than avatar-generator: tone before line, eyes drawn as sockets, noses modelled in shadow, and faces built from structural families and then perturbed. It runs in Node 18+, in a browser `<script type="module">` and inside a module Worker. It does not do scenes, cameras, groups or composition. A group portrait is your code calling limner once per person and placing the boxes, using `eyeY`/`feetY`/`headBox` to line them up. It is not a likeness tool (nothing looks at a photo), and it is pre-1.0 (`version: "0.1.0"`).

## Features

1. **Ops are the real output.** `portraitOps(params)` is the single computation. `toSvg(ops, bg)` and `drawOn(ctx, ops)` are two renderers over the same result. A default person is 345 ops (`person({seed:1})`; the README says "~343").
2. **Bust or whole figure.** `renderPortrait(p)` gives the bust (`viewBox="0 0 400 480"`). `renderFigure(p)` gives the standing body (`-90 -200 580 1284`), shifted so every pair of feet lands on `FEET_Y` (1078). Every chin lands on `CHIN_Y` (327.2).
3. **Invent people from a seed.** `person({ cast, seed })` returns a drawable character. `archetype({ cast, seed, name })` returns a named identity. Both are sugar over `characterFrom(cast, s)` and `identityFrom(cast, s, name, id)`, which take a caller-owned PRNG state so a whole crowd comes out of one stream and reproduces together.
4. **Identity plus wardrobe: `dress`.** An identity is `{ id, name, base, home }`. `dress(identity, styling)` puts on a costume, hat, makeup, marks, props, expression, pose or lighting, and the face stays the same across outfits. Calling `dress` on a character throws.
5. **Casts (peoples).** `CASTS` holds 21 casts and 153 archetypes: editorial 24, undead 19, dwarves 8, aliens 7, steampunks 7, robots 7, elves 6, humans 6, orcs 6, halflings 6, tieflings 6, cyborgs 6, and gnomes, dragonborn, scifi, holograms, wastelanders, gothic, noir, synthwave and punks at 5 each. Each cast has a signature merged over every member (elf ears, dragonborn muzzle, build), part pools, palettes and pinned archetypes.
6. **Tagged parts with quarantine.** 14 part kinds in `REGISTRIES` (top 51, jacket 34, hat 35, hair 33, facialHair 16, glasses 18, makeup 85, marks 24, props 29, teeth 8, accessories 22, details 17, graphics 8, legs 2). Generators pick through queries; a part tagged `only:<x>` comes back only when the query names it.
7. **Anatomy is solved, not stated.** `ANATOMY` has 15 rows; stature relative to a human (halfling and gnome 0.52, dwarf 0.78, dragonborn 1.13) plus proportions in head heights, all ranges. `buildOf(race)` bisects across the ranges until the drawn figure stands at that stature. The human row solves to all 1s.
8. **Expressions and costumes.** 18 `EXPRESSIONS` (incl. hunger, snarl, moan, deadStare), 29 `COSTUME_FAMILIES`, 136 `COSTUMES` with cast costume functions.
9. **Stances.** 21 single-body stances in 2 packs (editorial 8, undead 13), via `stanceOf(name, pack)`. Tilt, turn, shoulder, hand props, never placement (two exceptions: `swaggerLean.dx`, `graveReach.dy`).
10. **Machine modes for robots.** Eyes lens/led/visor, mouth grille/slot/speaker/matrix, ears none/disc/antenna/bolt/fin, nose none/vent/ridge/slits (plus `human`), driven by the same expression dials.
11. **Lighting looks.** `dress(idn, { lighting: 'noir' })`: contrast 2, saturation 0.08, `noirKey` makeup. `noir` is the only look.
12. **Determinism and goldens.** Pure functions of params and seed (mulberry32). Fixtures: `cast-golden.json`, `portrait-ops-golden.json`, `calibration-golden.json`.
13. **Explorer and contact sheets.** `limner.html`: Editor, Poses, Peoples, Crowd, Anatomy, Expressions, Costumes, Parts, Ops tabs. `#editor/<hash>` is base64url `JSON.stringify({seed, family, theme, ov})`. `node limner/scripts/portrait.mjs <hash> --sweep "eyes.squint=0,.5"` renders a labelled contact sheet and prints each cell's hash.

Counts likely to grow: casts, archetypes, part registries, costumes, stance packs, lighting looks.

## Distribution, repo, license, explorer

- Not on npm (`npm view limner` is E404); the README's install line is aspirational. Use it by cloning `github.com/jonborchardt/strudel-bench` and importing `limner/index.mjs` by path, or import `https://jonborchardt.github.io/strudel-bench/limner/index.mjs` (HTTP 200).
- Not its own repo: a folder inside strudel-bench.
- MIT, 2026 Jonathan Borchardt.
- Explorer: https://jonborchardt.github.io/strudel-bench/limner.html. Verified links:
  - dwarves 7: `#editor/eyJzZWVkIjo3LCJmYW1pbHkiOiJhbnkiLCJ0aGVtZSI6ImR3YXJ2ZXMiLCJvdiI6eyJiYWNrZ3JvdW5kIjoiI2M4MTAyZSJ9fQ`
  - elves 3: `#editor/eyJzZWVkIjozLCJmYW1pbHkiOiJhbnkiLCJ0aGVtZSI6ImVsdmVzIiwib3YiOnsiYmFja2dyb3VuZCI6IiNjODEwMmUifX0`
  - robots 6, smile .6: `#editor/eyJzZWVkIjo2LCJmYW1pbHkiOiJhbnkiLCJ0aGVtZSI6InJvYm90cyIsIm92Ijp7ImJhY2tncm91bmQiOiIjMmE2ZjhmIiwibW91dGguc21pbGUiOjAuNn19`

## README staleness

Install line; "two golden fixtures" (three); machine-mode lists (code has more); op count 343 vs 345; export count 155 vs 164.

## Renders

Produced by the authority agent's scratchpad script (imports `limner/index.mjs`, nests each portrait SVG with per-portrait clip-id prefixes, rasterises with playwright-core). Background `#ece7de`.

- `crowd.png` 1500x1312: `person({cast, seed})`, rows: editorial 3, undead 10, dwarves 17, elves 24, humans 31, orcs 38 / halflings 45, gnomes 52, tieflings 59, dragonborn 66, scifi 73, cyborgs 80 / aliens 87, holograms 94, wastelanders 101, steampunks 108, gothic 115, noir 122 / synthwave 129, punks 136, robots 143, editorial 101, aliens 58, undead 77.
- `dressed.png` 1500x328: `archetype({ cast: 'editorial', seed: 5, name: 'braided' })` dressed: `{}`; grin + severeBlackSuit; deadpan + oversizedGraphicHoodie + bucketHat; smirk + streetPuffer + beanie; wideEyed + denimFashion + wideBrimFelt; squint + minimalTurtleneck + lighting noir.
- `figure.png` 1540x492: renderFigure at one scale on one floor: halflings 4, gnomes 2, dwarves 7, humans 3, elves 3, orcs 5, dragonborn 2.
- `robot.png` 1200x388: `archetype({ cast: 'robots', seed: 1, name: 'butler' })`, expressions deadpan, grin, squint, wideEyed.
- `casts.png` 1500x668 (added 2026-12-24): `dress(archetype({ cast, seed: 1, name }), {})` for all six archetype names of `elves` (top) and `orcs` (bottom).
- `bust-figure.png` 1100x620 (added 2026-12-24): `person({ cast: 'humans', seed: 3 })` as a bust (portraitOps + toSvg) beside `renderFigure`.
- `expressions.png` 1500x297 (added 2026-12-24): `archetype({ cast: 'editorial', seed: 5, name: 'plainContrast' })` dressed with deadpan, grin, openMouth, sneer, wideEyed, snarl; each bust cropped to the face (view box 60 50 280 290 of the 400x480 bust).
- `hero.png` 1500x600: steampunks 12, tieflings 9, elves 3, robots 6 (centre), dwarves 7, aliens 4, punks 15.

## Validation pass (2026-10-25)

Corrections the authority agent made to the first draft, all applied:

- The cast list must name all 21: editorial (default modern crowd) and humans were missing; keys are `scifi` and `steampunks`.
- Only `renderPortrait` puts every chin at `CHIN_Y`; `renderFigure` aligns feet at `FEET_Y`, so chins move with build (portrait.mjs:1276, 34-35).
- Stances: two (`swaggerLean.dx`, `graveReach.dy`) still carry placement, so "never" was too absolute.
- The editor's seed-7 dwarf is not `person({cast:'dwarves', seed:7})`: the editor adds `JITTER` tweaks (schema.mjs:106-107).
- Explorer tabs include Ops (strudle/limner.html:227-237).
- Worth stating: `dress` on a character throws; a module Worker must import by path; `limner/primitives` is a second entry for scenery; pre-1.0, so pin.
- Six of the 18 expressions are added by the undead cast on load (people.mjs:206-221 has the base 12).

## Validation pass (2026-12-21, review)

The authority agent re-checked every claim in the draft against the code as it stands. Nothing under `limner/` has changed since 2026-10-08, so nothing needed correcting: 21 casts, 18 expressions, 29 costume families, 345 ops for `person({seed:1})`, 164 exports, one lighting look (`noir`), two stances with a placement offset, three golden fixtures, 107/107 tests, not on npm, version 0.1.0. The renders are not stale: the newest fixture commit predates them.

- "Six of the visual worlds still use it" is right: `faces`, `tableau`, `undead`, `family` and `caseboard` import limner directly, and `familywheel` reaches it through `family`. Two shared modules (`themes`, `sets`) also import it but are not worlds.
- `dress` on a plain `person()` does throw, but as an incidental `TypeError` (it reads `home.costume` on an object with no `home`), not a guarded message. Misspelled options and unknown lighting names are accepted silently.
- `eyeY` and `feetY` are exported functions of the params, not fields on a result.
- The editor's theme list says `none` where the cast list says `editorial`.
- `casts.html`, `faces.html` and `parts.html` inside `limner/` are undeployed dev sheets; the explorer is still `limner.html` with the same nine tabs and the same `#editor/<hash>` format.
- The README still says `npm install limner`, "two golden fixtures" and "pin the patch"; the post's "pin the commit" is the sound advice while it is unpublished.

Blog-side change in this review: the labels baked into `dressed.png`, `figure.png` and `robot.png` are about 4px tall at a 360 viewport, so each figure's caption now repeats them as text.
