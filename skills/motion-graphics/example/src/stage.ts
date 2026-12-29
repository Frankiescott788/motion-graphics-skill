/** The stage: colors, beats, the four moves, and what draws on the canvas. Reuse as is. */
export const W = 1920, H = 1080;
export const BPM = 103;
export const seconds = (beats: number) => (beats * 60) / BPM;

/** The guide's look. Swap these for the product's own colors when it has them. */
export const C = {
  ink: "#161616", card: "#282828", white: "#F9F9F9", light: "#ECECEC", gray: "#8F8F8F",
  green: "#5EC279", pink: "#ED91C2", blue: "#4768F3", yellow: "#F6CA4F",
  red: "#E9593C", orange: "#EC8F3D", purple: "#AF9AF9",
};

let g: CanvasRenderingContext2D;
export const use = (context: CanvasRenderingContext2D) => { g = context; };
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// The four moves
export type Move = (x: number) => number;
export const land: Move = (x) => 1 - (1 - x) ** 4; // a ball rolling to a stop: things that arrive
export const leave: Move = (x) => x ** 3; // a car pulling away: things that go
export const glide: Move = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - (2 - 2 * x) ** 4 / 2); // an elevator: the whole view
export const pop: Move = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9 * x) * (1 - x ** 6)); // a spring: wins

/** How far a move has got at beat `b`, when it starts at `from` and takes `len` beats. */
export const move = (b: number, from: number, len: number, how: Move = land) => how(clamp((b - from) / len));
/** On stage from `a` to `z`: lands in, then leaves. */
export const show = (b: number, a: number, z: number) => move(b, a, 0.6) * (1 - move(b, z - 0.4, 0.4, leave));

const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
export const blend = (a: string, b: string, t: number) =>
  "#" + [0, 1, 2].map((i) => Math.round(clamp(mix(channel(a, i), channel(b, i), t), 0, 255)).toString(16).padStart(2, "0")).join("");

export const fill = (color: string) => { g.fillStyle = color; g.fillRect(0, 0, W, H); };
/** A rounded bar, placed by its center. A circle is a square bar with a big radius. */
export function bar(x: number, y: number, w: number, h: number, r: number, color: string) {
  if (w <= 0 || h <= 0) return;
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, Math.min(r, w / 2, h / 2)); g.fillStyle = color; g.fill();
}
export const dot = (x: number, y: number, r: number, color: string) => bar(x, y, r * 2, r * 2, r, color);
/** Draw around a point, so scale and tilt happen in place. */
export function around(x: number, y: number, scale: number, draw: () => void, alpha = 1, tilt = 0) {
  if (scale <= 0.001 || alpha <= 0.002) return;
  g.save(); g.globalAlpha *= clamp(alpha); g.translate(x, y); g.rotate(tilt); g.scale(scale, scale); draw(); g.restore();
}
interface Type { size: number; weight?: number; color?: string; align?: CanvasTextAlign }
/** Words, with their capitals centered on y. */
export function words(s: string, x: number, y: number, { size, weight = 600, color = C.white, align = "center" }: Type, alpha = 1) {
  if (alpha <= 0.002) return;
  g.save(); g.globalAlpha *= clamp(alpha); g.font = `${weight} ${size}px Inter`; g.letterSpacing = `${-0.03 * size}px`;
  g.textAlign = align; g.textBaseline = "alphabetic"; g.fillStyle = color; g.fillText(s, x, y + size * 0.364); g.restore();
}
/** A line through points, with round ends. */
export function line(points: [number, number][], width: number, color: string) {
  if (points.length < 2) return;
  g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = width; g.lineCap = g.lineJoin = "round"; g.strokeStyle = color; g.stroke();
}
/** A tick that draws itself as p goes 0 to 1. */
export function tick(x: number, y: number, size: number, color: string, p = 1) {
  if (p <= 0) return;
  const at: [number, number][] = [[-0.42, 0.04], [-0.12, 0.34], [0.44, -0.3]], a = clamp(p * 2.6), b = clamp((p - 0.38) * 1.62);
  g.beginPath(); g.moveTo(x + at[0][0] * size, y + at[0][1] * size);
  g.lineTo(x + mix(at[0][0], at[1][0], a) * size, y + mix(at[0][1], at[1][1], a) * size);
  if (b > 0) g.lineTo(x + mix(at[1][0], at[2][0], b) * size, y + mix(at[1][1], at[2][1], b) * size);
  g.lineWidth = size * 0.19; g.lineCap = g.lineJoin = "round"; g.strokeStyle = color; g.stroke();
}
/** Linear's kind of status mark: a ring that fills like a clock. */
export function status(x: number, y: number, r: number, color: string, hole: string, full: number) {
  dot(x, y, r, color); dot(x, y, r * 0.8, hole);
  if (full > 0) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * 0.62, -Math.PI / 2, -Math.PI / 2 + full * Math.PI * 2); g.fillStyle = color; g.fill(); }
}
/** Dots that burst out of a win. */
export function burst(b: number, from: number, x: number, y: number, reach: number) {
  const p = move(b, from, 1.6), colors = [C.pink, C.yellow, C.green, C.blue, C.orange, C.purple, C.red];
  if (b < from || p >= 1) return;
  for (let i = 0; i < 14; i++) {
    const turn = (i / 14) * Math.PI * 2 + 0.3, far = reach * (0.75 + 0.25 * ((i * 5) % 3) / 2) * p;
    dot(x + Math.cos(turn) * far, y + Math.sin(turn) * far, (12 + ((i * 7) % 3) * 5) * (1 - p), colors[i % 7]);
  }
}

/** Where the one shape is, and what it looks like. */
export interface Shape { x: number; y: number; w: number; h: number; r: number; color: string }
export type Step = [from: number, len: number, how: Move, to: Partial<Shape>];
/** One shape through the whole film: each step changes only what it names. */
export function shapeAt(b: number, start: Shape, steps: Step[]): Shape {
  const s = { ...start };
  for (const [from, len, how, to] of steps) {
    if (b < from) break;
    const p = move(b, from, len, how);
    for (const k of ["x", "y", "w", "h", "r"] as const) if (to[k] !== undefined) s[k] = mix(s[k], to[k], p);
    if (to.color) s.color = blend(s.color, to.color, clamp(move(b, from, Math.min(len, 0.5))));
  }
  return s;
}

/** Where the cursor should have arrived by each beat. */
export type Stop = [beat: number, x: number, y: number];
export function cursor(b: number, stops: Stop[], presses: number[]) {
  const n = clamp(stops.findIndex((s) => s[0] > b), -1, stops.length), i = n < 0 ? stops.length - 1 : Math.max(1, n);
  const [, ax, ay] = stops[i - 1], [z, bx, by] = stops[i], len = Math.min(1.2, z - stops[i - 1][0]);
  const p = glide(clamp((b - (z - len)) / len)), curve = Math.sin(p * Math.PI) * 0.12; // a hand never moves in a straight line
  const press = Math.max(0, ...presses.map((at) => 1 - Math.abs(b - at) / 0.22));
  around(mix(ax, bx, p) - (by - ay) * curve, mix(ay, by, p) + (bx - ax) * curve, 1.7 - press * 0.3, () => {
    const arrow = new Path2D("M0 0 L14 42 Q17 48 21 42 L27 29 L41 23 Q47 20 41 17 L5 -3 Q-2 -6 0 0Z");
    g.lineJoin = "round"; g.lineWidth = 9; g.strokeStyle = C.ink; g.stroke(arrow); g.fillStyle = C.purple; g.fill(arrow);
  });
}
