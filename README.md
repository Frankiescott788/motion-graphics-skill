# Motion graphics

An agent skill that makes motion graphics videos in code, from one sentence to a finished MP4 with sound.

The method is [@maybepratikk](https://github.com/maybepratikk)'s guide, "How to make motion graphics for your product with Claude", put into the skill's own words. The sounds are [Tonette](https://github.com/maybepratikk/tonette), also by @maybepratikk.

## Install

```bash
npx skills add Frankiescott788/motion-graphics-skill
```

Then ask for a video, or run `/motion-graphics` with a link to your product.

## Example

[linear-example.mp4](linear-example.mp4) is one minute about Linear, with no cuts. Its [storyboard](skills/motion-graphics/example/STORYBOARD.md) and [code](skills/motion-graphics/example) come with the skill. It's unofficial: Linear didn't make it and isn't involved.

## Needs

Node, ffmpeg, and Playwright with Chromium.

## Credits

- Method and sounds: [@maybepratikk](https://github.com/maybepratikk)
- File layout inspired by the skills of [Emil Kowalski](https://github.com/emilkowalski/skills) and [Jakub Krehel](https://github.com/jakubkrehel/skills)
