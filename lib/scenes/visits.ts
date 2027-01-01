import { balloon, bear, cat, deer, duck, eagle, finery, fox, gift, goat, heron, leaper, manta, meerkat, octopus, owl, rabbit, skyLamp, sleigh, toucan, yacht } from "./creatures";
import { at, clamp, cloud, dot, down, fade, glow, H, lerp, mix, oval, TAU, type Ctx, type G, type Part } from "./kit";
import type { M } from "./parts";
import { near as close, stage } from "./story";
import { wet as weather, world } from "../weather";

/** What happens by itself in a scene: something small often, something big now and then, and a change in the weather.
    Times are in seconds. Nothing here runs in calm mode. */
type Range = [number, number];
const FIRST: Record<string, Range> = { small: [7, 13], big: [20, 34], sky: [45, 80] }, GAP: Record<string, Range> = { small: [10, 20], big: [24, 42], sky: [60, 120] };
const within = ([a, b]: Range) => a + Math.random() * (b - a), ease = (x: number) => x * x * (3 - 2 * x);
/** One visit: `f` runs from 0 to 1, `dir` is where it is heading, `r` and `q` are its own two random numbers. */
type Visit = { age: number; life: number; f: number; dir: 1 | -1; r: number; q: number };
function comes(kind: "small" | "big", life: (c: Ctx) => number, draw: (c: Ctx, v: Visit) => void, when: (c: Ctx) => boolean = () => true) {
  let wait = within(FIRST[kind]), v: Visit | null = null;
  return (c: Ctx) => {
    if (c.still) return false;
    if (!v) { wait -= c.dt; if (wait > 0 || close(c.t, stage.story) || !when(c)) return false; v = { age: 0, life: life(c), f: 0, dir: Math.random() < 0.5 ? 1 : -1, r: Math.random(), q: Math.random() }; wait = within(GAP[kind]); }
    stage.visit = c.t; v.age += c.dt; v.f = v.age / v.life; if (v.f >= 1) { v = null; return false; }
    c.g.save(); draw(c, v); c.g.restore(); return true;
  };
}
const NONE: [number, number] = [0, 0];
/** Weather that gathers, stays and clears. The second number is what it leaves behind: a rainbow, or northern lights. */
function spell(len: Range, after: Range = [0, 0], when: (c: Ctx) => boolean = () => true) {
  let wait = within(FIRST.sky), t = -1, a = 0, b = 0;
  return (c: Ctx): [number, number] => {
    if (c.still) return NONE;
    if (t < 0) { wait -= c.dt; if (wait > 0 || close(c.t, stage.grace) || !when(c)) return NONE; t = 0; a = within(len); b = within(after); wait = within(GAP.sky); }
    t += c.dt; if (t > a + b) { t = -1; return NONE; } if (t < a) stage.sky = c.t; // a rare moment waits for a clear sky
    return [ease(clamp(t / 4) * clamp((a - t) / 4)), b ? ease(clamp((t - a + 3) / 5) * clamp((a + b - t) / 5)) : 0];
  };
}

/** A shower. With a city set, only real rain counts, and a rainbow may follow when it stops. Without one they come by chance. */
function shower(len: Range, after?: Range) {
  const own = spell(len, after); let was = 0, bow = -1;
  return (c: Ctx): [number, number] => {
    if (c.still) return NONE;
    const real = Math.max(c.rain ?? 0, 0), [a, b] = world.now ? NONE : own(c);
    if (after && was > 0.02 && real <= 0.02) bow = 0; was = real;
    if (bow >= 0 && (bow += c.dt) > 18) bow = -1;
    return [Math.max(a, real), Math.max(b, bow < 0 ? 0 : ease(clamp(bow / 5) * clamp((18 - bow) / 5)))];
  };
}

/** A walk from one side to the other with a stop on the way. `hold` seconds of standing, `at` how far along. The legs turn with the ground it covers. */
type Walk = { speed: number; hold: number; out: number; step: number };
const walkTime = (w: Walk) => (c: Ctx) => (c.w + w.out * 2) / (w.speed * (c.wide ? 1 : 0.75)) + w.hold;
function walk(c: Ctx, v: Visit, w: Walk, stop: number) {
  const far = c.w + w.out * 2, a = (stop * (v.life - w.hold)) / v.life, b = a + w.hold / v.life, p = v.f < a ? (v.f / a) * stop : v.f < b ? stop : stop + ((v.f - b) / (1 - b)) * (1 - stop), secs = (x: number) => Math.abs(v.f - x) * v.life;
  const rest = v.f > a && v.f < b ? clamp(Math.min(secs(a), secs(b)) / 0.6) : 0, go = 1 - rest;
  return { x: v.dir > 0 ? c.L - w.out + p * far : c.R + w.out - p * far, go, gait: (p * far) / w.step, rest };
}
const stand = (c: Ctx, x: number, y: number, k: number, dir: number, draw: (g: G) => void, wide = 22, dark = "rgba(20,24,50,.24)") => { const { g } = c; g.save(); g.translate(x, y); g.fillStyle = dark; oval(g, 2, 0.5, wide * k, 2.6 * k); g.scale(dir * k, k); draw(g); g.restore(); };
/** A place with room, between two of your habits. */
export const gapAt = (c: Ctx, r: number) => { const s = c.spots; if (s.length < 2) return at(c, s.length ? (r < 0.5 ? 0.25 : 0.75) : 0.3 + r * 0.4); const i = Math.min(s.length - 2, Math.floor(r * (s.length - 1))); return (s[i].x + s[i + 1].x) / 2; };
const soft = (c: Ctx, x: number, y: number, w: number, h: number, color: string, a: number) => { const g = c.g; g.save(); g.translate(x, y); g.scale(w / h, 1); glow(g, 0, 0, h, color, a); g.restore(); };
const frac = (x: number) => x - Math.floor(x), noise = (i: number, k = 1) => frac(Math.sin(i * 12.9898 * k + k * 4.1) * 43758.5453);

