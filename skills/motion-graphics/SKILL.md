---
name: motion-graphics
description: Make a motion graphics video in code, from one sentence to a finished MP4 with sound, using @maybepratikk's nine-step guide. Use when someone wants a launch video, product video, promo, teaser, feature announcement, animated explainer or social clip made from moving words, shapes and screens. Also use for a storyboard, for joining scenes without cuts, for putting moves on a beat, for adding interface sounds, or when a video feels stiff, robotic, too fast to read or out of sync. Triggers on "make a video for my product", "motion graphics", "animate this for X", "launch video", "storyboard this". Not for animating a live interface, editing camera footage or AI-generated video.
---

# Motion graphics

## Initial Response

If the user runs this skill on its own, with no request attached, reply only with:

> I'm ready to make a motion graphics video with you. My knowledge comes from @maybepratikk's guide, "How to make motion graphics for your product with Claude". Send me your product's link and I'll come back with three ideas, one sentence each.

Otherwise, start on the request.

The user directs. They pick, watch and give notes; the technical parts are yours. Ask one question at a time, and only when the answer changes the film.

## A still is cheaper to fix than a film

Work in this order and don't skip ahead. Each step ends in something the user can look at.

| Step | Ends in | Read |
| --- | --- | --- |
| 1. Write one idea | Six lines | [idea.md](idea.md) |
| 2. Storyboard it | One row of four pictures per scene, with five notes | [idea.md](idea.md#the-storyboard) |
| 3. Put it on a beat | Every move on a beat number | [sound.md](sound.md#pick-a-beat) |
| 4. Draw the stills | A sheet with nothing moving. **Wait for their OK** | [look.md](look.md) |
| 5. Make it move | A page that plays, with a slider | [motion.md](motion.md) |
| 6. Join the scenes | No cuts | [motion.md](motion.md#joins) |
| 7. Add sound | A sound on every press, quiet music under it | [sound.md](sound.md) |
| 8. Film and check | An MP4 you have checked yourself | [finish.md](finish.md) |

If they say to just make it, don't stop for the OK, but still look at the stills yourself before anything moves. If they arrive with a video that feels wrong, go straight to the file for that step.

## Hard Rules

1. **One sentence.** If the idea needs two, it's two videos.
2. **Only show what the product really does.** Read its site before writing scenes. Every number on screen has a source the user can open.
3. **One new thing per scene.** If nobody would miss a scene, cut it.
4. **No cuts.** One shape becomes the next.
5. **Nothing starts or stops all at once.** Every move uses Land, Leave, Glide or Pop.
6. **Every press lands on a beat and makes a sound,** at the same moment.
7. **Words hold still for a second after they arrive.** The name at the end holds for longer than that.
8. **One minute at most.** To fill a longer length, add scenes that show something new. Never stretch the ones you have.

## Start from the example

[example/](example/) is a finished one-minute film about Linear, made with these steps. Read its [storyboard](example/STORYBOARD.md) before you write your own, because it shows how much detail each note needs.

Copy the folder and replace the film. It's an example to learn from, so never deliver Linear's scenes with another name on them.

| File | What to do with it |
| --- | --- |
| `STORYBOARD.md` | Write yours over it |
| `src/film.ts` | Replace: the scenes, the one shape's steps, the presses, the cursor's stops. Count every beat from `AT`, so a scene can move without breaking the rest |
| `src/sound.ts` | Replace `CUES` and `BIG`, keep the rest |
| `src/stage.ts` | Keep: colors, beat, moves, drawing. Change `C` for the product's colors and `BPM` for the speed |
| `src/player.ts`, `index.html`, `make.mjs` | Keep |

```bash
npm install
node make.mjs stills        # one picture per beat, on one sheet
node make.mjs stills 4 4.2  # only these beats, to look at one move closely
node make.mjs page          # out/film.html, one file that plays, with a slider
node make.mjs video         # out/film.mp4, then prints the checks
```

It needs Node, ffmpeg and Playwright with Chromium. Everything in `film.ts` is a function of the beat, with no timers and no state, so any moment can be drawn on its own. Keep it that way, or the slider and the render stop agreeing.

## Default look

Near-black stage, one bright color per idea, a purple cursor, Inter. The exact values are in [look.md](look.md). Use them unless the product has its own brand, then swap in the brand's real colors and keep everything else.

## Notes

A useful note says what, where and how much. When the user's note doesn't, turn it into one and say what you changed.

| They say | Do |
| --- | --- |
| "Make it cooler" | Make one thing bigger, then let it settle back |
| "It's too slow" | Halve the length of that one move, not of the film |
| "It feels off" | Find the second it happens. Usually the cursor or a sound is late |
| "I don't like it" | Show three different ways to do that scene |
| "It's broken" | Go back to the version that worked, then try again |

## Required Output Format

When you hand over a film, send the MP4, then write:

1. **The idea**, in its one sentence.
2. **Checks**: length, frames, loudness, and anything you saw and fixed.
3. **Three weakest moves**, with their times. There are always three.
4. **What you couldn't judge.** You can't hear it or hold it on a phone, so ask the user to: play it once with eyes closed, and once on their phone.

---

Method by [@maybepratikk](https://github.com/maybepratikk), who also makes [Tonette](https://github.com/maybepratikk/tonette), the sounds this skill uses. This skill puts the guide in its own words. File layout inspired by the skills of [Emil Kowalski](https://github.com/emilkowalski/skills) and [Jakub Krehel](https://github.com/jakubkrehel/skills).
