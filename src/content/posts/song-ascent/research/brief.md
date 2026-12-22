# Domain brief: ascent

Part of one shared expert pass over eight songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/ascent.strudel`, `songs/ascent.notes.json`, `npm run check` (exit 0), `lib/visual.json`, `web/visual/growth.mjs`, `web/visual/swarm.mjs`, `web/visual/director.mjs`, git history. Length is music only; an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `bpm: 108`, `D:minor` (orbit in `D:phrygian`), 100 bars (five sections of 16, then 20), 3:42, `made` 2026-09-20.
- Kits evolve: frame drum and slit drum, then congas, then brake drum metal, then 808, then 909.
- Other parts: ocarina, harmonica, clavinet, wavetable lead, reese bass, pads.

## What it is

One motif, `0 2 4`, carried through six eras at one tempo. `M1` to `M4` grow it; `MI` is "the machine's inversion of M4 (each degree mirrored, d -> 7 - d)", played in orbit over the ocarina still playing it the right way up. The rooms go hall, plate, room, capsule. The upload description matches the file ("Six eras of music from one motif: the same three notes carried from a stone cave to orbit at a steady 108 BPM, as the instruments, harmony, room and density change around a pulse that never does.").

## Details worth a sentence

- The forge was "too shrill". Measurement showed "every anvil take centres above 5 kHz with 90% of its energy up there", so the hammer became a brake drum (2.3 kHz) and the anvil moved far back.
- The counting voice in orbit is a sample pack (`numbers:1` to `numbers:8`, one per bar), not text to speech.
- The request "the tree still does not branch early; choose a different secondary visual" led to a harness fix: slit drum and conga hits now count as snares, so they branch the tree.

## Visual

Header: `visual: { composition: 'overlay', worlds: ['growth', 'swarm'] }`, so growth with swarm breathing over it every 8 bars. Pinned since 2026-09-20; the default overlay had picked orrery as the second. Both worlds were first pinned by this song.

**growth**, `about` in `lib/visual.json`: "One organism grown tip by tip: the whole song's history standing as a plant."

- Kick: every living tip extends. Snare: tips fork, symmetric when the melody is consonant with the last bass note and one-sided when not. Hats: leaves.
- Bass: thickens the trunk, grows roots, sends sap up. Melody: the light the tips bend toward. Pad: sky and wind. At the climax, blossoms open at every tip.

**swarm**: "One flock streaming after the melody: mass and flow rather than separate hits."

- Melody: each line part has an unseen leader (pitch is height, pan is side) that a share of the flock follows.
- Bass: a gust whose direction is the pitch class; its level is cohesion. Kick: a pressure wave outward. Snare: splits one group off and sends a comet through. Hats: jitter.
- Pad: viscosity, a slow wind, and light under the flock.

**Overlay.** Two worlds share one frame: the base draws full and the second is drawn over it at an opacity that "breathes" from 0 at the start of every 8 bars to a peak halfway through. The peak is higher in loud sections. The song's `visual` header decides it.

(World behavior is from the header comment of each world's source; the step code behind it was not traced.)

## Credits

No Nine Inch Nails clips. No text to speech.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/ascent.strudel`
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#ascent.strudel` (same pair as the header).

## Caveats

- Which world an uploaded video shows is not recorded in the repo. (Blog side: the thumbnail shows the plant with the flock over it.)
- The upload description's closing line about the world being "chosen from the song's own musical features" is stale. Don't repeat it.
