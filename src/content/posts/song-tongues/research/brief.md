# Domain brief: tongues

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/tongues.strudel` (header comment and `song({...})` line), `songs/tongues.notes.json`, `samples/user/tongues-speech/` (`speech.json`, `LICENSE-ASSETS.md`), `npm run check` (exit 0), `lib/visual.json`, `web/visual/dish.mjs`, git history. Length is music only (bars over tempo); an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `bpm: 100`, `C:minor` (the voices are tuned to C minor pentatonic), 68 bars in 7 sections, 2:43 (68 bars of 2.4 s), `made` 2026-11-19 (song line, notes, check).
- Parts: six synthetic voices in five roles (low chant, mid chant, high accents and hook, phasing threes and fives, a four-voice choir, plus four spoken "calls"), a CR-78 kit (`RolandCompurhythm78`), a triangle bass on C2, a woodblock, church organ, French horns, noise wind and a saw-and-noise rumble.
- Packs: `tongues-speech` (14 clips).

## What it is

A hypnotic chant where text to speech is the instrument. Header: "Azure TTS makes the syllables, the patterns do the singing" and "Nothing here is a spoken line". Every hit is one syllable cut at its measured onset, tuned to the nearest scale tone, leveled, and moved early so the vowel lands on the step. "Mute the voices and little is left: that is the point of this one." All 7 sections are `progression: 'i'`. The upload description matches the file (same form, same 2:43).

## Details worth a sentence

- Request 2026-11-20, "raw4 on tongues is too autotuney, the tone change sounds bad": the hook was rewritten so "no syllable moves more than a semitone"; the tune is made by choosing whose syllable already sits on the note.
- Request 2026-11-20, "clipping in tongues and embers": the crackle was audio-thread load ("traced 43-58% busy with dropouts"); the kalimba and three of four reverbs went, "now 23-24% with none".
- Request 2026-11-20, "the low-passed raw sounds bad, not muddy: what other effect can we try": the low chant's treatment became a one-word switch (`LOWFX`: crowd, far, phone, vowel, plain), set to crowd.

## Visual

Header: `visual: { world: 'dish', composition: 'single' }`. The check prints `single: dish`. This agrees with the expected table (dish). The world file dates from 2026-09-25, so dish was not built for this song.

**dish**, `about` in `lib/visual.json`: "A petri dish under a microscope, a species per part: dense hats and rare hits both read."

- Every part is a species of microbe; each hit births one until the species reaches its number, then moves the species. Busy parts breed many small microbes, rare parts few big ones.
- Kick: a pressure wave through the water. Bass: the current (pitch class sets the direction). Pad: the lamp. Riser: racks the focus. Section boundary: drops a diffusing stain.
- In this song only the kit and the riser are cast by role; the check lists every voice, the bass, the organ and the horns as raw parts, so each is simply its own colony. Sixteen parts means a crowded dish.

(From the header comment of the world's source; the step code behind it was not traced.)

## Credits

No Nine Inch Nails clips. Text to speech: yes, and it is the whole song.

- Engine: Azure AI Speech (Microsoft), six stock neural voices: en-US Davis, Guy, Andrew, Jenny, Jane and Aria.
- Words: no sentences. Each voice reads one syllable list ("ah oh ha hey ka dum ya na hoo"), four voices read long vowels at a slowed rate for the choir, and four read short invented phrases ("oh ma na hey", "ya ka dum ya", "hoo na na hey", "ka ta ka, ta ka dum"). The syllables were invented for the song; nothing is quoted from anywhere.
- No borrowed recording. The pack's license file: "Nobody's recorded voice is in these files."
- Other sounds: CR-78 samples from the public Strudel drum-machine pack; organ and horns are General MIDI soundfonts; bass, wind and rumble are synthesized.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/tongues.strudel` (tracked on `main`, and on the remote's `main`).
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#tongues.strudel`. The stage plays the song's own header, so the browser shows dish alone.

## Caveats

- The notes hold a title and description but no upload URL; whether and how it was uploaded is not recorded.
- The pack's license file says the reading of Microsoft's terms as allowing published use "has not been checked again here".
- The upload description's closing line about the world being "chosen from the song's own musical features" is stale. Don't repeat it.
