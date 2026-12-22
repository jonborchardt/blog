# Domain brief: six ukes

Part of one shared expert pass over seven songs for the Music series, run read-only inside the strudel-bench repository on 2026-12-21. Sources: `songs/six-ukes.strudel`, `songs/six-ukes.notes.json`, `node scripts/check.mjs` on the song (exit 0), `lib/visual.json`, `web/visual/undead.mjs`. Length is music only; an exported video adds a short title lead and tail.

## Facts

- `cps: .49` (117.6 BPM; the description says 118), `A:minor`, 90 bars, 3:04, `made` 2026-10-04. One small room for every part (`room: { ir: 'room', size: .9 }`).
- Parts: soprano, concert, tenor, baritone, a low-G tenor and a bass uke, plus body knocks and fret noise.
- All six ukulele parts are voiced on one nylon-string guitar soundfont, each with its own register, brightness and place in the room. The post calls them ukuleles, as the song does.

## What it is

File header: "a late-night minor funk groove for a ukulele sextet in one small room". "The only drums are the instruments themselves: palms on the body (cajon takes), a nail on the top (woodblock), the muted chuck of the soprano's strings on the backbeat, and the bass uke's thumb on its lowest string." Strums are "written string by string (a down strum low to high, an up strum back) so the chords are played and not pasted". "Every line is written; nothing here is quoted from anywhere."

## Details worth a sentence

- First request: six ukuleles "playing a Thriller-feel groove with no copyrighted material ... drums only from hitting the uke or its deepest bass, no electronica; then: it sounds like a music box, and no long notes, ukes cannot sustain". Every ring was capped at under a second.
- The chorus hook is "a struck-and-restruck note and three short ones"; the description: "played in tremolo ... which is the only way a ukulele holds a note loud".
- Several rounds were about realism: "the high pitch ukes sound wrong, no uke is that sound"; the bass "sounds like a keyboard or a low trumpet, not a uke".

## Visual

Header: `visual: { world: 'undead', composition: 'single' }`. The check prints `single: undead`. Set by the requests "the auto visual for this should be the Thriller one: undead" and "auto should not be an overlay". Undead is new to the series with this post.

**undead**, `about` in `lib/visual.json`: "A night-street dance video after Thriller: a lead in a red jacket, the dead rising in rows behind, one step a beat."

From the world's source header:

- "One lead in a red jacket, alive, stands front and centre; behind them, in rows, the dead ... dance the same routine in unison, one step a beat ... the lead precise and every corpse a little off."
- The horde is "as big as the section is loud (a quiet verse brings four up, a chorus eight, the climax all nine)".
- "A kick is a nod, a snare a head snap (and the next corpse in a close-up), a hi-hat a blink somewhere in the horde".
- At the release the lead's "face goes the way of the others as the song ends".
- The figures are drawn with the limner library.

Slot check for this song: only the body-knock kit drives events (kick, snare, hat); the uke parts are not melody lines to the world, so the post does not say the melody moves the lead's eyes.

(World behavior is from the header comment of the world's source; the step code behind it was not traced.)

## Credits

No Nine Inch Nails clips. No text to speech. Samples are from public Strudel packs.

## Links

- Song file: `https://github.com/jonborchardt/strudel-bench/blob/main/songs/six-ukes.strudel`
- Play and edit: `https://jonborchardt.github.io/strudel-bench/#six-ukes.strudel`

## Caveats

- The notes file has no video URL for this song; the video id is the plan's, and its thumbnail shows the undead world.
- The upload description says "recorded as one band in one small room". Nothing is recorded: it is a room impulse on written parts. The post says "in one small room".
