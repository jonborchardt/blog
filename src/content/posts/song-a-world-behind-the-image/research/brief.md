# Domain brief: world-behind-the-image

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/world-behind-the-image.strudel` (header comment and `song({...})` line), `songs/world-behind-the-image.notes.json`, `samples/user/world-behind-the-image-speech/` (`speech.json`, `LICENSE-ASSETS.md`), `samples/user/garden/LICENSE-ASSETS.md`, `samples/user/rooms/LICENSE-ASSETS.md`, `npm run check` (exit 0), `lib/visual.json`, `web/visual/coder2.mjs`, `web/visual/coder.mjs`, git history. Length is music only (bars over tempo); an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `bpm: 172`, `D:minor`, 208 bars in 9 sections, 4:50 (208 bars of about 1.395 s), `made` 2026-12-15 (the first request in the notes is dated 2026-12-16).
- Parts: a two-step break on the `garden` kit, a 909 kick in verse 3, a detuned square bass with a sub, tremolo strings, a hook on the General MIDI sci-fi voice, a sixteenth square pulse, noise clanks and a taiko, and four spoken voices.
- Packs: `garden`, `rooms`, `world-behind-the-image-speech`.

## What it is

Header: "cinematic drum and bass at 172 BPM with industrial techno under it, and a scientific documentary read over it." The documentary is about the difference between recognizing an image and understanding the space it shows, and it celebrates Molmo 3, a public model release from Ai2. Four readers trade lines: a narrator, a technician, a clinician, and a crushed hook voice for the chorus ("Where is it? How far? Which way? What next?"). The upload description matches the file (same form, 4:50).

## Details worth a sentence

- Request 2026-12-16, "the hook notes sound random; the sound is too wide, make it thinner": the hook became a motif (D D F G F twice, a reach up, then F E D); earlier lines "were written with rests where holds were meant, so they played as sixteenth blips".
- Request 2026-12-16, "final remix; drop3 still cracks": at kit weight .75 "every hit carried a distortion processor: the section traced 100% busy with hundreds of dropouts; now 52% with none".
- Request 2026-12-16, "do a full remix": the kit came down 30% in every section because it "measured 1-3 dB under the whole mix, so it was the mix".

## Visual

Header: `visual: { world: 'coder2', composition: 'single' }`. The check prints `single: coder2`. This agrees with the expected table (coder2). The world file first appears on 2026-12-15, the same date as the song, so coder2 is new with this song and built for it. It is a sibling of the older coder world (2026-10-10) with its own text.

**coder2**, `about` in `lib/visual.json`: "The coder's editor writing a language model instead of a universe: attention, a tokenizer, a training run, a sampler; one window is the Ai2 mark in extruded ASCII, turning in 3D a quarter turn a beat through every fourth bar."

Rules inherited from coder:

- Hats: keystrokes, so the hat rate is the typing rate. Kick: finishes the line and presses Enter.
- Snare/clap: sends the cursor back up to retune a number or comment a line out.
- Melody: types a whole token and lights it. Bass: feeds an oscilloscope. Pad: keeps a small cell grid running in a popup.
- A section boundary saves the file and opens a new tab named for the section.

Song-specific: now and then a low-fi vision window opens for a few bars (a segmentation, a camera frustum, or an image with Molmo-style point marks re-aimed each beat). Speech is not mapped; the lyrics are not shown.

(From the header comments of both sources; the step code behind them was not traced.)

## Credits

No Nine Inch Nails clips. Text to speech: yes.

- Engine: Azure AI Speech (Microsoft), four stock voices at natural rate and pitch: en-GB Ryan (narrator), en-GB Sonia (technician), en-US Brian (clinician), en-US Guy (hook, bit-crushed).
- Words: an original lyric supplied with the song request ("the Molmo 3 lyric and timeline"), one clip per line. Nothing is quoted from a film, broadcast or archive.
- No borrowed recording. The pack's license file: "Nobody's recorded voice is in these files."
- Kit: Garden by mot4i, free to use with credit ("as long as you credit the source"). Credit: mot4i, Garden, `github.com/mot4i/garden`.
- Room: `ir: 'hall'` from the `rooms` pack, which records it as Jack Lyons Concert Hall by Alexander Duffell, OpenAIR, University of York, CC BY 4.0.
- 909 kick from the public Strudel packs; strings, taiko and hook are General MIDI soundfonts.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/world-behind-the-image.strudel` (tracked on `main`, and on the remote's `main`).
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#world-behind-the-image.strudel` (coder2 alone).

## Caveats

- The upload description calls the room "a generated hall impulse". The pack manifest says it is a recorded hall under CC BY 4.0, which needs attribution. Trust the manifest.
- The header counts 101 spoken lines; the pack holds 104 clips.
- The notes hold a title and description but no upload URL.
- The upload description's closing line about the world being "chosen from the song's own musical features" is stale. Don't repeat it.
