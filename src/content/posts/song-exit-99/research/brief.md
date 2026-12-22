# Domain brief: exit 99

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/exit-99.strudel`, `songs/exit-99.notes.json`, `node scripts/check.mjs` on the song (exit 0), `lib/visual.json`, `web/visual/cabaret.mjs`. Length is music only; an exported video adds a short title lead and tail.

## Facts

- `bpm: 118`, `E:minor`, 56 bars, 6 sections (road 8, signs 8, lights 8, tunnel 8, open 16, on 8), 1:54, `made` 2026-10-09.
- Parts: LinnDrum kit, square-wave bass, folk harp, piano doubling the bass an octave up, cello hook, shakuhachi, pipe organ pad.

## What it is

File header: "motorik in E minor at 118, 56 bars, about 1:54. Driving for hours at night. The pulse never changes; the music does. Two ideas carry it, both there inside the first eight bars: a bass motif with rests and a phrase ending ... and a five-note harp motif over it". The cello takes the tune at bar 17. In `tunnel` "the bass stops. The pad holds an E pedal while its upper tones move ... the motif is played by the shakuhachi in long notes".

## Details worth a sentence

- Second request: "It's boring. Make it hypnotic, not boring: keep the pulse constant, not the music." The form went from two 32-bar sections to more, shorter ones.
- The two picking lines changed instruments several times ("raw and raw2 are annoying, use different instruments"); the shakuhachi came from "try a flute, a Japanese flute would be epic".
- Kick on every quarter and snare on 2 and 4 in every section (check output). The hats are on the eighths except in `open`, where the ride takes over.

## Visual

Header: `visual: { world: 'cabaret', composition: 'single' }`. The check prints `single: cabaret`. A second world was tried over it and dropped by request. Cabaret is new to the series with this post.

**cabaret**, `about` in `lib/visual.json`: "One old performer alone on a proscenium: for a song with a clear lead part."

From the world's source header:

- A proscenium seen from the stalls: boards, footlights, "a painted backdrop rolling slowly behind, red velvet at either side and a spotlight". The performer is a resident behind a walking frame.
- "The impulse part (the kit) is his feet: a kick is one step of the shuffle ... so a steady kick walks him across and back; a snare or a clap is a hop, frame and all".
- The melody drives a follow-spot: "low stage-left, high stage-right". A counter part drives a second spot.
- "the bass shoves them" (the painted flats). The hats "are the chorus line: a hit now and then sends another walker with a frame crossing upstage behind him".

Slot check for this song: kit is the impulse, bass the ground, one melody line, two counter lines, the organ the field.

(World behavior is from the header comment of the world's source; the step code behind it was not traced.)

## Credits

No Nine Inch Nails clips. No text to speech. Samples are from public Strudel packs.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/exit-99.strudel`
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#exit-99.strudel`

## Caveats

- The notes file has no video URL for this song; the video id is the plan's, and its thumbnail shows the cabaret world.
- The upload description says hats on the eighths "for every bar"; `open` has none. The post claims only the kick and the snare.
- The first request asked for 64 bars; the song is 56.
