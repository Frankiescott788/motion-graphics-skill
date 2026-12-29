/** Linear, in 103 beats: one minute. The storyboard for it is in STORYBOARD.md. */
import { C, H, W, around, bar, burst, clamp, cursor, dot, fill, glide, land, leave, line, mix, move, pop, shapeAt, show, status, tick, words, type Shape, type Step, type Stop } from "./stage";

export const BEATS = 103;
const X = W / 2, Y = H / 2, FULL = 2400;

/** The beat each scene starts on. Everything is counted from these, so a scene can move without breaking the others. */
export const AT = { done: 0, intake: 7, priority: 13, plan: 23, timeline: 31, cycle: 41, build: 52, steer: 60, review: 69, tools: 75, proof: 87, name: 94 };
/** Every press. The sounds in sound.ts read these, so the two can't drift apart. */
export const PRESS = { done: 4, create: AT.intake + 4, urgent: AT.priority + 7, grab: AT.plan + 2, drop: AT.plan + 4, assign: AT.build + 2, send: AT.steer + 5, approve: AT.review + 3, plug: AT.tools + 6 };

const ROW = { x: X, y: Y, w: 1100, h: 116, r: 58, color: C.white }, PANEL = { x: X, y: 470, w: 1100, h: 600, r: 44, color: C.card };
const START: Shape = { x: X, y: Y, w: FULL, h: FULL, r: FULL / 2, color: C.yellow };
const STEPS: Step[] = [
  [0, 1.8, glide, { w: 420, h: 420, r: 210 }], // the yellow shrinks into a status
  [PRESS.done, 0.6, land, { color: C.blue }],
  [AT.intake - 1, 1, leave, { w: FULL, h: FULL, r: FULL / 2 }], // grow to fill
  [AT.intake, 1, glide, { w: 200, h: 200, r: 100 }], // shrink
  [AT.intake + 1, 1, land, { w: 1240, h: 200, r: 100, color: C.card }], // stretch into a message
  [PRESS.create + 0.25, 1, land, ROW], // the message becomes an issue
  [AT.priority + 1, 1, glide, { y: 500, h: 500, r: 44, color: C.card }], // opens into the command menu
  [AT.priority + 4, 0.7, glide, { y: Y, h: 274 }], // closes in on the one result
  [PRESS.urgent + 0.3, 1, glide, ROW], // and closes again
  [AT.plan, 1, glide, { y: 570 }], // split into a list
  [PRESS.grab, 0.3, land, { w: 1140, h: 122, r: 61 }], // lifted
  [PRESS.grab + 0.6, 1.4, glide, { y: 290 }], // dragged to the top
  [PRESS.drop, 0.6, pop, { w: 1100, h: 116, r: 58 }], // dropped
  [AT.timeline - 1, 1, glide, { y: Y }], // the list folds back into one
  [AT.timeline, 1.2, glide, { x: 800, y: 490, w: 560, h: 92, r: 46, color: C.yellow }], // shrinks into a project
  [AT.cycle, 1.2, glide, PANEL], // the project opens into its cycle
  [AT.build - 1, 1, glide, ROW],
  [AT.build + 3, 1, glide, PANEL], // the issue opens into its code
  [PRESS.approve, 0.7, glide, { w: 520, h: 150, r: 75, y: Y, color: C.green }], // the code closes into Approved
  [AT.tools, 1, glide, { w: 250, h: 250, r: 125 }], // which shrinks into a hub
  [AT.proof - 1, 1, leave, { w: FULL, h: FULL, r: FULL / 2 }], // grow to fill
  [AT.name, 1.1, glide, { w: 44, h: 44, r: 22, y: 480 }], // shrink to a dot
  [AT.name + 1.1, 0.3, leave, { w: 0, h: 0, color: C.white }], // which opens as the name
];
const AWAY = [1700, 1240] as const;
/** Comes in, arrives a little early, presses, waits, and leaves. */
const visit = (press: number, x: number, y: number, stay = 1): Stop[] => [[press - 1.7, ...AWAY], [press - 0.35, x, y], [press + stay, x, y], [press + stay + 1.4, ...AWAY]];
const STOPS: Stop[] = [
  [0, 1500, 1200], [2.2, 1500, 1200], [3.6, 1040, 620], [5, 1040, 620], [6.4, ...AWAY],
  ...visit(PRESS.create, 1450, 572), ...visit(PRESS.urgent, 1180, 612, 0.4),
  [PRESS.grab - 1.5, ...AWAY], [PRESS.grab - 0.3, 1200, 590], [PRESS.grab + 0.6, 1200, 590], [PRESS.drop, 1200, 310], [PRESS.drop + 1, 1200, 310], [PRESS.drop + 2.4, ...AWAY],
  ...visit(PRESS.assign, 1466, 574), ...visit(PRESS.send, 1424, 728, 0.6), ...visit(PRESS.approve, 1400, 728, 0.4),
  [PRESS.plug - 2, 1750, 1200], [PRESS.plug, 1440, 790], [PRESS.plug + 0.8, 1440, 790], [PRESS.plug + 2.2, ...AWAY],
];
/** The camera: how close the view is. It arrives before each press, then holds still. */
const ZOOM: [from: number, to: number][] = [[AT.intake + 0.4, 1.36], [AT.priority + 1, 1.3], [AT.plan, 1.2], [AT.build - 1, 1.4], [AT.build + 3, 1.24], [PRESS.approve, 1.4], [AT.tools, 1.1], [AT.proof - 1.6, 1]];
const zoom = (b: number) => ZOOM.reduce((z, [from, to]) => mix(z, to, move(b, from, 1.5, glide)), 1);
const LABELS: [string, number, number][] = [["Intake", AT.intake + 2, AT.priority], ["Prioritize", AT.priority + 0.6, AT.plan - 0.4], ["Plan", AT.plan + 1, AT.timeline - 0.6], ["Projects", AT.timeline + 0.8, AT.cycle - 0.4], ["Cycles", AT.cycle + 0.8, AT.build - 0.8], ["Build", AT.build + 0.4, AT.steer - 0.2], ["Steer", AT.steer + 0.4, AT.review - 0.4], ["Review", AT.review, PRESS.approve + 0.2], ["Connect", AT.tools + 1.4, AT.proof - 0.8]];