export function rain(c: Ctx, a: number, color: string, n = 120, lean = 0.13, from = c.T) { if (a < 0.01) return; weather.at = performance.now(); const { g, t } = c; g.strokeStyle = color; g.globalAlpha = a; g.lineWidth = 0.9; g.lineCap = "round"; g.beginPath(); for (let i = 0; i < n; i++) { const k = 0.7 + noise(i) * 0.6, y = from - 20 + ((noise(i, 2) * 400 + t * 360 * k) % (H - from + 40)), x = at(c, noise(i, 3) * 1.1) - (y - 190) * lean; g.moveTo(x, y); g.lineTo(x - lean * 15 * k, y + 14 * k); } g.stroke(); g.globalAlpha = 1; }
export function dimples(c: Ctx, a: number, y0: number, y1: number, n: number, color: string, flat = 0.3, x0 = c.L, w = c.w) { if (a < 0.01) return; const { g, t } = c; g.strokeStyle = color; g.lineWidth = 0.9; for (let i = 0; i < n; i++) { const s = t * 1.2 + i * 0.37, f = s % 1, j = Math.floor(s), k = 2 + f * 9; g.globalAlpha = a * (1 - f); g.beginPath(); g.ellipse(x0 + noise(i * 31 + j, 1) * w, y0 + noise(i * 17 + j, 2) * (y1 - y0), k, k * flat, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
const BOW = ["#ff7a7a", "#ffb35c", "#ffe873", "#86e29a", "#78b8ff", "#b794f6"];
function rainbow(c: Ctx, a: number, x: number, y: number, r: number, w: number) { if (a < 0.01) return; const { g } = c; g.save(); g.lineWidth = w + 0.6; BOW.forEach((k, i) => { const v = g.createLinearGradient(0, y - r, 0, y); v.addColorStop(0, fade(k, a)); v.addColorStop(0.6, fade(k, a * 0.7)); v.addColorStop(1, fade(k, 0)); g.strokeStyle = v; g.beginPath(); g.arc(x, y, r - i * w, Math.PI, 0); g.stroke(); }); g.restore(); }
export const gloom = (c: Ctx, a: number, color: string, to: number) => { if (a < 0.01) return; const { g, t } = c; g.fillStyle = down(g, c.T, to, [fade(color, 0.5 * a), fade(color, 0.22 * a), fade(color, 0)]); g.fillRect(c.L, c.T, c.w, to - c.T); for (let i = 0; i < 8; i++) soft(c, at(c, ((i * 0.618 + t * 0.005) % 1.3) - 0.15), c.T + 8 + ((i * 29) % 44), 170, 34, "#c3cde0", 0.5 * a); };

/** Meadow. `hill` is the line of the front hill; everything but the rabbit goes behind the flowers. */
export function inMeadow(hill: (x: number) => number) {
  const W: Walk = { speed: 34, hold: 7, out: 50, step: 7 }, cap = (x: number) => hill(clamp(x, 0, 1000));
  const big = comes("big", walkTime(W), (c, v) => { const k = c.wide ? 0.98 : 0.7, w = walk(c, v, W, 0.38 + v.r * 0.24), m = look(c.part); const one = (x: number, s: number, kind: "stag" | "doe" | "fawn", ph: number) => stand(c, x, cap(x) + 13, k * s, v.dir, (g) => deer(g, w.gait / s + ph, w.go, kind === "stag" ? 0 : ease(w.rest), c.t + ph, m, kind), 21); one(w.x - v.dir * 50 * k, 0.62, "fawn", 2); one(w.x, 1, v.q < 0.5 ? "stag" : "doe", 0); });
  const look = (p: Part): M => (x) => (p === "night" ? mix(x, "#1f2a5a", 0.5) : p === "evening" ? mix(x, "#7a3f6a", 0.22) : x);
  const small = comes("small", (c) => (c.w + 80) / 52 + 5, (c, v) => { // hops, stops to look round, hops on
    const far = c.w + 80, a = 0.3 + v.r * 0.3, hold = 5 / v.life, p = v.f < a ? v.f : v.f < a + hold ? a : v.f - hold, d = (p / (1 - hold)) * far, n = d / 34, h = frac(n), busy = v.f < a || v.f > a + hold, up = busy ? Math.sin(clamp(h / 0.75) * Math.PI) : 0, x = v.dir > 0 ? c.L - 40 + (Math.floor(n) + clamp(h / 0.75)) * 34 : c.R + 40 - (Math.floor(n) + clamp(h / 0.75)) * 34, y = cap(x) + 30;
    const k = c.wide ? 0.92 : 0.76; c.g.fillStyle = "rgba(20,50,40,.2)"; oval(c.g, x, y + 0.5, 12 * k, 2); stand(c, x, y - up * 13 * k, k, v.dir, (g) => rabbit(g, up, c.t, look(c.part)), 0);
  });
  const sky = shower([16, 24], [14, 20]); let wet: [number, number] = NONE;
  return {
    behind(c: Ctx) { wet = sky(c); gloom(c, wet[0] * (c.part === "night" ? 0.5 : 1), c.part === "night" ? "#141a40" : "#5f6f92", 250); if (c.part !== "night") { c.g.save(); c.g.beginPath(); c.g.moveTo(c.L, 0); for (let x = c.L; x <= c.R + 8; x += 8) c.g.lineTo(x, cap(x)); c.g.lineTo(c.R, 0); c.g.clip(); rainbow(c, wet[1] * 0.62, at(c, c.wide ? 0.6 : 0.55), 268, c.wide ? 190 : 118, c.wide ? 6 : 4); c.g.restore(); } return big(c) || wet[0] > 0.001 || wet[1] > 0.001; },
    among: small,
    front(c: Ctx) { rain(c, wet[0] * 0.6, c.part === "night" ? "#b9c6ee" : "#eef5ff", c.wide ? 130 : 60); },
  };
}

export function inReef() {
  const big = comes("big", (c) => (c.w + 320) / 46, (c, v) => { const k = c.wide ? 1.08 : 0.66, x = v.dir > 0 ? c.L - 130 + v.f * (c.w + 320) : c.R + 130 - v.f * (c.w + 320), y = Math.max(c.low + 58, 152) + Math.sin(v.age * 0.5 + v.r * 6) * 14, night = c.part === "night", m: M = (s) => mix(s, night ? "#0b1f4a" : "#1c6ea6", night ? 0.35 : 0.14), { g } = c; g.fillStyle = "rgba(10,30,70,.2)"; oval(g, x - v.dir * 30, 342, 78 * k, 8 * k); g.translate(x, y); g.scale(v.dir * k, k); g.rotate(Math.cos(v.age * 0.5 + v.r * 6) * 0.09); manta(g, c.t, m); });
  const small = comes("small", (c) => (c.w + 120) / 44, (c, v) => { // it swims in pushes, head first
    const beats = v.life / 1.7, b = v.f * beats, i = Math.floor(b), e = frac(b), p = (i + 1 - (1 - e) ** 2.4) / beats, push = Math.sin(clamp(e * 1.7) * Math.PI), x = v.dir > 0 ? c.L - 60 + p * (c.w + 120) : c.R + 60 - p * (c.w + 120), y = 268 + v.r * 22 + Math.sin(p * 9 + v.q * 6) * 15, k = (c.wide ? 0.72 : 0.56) * (1 + push * 0.04), { g } = c, dim = c.part === "night" ? 0.4 : c.part === "evening" ? 0.18 : 0;
    g.translate(x, y); g.scale(k, k); g.rotate(v.dir * (0.5 + push * 0.45)); octopus(g, c.t, push, (s) => mix(s, "#0c2658", dim));
  });
  const sky = spell([18, 26]);
  return { back(c: Ctx) { big(c); small(c); }, front(c: Ctx) {
    const [a] = sky(c); if (a < 0.01) return; const { g, t } = c, dark = c.part === "night" || c.part === "evening";
    if (dark) { g.save(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < (c.wide ? 110 : 54); i++) { const u = noise(i), v = noise(i, 2), x = at(c, frac(u + t * 0.006)) + Math.sin(t * 0.5 + i) * 12, y = Math.max(c.low, 110) + v * 215 + Math.sin(u * 14 + t * 0.9) * 13, b = a * (0.25 + 0.75 * Math.sin(t * 1.3 + u * 9 + i * 0.1) ** 2), near = clamp(1 - Math.hypot(x - c.mouse.x, y - c.mouse.y) / 70) * c.mouse.push; glow(g, x, y, 5 + noise(i, 3) * 7 + near * 10, i % 3 ? "#58f0e0" : "#7fb0ff", b * 0.9 + near); g.fillStyle = `rgba(225,255,252,${b})`; dot(g, x, y, 0.9); } g.restore(); } // the sea lights up
    else for (let i = 0; i < (c.wide ? 90 : 44); i++) { const col = Math.floor(i / 15), r = 1.1 + noise(i, 2) * 2.7, f = frac(noise(i) + t * (0.09 + r * 0.02)), x = at(c, 0.16 + ((col * 0.137 + 0.06) % 0.74)) + (noise(i, 3) - 0.5) * 34 + Math.sin(t * 2 + i) * 4, y = 346 - f * (346 - c.T - 14); g.strokeStyle = `rgba(255,255,255,${0.75 * a * Math.min(1, f * 8, (1 - f) * 5)})`; g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.fillStyle = `rgba(255,255,255,${0.6 * a * (1 - f)})`; dot(g, x - r * 0.35, y - r * 0.35, r * 0.28); } // bubbles rise from the sand
  } };
}

export function inKoi() {
  const small = comes("small", (c) => (c.w + 220) / 30, (c, v) => { const { g, t } = c, k = c.wide ? 0.86 : 0.66, y0 = c.wide ? 196 + v.r * 44 : c.low + 62 + v.r * 20, m = water(c); for (let i = 4; i >= 0; i--) { const back = i ? 24 + i * 19 : 0, d = v.f * (c.w + 220) - back * k, x = v.dir > 0 ? c.L - 40 + d : c.R + 40 - d, y = y0 + Math.sin(d * 0.018 + v.q * 6) * 9 + Math.sin(t * 2 + i) * 0.7, s = k * (i ? 0.62 : 1); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1.1; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(x + v.dir * 16 * s, y + 2); g.quadraticCurveTo(x - v.dir * 12 * s, y + 3 + e * 5 * s, x - v.dir * 46 * s, y + 3 + e * 13 * s); g.stroke(); } g.fillStyle = "rgba(8,50,70,.25)"; oval(g, x, y + 5 * s, 20 * s, 4 * s); g.save(); g.translate(x, y); g.scale(v.dir * s, s); duck(g, t + i * 0.7, m, i > 0); g.restore(); } });
  const water = (c: Ctx): M => (x) => mix(x, "#12305a", c.part === "night" ? 0.42 : c.part === "evening" ? 0.18 : 0);
  let home = 0; const big = comes("big", () => 21, (c, v) => { // it glides in, fishes for a while and flies off
    if (v.age <= c.dt * 1.5) home = gapAt(c, v.r); const { g, t } = c, k = c.wide ? 1.02 : 0.78, y0 = c.wide ? 292 : Math.max(292, c.low + 120), a = clamp(v.age / 3.6), b = clamp((v.life - v.age) / 3.6), air = Math.max(1 - a, 1 - b), lift = ease(air), far = c.w * 0.62 + 60, x = home + (a < 1 ? -v.dir * lift * far : v.dir * lift * far), y = y0 - lift * (y0 - c.T + 20), e = v.age - 4.4, dip = air > 0 ? 0 : clamp(Math.sin((e / 3.1) * Math.PI) * 4 - 2.7) * (Math.floor(e / 3.1) % 2 ? 0 : 1);
    if (air < 0.25) { const q = 1 - air * 4; g.strokeStyle = `rgba(255,255,255,${0.5 * q})`; g.lineWidth = 1; for (let i = 0; i < 2; i++) { const f = frac(t * 0.4 + i / 2); g.globalAlpha = q * (1 - f); g.beginPath(); g.ellipse(x, y0, 6 + f * 24, 2 + f * 8, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; g.fillStyle = `rgba(8,50,70,${0.24 * q})`; oval(g, x + 6, y0 + 4, 20 * k, 5 * k); } else { g.fillStyle = "rgba(8,50,70,.14)"; oval(g, x + 14, y + 74, 26 * k, 6 * k); }
    g.translate(x, y); g.scale(v.dir * k, k); heron(g, t, clamp(air * 5), dip, water(c));
  });
  const sky = shower([18, 28]); let wet = 0;
  return { back(c: Ctx) { wet = sky(c)[0]; if (wet > 0.01) { c.g.fillStyle = fade("#1f4a68", 0.2 * wet); c.g.fillRect(c.L, c.T, c.w, H - c.T); } dimples(c, wet * 0.8, Math.max(c.T, 20), H - 8, c.wide ? 46 : 22, "#ffffff", 0.62); big(c); }, mid: small, front(c: Ctx) { rain(c, wet * 0.5, "#f2fbff", c.wide ? 100 : 46, 0.1); } };
}

const PRESENTS = [["#d8475a", "#4f9a6e"], ["#4f8fc4", "#ffd166"], ["#a874c9", "#ff8f7a"], ["#4f9a6e", "#e2574c"], ["#ffb14a", "#5b8def"]];
export function inVillage() {
  let near = 0, santa = false;
  const big = comes("big", (c) => (c.w + 620) / 74, (c, v) => { const { g, t } = c, k = c.wide ? 0.92 : 0.6, x = v.dir > 0 ? c.L - 190 + v.f * (c.w + 620) : c.R + 190 - v.f * (c.w + 620), top = c.wide ? 158 : c.low + 62, path = (q: number) => top + Math.sin(q * 0.011 + v.r * 6) * 11 - Math.sin(clamp((q - c.L) / c.w) * Math.PI) * 10, m: M = (s) => (c.part === "night" ? mix(s, "#16305a", 0.2) : s);
    for (let i = 0; i < 26; i++) { const f = frac(t * 0.6 + i / 26), X = x - v.dir * (44 + f * 120) * k; glow(g, X, path(X) - 12 + Math.sin(i * 9) * 9 + f * 14, 5, "#ffe7a8", (1 - f) * 0.95); }
    for (let i = 0; i < 5; i++) { const spot = at(c, 0.14 + i * 0.17 + noise(i, v.r + 2) * 0.05), when = ((v.dir > 0 ? spot - c.L : c.R - spot) + 190) / 74, age = v.age - when; if (age < 0) continue; const y = path(spot) + 6 + age * 24, a = clamp((322 - y) / 14); if (a <= 0) continue; g.save(); g.globalAlpha = a * clamp(age * 3); g.translate(spot + Math.sin(age * 1.1 + i) * 9, y); g.scale(k * 0.84, k * 0.84); gift(g, t + i, m, PRESENTS[i][0], PRESENTS[i][1]); g.restore(); }
    g.translate(x, path(x)); g.scale(v.dir * k, k); g.rotate(-Math.cos(x * 0.011 + v.r * 6) * 0.06 * v.dir * -1); sleigh(g, t, m); });
  const W: Walk = { speed: 62, hold: 4.5, out: 40, step: 5.5 }, small = comes("small", walkTime(W), (c, v) => { const w = walk(c, v, W, 0.3 + v.r * 0.4), k = c.wide ? 0.78 : 0.64, hop = Math.abs(Math.sin(w.gait)) * 1.6 * w.go; stand(c, w.x, 366, k, v.dir, (g) => { g.translate(0, -hop); fox(g, w.gait, w.go, c.t, (s) => mix(s, "#1a2750", c.part === "night" ? 0.3 : c.part === "evening" ? 0.14 : 0)); }, 17, "rgba(50,70,120,.24)"); });
  const sky = spell([18, 26], [18, 26]); let storm: [number, number] = NONE;
  return { far: () => 1 - near, back(c: Ctx) { storm = sky(c); near = clamp(near + (santa ? 1 : -1) * c.dt * 1.2); const a = storm[1] * (c.part === "night" ? 1 : c.part === "evening" ? 0.55 : 0); if (a > 0.01) { const { g, t } = c, base = 196; g.save(); g.beginPath(); g.rect(c.L, c.T, c.w, base - c.T + 20); g.clip(); g.globalCompositeOperation = "lighter"; const tall = base - c.T, px = g.getTransform().a, step = Math.max(1, Math.round(4 * px)) / px; // whole pixels, so the columns meet without a seam
       for (let b = 0; b < 2; b++) { const v = g.createLinearGradient(0, base, 0, base - tall); [["#59f2b0", 0], ["#4de0b4", 0.5], ["#5c9cff", 0.24], [b ? "#c77bff" : "#8a7bff", 0]].forEach(([k, o], i) => v.addColorStop([0, 0.16, 0.6, 1][i], fade(k as string, o as number))); g.fillStyle = v; for (let x = c.L; x < c.R; x += step) { const u = (x - c.L) / 1000, y = Math.sin(u * 5 + t * 0.17 + b * 2) * 20 + Math.sin(u * 12 - t * 0.24 + b) * 8 - b * 16, s = 0.5 + 0.5 * Math.sin(u * 6 - t * 0.22 + b * 2.4); g.globalAlpha = a * (0.25 + 0.6 * s) * (0.8 + 0.2 * Math.sin(u * 60 + t)); g.save(); g.translate(0, y); g.fillRect(x, c.T - 30, step, tall + 30); g.restore(); } } g.restore(); } },
    sky(c: Ctx) { santa = big(c); }, among: small,
    front(c: Ctx) { const a = Math.max(storm[0], c.rain ?? 0, c.snow ?? 0); if (a < 0.01) return; const { g, t } = c; g.fillStyle = fade(c.part === "night" ? "#9fb6d8" : "#ffffff", 0.17 * a); g.fillRect(c.L, c.T, c.w, H - c.T); g.fillStyle = "#fff"; for (let i = 0; i < (c.wide ? 190 : 90); i++) { const k = 0.6 + noise(i) * 1.3, y = c.T - 8 + ((noise(i, 2) * 400 + t * 74 * k) % (H - c.T + 16)), x = c.L + ((((noise(i, 3) * c.w - t * 46 * k + Math.sin(t + i) * 9) % c.w) + c.w) % c.w); g.globalAlpha = a * (0.5 + 0.45 * noise(i, 4)); dot(g, x, y, k * 1.45); } g.globalAlpha = 1; } };
}

const LEDGE = [[-0.64, 0.87], [-0.56, 0.72], [-0.5, 0.62], [-0.42, 0.565], [-0.36, 0.52], [-0.29, 0.43], [-0.22, 0.34]];
export function inPeaks() {
  type Top = { x: number; y: number; w: number; h: number }; let hill: Top = { x: 0, y: 0, w: 1, h: 1 }, tone: M = (x) => x;
  const small = comes("small", () => 19, (c, v) => { const n = LEDGE.length - 1, P = (i: number) => [hill.x + LEDGE[i][0] * hill.w, hill.y + LEDGE[i][1] * hill.h + 4], s = v.age / 1.15, turn = 9.4, up = v.age < turn, i = up ? clamp(Math.floor(s), 0, n) : clamp(n - Math.floor((v.age - turn) / 1.15), 0, n), j = clamp(i + (up ? 1 : -1), 0, n), e = clamp((frac(up ? s : (v.age - turn) / 1.15) - 0.45) / 0.55), [x, y] = P(i), [X, Y] = P(j), moving = i !== j ? e : 0, k = c.wide ? 0.66 : 0.52, { g } = c;
    g.globalAlpha = clamp(v.age / 0.8) * clamp((v.life - v.age) / 1.2); g.translate(lerp(x, X, moving), lerp(y, Y, moving) - Math.sin(moving * Math.PI) * 15 * k); g.scale((up ? 1 : -1) * k, k); g.rotate(-Math.cos(moving * Math.PI) * 0.3 * (moving > 0 && moving < 1 ? 1 : 0)); goat(g, moving * 5, moving > 0 && moving < 1 ? 1.3 : 0, c.t, tone); });
  const big = comes("big", () => 30, (c, v) => { const { g, t } = c, a = v.age * 0.42 * v.dir + v.r * 6, out = Math.max(0, 1 - v.age / 6, 1 - (v.life - v.age) / 6), R = (c.wide ? 176 : 104) + ease(out) * (c.wide ? 460 : 260), cx = hill.x + (c.wide ? 20 : 6), cy = Math.max(hill.y + 92, c.low + 42), x = cx + Math.cos(a) * R + ease(out) * c.w * 0.4, y = cy + Math.sin(a) * 34 - ease(out) * 46, vx = -Math.sin(a) * v.dir, near = 0.5 + 0.5 * Math.sin(a), k = (c.wide ? 0.72 : 0.52) * (0.78 + near * 0.34), e = Math.sign(vx || 1) * Math.max(0.42, clamp(Math.abs(vx) * 1.7));
    g.translate(x, y); g.scale(e * k, k); g.rotate(-0.1 + Math.cos(a) * 0.12); eagle(g, t, clamp(Math.sin(v.age * 0.7) * 3 - 1.6) + out * 0.5 > 0.5 ? 1 : clamp(Math.sin(v.age * 0.7) * 3 - 1.6), tone); });
  const sky = spell([20, 30]);
  return { back(c: Ctx, top: Top, m: M) { hill = top; tone = m; small(c); big(c); }, mid(c: Ctx) { const [a] = sky(c); if (a < 0.01) return; const { t } = c, col = c.part === "night" ? "#9fb0e6" : c.part === "evening" ? "#ffd9d6" : "#ffffff"; for (let i = 0; i < 11; i++) soft(c, at(c, frac(i * 0.381 + t * (0.008 + (i % 3) * 0.003)) * 1.5 - 0.25), 244 + ((i * 37) % 64), (250 + (i % 4) * 46) * (c.wide ? 1 : 0.5), (46 + (i % 3) * 15) * (c.wide ? 1 : 0.8), col, a * (c.wide ? 0.95 : 0.7)); } };
}

export function inFuji() {
  let drops: { x: number; y: number; vx: number; vy: number; age: number; sea: number }[] = [], rings: { x: number; y: number; age: number }[] = [], wet: number[] = [];
  const splash = (x: number, y: number) => { rings.push({ x, y, age: 0 }); for (let i = 0; i < 11; i++) drops.push({ x, y, vx: (Math.random() - 0.5) * 34, vy: -22 - Math.random() * 34, age: 0, sea: y + 2 }); };
  const small = comes("small", () => 4.2, (c, v) => { const { g, t } = c, n = 2 + Math.round(v.q); if (v.age <= c.dt * 1.5) wet = [0, 0, 0]; for (let i = 0; i < n; i++) { const f = (v.age - i * 0.62) / 1.05; if (f < 0 || f > 1.02) continue; const x0 = at(c, (c.wide ? 0.445 : 0.55) + v.r * (c.wide ? 0.1 : 0.05)) + (i - 1) * 26 * v.dir, y = 292 + (i % 2) * 7, x = x0 + v.dir * (f - 0.5) * 42, k = c.wide ? 0.82 : 0.66; if (!wet[i]) { wet[i] = 1; splash(x0 - v.dir * 18, y); } if (wet[i] === 1 && f > 0.86) { wet[i] = 2; splash(x0 + v.dir * 20, y); } if (f > 1) continue; g.save(); g.beginPath(); g.rect(c.L, 0, c.w, y); g.clip(); g.translate(x, y + 8 - Math.sin(f * Math.PI) * 31); g.scale(v.dir * k, k); g.rotate(-1 + f * 2); leaper(g, t, tone); g.restore(); } });
  const water = (c: Ctx) => { const { g, dt } = c; for (const r of rings) { r.age += dt; const f = r.age / 1.8; g.strokeStyle = `rgba(255,255,255,${0.65 * clamp(1 - f)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(r.x, r.y + 1, 3 + f * 21, 1 + f * 4.5, 0, 0, TAU); g.stroke(); } rings = rings.filter((r) => r.age < 1.8); g.fillStyle = "#ffffff"; for (const d of drops) { d.age += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 120 * dt; dot(g, d.x, d.y, 0.95); } drops = drops.filter((d) => d.age < 1.4 && (d.vy < 0 || d.y < d.sea)); };
  let tone: M = (x) => x; const big = comes("big", (c) => (c.w + 90) / 25, (c, v) => { const { g, t } = c, k = c.wide ? 0.78 : 0.56, x = v.dir > 0 ? c.L - 45 + v.f * (c.w + 90) : c.R + 45 - v.f * (c.w + 90), y = c.wide ? 269 : 268, lit = c.part === "night" ? 1 : c.part === "evening" ? 0.7 : 0; g.save(); g.translate(x, y + 8 * k); g.scale(v.dir * k, -k * 0.5); g.globalAlpha = 0.2; yacht(g, t, tone, 0); g.restore(); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x - v.dir * 24 * k, y + 3); g.lineTo(x - v.dir * 62 * k, y + 5); g.moveTo(x - v.dir * 20 * k, y + 5); g.lineTo(x - v.dir * 46 * k, y + 8); g.stroke(); g.translate(x, y + Math.sin(t * 1.2) * 0.6); g.scale(v.dir * k, k); yacht(g, t, tone, lit); });
  const sky = spell([14, 20]);
  return { lake(c: Ctx, m: M) { tone = m; big(c); water(c); small(c); }, front(c: Ctx) { const [a] = sky(c); if (a < 0.01) return; const { g, t } = c; for (let i = 0; i < (c.wide ? 130 : 60); i++) { const k = 0.7 + noise(i) * 0.7, f = frac(noise(i, 2) + t * 0.15 * k), x = c.L - 20 + f * (c.w + 40), y = 130 + noise(i, 3) * 235 + Math.sin(f * 9 + i) * 24 * k - Math.sin(t * 0.9 + f * 4) * 10; if (y < c.low + 4 && x < at(c, c.wide ? 0.5 : 1)) continue; g.save(); g.globalAlpha = a * Math.min(1, f * 10, (1 - f) * 10) * 0.95; g.translate(x, y); g.rotate(t * 3 * k + i); g.fillStyle = tone(i % 3 ? "#ffc1d4" : i % 2 ? "#ff9dbc" : "#fff0f5"); g.beginPath(); g.ellipse(0, 0, 3.3 * k, 1.8 * k * (0.4 + 0.6 * Math.abs(Math.sin(t * 2.5 + i))), 0, 0, TAU); g.fill(); g.restore(); } } };
}

export function inDesert(front: (x: number) => number) {
  const big = comes("big", (c) => (c.w + 130) / 27, (c, v) => { const { g, t } = c, k = c.wide ? 1.05 : 0.74, x = v.dir > 0 ? c.L - 65 + v.f * (c.w + 130) : c.R + 65 - v.f * (c.w + 130), y = (c.wide ? Math.max(c.low + 104, 204) : c.low + 84) + Math.sin(v.age * 0.33 + v.r * 6) * 11, burn = clamp(Math.sin(v.age * 0.8) * 4 - 2.4), dark = c.part === "night" ? 1 : c.part === "evening" ? 0.5 : 0.1; g.translate(x, y); g.scale(k, k); g.rotate(Math.sin(v.age * 0.6) * 0.025); balloon(g, t, tone, burn * (0.3 + dark * 0.7) + dark * 0.35, v.q < 0.5 ? undefined : ["#7b4fb5", "#ffb45e", "#e2574c"]); });
  const W: Walk = { speed: 58, hold: 5, out: 40, step: 5 }; let tone: M = (x) => x; const small = comes("small", walkTime(W), (c, v) => { const w = walk(c, v, W, 0.25 + v.r * 0.5), hop = Math.abs(Math.sin(w.gait)) * 1.8 * w.go; stand(c, w.x, front(w.x) + 12, c.wide ? 0.72 : 0.6, v.dir, (g) => { g.translate(0, -hop); fox(g, w.gait, w.go, c.t, tone, true); }, 16); });
  const sky = spell([15, 24]); let a = 0; const shots = (c: Ctx) => { const { g, t } = c; for (let i = 0; i < 6; i++) { const s = t * 0.42 + i * 0.167, f = frac(s) * 1.7, j = Math.floor(s) * 7 + i; if (f > 1) continue; const x = at(c, 0.3 + noise(j) * 0.72) - f * 170, y = c.T + 6 + noise(j, 2) * 84 + f * 62, v = g.createLinearGradient(x, y, x + 60, y - 22), b = a * Math.sin(f * Math.PI); if (x < at(c, c.wide ? 0.42 : 0)) continue; v.addColorStop(0, `rgba(255,255,255,${b})`); v.addColorStop(1, "rgba(180,200,255,0)"); g.strokeStyle = v; g.lineWidth = 1.5; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60, y - 22); g.stroke(); glow(g, x, y, 7, "#ffffff", b); } };
  const dusty = (c: Ctx, n: number, k: number) => { const { g, t } = c, col = c.part === "evening" ? "#e08a5c" : "#eebd7c"; for (let i = 0; i < n; i++) soft(c, at(c, frac(i * 0.381 + t * (0.05 + (i % 3) * 0.018)) * 1.5 - 0.25), 196 + ((i * 41) % 130), 190 + (i % 4) * 40, 40 + (i % 3) * 16, col, a * k); g.lineCap = "round"; for (let i = 0; i < n * 7; i++) { const f = frac(noise(i) + t * (0.34 + noise(i, 2) * 0.3)), x = c.L - 60 + f * (c.w + 120), y = 190 + noise(i, 3) * 185 + Math.sin(f * 8 + i) * 7; g.strokeStyle = `rgba(255,238,205,${a * 0.5 * Math.sin(f * Math.PI)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 15 - noise(i, 4) * 22, y + 1.5); g.stroke(); } };
  return { far(c: Ctx, m: M) { tone = m; a = sky(c)[0]; if (a > 0.01 && c.part === "night") shots(c); big(c); }, mid(c: Ctx) { if (a > 0.01 && c.part !== "night") { c.g.fillStyle = down(c.g, c.T, H, [fade("#e0a468", 0.06 * a), fade("#e8b070", 0.42 * a), fade("#e0a468", 0.3 * a)]); c.g.fillRect(c.L, c.T, c.w, H - c.T); dusty(c, c.wide ? 14 : 8, 0.6); } small(c); }, front(c: Ctx) { if (a > 0.01 && c.part !== "night") dusty(c, 4, 0.14); } };
}

export function inFestival(elephant: (g: G, x: number, y: number, s: number, gait: number, up: number, t: number, m: M) => void) {
  const small = comes("small", () => 21, (c, v) => { const { g, t } = c, roof = c.wide ? c.T + 24 : c.low + 14; for (let i = 0; i < (c.wide ? 7 : 4); i++) { const age = v.age - i * 0.9; if (age < 0) continue; const u = c.wide ? 0.46 + noise(i, v.r + 1.5) * 0.5 : 0.1 + noise(i, v.r + 1.5) * 0.8, y = 238 - age * (11 + noise(i, 2) * 4), x = at(c, u) + Math.sin(age * 0.5 + i) * 10 + age * 2.2 * v.dir, a = clamp(age / 1.2) * clamp((y - roof) / 34) * clamp((v.life - v.age) / 2); if (a < 0.01) continue; g.save(); g.translate(x, y); const s = (c.wide ? 0.95 : 0.74) * (1.08 - clamp(age / 24) * 0.45); g.scale(s, s); skyLamp(g, t + i * 2, a); g.restore(); } });
  const big = comes("big", (c) => (c.w + 420) / 33, (c, v) => { const { g, t } = c, k = c.wide ? 0.72 : 0.54, lit = c.part === "night" ? 1 : c.part === "evening" ? 0.8 : 0, y = 259, d = v.f * (c.w + 420), X = (o: number) => (v.dir > 0 ? c.L - 50 + d - o * k : c.R + 50 - d + o * k); const man = (o: number, col: string, flag: string) => { const x = X(o), step = Math.abs(Math.sin(d * 0.22 + o)) * 1.2; g.save(); g.translate(x, y - step); g.scale(v.dir * k, k); g.strokeStyle = tone("#7a4a3a"); g.lineWidth = 1.8; g.beginPath(); g.moveTo(6, -8); g.lineTo(6, -48); g.stroke(); const w = Math.sin(t * 4 + o) * 2; g.fillStyle = tone(flag); g.beginPath(); g.moveTo(6, -48); g.quadraticCurveTo(-5, -47 + w, -16, -42 + w); g.quadraticCurveTo(-5, -37 + w, 6, -34); g.fill(); g.fillStyle = tone(col); g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-5, -21, 0, -21); g.quadraticCurveTo(5, -21, 6, 0); g.fill(); g.fillStyle = tone("#8a5640"); dot(g, 0, -25, 4.3); g.fillStyle = tone(flag); g.beginPath(); g.arc(0, -26, 4.6, Math.PI, 0); g.fill(); g.restore(); };
    for (const [o, col, flag] of [[0, "#fff0da", "#ff8a3c"], [320, "#f6dcb4", "#e8484e"]] as [number, string, string][]) man(o, col, flag); ["#c8304e", "#2f7f9a", "#7b3fa8"].forEach((cloth, i) => { const s = k * [1, 0.94, 0.72][i], x = X(74 + i * 96), gait = d / (9 * s) * 0.55 + i * 1.3, { g } = c; g.fillStyle = "rgba(40,16,40,.28)"; oval(g, x, y + 0.5, 40 * s, 3.4 * s); g.save(); g.translate(x, y); g.scale(v.dir, 1); elephant(g, 0, 0, s, gait, Math.max(0, Math.sin(t * 0.5 + i * 2)) ** 4 * 0.7, t + i, tone); g.scale(s, s); finery(g, gait, t + i, tone, cloth, lit); g.restore(); }); });
  const sky = spell([11, 15]); let tone: M = (x) => x, next = 0, petal = 0;
  return { steps(c: Ctx, m: M, send: (c: Ctx, x: number, y: number) => void) { tone = c.part === "night" ? (x) => mix(x, "#2a2266", 0.2) : m; const [a] = sky(c); small(c); big(c); petal = a; if (a > 0.3 && (c.part === "night" || c.part === "evening")) { next -= c.dt; if (next < 0) { next = 0.3 + Math.random() * 0.34; send(c, at(c, (c.wide ? 0.42 : 0.1) + Math.random() * (c.wide ? 0.54 : 0.8)), (c.wide ? c.T + 40 : c.low + 32) + Math.random() * 80); } } },
    front(c: Ctx) { if (petal < 0.01 || c.part === "night" || c.part === "evening") return; const { g, t } = c; for (let i = 0; i < (c.wide ? 120 : 54); i++) { const k = 0.7 + noise(i) * 0.7, f = frac(noise(i, 2) + t * 0.07 * k), y = c.T - 8 + f * (H - c.T + 16), x = at(c, noise(i, 3)) + Math.sin(t * 0.9 + i) * 16; g.save(); g.globalAlpha = petal * 0.95; g.translate(x, y); g.rotate(t * 1.6 * k + i); g.fillStyle = tone(["#ff9a2e", "#ffc23a", "#ff6f8a", "#ff7a3c"][i % 4]); g.beginPath(); g.ellipse(0, 0, 3.4 * k, 1.9 * k * (0.35 + 0.65 * Math.abs(Math.sin(t * 2 + i))), 0, 0, TAU); g.fill(); g.restore(); } } };
}

export function inTrees(ground: (x: number) => number) {
  const W: Walk = { speed: 31, hold: 6, out: 80, step: 10 }; let tone: M = (x) => x, perch: number[] = [0, 0], sat = false, seat = Math.random();
  const big = comes("big", walkTime(W), (c, v) => { const k = c.wide ? 0.82 : 0.6, w = walk(c, v, W, 0.35 + v.r * 0.3), y = (x: number) => ground(x) + 14, cx = w.x - v.dir * 64 * k, skip = Math.abs(Math.sin(w.gait * 1.5)) * 2.4 * w.go; stand(c, w.x, y(w.x), k, v.dir, (g) => bear(g, w.gait, w.go, c.t, tone), 34); stand(c, cx, y(cx) + 2, k * 0.5, v.dir, (g) => { g.translate(0, -skip); bear(g, w.gait * 1.9, w.go, c.t + 1, tone, true); }, 32); });
  const small = comes("small", () => 14, (c, v) => { const { g, t } = c, a = clamp(v.age / 2.4), b = clamp((v.life - v.age) / 2.4), air = ease(Math.max(1 - a, 1 - b)), [px, py] = perch, far = c.w * 0.5 + 40, x = px + (a < 1 ? v.dir : -v.dir) * air * far, y = py - 3 - air * 96 + Math.sin(air * Math.PI) * 34, k = c.wide ? 0.72 : 0.58; g.translate(x, y); g.scale(k, k); g.rotate((a < 1 ? -v.dir : v.dir * -1) * air * 0.16); owl(g, t, air > 0 ? 0 : clamp(Math.sin(v.age * 0.9) * 2.6, -1, 1), tone, clamp(air * 7)); });
  const sky = spell([18, 26]);
  return { back(c: Ctx, m: M) { tone = m; big(c); }, mid(c: Ctx, place: (r: number) => number[]) { if (!sat) perch = place(seat); sat = small(c); if (!sat) seat = frac(seat + c.dt * 0.317); }, front(c: Ctx) {
    const [a] = sky(c); if (a < 0.01) return; const { g, t } = c;
    if (c.part === "night" || c.part === "evening") for (let i = 0; i < (c.wide ? 90 : 44); i++) { const u = noise(i), x = at(c, u) + Math.sin(t * 0.7 + i) * 26 + Math.sin(t * 0.23 + i * 2) * 20, y = 150 + noise(i, 2) * 205 + Math.cos(t * 0.6 + i * 1.7) * 18, b = a * Math.sin(t * 1.5 + i * 2.1) ** 2; if (b < 0.05) continue; glow(g, x, y, 11 * (0.7 + noise(i, 3) * 0.6), "#e6ff8a", b * 0.85); g.fillStyle = `rgba(250,255,214,${b})`; dot(g, x, y, 1.3); }
    else for (let i = 0; i < (c.wide ? 74 : 36); i++) { const k = 0.7 + noise(i) * 0.7, f = frac(noise(i, 2) + t * 0.085 * k), x = c.L - 20 + frac(noise(i, 3) + f * 0.5) * (c.w + 40), y = 120 + f * 250 + Math.sin(t * 1.3 + i) * 14; g.save(); g.globalAlpha = a * Math.min(1, f * 8, (1 - f) * 7); g.translate(x, y); g.rotate(Math.sin(t * 1.7 + i) * 1.1 + i); g.scale(k, k * (0.45 + 0.55 * Math.abs(Math.sin(t * 2.1 + i)))); g.fillStyle = ["#e8a33c", "#d9743a", "#a8b84a", "#f0c65a"][i % 4]; g.beginPath(); g.moveTo(-5.5, 0); g.quadraticCurveTo(0, -4.4, 6, 0); g.quadraticCurveTo(0, 4.4, -5.5, 0); g.fill(); g.strokeStyle = "rgba(90,50,30,.5)"; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-8, 0); g.lineTo(4, 0); g.stroke(); g.restore(); }
  } };
}

export function inSavanna(near: (x: number) => number) {
  const W: Walk = { speed: 30, hold: 6, out: 90, step: 9 }; let tone: M = (x) => x, home = 0;
  const big = comes("big", walkTime(W), (c, v) => { const k = c.wide ? 0.8 : 0.58, w = walk(c, v, W, 0.3 + v.r * 0.4), y = (x: number) => near(x) + 3; for (const [o, s, ph] of [[104, 0.5, 2], [76, 0.52, 0.8]]) { const x = w.x - v.dir * o * k; stand(c, x, y(x) + 1, k * s, v.dir, (g) => cat(g, w.gait / s * 0.8 + ph, w.go, 0, c.t + ph, tone, "cub"), 30); } stand(c, w.x, y(w.x), k, v.dir, (g) => cat(g, w.gait, w.go, 0, c.t, tone, "lion"), 34); });
  const small = comes("small", () => 9, (c, v) => { if (v.age <= c.dt * 1.5) home = gapAt(c, v.r); const { g, t } = c, k = c.wide ? 1.02 : 0.8, y = 349; g.fillStyle = "rgba(60,36,40,.28)"; oval(g, home, y + 1, 34 * k, 3.4 * k); g.save(); g.beginPath(); g.rect(c.L, 0, c.w, y); g.clip(); for (let i = 0; i < 4; i++) { const e = v.age - 0.3 - [0.1, 0.9, 0.5, 1.4][i], up = ease(clamp(e / 0.35) * clamp((v.life - v.age - i * 0.13) / 0.3)), look = Math.sin(t * (0.8 + i * 0.23) + i * 2) > 0 ? 1 : -1; if (up <= 0) continue; g.save(); g.translate(home + (i - 1.5) * 15 * k, y + (1 - up) * 30 * k); g.scale(k * [1, 0.9, 1.05, 0.72][i], k * [1, 0.9, 1.05, 0.72][i]); meerkat(g, t + i, look, tone); g.restore(); } g.restore(); });
  const sky = spell([20, 30]);
  return { far(c: Ctx, m: M) { tone = m; const [a] = sky(c); if (a < 0.01) return; const { g, t } = c, night = c.part === "night", cx = at(c, c.wide ? 0.72 : 0.55), y = c.wide ? Math.max(118, c.low + 10) : c.low + 26, w = c.wide ? 1 : 0.5, ink = night ? "#1a2044" : c.part === "evening" ? "#553058" : "#66708f", lit = night ? "#3a4374" : c.part === "evening" ? "#8f5470" : "#98a3bd";
    g.save(); g.globalAlpha = a; g.fillStyle = down(g, y + 30, 282, [fade(ink, 0.55), fade(ink, 0.16)]); g.beginPath(); g.moveTo(cx - 150 * w, y + 40); g.lineTo(cx + 170 * w, y + 40); g.lineTo(cx + 128 * w, 284); g.lineTo(cx - 196 * w, 284); g.fill(); g.strokeStyle = fade("#dfe6f6", 0.34); g.lineWidth = 0.8; g.beginPath(); for (let i = 0; i < 70; i++) { const f = frac(noise(i) + t * 1.5), x = cx + (noise(i, 2) * 310 - 148) * w - f * 42 * w, Y = y + 46 + f * (222 - y); g.moveTo(x, Y); g.lineTo(x - 2.5, Y + 12); } g.stroke();
    const s = t / 3.4, j = Math.floor(s), e = frac(s) * 3.4, hot = e < 0.5 && noise(j) < 0.8 ? 1 - e / 0.5 : 0; if (hot) { const bx = cx + (noise(j, 2) - 0.5) * 230 * w; glow(g, bx, y + 40, 130 * w, "#e9e4ff", hot * 0.75); g.strokeStyle = `rgba(255,252,236,${clamp(hot * 1.5)})`; g.lineWidth = 1.9; g.lineJoin = "round"; let X = bx, Y = y + 46; g.beginPath(); g.moveTo(X, Y); for (let i = 1; i < 8; i++) { X += (noise(j * 9 + i, 3) - 0.5) * 26 * w; Y = y + 46 + ((280 - y - 46) * i) / 7; g.lineTo(X, Y); if (i === 3) { g.lineTo(X + 15 * w, Y + 20); g.lineTo(X + 10 * w, Y + 32); g.moveTo(X, Y); } } g.stroke(); }
    for (let i = 0; i < 9; i++) cloud(g, cx + (i * 41 - 232 + Math.sin(i * 5) * 16 + Math.sin(t * 0.1 + i) * 6) * w, y + (-34 + Math.sin(i * 2.7) * 15 + (i % 2) * 12) * (c.wide ? 1 : 0.6) + (c.wide ? 0 : 14), (0.78 + (i % 3) * 0.17) * (c.wide ? 1 : 0.46), i % 2 ? lit : mix(lit, ink, 0.4), ink, 0.96); g.restore(); }, mid: big, front: small };
}

export function inJungle(bank: (x: number) => number) {
  let tone: M = (x) => x, pool = { x: 500, w: 62 }; const small = comes("small", (c) => (c.w + 160) / 84, (c, v) => { const { g, t } = c, k = c.wide ? 0.86 : 0.66; for (let i = 0; i < 2; i++) { const d = v.f * (c.w + 160) - i * 62 * k, x = v.dir > 0 ? c.L - 40 + d : c.R + 40 - d, y = (c.wide ? 222 : c.low + 74) + v.r * 20 + Math.sin(d * 0.016 + i * 0.5) * 13 + i * 12; g.save(); g.translate(x, y); g.scale(v.dir * k * (i ? 0.88 : 1), k * (i ? 0.88 : 1)); toucan(g, t + i * 0.8, tone); g.restore(); } });
  const W: Walk = { speed: 32, hold: 8, out: 80, step: 9 }; const big = comes("big", walkTime(W), (c, v) => { const k = c.wide ? 0.84 : 0.6, stop = clamp((v.dir > 0 ? pool.x - 46 - c.L + W.out : c.R + W.out - pool.x - 46) / (c.w + W.out * 2), 0.15, 0.85), w = walk(c, v, W, stop), y = bank(w.x) + 7, dip = ease(clamp(w.rest * 1.4 - 0.2)); stand(c, w.x, y, k, v.dir, (g) => cat(g, w.gait, w.go, dip, c.t, tone, "jaguar"), 34, "rgba(6,40,36,.34)"); });
  const sky = shower([17, 25], [16, 22]); let wet: [number, number] = NONE;
  return { back(c: Ctx, m: M, p: { x: number; w: number }) { tone = m; pool = p; wet = sky(c); gloom(c, wet[0] * 0.9, c.part === "night" ? "#061826" : "#2f5a5c", 300); if (c.part !== "night") rainbow(c, wet[1] * 0.7, p.x + (c.wide ? 14 : 6), 306, c.wide ? 168 : 104, c.wide ? 6 : 4); dimples(c, wet[0], 300, 318, 16, "#e8fbff", 0.3, p.x - (c.wide ? 150 : 90), c.wide ? 300 : 180); small(c); }, mid: big, front(c: Ctx) { rain(c, wet[0] * 0.62, c.part === "night" ? "#a9d4e6" : "#eafff8", c.wide ? 170 : 80, 0.05); } };
}
