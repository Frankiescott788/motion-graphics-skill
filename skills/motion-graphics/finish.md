# Film it, check it, post it

## Settings

| Shape | Length | Smoothness | File |
| --- | --- | --- | --- |
| Wide, 1920 × 1080 | One minute at most | 60 frames a second | MP4 with sound |

These suit X. For Reels, TikTok or Shorts, ask for a tall film before the storyboard. It's a new layout at 1080 × 1920, not a crop.

## Check it yourself first

`node make.mjs video` prints four lines. Read each one:

| Line | Right | If not |
| --- | --- | --- |
| frames | The same as asked for | Part of the render died. Run it again and read the error |
| length | 60s at most | Take a scene out. Don't speed everything up |
| loudness | About −16 LUFS, peak under −1 dBFS | Lower the loudest cue |
| big changes | Each is a color filling the screen or a panel opening | Draw the beats either side with `stills` and find the jump |

Then look at the finished film, not just the numbers: pull one frame a second onto a sheet and read every word on it at the size of a phone.

```bash
ffmpeg -i out/film.mp4 -vf "fps=1,scale=360:-1,tile=6x8" -frames:v 1 out/sheet.png
```

## Watch it four times

| Watch it | Ask | Fix |
| --- | --- | --- |
| With no sound | Is the story still clear? | Make the main idea bigger |
| On a phone | Can I read every word? | Make the text larger, or zoom in |
| At half speed | Is every move smooth? | Fix the jump, at its time |
| With eyes closed | Do the sounds feel right? | Soften the clicks |

You can do the first three from frames. The last one belongs to the user, so ask.