export function film(b: number) {
  fill(C.ink);
  around(X, Y, zoom(b), () => around(-X, -Y, 1, () => {
    const s = shapeAt(b, START, STEPS);
    list(b); projects(b); tools(b);
    if (b > PRESS.grab && b < PRESS.drop + 0.4) around(0, 0, 1, () => bar(s.x, s.y + 16, s.w + 20, s.h + 16, 80, "#00000066"), show(b, PRESS.grab, PRESS.drop + 0.4)); // the lifted one casts a shadow
    if (b >= AT.intake && b < AT.name + 1.5) bar(s.x, s.y, s.w, s.h, s.r, s.color);
    done(b, s); intake(b); hero(b, s); menu(b, s); cycle(b, s); code(b, s); hub(b); proof(b); name(b);
    if (b < AT.proof) cursor(b, STOPS, Object.values(PRESS));
  }));
  for (const [s, a, z] of LABELS) words(s, X, 965 + (1 - move(b, a, 0.6)) * 30, { size: 64, weight: 500 }, show(b, a, z));
}

/** The inside of an issue: its status, number and title. */
function issue(x: number, y: number, id: string, title: string, color: string, full: number, alpha: number) {
  if (alpha > 0) around(x, y, 1, () => { status(-476, 0, 24, color, C.white, full); words(id, -424, 0, { size: 34, weight: 500, color: C.gray, align: "left" }); words(title, -256, 0, { size: 40, color: C.ink, align: "left" }); }, alpha);
}
const urgent = (x: number, y: number, size: number, p = 1) => around(x, y, p, () => { bar(0, 0, size, size, size * 0.26, C.red); bar(0, -size * 0.1, size * 0.13, size * 0.38, 9, C.white); dot(0, size * 0.25, size * 0.08, C.white); });

