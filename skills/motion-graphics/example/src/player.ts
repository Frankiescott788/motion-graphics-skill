/** The film as a page: play, or drag to any moment. */
import { BEATS, film } from "./film";
import { soundtrack } from "./sound";
import { BPM, H, W, seconds, use } from "./stage";

const canvas = document.querySelector("canvas")!, slider = document.querySelector<HTMLInputElement>("#time")!, button = document.querySelector("button")!, clock = document.querySelector("output")!;
canvas.width = W; canvas.height = H;
const g = canvas.getContext("2d")!; use(g);
const length = seconds(BEATS);
let now = 0, playing: AudioBufferSourceNode | undefined, audio: AudioContext | undefined, sound: Promise<AudioBuffer> | undefined, began = 0, turn = 0;

const draw = (t: number) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; film((t * BPM) / 60); };
function seek(t: number) { now = t; draw(t); slider.value = String(t); clock.value = `${t.toFixed(1)}s · beat ${Math.floor((t * BPM) / 60)}`; }
function pause() { turn++; playing?.stop(); playing = undefined; button.textContent = "Play"; }
async function play() {
  const mine = ++turn; audio ??= new AudioContext(); audio.resume(); button.textContent = "Pause";
  const buffer = await (sound ??= soundtrack()); if (mine !== turn) return;
  if (now >= length - 0.05) now = 0;
  playing = audio.createBufferSource(); playing.buffer = buffer; playing.connect(audio.destination); playing.start(0, now); began = audio.currentTime - now;
  const step = () => { if (mine !== turn) return; const t = audio!.currentTime - began; if (t >= length) { seek(length); return pause(); } seek(t); requestAnimationFrame(step); }; step();
}
slider.max = String(length);
slider.oninput = () => { pause(); seek(+slider.value); };
button.onclick = () => (button.textContent === "Play" ? play() : pause());
export const ready = document.fonts.load("600 40px Inter").then(() => { seek(0); });
Object.assign(window, { FILM: { ready, draw, length, soundtrack } });
