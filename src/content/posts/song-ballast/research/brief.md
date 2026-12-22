# Domain brief: ballast

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/ballast.strudel`, `songs/ballast.notes.json`, `node scripts/check.mjs` on the song (exit 0), `lib/visual.json`, `web/visual/train.mjs`. Length is music only; an exported video adds a short title lead and tail.

## Facts

- `cps: 122 / 240` (122 BPM), `Eb:dorian`, 144 bars, 7 sections (tide 16, offbeat 16, hull 32, slack 16, deep 32, undertow 16, out 16), 4:43, `made` 2026-09-23.
- Parts: a Doepfer MS-404 sub kick, closed hats and a long open-hat wash, a tom thrown into the echo, a two-bar bass ("four notes and twelve rests"), the chord stab, a three-note figure in the climax, and the two borrowed drones.

## What it is

Dub techno. File header: "The genre's rule is that the delay is the rhythm section: one chord, struck twice a bar off the beat, is heard four times because three sixteenths of feedback answer it." The stab is an Ebm9 voiced without its root, on the and of 2 and the and of 4, through a dotted-eighth delay: "the figure you hear is the echo, not the strike". The breakdown (`slack`) takes the kick and the sub out and turns the feedback up. One chord change in the whole song: two bars of Ab at the end of each eight in `deep`.

## Details worth a sentence

- The two drones are the chord's third and sixth, held under the whole song and tuned by playback rate.
- The catalog's pitch reading for the first drone was wrong: "it reads 78.5 Hz, but a transform of the wav puts all its energy at 392 Hz (G4) with nothing at all under 300, so 78.5 was a subharmonic." Tuned down a semitone it is G flat, the third the stab plays without.
- The second drone "really is a low C (129 Hz), the dorian sixth".
- The request that started it asked for a song type not yet explored that used more of the borrowed material: dub techno on a drone bed.

## Visual

Header: `visual: { world: 'train', composition: 'single' }`. The check prints `single: train`. Train is new to the series with this post.

**train**, `about` in `lib/visual.json`: "The view out a train window, a landscape per section: for long songs that travel."

From the world's source header:

- "The land scrolls past in layers, a far ridge slowest and the trackside fastest, at a speed the tempo sets and the energy scales."
- A change of landscape is what a new section looks like (fields, forest, mountains, desert, sea, a bridge).
- Kick: "throws a telegraph pole past the glass and jolts the carriage". Hats: "birds lifting off the fields". Each line part: "a bird that flies at its pitch's height". Bass: "the hills (a low note lifts the ridge)". Pad: the weather (this song has no pad).
- Now and then a landscape hands out something odd (the thumbnail shows a yellow bus).

Slot check for this song: the kit's kick is the pulse, the bass is the ground, the two melody parts are lines.

(World behavior is from the header comment of the world's source; the step code behind it was not traced.)

## Credits

From the upload description: "The two drones are sampled from Nine Inch Nails' multitracks of 2 Ghosts I and 9 Ghosts I (Ghosts I-IV, 2008), released under CC BY-NC-SA 3.0, and this track is shared under the same license: attribution to Nine Inch Nails, non-commercial, share-alike." License link: https://creativecommons.org/licenses/by-nc-sa/3.0/

Verified against the file: one cut pack, two clips. The kick, hats and tom are from public Strudel packs. No text to speech. Keep the credit paragraph and the license link in the post.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/ballast.strudel`
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#ballast.strudel` (the cut pack is in the local site build).

## Caveats

- The upload description says the reading was "two octaves and a third off"; the post gives the two frequencies and leaves the interval out.
- The upload description ends with a stale line about how the world was chosen. Don't repeat it.