/** One issue gets done. */
function done(b: number, s: Shape) {
  if (b >= AT.intake) return;
  const p = clamp((b - PRESS.done) / 0.9), jump = 1 + 0.16 * Math.sin(p * Math.PI) * (1 - p), clock = 0.25 + 0.25 * move(b, 2, 0.6) + 0.25 * move(b, 3, 0.6);
  around(X, Y, jump, () => { if (b < PRESS.done) status(0, 0, s.w / 2, s.color, C.ink, clock); else { bar(0, 0, s.w, s.h, s.r, s.color); tick(0, 0, 230, C.white, move(b, 4, 0.7) * (1 - move(b, 6, 0.4))); } });
  burst(b, PRESS.done, X, Y, 470); words("In progress", X, 880, { size: 64, weight: 500 }, show(b, 1.6, 4.2)); words("Done", X, 880, { size: 64, weight: 500 }, show(b, 4.2, 6.2));
}
/** A message becomes an issue. */
function intake(b: number) {
  around(X, Y, 1, () => {
    dot(-520, 0, 62, C.blue); words("M", -520, 0, { size: 56 }); words("Mira, in Slack", -430, -32, { size: 32, weight: 500, color: C.gray, align: "left" }); words("Can I pay with Apple Pay?", -430, 26, { size: 44, align: "left" });
    around(410, 0, move(b, AT.intake + 2, 0.8, pop) * (1 - 0.08 * clamp(1 - Math.abs(b - PRESS.create) / 0.25)), () => { bar(0, 0, 300, 96, 48, C.purple); words("Create issue", 0, 0, { size: 38, color: C.ink }); });
  }, show(b, AT.intake + 1.4, PRESS.create + 0.3));
}
/** The same issue, every time it's a row. */
function hero(b: number, s: Shape) {
  const seen = Math.max(show(b, PRESS.create + 0.5, AT.priority + 1.3), show(b, PRESS.urgent + 0.9, AT.timeline + 0.3), show(b, AT.build - 0.5, AT.build + 3.3));
  issue(X, s.y, "ENG-214", "Add Apple Pay", C.yellow, 0.5 * move(b, PRESS.assign, 0.8), seen);
  if (b > PRESS.urgent) around(0, 0, 1, () => urgent(b < AT.timeline + 1 ? 1440 : 1360, s.y, 52, move(b, PRESS.urgent + 1, 0.9, pop)), seen);
  around(1455, s.y, 1, () => { dot(0, 0, 38, "#D4D4D4"); dot(0, 0, 33, C.white); agent(0, 0, move(b, PRESS.assign, 0.9, pop)); }, show(b, AT.build, AT.build + 3.4));
}
const agent = (x: number, y: number, p: number) => around(x, y, p, () => { dot(0, 0, 38, C.purple); bar(-11, 0, 9, 22, 5, C.ink); bar(11, 0, 9, 22, 5, C.ink); });

