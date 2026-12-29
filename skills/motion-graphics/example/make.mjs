// node make.mjs stills [beat beat…]  one picture per beat, on one sheet       → out/stills.png
// node make.mjs page                 a page that plays, with a slider          → out/film.html
// node make.mjs video                the film with its sound, then the checks  → out/film.mp4
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

process.chdir(new URL(".", import.meta.url).pathname);
const FPS = 60, JOBS = 4, [what = "page", ...rest] = process.argv.slice(2);
fs.mkdirSync("out", { recursive: true });
const ffmpeg = (...args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { maxBuffer: 1 << 30 });

// Tonette's public API only plays live. The part that can play into a file sits in one of its shared files, so find it by what it exports.
async function engine() {
  const dir = "node_modules/tonette/";
  for (const f of fs.readdirSync(dir).filter((f) => f.startsWith("shared-"))) {
    const m = await import(pathToFileURL(dir + f)).catch(() => ({}));
    if (m.originals && m.schedule && m.presets) return process.cwd() + "/" + dir + f;
  }
  throw Error("This version of Tonette keeps its engine somewhere else. Install tonette@0.1.6.");
}
async function page() {
  const path = await engine();
  const js = await build({ entryPoints: ["src/player.ts"], bundle: true, minify: true, format: "esm", write: false, plugins: [{ name: "tonette", setup: (b) => b.onResolve({ filter: /^tonette\/engine$/ }, () => ({ path })) }] });
  const font = fs.readFileSync("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2").toString("base64");
  const html = fs.readFileSync("index.html", "utf8").replace("<style>", () => `<style>\n  @font-face { font-family: Inter; font-weight: 100 900; src: url(data:font/woff2;base64,${font}); }`).replace("/*FILM*/", () => js.outputFiles[0].text.replaceAll("</script", "<\\/script"));
  fs.writeFileSync("out/film.html", html);
}
const { chromium } = what === "page" ? {} : (() => { try { return createRequire(import.meta.url)("playwright"); } catch { throw Error("Playwright is missing: npm i -D playwright && npx playwright install chromium"); } })();
async function open() {
  const browser = await chromium.launch(), p = await browser.newPage(); let wrong;
  p.on("pageerror", (e) => { wrong = e; console.error(e.message); });
  await p.goto(pathToFileURL("out/film.html").href); if (wrong) throw wrong;
  await p.evaluate(() => FILM.ready); return [browser, p];
}
const grab = (p, times, quality) => p.evaluate(([times, quality]) => times.map((t) => { FILM.draw(t); return document.querySelector("canvas").toDataURL("image/jpeg", quality).slice(23); }), [times, quality]);

async function stills() {
  const [browser, p] = await open(), bpm = +/BPM = (\d+)/.exec(fs.readFileSync("src/stage.ts", "utf8"))[1], length = await p.evaluate(() => FILM.length);
  const beats = rest.length ? rest.map(Number) : Array.from({ length: Math.round((length * bpm) / 60) }, (_, i) => i + 0.5);
  fs.rmSync("out/stills", { recursive: true, force: true }); fs.mkdirSync("out/stills");
  for (const [i, b] of beats.entries()) fs.writeFileSync(`out/stills/${String(i).padStart(3, "0")}.jpg`, Buffer.from((await grab(p, [(b * 60) / bpm], 0.92))[0], "base64"));
  await browser.close();
  const across = Math.min(6, beats.length); ffmpeg("-i", "out/stills/%03d.jpg", "-vf", `scale=480:-1,tile=${across}x${Math.ceil(beats.length / across)}:padding=8:color=gray`, "-frames:v", "1", "out/stills.png");
}
async function sound() {
  const [browser, p] = await open();
  const raw = await p.evaluate(async () => {
    const b = await FILM.soundtrack(), l = b.getChannelData(0), r = b.getChannelData(1), both = new Float32Array(l.length * 2); l.forEach((v, i) => { both[i * 2] = v; both[i * 2 + 1] = r[i]; });
    const f = new FileReader(); f.readAsDataURL(new Blob([both])); await new Promise((ok) => (f.onload = ok)); return f.result.split(",")[1];
  });
  await browser.close(); fs.writeFileSync("out/sound.f32", Buffer.from(raw, "base64"));
  ffmpeg("-f", "f32le", "-ar", "48000", "-ac", "2", "-i", "out/sound.f32", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000", "out/sound.wav");
}
async function part(j, frames) {
  const [browser, p] = await open(), a = Math.floor((frames * j) / JOBS), z = Math.floor((frames * (j + 1)) / JOBS);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-threads", "1", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", `out/part${j}.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, no) => ff.on("close", (code) => (code ? no(Error(`ffmpeg stopped with ${code}`)) : ok())));
  for (let f = a; f < z; f += 15) for (const d of await grab(p, Array.from({ length: Math.min(15, z - f) }, (_, i) => (f + i) / FPS), 0.97)) if (!ff.stdin.write(Buffer.from(d, "base64"))) await new Promise((ok) => ff.stdin.once("drain", ok));
  ff.stdin.end(); await done; await browser.close();
}
async function video() {
  await sound(); // first, because it's quick and finds a wrong sound name before the long part
  const [browser, p] = await open(), length = await p.evaluate(() => FILM.length), frames = Math.round(length * FPS); await browser.close();
  await Promise.all(Array.from({ length: JOBS }, (_, j) => part(j, frames)));
  fs.writeFileSync("out/parts.txt", Array.from({ length: JOBS }, (_, j) => `file part${j}.mp4`).join("\n"));
  ffmpeg("-f", "concat", "-i", "out/parts.txt", "-i", "out/sound.wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-t", String(frames / FPS), "-movflags", "+faststart", "out/film.mp4");
  check(frames);
}
function check(want) {
  const w = 96, h = 54, y = ffmpeg("-i", "out/film.mp4", "-vf", `scale=${w}:${h},format=gray`, "-f", "rawvideo", "-"), n = y.length / (w * h), jump = [];
  for (let f = 1; f < n; f++) { let d = 0; for (let i = 0; i < w * h; i++) d += Math.abs(y[f * w * h + i] - y[(f - 1) * w * h + i]); jump.push([+(f / FPS).toFixed(2), +(d / (w * h)).toFixed(1)]); }
  const loud = spawnLog("-i", "out/film.mp4", "-af", "ebur128=peak=true", "-f", "null", "-");
  console.log(`frames      ${n} of ${want}${n === want ? "" : "  ← WRONG"}\nlength      ${(n / FPS).toFixed(1)}s${n / FPS <= 60.05 ? "" : "  ← over a minute"}`);
  console.log(`loudness    ${/I:\s+(\S+ LUFS)/.exec(loud.slice(loud.lastIndexOf("Summary")))?.[1]}, peak ${/Peak:\s+(\S+ dBFS)/.exec(loud)?.[1]}`);
  console.log("big changes " + jump.sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t, d]) => `${t}s:${d}`).join("  ") + "\n            (look at each one: a fill is fine, a jump is not)");
}
const spawnLog = (...args) => execFileSync("sh", ["-c", 'ffmpeg -hide_banner -nostats "$@" 2>&1', "sh", ...args], { maxBuffer: 1 << 28 }).toString();

await page();
if (what === "stills") await stills(); else if (what === "video") await video(); else if (what !== "page") throw Error(`Unknown: ${what}. Use stills, page or video.`);
console.log(`→ out/${{ stills: "stills.png", page: "film.html", video: "film.mp4" }[what]}`);
