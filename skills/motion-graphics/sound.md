# Beat and sound

## Pick a beat

When things move on the beat, a film feels right even with the sound off. Choose the speed with a song the user can hum:

| Song | Beats a minute | Feels | Good for |
| --- | --- | --- | --- |
| We Will Rock You | 81 | Slow and heavy | Big, serious products |
| **Stayin' Alive** | **103** | Steady and sure | Most products |
| Levels | 126 | Fast and excited | Updates and big news |

The song only sets the speed. Never put it in the film.

Set `BPM` in `stage.ts` and write all of `film.ts` in beats. Presses and big changes go on whole beats; small things can use halves and quarters. Check it by tapping: point at the next thing on every tap, and move whatever happens in between.

## A sound on every press

[Tonette](https://github.com/maybepratikk/tonette) is a free sound library (MIT). See a tap and hear it too, and it feels real.

Name the moment, not the noise: `tap`, `toggle`, `like`, `receive`, `lift`, `drop`, `connect`, `accept`, `success`, `type`, `step`, `swipe`, `expand`, `open`. A wrong name stops the build, so you'll know.

The set in `sound.ts` can match the brand. These ship with the package:

| The product is | Try |
| --- | --- |
| Calm, like a reading app | `Soft` or `Wood` |
| Fresh and playful | `Bubble` or `Arcade` |
| Modern, like AI or finance | `Glass` or `Air` |

The guide's own picks are Upright, Water and Halo, in that order. They come from [Tonette's site](https://tonette.maybepratik.com), not from the package.

## Three rules for good sound

1. **Sound and picture together.** Cues read their times from `PRESS` in `film.ts`. Don't type the same beat twice, because one of them will get moved.
2. **Never the same click twice.** Shift each one slightly or it sounds like a machine. `sound.ts` does this for every cue.
3. **Music stays quiet.** It dips just before a big press so the press stands out. List those beats in `BIG`.

Rows of small things, like typing or counting, get quieter sounds (`0.4` to `0.7`), or they drown the presses.
