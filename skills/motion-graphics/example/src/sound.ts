/** Sound for the film: Tonette on every press, quiet music underneath. */
// @ts-expect-error make.mjs points this at the part of Tonette that can play into a file
import { originals, presets, schedule } from "tonette/engine";
import { AT, BEATS, PRESS } from "./film";
import { seconds } from "./stage";

/** Tonette's own sounds, or a set that fits the brand: Wood, Glass, Bubble, Soft, Bell, Arcade, Switch, Air. */
const SET = "";
const SOUNDS = SET ? { ...originals, ...presets.find((p: { name: string }) => p.name === SET).sounds } : originals;

type Cue = [beat: number, sound: string, semitones?: number, gain?: number];
const every = (from: number, n: number, gap: number, sound: string, gain: number): Cue[] => Array.from({ length: n }, (_, i) => [from + i * gap, sound, [0, 2, -1, 3, 1, -2][i % 6], gain]);
const press = (at: number, after: string, semitones = 0): Cue[] => [[at, "tap", semitones], [at + 0.12, after]];
export const CUES: Cue[] = [
  [0.1, "swipe", -5, 0.8], [2, "tick", 0], [3, "tick", 3], ...press(PRESS.done, "success"), [AT.intake - 1, "expand", -4], [AT.intake, "swipe", 2, 0.7],
  [AT.intake + 1, "receive"], ...press(PRESS.create, "add", 2),
  [AT.priority + 1, "digit"], [AT.priority + 1.12, "open"], ...every(AT.priority + 2.75, 6, 0.25, "type", 0.8), [AT.priority + 4, "tick", 2, 0.7], ...press(PRESS.urgent, "select", -2), [PRESS.urgent + 1, "drop", 4, 0.8],
  ...every(AT.plan, 3, 0.5, "drop", 0.7), [PRESS.grab, "lift"], [PRESS.drop, "drop", -2, 1.2], [AT.timeline - 1, "swipe", 0, 0.7],
  ...every(AT.timeline + 2, 3, 1, "swipe", 0.7), [AT.timeline + 6, "check", 3], [AT.cycle, "expand", 2, 0.8], ...every(AT.cycle + 1.5, 10, 0.5, "tick", 0.6), [AT.cycle + 6.5, "complete"], [AT.build - 1, "swipe", -3, 0.7],
  ...press(PRESS.assign, "connect", -1), [AT.build + 3, "expand", 0, 0.8], ...every(AT.build + 4, 15, 0.25, "type", 0.7),
  [AT.steer, "drop", 3, 0.7], ...every(AT.steer + 1.25, 12, 0.25, "type", 0.7), ...press(PRESS.send, "send"), ...every(PRESS.send + 1.5, 6, 0.25, "type", 0.7),
  ...every(AT.review, 5, 0.25, "tick", 0.7), [AT.review + 1, "drop", 5, 0.6], ...press(PRESS.approve, "accept", 1), [AT.tools, "swipe", 1, 0.7],
  [AT.tools + 2, "drop", 0], [AT.tools + 3, "drop", 4], [AT.tools + 4, "drop", 7], ...press(PRESS.plug, "connect", -2), [AT.proof - 1, "expand", -5],
  ...every(AT.proof, 8, 0.25, "step", 0.4), [AT.proof + 2, "achievement", 0, 0.8], [AT.name, "swipe", -2, 0.8], [AT.name + 1.4, "open"], [AT.name + 3, "tick", -3, 0.6],
];
/** The music dips here, so the press stands out. */
const BIG = [...Object.values(PRESS), AT.name + 1.4];
/** And drops its bass here. A minute of the same bar gets dull. */
const thin = (b: number) => b >= AT.cycle && b < AT.build;

/** The whole soundtrack, start to end. */
export async function soundtrack(rate = 48000) {
  const length = seconds(BEATS), ctx = new OfflineAudioContext(2, Math.ceil(length * rate), rate), music = ctx.createGain();
  music.connect(ctx.destination); music.gain.value = 0.5;
  for (const at of BIG) { music.gain.setTargetAtTime(0.16, seconds(at - 0.45), 0.05); music.gain.setTargetAtTime(0.5, seconds(at + 0.3), 0.15); } // dip, so the press stands out
  music.gain.setTargetAtTime(0, seconds(BEATS - 2.5), 0.4);
  const note = (semi: number, beat: number, beats: number, loud: number, wave: OscillatorType) => {
    const o = ctx.createOscillator(), e = ctx.createGain(), t = seconds(beat), end = Math.min(length, t + seconds(beats));
    o.type = wave; o.frequency.value = 215 * 2 ** (semi / 12); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(loud, t + 0.015); e.gain.exponentialRampToValueAtTime(0.0001, end);
    o.connect(e).connect(music); o.start(t); o.stop(end);
  };
  const chords = [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 7]];
  for (let b = 0; b < AT.name + 1; b += 4) {
    const chord = chords[(b / 4) % 4]; chord.forEach((n) => note(n, b, 4.5, 0.05, "sine"));
    if (!thin(b)) [0, 1.5, 2.5].forEach((k) => note(chord[0] - 12, b + k, 1, 0.22, "triangle")); [0.5, 1, 2, 3, 3.5].forEach((k, i) => note(chord[(i + b) % 4] + 12, b + k, 0.9, 0.05, "sine"));
    if (b >= AT.build && b < AT.proof) [0.25, 1.75, 2.75].forEach((k, i) => note(chord[(i + 1) % 4] + 24, b + k, 0.6, 0.025, "sine")); // a little more air once the building starts
  }
  [0, 4, 7, 11, 16].forEach((n, i) => note(n, AT.name + 2 + i * 0.08, 6, 0.06, "sine"));
  // Never the same click twice: each one is a few cents and a hair of loudness away from the last
  CUES.forEach(([beat, name, semitones = 0, gain = 1], i) => {
    if (!SOUNDS[name]) throw Error(`Tonette has no sound called "${name}"`);
    schedule(ctx, { ...SOUNDS[name], vary: 0 }, seconds(beat), { transpose: semitones + (((i * 37) % 11) - 5) * 0.05, gain: gain * (0.92 + ((i * 53) % 9) * 0.02) });
  });
  return ctx.startRendering();
}
