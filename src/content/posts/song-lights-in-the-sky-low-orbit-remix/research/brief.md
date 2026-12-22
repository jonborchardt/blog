# Domain brief: Lights In The Sky (Low Orbit Remix)

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/lights-in-the-sky-low-orbit-remix.strudel`, `songs/lights-in-the-sky-low-orbit-remix.notes.json`, `node scripts/check.mjs` on the song (exit 0), `lib/visual.json`. Length is music only; an exported video adds a short title lead and tail.

## Facts

- `cps: 110 / 240` (110 BPM), `C:minor`, 88 bars, 7 sections (open 8, verse1 16, hold 8, lift 16, verse2 16, flood 16, out 8), 3:12, `made` 2026-09-23.
- Parts: LinnDrum kit, saw bass with the sub patch, clean electric guitar picking, piano hook, handchimes counter, triangle pad, an 808 shaker, and the borrowed voice.

## What it is

A remix built from one stem of the record, the voice, "and nothing else from the record". The stem is cut into 33 sung fragments. The file's ORDER rule: "The fragments are numbered by where they fall on the record, and none is ever heard before one with a lower number." Three bar-long chunks of the stem that carry voice no transcript caught are placed in the gaps they fall in. The source is 55 BPM; 110 is that doubled, so the pulse is the record's, felt in half time. The key was read off the clips' own pitch.

## Details worth a sentence

- First request: "understand the order and general spacing between each vocal section, write a new song using those vocals in the right general order". The first pass used only the 16 loudest clips; the reply was "this does not have all the vocals i would expect, and the general order matters", and all 33 now play.
- The second voice part (`raw5`) repeats what the section has already said. Requests: "he kind of sounds like he is mumbling so lean into that", then "i want an almost constant mumble, like a conversation i cannot quite hear".
- The vibraphone hook was changed to piano by request.

## Visual

Header: `visual: { composition: 'overlay', worlds: ['orrery', 'sediment'], every: 16 }`. The check prints `overlay: orrery + sediment every 16 bars`. Set by the request "make the default visual orrery with the occasional sediment". Neither world is new to this post, so the post gives the visual one sentence.

## Credits

From the upload description: "The vocal comes from the official multitrack of "Lights in the Sky" (The Slip, 2008), released by Nine Inch Nails under CC BY-NC-SA 3.0, and this track is shared under the same license: attribution to Nine Inch Nails, non-commercial, share-alike." License link: https://creativecommons.org/licenses/by-nc-sa/3.0/

The file header agrees: only the vocal stem is borrowed ("Every note under the voice is written here"). No text to speech. Keep the credit paragraph and the license link in the post.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/lights-in-the-sky-low-orbit-remix.strudel`
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#lights-in-the-sky-low-orbit-remix.strudel` (the cut pack is in the local site build).

## Caveats

- The upload description says "The one section with no voice is the one where the stem itself is silent." That is stale: `hold` now carries the second voice part. The post does not repeat it.
- The file header says "about 3:20" and the description "3 minutes"; 88 bars at 110 BPM is 3:12.
- The long silences are kept in shape, not at length (the header notes one run "compressed to five bars"), so the post claims order, not spacing.
- The upload description ends with a stale line about how the world was chosen. Don't repeat it.