/** Two keys open the command menu, and typing finds the action. */
function menu(b: number, s: Shape) {
  const t = b - AT.priority;
  [["⌘", -62, 0], ["K", 62, 0.25]].forEach(([k, x, late]) => around(X + (x as number), 735, move(b, AT.priority + (late as number) - 0.4, 0.7, pop) * (1 - 0.1 * clamp(1 - Math.abs(t - 1) / 0.25)) * (1 - move(b, AT.priority + 1.3, 0.4, leave)), () => { bar(0, 0, 108, 108, 26, C.light); words(k as string, 0, 0, { size: 52, color: C.ink }); }));
  around(X, s.y - s.h / 2 + 250, 1, () => {
    const typed = "urgent".slice(0, Math.floor(clamp((t - 2.5) * 4, 0, 6))), found = move(b, AT.priority + 4, 0.5);
    words(typed || "Type a command", -480, -182, { size: 44, weight: 500, color: typed ? C.white : C.gray, align: "left" }); bar(0, -118, 1100, 3, 0, "#3A3A3A");
    bar(0, -46, 1060, 100, 26, "#3A3A3A"); urgent(-462, -46, 50);
    words("Set priority to Urgent", -404, -46, { size: 40, align: "left" });
    ["Set status to Todo", "Add to project"].forEach((s, i) => { words(s, -404, 64 + i * 100, { size: 40, weight: 500, color: C.gray, align: "left" }, 1 - found); dot(-462, 64 + i * 100, 12 * (1 - found), C.gray); });
  }, show(b, AT.priority + 1.7, PRESS.urgent + 0.35));
}
/** The other issues split out from behind the one shape, make room, then fold back. */
const OTHERS = [["ENG-198", "Refresh the settings page", C.orange, 0.5], ["ENG-203", "Fix the slow receipt", C.pink, 0.25], ["ENG-207", "Add dark mode", C.green, 0.75]] as const;
function list(b: number) {
  if (b <= AT.plan || b >= AT.timeline + 0.2) return;
  const back = move(b, AT.timeline - 1, 1, glide), room = move(b, PRESS.grab + 1, 1, glide);
  OTHERS.forEach(([id, title, color, full], i) => {
    const from = AT.plan + i * 0.5, slot = 290 + i * 140 + (i === 2 ? 140 : 0), y = mix(mix(Y, slot, move(b, from, 1)), Y, back) + (i < 2 ? 140 * room * (1 - back) : 0);
    const seen = clamp((b - from) * 6) * (1 - move(b, AT.timeline - 0.4, 0.4)); around(0, 0, 1, () => bar(X, y, 1100, 116, 58, C.white), seen); issue(X, y, id, title, color, full, seen);
  });
}
/** Projects on a timeline, with a milestone. */
const PROJECTS = [["Onboarding", 640, 260, 480, C.blue, C.white], ["Receipts", 1130, 375, 420, C.pink, C.ink], ["Mobile app", 1270, 605, 500, C.orange, C.ink]] as const;
function projects(b: number) {
  const t = AT.timeline, seen = show(b, t + 0.6, AT.cycle + 0.4);
  ["Jan", "Feb", "Mar", "Apr"].forEach((m, i) => { const p = seen * move(b, t + 0.6 + i * 0.2, 0.6); around(0, 0, 1, () => bar(420 + i * 330, 445, 3, 560, 0, "#3A3A3A"), p); words(m, 445 + i * 330, 175, { size: 36, weight: 500, color: C.gray, align: "left" }, p); });
  PROJECTS.forEach(([s, x, y, w, color, ink], i) => { const p = move(b, t + 2 + i, 0.9); around(0, 0, 1, () => { bar(x - w / 2 + (w * p) / 2, y, w * p, 92, 46, color); words(s, x - w / 2 + 44, y, { size: 40, color: ink, align: "left" }, move(b, t + 2.3 + i, 0.5)); }, show(b, t + 2 + i, AT.cycle + 0.3)); });
}
/** The cycle graph, in Linear's own colors for it: gray is scope, yellow is started, blue is completed. */
const DONE = [0, 0.06, 0.18, 0.22, 0.41, 0.55, 0.7, 0.82, 1], BEGUN = [0.1, 0.25, 0.36, 0.5, 0.66, 0.78, 0.9, 1, 1];
function cycle(b: number, s: Shape) {
  words("Checkout", 564, 490, { size: 40, color: C.ink, align: "left" }, show(b, AT.timeline + 1, AT.cycle + 0.3)); // still the project
  around(1010, 490, move(b, AT.timeline + 6, 0.9, pop) * (1 - move(b, AT.cycle, 0.3)), () => around(0, 0, 1, () => bar(0, 0, 34, 34, 6, C.ink), 1, Math.PI / 4)); // its milestone
  around(X, s.y, 1, () => {
    const t = AT.cycle, p = clamp((b - t - 1.5) / 5), at = (v: number[], q: number) => { const i = Math.min(7, Math.floor(q * 8)); return mix(v[i], v[i + 1], q * 8 - i); };
    const px = (q: number) => -480 + q * 960, py = (v: number) => 230 - v * 330, path = (v: number[]) => Array.from({ length: Math.ceil(p * 64) + 1 }, (_, i): [number, number] => { const q = Math.min(p, i / 64); return [px(q), py(at(v, q))]; });
    words("Cycle 12", -480, -222, { size: 44, align: "left" });
    [["Scope", C.gray], ["Started", C.yellow], ["Completed", C.blue]].forEach(([k, c], i) => { const x = -230 + [0, 145, 310][i]; dot(x, -222, 10, c); words(k, x + 22, -222, { size: 32, weight: 500, color: C.light, align: "left" }); });
    line([[-480, py(1)], [mix(-480, 480, move(b, t + 1.2, 1, glide)), py(1)]], 6, C.gray); line(path(BEGUN), 9, C.yellow); line(path(DONE), 12, C.blue); dot(px(p), py(at(DONE, p)), 16, C.blue);
    around(425, -222, 1 + 0.14 * Math.sin(clamp((b - t - 6.5) / 0.7) * Math.PI), () => words(`${Math.round(at(DONE, p) * 100)}%`, 0, 0, { size: 60, weight: 700 }));
  }, show(b, AT.cycle + 1, AT.build - 0.7));
  burst(b, AT.cycle + 6.5, X + 480, s.y - 100, 240);
}
/** The code gets written, a person steers it, then it gets read. */
const CODE = [[[180, C.purple], [320, C.light]], [[90, C.gray], [260, C.yellow], [150, C.light]], [[90, C.gray], [420, C.light]], [[90, C.gray], [200, C.pink], [240, C.light]], [[140, C.purple]]] as const;
const BETTER = [[90, C.gray], [330, C.blue], [150, C.light], [180, C.yellow]] as const;
function code(b: number, s: Shape) {
  const type = (parts: readonly (readonly [number, string])[], y: number, p: number) => { let x = -440, left = clamp(p) * parts.reduce((n, q) => n + q[0], 0); for (const [w, color] of parts) { const now = clamp(left, 0, w); bar(x + now / 2, y, now, 24, 12, color); x += w + 18; left -= w; } };
  around(X, s.y, 1, () => {
    words("Add Apple Pay", -490, -232, { size: 40, align: "left" }); words("ENG-214", 490, -232, { size: 34, weight: 500, color: C.gray, align: "right" });
    CODE.forEach((parts, i) => {
      const y = -140 + i * 70, read = move(b, AT.review + i * 0.25, 0.5), gone = i === 1;
      around(0, y, 1, () => bar(0, 0, 1000 * (0.9 + 0.1 * read), 60, 14, gone ? "#E9593C40" : "#5EC27940"), read); words(gone ? "−" : "+", -474, y, { size: 34, color: gone ? C.red : C.green }, read);
      const typed = (b - AT.build - 4 - i * 0.75) / 0.75, wiped = 1 - (b - PRESS.send - 0.7) / 0.6;
      if (i === 3 && wiped < 0) type(BETTER, y, (b - PRESS.send - 1.4) / 1.4); else type(parts, y, i === 3 ? Math.min(typed, wiped) : typed);
    });
    const say = "Use the new button".slice(0, Math.floor(clamp((b - AT.steer - 1.2) * 6, 0, 18))), sent = move(b, PRESS.send + 0.1, 0.5, leave);
    around(0, 236 - sent * 60, 1, () => { bar(0, 0, 1000, 88, 44, C.white); words(say || "Reply to the agent", -456, 0, { size: 40, color: say ? C.ink : C.gray, align: "left" }); dot(452, 0, 34, say ? C.blue : "#D4D4D4"); line([[452, 14], [452, -14]], 6, C.white); line([[440, -3], [452, -15], [464, -3]], 6, C.white); }, move(b, AT.steer, 0.6) * (1 - sent));
    around(380, 236, move(b, AT.review + 1, 0.8, pop), () => { bar(0, 0, 240, 84, 42, C.green); words("Approve", 0, 0, { size: 38, color: C.ink }); });
  }, show(b, AT.build + 3.6, PRESS.approve + 0.2));
  around(1410, s.y - 140 + 210, move(b, PRESS.send + 0.6, 0.8, pop) * (1 - move(b, AT.review - 0.6, 0.4, leave)), () => agent(0, 0, 1 + 0.05 * Math.sin(b * Math.PI * 2)));
  around(X, Y, 1, () => { tick(-172, 0, 54, C.ink, move(b, PRESS.approve + 0.4, 0.6)); words("Approved", 40, 0, { size: 62, color: C.ink }); }, show(b, PRESS.approve + 0.3, AT.tools + 0.3));
  burst(b, PRESS.approve + 0.6, X, Y, 620);
}
/** The tools around it plug in one by one. The last is plugged in by hand. */
const TOOLS = [["Slack", 480, 300, C.pink, 2], ["GitHub", 1440, 300, C.light, 3], ["Figma", 480, 780, C.orange, 4], ["Sentry", 1440, 780, C.yellow, 6]] as const;
function tools(b: number) {
  if (b < AT.tools || b > AT.proof) return;
  TOOLS.forEach(([s, x, y, color, on], i) => {
    const from = AT.tools + on, held = i === 3, p = held ? move(b, PRESS.plug - 1.2, 1.2, glide) : 1, join = move(b, from, 0.6), px = mix(1750, x, p), py = mix(1190, y, p);
    if (join > 0) line([[X, Y], [mix(X, x, join), mix(Y, y, join)]], 8, color);
    for (let k = 0; k < 3; k++) { const q = (b - from - 0.8 + k / 3) % 1; if (b > from + 0.8) dot(mix(x, X, q), mix(y, Y, q), 13, C.white); }
    around(px, py, held ? 1 + 0.12 * Math.sin(clamp((b - from) / 0.6) * Math.PI) : move(b, from - 0.2, 0.9, pop), () => { bar(0, 0, 300, 124, 62, color); words(s, 0, 0, { size: 52, color: C.ink }); });
  });
}
const hub = (b: number) => status(X, Y, 78 * show(b, AT.tools + 0.8, AT.proof - 0.9), C.ink, C.green, 0.25 + 0.75 * clamp((b - AT.tools - 2) / 5));
/** The number people can check. */
function proof(b: number) {
  const seen = show(b, AT.proof - 0.2, AT.name + 0.4), n = Math.round((50000 * move(b, AT.proof, 2)) / 100) * 100;
  words(n.toLocaleString("en-US") + (b >= AT.proof + 2 ? "+" : ""), X, 480, { size: 330, weight: 700, color: C.ink }, seen); words("companies powered by Linear", X, 730, { size: 64, weight: 500, color: C.ink }, seen * move(b, AT.proof + 1, 0.6));
}
/** The name, then still. */
function name(b: number) {
  around(X, 480, move(b, AT.name + 1.4, 1.2, pop), () => words("Linear", 0, 0, { size: 340, weight: 700 }));
  words("Plan, build, and review software", X, 735, { size: 60, weight: 500 }, move(b, AT.name + 3, 0.7)); words("Unofficial example. Not made by Linear.", X, 985, { size: 36, weight: 500, color: C.gray }, move(b, AT.name + 4, 0.7));
}
