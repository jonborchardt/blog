# Domain brief: Someone Is at Your Door

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/someone-at-your-door.strudel`, `songs/someone-at-your-door.notes.json`, `node scripts/check.mjs` on the song (exit 0), `lib/visual.json`, `web/visual/wallpaper.mjs`, the speech pack's `pack.json` and license note. Length is music only; an exported video adds a short title lead and tail.

## Facts

- `bpm: 70`, swung (one bar is 3.43 s), `F:minor`, 90 bars, 9 sections (intro 3, door 12, lights 12, loose 4, curtain 12, round 16, loose2 4, everybody 24, again 3), about 5:08, `made` 2026-11-17.
- Parts: a round triangle-wave synth bass, a boom-bap kit with a ride on its own level, toms, a General MIDI muted trumpet, and the voices.

## What it is

File header: "Hypnotic jazz-funk / trip-hop, F minor, 70 bpm, swung: a man notices ordinary things slightly out of place, in a whisper." The bass is "a round two-bar figure (f, a flat, low c, e flat) that never changes its notes, only opens its filter and picks up grit". "The muted trumpet is a second character: three wandering notes, a shrug, a silly fall". The voices around the narrator "only repeat what he has said". "They thicken through the climax, all close on the word 'door', and the song cuts dead; the outro is short."

## Details worth a sentence

- Four observations: the door, the lights, the curtain, the glass, in a turning order, four bars each.
- The climax clipped, and "the clipping was the audio thread, not level: traced 50% busy, 70-80% in bars 12-22, 61 dropouts. The four background voice parts merged into one part with one reverb, the two trumpets into one". After: 27% busy, no dropouts.
- The two wordless "loose" sections were reworked after "the loose sections sound like a different song; integrate them, as if the players just play harder or faster for a moment".

## Visual

Header: `visual: { world: 'wallpaper', composition: 'single' }`. The check prints `single: wallpaper`. Wallpaper is new to the series with this post.

**wallpaper**, `about` in `lib/visual.json`: "A repeating ornamental wallpaper that is alive: it breathes with the bass, flips at the drums, and slowly grows into a different pattern, always pulling back toward order."

From the world's source header:

- "A half-drop ogee lattice of vines with a motif in every lens (a tulip, a pine cone or a rosette), in a vintage palette, always pulling back toward its own order while the music pushes it out of it."
- "The bass and the kick breathe it: the whole wall swells". "A snare is mechanical: a row slides sideways and snaps back, a few motifs flip or turn." "Hats and voices are fine detail: the lines shimmer".
- "energy builds pressure, a new motif kind appears in one lens and spreads to neighbours on the hits while the song is loud ...; when it is quiet, stray lenses fall back".

Slot check for this song: only the kit drives events (kick, snare, hat); the bass is a raw part, so the post credits the swell to the kick alone, and it does not describe the melody growing curls.

(World behavior is from the header comment of the world's source; the step code behind it was not traced.)

## Credits

Speech. From the upload description: "Words: written for this song. Voices: synthetic whispered speech (Azure AI Speech), one clip per line, placed by hand on the beat; nobody's recorded voice is in it." The pack's license field reads "Azure AI Speech synthetic voice output; Microsoft product terms". There is no license link to give, so the credit paragraph carries none.

No Nine Inch Nails clips. Kit: Boom Bap (pack boom), with toms and a crash from GBS Jazz (pack jazz), both Figure Drum Kits by tripjazz, Freesound, CC0 (lib/kits.json and the packs' LICENSE-ASSETS.md in E:\github2\strudle).

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/someone-at-your-door.strudel` (the file name is shorter than the post slug).
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#someone-at-your-door.strudel`. The speech pack is marked to deploy. The local site build predates the song, so the live link was not confirmed from here.

## Caveats

- The notes file has no video URL for this song; the video id is the plan's, and its thumbnail shows the wallpaper.
- The upload description says "no line comes back twice in a row"; the requested order begins with the same line twice, so the post says "a turning order" and no more.
- 90 bars at 70 BPM is 308.6 s; the description says 5:08. The post says "five minutes and nine seconds" (308.6 s rounded up; author's wording, 2026-12-22).
