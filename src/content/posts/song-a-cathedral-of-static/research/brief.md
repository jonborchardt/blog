# Domain brief: a cathedral of static

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/cathedral-of-static.strudel`, `songs/cathedral-of-static.notes.json`, `node scripts/check.mjs` on the song (exit 0), `lib/visual.json`, `web/visual/coder.mjs`. Length is music only; an exported video adds a short title lead and tail.

## Facts

- `bpm: 124`, `G:minor`, 64 bars, 8 sections of 8 bars, 2:04, `made` 2026-10-10. Room: `{ ir: 'church', size: 2 }`, a two-second church impulse.
- Parts: the technologic kit as two parts (kick and hats close and dry; snare and triangle far and wet), a driven saw bass through a ladder filter, a square hook through a ladder filter, a choir in two voices, a triangle pad.

## What it is

File header: "industrial electronic in G minor at 124 ... An abandoned stone church with machinery running in it. The kick and the bass stay close and dry; the snare and one triangle strike the building and the two-second church impulse answers in the gaps." The hook is "a three-note cell on the off-beats (G, up to Bb, down to Ab) that never lands on the tonic. The harmony is a G pedal pulled sideways: the Neapolitan Ab, E flat minor, the major D."

## Details worth a sentence

- Tempo history in the notes: "92>100>110: the user, listening live, twice: too slow", then the second request, "Still dorky, lightweight and too slow: tempo to about 124", which also asked to drop the synthpop chord loop for pedal tones and to rewrite the hook and the bass.
- "The brief's per-voice sends are not possible inside one part; two parts of one kit are": that is how one kit sits at two distances.
- The choir answer came from "sometimes add a raw2 that is not a copy of raw, more of a call and response", and the second choir voice from a follow-up request for a different, cooperating response.

## Visual

Header: `visual: { world: 'coder', composition: 'single' }`. The check prints `single: coder`. Coder is new to the series with this post.

**coder**, `about` in `lib/visual.json`: "An editor where the universe's simulation engine is being written live: hats type, kicks press Enter, snares go back and retune, popups chart the sim."

From the world's source header:

- "A dark editor with a gutter, a tab bar and a status line; the file being written is plausible code about running a world (physics, cells, evolution, climate), never Strudel".
- "Hats and ticks are keystrokes, so the hat rate is the typing rate; a kick finishes the line and presses Enter ... a snare or clap sends the cursor back up to a visible line to retune a number or comment it out".
- "the bass feeds an oscilloscope; the pad keeps a small Life grid running in a popup".
- "a section boundary saves the file and opens the next one as a new tab named for the section".

Slot check for this song: the two kit parts are impulses, the bass the ground, the pad the field. The hook is not a melody line to the world, so the post does not say a melody note types a token.

(World behavior is from the header comment of the world's source; the step code behind it was not traced.)

## Credits

No Nine Inch Nails clips. No text to speech. From the upload description: "Kit: Technologic (Figure Drum Kits by tripjazz, Freesound, CC0) ... Room: the church impulse from OpenAIR, University of York." The series pattern has a credit paragraph only for Nine Inch Nails clips or speech, so the post has none; flagged for the author.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/cathedral-of-static.strudel`
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#cathedral-of-static.strudel`

## Caveats

- The notes file has no video URL for this song; the video id is the plan's, and its thumbnail shows the coder world.
- The notes file's `prompt` still says 110 BPM; the song and the description say 124.
- The post says "an earlier version ran slower over a synthpop chord loop" and does not give that version's tempo.
