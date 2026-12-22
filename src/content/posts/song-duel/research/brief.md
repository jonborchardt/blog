# Domain brief: duel

Part of one shared expert pass over eight songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/duel.strudel`, `songs/duel.notes.json`, `npm run check` (exit 0), `lib/visual.json`, `web/visual/ink.mjs`, `web/visual/signal.mjs`, `web/visual/director.mjs`, git history. Length is music only; an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `cps: .52` (124.8 BPM; the description rounds to 125), `E:dorian`, 110 bars, 17 sections, 3:32, `made` 2026-09-20.
- Parts: two steel-string guitars (`gm_acoustic_guitar_steel` and its preset `:5`), fingerpicked chords, acoustic bass, cajon, shakers.

## What it is

Two guitarists trade six solo exchanges. Every line is written (27 `notes:` entries, no seeded lines; lint is clean), which supports the description's "Every note is written by hand, none generated".

- Player one: tight (8 ms), bright, dry, on the beat, left.
- Player two: loose (22 ms), warm, roomier, off the beat, right.

## Details worth a sentence

- Version one used a nylon guitar. The request was "make them both acoustic steel, in two places in the room, with enough character to tell two players apart; and have some solos step on each other". Player two became a different sampled guitar under the same instrument name.
- In the first, fourth and fifth exchanges the players overlap (header); the description's "three of the six" agrees.
- Request "in solo6b the notes get too silly": player two's finale became a 3-against-4 pulse under player one's thirds.

## Visual

Header: `visual: { composition: 'overlay', worlds: ['ink', 'signal'] }`, so ink with signal breathing over it every 8 bars. This is the first released song to pin the pair.

**ink**, `about` in `lib/visual.json`: "The song paints one sheet and the last frame is the painting: the whole arrangement at a glance."

- Time runs from the center outward, mirrored.
- Kick: a heavy dab low on the sheet. Snare: a splatter with a streak. Hats: specks up high.
- Bass: broad strokes along the bottom, as long as its notes. Melody: one continuous calligraphic stroke (pitch is height, velocity is pressure). Pad: a wash of pigment.

**signal**: "An instrumented panel, always moving and never accumulating: every part a node on a schematic."

- Every part is a node wired to a central bus; a hit lights its node and sends a pulse down the trace.
- Bass: the carrier wave across the field (a low note is a long wave). Kick: rings the bus. Snare: an arc between two nodes. Hats: tick along the routes.
- Melody: a probe swept across once per bar, leaving a phosphor trail.

**Overlay.** Two worlds share one frame: the base draws full and the second is drawn over it at an opacity that "breathes" from 0 at the start of every 8 bars to a peak halfway through. The peak is higher in loud sections. The song's `visual` header decides it.

(World behavior is from the header comment of each world's source; the step code behind it was not traced.)

## Credits

No Nine Inch Nails clips. No text to speech.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/duel.strudel`
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#duel.strudel` (same pair as the header).

## Caveats

- Which world an uploaded video shows is not recorded in the repo. (Blog side: the thumbnail shows the ink sheet with signal traces over it.)
- The song's `prompt` says "a second, nylon guitar"; both are steel. Use the description.
- The upload description's closing line about the world being "chosen from the song's own musical features" is stale. Don't repeat it.
