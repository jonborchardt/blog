# Domain brief: strata

Part of one shared expert pass over eight songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/strata.strudel`, `songs/strata.notes.json`, `npm run check` (exit 0), `lib/visual.json`, `web/visual/orrery.mjs`, `web/visual/sediment.mjs`, `web/visual/director.mjs`, git history. Length is music only; an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `bpm: 76`, `D:minor` (movements in D aeolian, phrygian, dorian), 294 bars, 24 sections, 15:28, `made` 2026-09-19.
- Parts: kalimba, balafon, tremolo zither, harp, handchimes, tubular bells, organ pedal, didgeridoo, bowed psaltery, wineglass, a mridangam kit, a timpani and frame drum kit, gong, anvil, and more.

## What it is

One refrain is lost and rebuilt across three movements. It exists in four written states, `L0` (three notes: root, sixth, octave) through `L3` (the full line). The line "never changes on the page": the modes change two degrees under it, so the same notes read grave, darker, then warm. The upload description matches the file ("Dark ambient ritual music: a 15-minute piece in D minor at 76 BPM for kalimba, timpani, frame drums, bowed strings and drone, where one three-note refrain is buried and recovered over three movements.").

## Details worth a sentence

- The climax first crackled in the browser: unclipped timpani takes "run 11 s each", stacking about 30 hidden voices, and "the audio thread ran at 110%". Cutting each hit to its length fixed it.
- The marimba measured 58 dB down and was dropped for the balafon (header).
- The bass ostinato uses only root, fourth and fifth, "the degrees every mode shares".

## Visual

Header: `visual: { composition: 'overlay', worlds: ['orrery', 'sediment'] }`, so orrery with sediment breathing over it every 8 bars. The world names were pinned 2026-12-21; from 2026-09-20 the header was `{ composition: 'overlay' }` and the lottery drew the same pair. The only local render (2026-09-20 00:39) predates orrery, so the upload must be a later export. (Blog side: the video's own thumbnail shows the orrery.)

**orrery**, `about` in `lib/visual.json`: "A celestial system: the bass is the gravity and every line part a body in orbit."

- Bass: the central mass; a low note is heavier, so orbits tighten and quicken.
- Melody: each line part is a body whose orbit size is its pitch, with a trail; every pitched note also places a star, so a chord is a polygon.
- Kick: flares the mass and pulses every orbit. Snare: a meteor. Hats: dust on the orbits. Pad: the nebula behind.

**sediment**: "The song as rock strata rising through the frame: the sections stack into a record you can read."

- Each section is a stratum as thick as its share of the song.
- Bass: lays lenses of rock (a low note is darker). Kick: embeds a stone and ripples the strata below. Snare: cracks the surface. Hats: sand.
- Melody: a mineral vein climbing through the rock. Pad: haze that tints the layer. A climax folds every stratum laid before it.

**Overlay.** Two worlds share one frame: the base draws full and the second is drawn over it at an opacity that "breathes" from 0 at the start of every 8 bars to a peak halfway through. The peak is higher in loud sections. The song's `visual` header decides it.

(World behavior is from the header comment of each world's source; the step code behind it was not traced.)

## Credits

No Nine Inch Nails clips. No text to speech.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/strata.strudel`
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#strata.strudel` (same pair as the header).

## Caveats

- Which world an uploaded video shows is not recorded in the repo.
- The song's `prompt` says "17-minute"; it is 15:28.
- The upload description's closing line about the world being "chosen from the song's own musical features" is stale. Don't repeat it.
