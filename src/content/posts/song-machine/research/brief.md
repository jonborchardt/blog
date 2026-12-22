# Domain brief: machine

Part of one shared expert pass over eight songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/machine.strudel` (header comment and `song({...})` line), `songs/machine.notes.json`, `npm run check` (exit 0), `lib/visual.json`, `web/visual/tunnel.mjs`, git history. Length is music only (bars over tempo); an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `cps: .5` (120 BPM), `E:minor`, 68 bars, 2:16, `made` 2026-09-10 (song line, notes, check).
- Parts: TR-909 kit, saw bass, square lead, triangle sub pad.
- Around the song sits a stack of hand-written textures: hiss, ticks, bursts, scrapes, squeals, stabs, grind, drone, scream.

## What it is

Industrial rock on one chord. All 11 sections carry `progression: 'i'` (verified). Header: "Tension comes from density, drive, distortion, filtering and texture, never from harmony... the ending is not a resolution." The upload description matches the file.

## Details worth a sentence

- Request 2026-09-21, "machine still bad, way better but not close to good": the bass had been at midi 16 (21 Hz), "a rumble whose distortion harmonics were all anyone heard", and moved to E2 with a written line.
- The header records chorus3 before mixing: the kit "1.7 dB under [the mix], 8% of samples clipping".
- No humanize anywhere: `const M = { organicness: 0, groove: 0 }`, "mechanical by design".

## Visual

Header now: `visual: { world: 'tunnel', composition: 'single' }`, so tunnel alone. The pin was added on 2026-12-21; before it there was no header and the world was drawn by a seeded lottery from the song's features.

- Tunnel is defensible for the video: the local render is dated 2026-09-19 23:47, when tunnel was the default for every song and only tunnel and ink existed. Whether the upload is that file can't be confirmed from the repo. (Blog side: the video's own thumbnail shows the tunnel.)

**tunnel**, `about` in `lib/visual.json`: "A wall of rings rushing at the camera at the tempo: the beat you can see coming, and it reads from across the room."

- Kick: throws a bright ring at the camera (it arrives a beat and a half later, on the grid) and lurches the wall forward.
- Snare/clap: shocks the camera sideways and dents the wall. Hats: scatter grain on the wall.
- Bass: sets the tunnel's radius from its note. Melody: a glowing ribbon on the wall (pitch is height, pan is side). Pad: fog at the vanishing point.

(From the header comment of the world's source; the step code behind it was not traced.)

## Credits

No Nine Inch Nails clips. No text to speech.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/machine.strudel` (repo public, default branch `main`).
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#machine.strudel`. The stage plays the song's own header, so the browser shows tunnel alone.

## Caveats

- Which world an uploaded video shows is not recorded in the repo.
- Every upload description ends with "the world it plays in is chosen from the song's own musical features". That is false now that the header names the world. Don't repeat it.
