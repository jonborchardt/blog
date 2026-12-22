# Domain brief: still-waiting

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/still-waiting.strudel` (header comment and `song({...})` line), `songs/still-waiting.notes.json`, `samples/user/rooms/LICENSE-ASSETS.md`, `npm run check` (exit 0), `lib/visual.json`, `web/visual/kookoo.mjs`, git history. Length is music only (bars over tempo); an exported video adds a 1.5 s title lead and a 3 s tail.

## Facts

- `bpm: 60`, `meter: '3/4'`, `A:minor`, 54 bars in 8 sections, 2:42 (54 bars of three 1 s beats), `made` 2026-12-10. No tempo or meter change, but every waiting bar is written 120 to 300 ms late.
- Parts: piano, cello (doubled an octave down), a closed-mouth hum and an open voice (both the General MIDI voice-oohs soundfont), a pink-noise sea, a tubular bell as a buoy. No drums.
- Packs: `rooms` (the shared reverb, `ir: 'church'` cut to 1.3 s).

## What it is

A small chamber piece that refuses its own cadence. Header: "a small recital for piano and cello, played carefully by two people thoroughly tired of the piece." A four-bar phrase (Am, Dm, Am over E, E7) "lands on E and waits; A minor only at bar 46". The players hum the tune they know too well: "mmm, not doo." The place is the lamp room of a lighthouse before morning, with the sea below and a bell buoy. The upload description matches the file (same form, 2:42).

## Details worth a sentence

- Request 2026-12-10, "remove the breaths, use the oohs and the closed hum instead": breath samples made with the speech tool were cut; the pianist now hums through a 900 Hz low-pass, an octave under the cello.
- Request 2026-12-10, "make it longer; the major episode was too happy": 34 to 54 bars, with a false ending (E7 to F) and a lament over a bass walking down A, G, F, E in place of a C major episode.
- Request 2026-12-10, "remaster the song": the cello went on top as the melody ("4 dB under the mix"), the sea 18 under.

## Visual

Header: `visual: { world: 'kookoo', composition: 'single' }`. The check prints `single: kookoo`. This agrees with the expected table (kookoo). The world file first appears on 2026-12-09, the same commit date as the song, and its subject is this song's setting, so kookoo is new with this song and built for it.

**kookoo**, `about` in `lib/visual.json`: "A carved cuckoo clock built as a lighthouse station: every part works one mechanism, bells and hammers, doors and wooden people, a gull, a toy train."

- The lamp turns once every four bars. The dial runs the hour before six over the song's whole length, and the wall takes the dawn with it. The pendulum swings a beat a side.
- By role: kick is the boat, snare the gull, hats the escapement tick, bass the sea, melody the keeper, pad the lamp. This song has none of those roles.
- Every part here is a raw part, and raw parts take bells, keeper, cart, sailor, boat, gull in the order the song casts them. Read against the song line that gives: piano strikes the bells, cello brings out the keeper with his lantern, the hum rides the boy's cart, the open voice stands the fishwife up, the sea steams the boat, the bell buoy calls the gull.

(From the header comment of the world's source; the step code and the actual casting order were not traced.)

## Credits

No Nine Inch Nails clips. No text to speech. (Speech-tool breath takes were auditioned and removed the same day; the humming is a soundfont, not a voice.)

Borrowed material, as recorded in the repo:

- Room: an impulse response of St Andrew's Church by Damian T. Murphy, OpenAIR, University of York, CC BY 4.0, attribution required.
- Piano: the Strudel piano pack. Cello and humming: General MIDI soundfonts. Bell: a tubular bell the upload description credits to VCSL (CC0).

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/still-waiting.strudel` (tracked on `main`, and on the remote's `main`).
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#still-waiting.strudel` (kookoo alone, as the header says).

## Caveats

- The notes disagree with the header: the 2026-12-10 entry records "visual orrery alone, one lamp in the dark". The header now says kookoo and no later entry records the change. History is one commit, so the switch can't be dated.
- The notes hold a title and description but no upload URL.
- The VCSL and piano-pack licenses come from the upload description, not from a manifest in the repo.
- The upload description's closing line about the world being "chosen from the song's own musical features" is stale. Don't repeat it.
