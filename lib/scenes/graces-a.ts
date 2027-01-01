import { petal } from "./air";
import { child, type Dress } from "./cast";
import { clamp, dot, down, fade, glow, H, lerp, mix, oval, TAU, type Ctx, type G } from "./kit";
import type { M } from "./parts";
import type { Top } from "./tales-a";
import { arc, at, ease, edge, frac, meadowful, noise, part, pool, put, rings, soft, swell, teller, trip, veil } from "./story";

/** Two quiet, beautiful moments for each scene. They come rarely, take their time, and change the light of the whole picture for a while. */
const PI = Math.PI, dusky = (c: Ctx) => c.part === "evening" || c.part === "night";

// ------------------------------------------------------------------ the meadow
const PETALS: [string, string][] = [["#ffffff", "#ffc93c"], ["#ffb3cf", "#fff0a8"], ["#ffd766", "#e8923a"], ["#c3b1ff", "#fff0b8"]];
function seed(g: G, x: number, y: number, s: number, turn: number, a: number, night: boolean) { // a dandelion seed under its small umbrella
  if (a <= 0) return; g.save(); g.translate(x, y); g.rotate(turn); g.globalAlpha = a; g.strokeStyle = night ? "#d8d2f0" : "#ffffff"; g.lineWidth = 0.55; g.beginPath(); g.moveTo(0, s); g.lineTo(0, 0); for (let i = -4; i <= 4; i++) { const q = i * 0.27; g.moveTo(0, 0); g.lineTo(Math.sin(q) * s * 0.8, -Math.cos(q) * s * 0.8); } g.stroke(); g.fillStyle = "#8a6a48"; oval(g, 0, s * 1.15, s * 0.1, s * 0.24); g.restore();
}
export function meadowGraces(hill: (x: number) => number) {
  const Y = (x: number, o = 30) => hill(clamp(x, 0, 1000)) + o, N = 42, kid: Dress = { coat: "#ef7f8d", trim: "#fff2dc" };
  return teller([
    { on: "among front", when: (c) => c.part !== "night", life: (c, s) => { s.dir = s.r < 0.5 ? 1 : -1; s.mem.x = at(c, 0.5 - s.dir * (0.16 + s.q * 0.1)); s.mem.in = trip(c, s.dir, s.mem.x, 34, 30); return s.mem.in + 25; }, play(c, s) { // a child blows a dandelion, and where the seeds land, flowers grow
      const { g, t } = c, d = s.dir, a = s.age - s.mem.in, x0 = s.mem.x, k = s.k * 1.02, out = soft(s.age, s.life - 3.5, s.life), away = Math.max(0, a - 15.5), reach = c.wide ? 430 : 210;
      const x = a < 0 ? x0 + d * a * 34 : x0 - d * away * 34, y = Y(x, 31), up = soft(a, 0.4, 1.4) * (1 - soft(a, 5, 6)), go = a < 0 || away > 0 ? 1 : 0, face = away > 0 ? -d : d, mx = x0 + d * 11 * k, my = Y(x0, 31) - 20 * k;
      if (s.on === "among") put(c, x, y, k, face, (q) => child(q, s.age * 9, go, a < 0 ? 0.35 : a < 5.6 ? 0.35 + up * 0.18 : 0.15, t, s.m, kid), 8);
      if (s.on === "among" && a < 5.6) { // the clock, until it is blown away
        const left = 1 - part(a, 2, 4.2), hx = a < 0 ? x + d * 8 * k : lerp(x0 + d * 8 * k, mx, up), hy = (a < 0 ? y : Y(x0, 31)) - lerp(16, 19.5, up) * k; g.globalAlpha = 1 - part(a, 4.8, 5.6); g.strokeStyle = s.m("#7fae5a"); g.lineWidth = 0.9; g.beginPath(); g.moveTo(hx - d, hy + 9 * k); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = g.fillStyle = s.m("#ffffff"); g.lineWidth = 0.5; g.beginPath(); for (let i = 0; i < 16; i++) if (noise(i, 5) < left) { const q = (i / 16) * TAU; g.moveTo(hx, hy); g.lineTo(hx + Math.cos(q) * 4 * k, hy + Math.sin(q) * 4 * k); } g.stroke(); g.globalAlpha *= 0.45 * left; dot(g, hx, hy, 4 * k); g.globalAlpha = 1;
      }
      const grown: number[][][] = [[], [], [], []]; for (let i = 0; i < N; i++) {
        const from = 2 + noise(i, 3) * 2.2, far = 0.16 + 0.84 * noise(i, 2), len = 3.2 + far * 6, f = part(a, from, from + len), lx = clamp(mx + d * far * reach, c.L + 8, c.R - 8), ly = Y(lx, 33 + noise(i, 7) * 20);
        if (s.on === "front" && f > 0 && f < 1) { const e = f * (2 - f) * 0.45 + f * 0.55, X = lerp(mx, lx, e) + Math.sin(t * 1.3 + i) * 5 * f, yy = lerp(my, ly - 6, f * f * f) - arc(f, 20 + noise(i, 4) * 46) + Math.sin(t * 1.9 + i * 2) * 4 * f; seed(g, X, yy, (3.6 + noise(i, 8) * 2.2) * s.k, 0.35 * d + Math.sin(t * 1.7 + i) * 0.3, Math.min(1, f * 12) * (1 - part(f, 0.96, 1)), false); }
        const b = a - from - len, grow = ease(clamp(b / 1.6)) * (1 - out); if (grow > 0) { const h = (9 + noise(i, 9) * 9) * grow, q = Math.sin(t * 1.4 + i) * 1.2 * grow; if (s.on === "front") { g.strokeStyle = s.m("#5d9a52"); g.lineWidth = 1; g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(lx, ly - h * 0.6, lx + q, ly - h); g.stroke(); } grown[i % 4].push([lx + q, ly - h, 4.4 + noise(i, 6) * 2, ease(clamp((b - 0.7) / 1.5)) * (1 - out)]); if (b < 2.4 && s.on === "front") glow(g, lx, ly - h, 15, "#fff3c0", 0.7 * (1 - b / 2.4)); }
      }
      if (s.on === "front") grown.forEach((l, i) => meadowful(g, l, PETALS[i][0], PETALS[i][1], s.m));
    } },
    { on: "among front", when: dusky, life: () => 34, play(c, s) { // one firefly, then another, until the whole field glows
      const { g, t } = c, a = s.age, out = 1 - soft(a, 27, 34), full = soft(a, 10, 18) * out, n = c.wide ? 150 : 70;
      if (s.on === "among") { for (let i = 0; i < 9; i++) { const x = at(c, (i + 0.5) / 9), wave = 0.72 + 0.28 * Math.sin(t * 1.1 - i * 0.8); pool(c, x, Y(x, 52), c.w * 0.13, 46, "#dcff8a", 0.34 * full * wave); } return; }
      for (let i = 0; i < n; i++) {
        const from = i === 0 ? 0.5 : 2.5 + 13 * (i / n) ** 0.55, on = soft(a, from, from + 1.6) * out; if (on <= 0) continue;
        const u = i === 0 ? 0.42 + s.r * 0.16 : noise(i, 2), x = at(c, u) + Math.sin(t * 0.5 + i * 1.7) * 13, y = Y(x, 4) + noise(i, 3) ** 0.8 * (372 - Y(x, 4)) - soft(a, from, from + 9) * 14 + Math.cos(t * 0.7 + i * 2.3) * 7, wave = lerp(Math.sin(t * 1.7 + i * 2.1) ** 2, 0.55 + 0.45 * Math.sin(t * 1.5 - u * 6), full), p = on * (0.25 + 0.75 * wave);
        glow(g, x, y, (9 + noise(i, 4) * 9) * (i === 0 ? 1.4 : 1), i % 4 ? "#d9ff7a" : "#ffe98a", p); g.fillStyle = `rgba(250,255,215,${p})`; dot(g, x, y, 1.15 + noise(i, 5) * 0.5);
      }
    } },
  ], true);
}

// ------------------------------------------------------------------ the koi pond
/** A swan afloat, facing right, the water at 0. `bow` 0 holds the neck in an S, 1 curves it into half a heart. */
export function swan(g: G, t: number, bow: number, m: M) {
  const white = m("#ffffff"), soft1 = m("#dfe6f2"), deep = m("#b9c6de"); g.lineCap = "round"; g.lineJoin = "round";
  const body = new Path2D("M-29-9C-25-7-22-3-15 1C-6 4 12 4 20 0C27-4 27-11 21-14C12-18-4-17-13-14C-20-12-24-10-29-9z"); g.fillStyle = down(g, -18, 3, [white, white, soft1, deep]); g.fill(body);
  const P = [[19, -5], [lerp(33, 5, bow), lerp(-15, -30, bow)], [lerp(6, 15, bow), lerp(-26, -62, bow)], [lerp(22, 32, bow), lerp(-44, -37, bow)]], q = (f: number, j: number) => (1 - f) ** 3 * P[0][j] + 3 * f * (1 - f) ** 2 * P[1][j] + 3 * f * f * (1 - f) * P[2][j] + f ** 3 * P[3][j];
  for (const [w, col, o] of [[1, soft1, 0.5], [0.86, white, 0]] as [number, string, number][]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 26; i++) { const f = i / 26, x = q(f, 0) - o, y = q(f, 1) + o, r = (6.4 - 3.7 * f ** 0.6) * w; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); }
  const turn = lerp(0.12, 1.02, bow); g.save(); g.translate(P[3][0], P[3][1]); g.rotate(turn); g.fillStyle = white; oval(g, 1.6, 0, 4.4, 3.3); g.fillStyle = m("#f0893a"); g.beginPath(); g.moveTo(5, -1.7); g.quadraticCurveTo(9, -1, 12, 1.2); g.quadraticCurveTo(8, 2.3, 5, 1.7); g.fill(); g.fillStyle = m("#2a2436"); g.beginPath(); g.moveTo(3.1, -1.1); g.lineTo(6.2, -2); g.lineTo(5.6, 1.5); g.fill(); dot(g, 2.6, -0.9, 0.75); g.restore();
  const lift = 0.05 * Math.sin(t * 0.9); g.save(); g.translate(10, -9); g.rotate(-0.05 - lift); g.fillStyle = soft1; g.beginPath(); g.moveTo(4, -1); g.bezierCurveTo(-2, -13, -22, -13, -37, -11); g.bezierCurveTo(-30, -6, -24, 1, -10, 4); g.bezierCurveTo(-2, 6, 4, 4, 4, -1); g.fill(); g.fillStyle = white; g.beginPath(); g.moveTo(3, -2); g.bezierCurveTo(-3, -14, -20, -15, -33, -14); g.bezierCurveTo(-25, -8, -20, -3, -9, 0); g.bezierCurveTo(-2, 2, 3, 2, 3, -2); g.fill(); g.strokeStyle = fade(deep, 0.75); g.lineWidth = 0.7; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(-3 - i * 5, 0.5 - i * 1.2); g.quadraticCurveTo(-13 - i * 4, -2 - i * 2, -24 - i * 3.2, -7.5 - i * 1.7); } g.stroke(); g.restore();
}
/** What floats is doubled in the water below it. */
const mirrored = (g: G, x: number, y: number, k: number, face: number, a: number, draw: () => void) => { g.save(); g.translate(x, y); g.save(); g.scale(face * k, -k * 0.62); g.globalAlpha *= a; draw(); g.restore(); g.scale(face * k, k); draw(); g.restore(); };
function lanternBoat(g: G, t: number, m: M) { // a folded paper boat with a paper lantern in it, the water at 0
  const f = 0.88 + 0.08 * Math.sin(t * 7.1) + 0.05 * Math.sin(t * 12.3); g.fillStyle = m("#e9dcc6"); g.beginPath(); g.moveTo(-27, -11); g.lineTo(27, -11); g.lineTo(15, 2); g.lineTo(-15, 2); g.fill(); g.fillStyle = mix(m("#fff8ea"), "#ffe2a8", 0.45); g.beginPath(); g.moveTo(-27, -11); g.quadraticCurveTo(0, -4, 27, -11); g.lineTo(15, 2); g.lineTo(-15, 2); g.fill(); g.strokeStyle = fade(m("#b59a78"), 0.6); g.lineWidth = 0.7; g.beginPath(); g.moveTo(-15, 2); g.lineTo(0, -7.5); g.lineTo(15, 2); g.stroke();
  const v = g.createLinearGradient(0, -34, 0, -7); v.addColorStop(0, mix("#f5a04a", "#ffd07a", f - 0.5)); v.addColorStop(0.6, "#fff0b8"); v.addColorStop(1, "#ffc25e"); g.fillStyle = v; g.beginPath(); g.moveTo(-7, -32); g.quadraticCurveTo(-11.5, -20, -7, -8); g.lineTo(7, -8); g.quadraticCurveTo(11.5, -20, 7, -32); g.fill(); g.strokeStyle = "rgba(170,90,40,.4)"; g.lineWidth = 0.6; g.beginPath(); for (const y of [-26, -20, -14]) { const w = 7 + 3.8 * Math.cos((y + 20) / 9); g.moveTo(-w, y); g.quadraticCurveTo(0, y + 1.6, w, y); } g.stroke(); g.fillStyle = m("#7a4636"); g.fillRect(-7.5, -34, 15, 2.4); g.fillRect(-7.5, -8.6, 15, 2); glow(g, 0, -20, 46, "#ffca6a", 0.8 * f); glow(g, 0, -18, 15, "#fff6d8", 0.7 * f);
}
export function koiGraces(lure: (x: number, y: number, n: number) => void) {
  const level = (c: Ctx) => (c.wide ? 268 : Math.max(c.low + 96, 244));
  return teller([
    { on: "mid", life: (c) => (c.w + 170) / (c.wide ? 30 : 17), play(c, s) { // a lantern boat goes by, and the koi follow its light
      const { g, t } = c, d = s.dir, v = (c.w + 170) / s.life, x = edge(c, d, 85) + d * s.age * v, y = level(c) + Math.sin(s.age * 0.24 + s.r * 6) * 16 + Math.sin(t * 1.1), k = s.k * 1.06, near = clamp(Math.min(x - c.L, c.R - x) / 90 + 0.4), day = !dusky(c);
      veil(c, "#0b1f44", 0.26 * swell(s, 5, 5) * (day ? 1 : 0.6)); // the light round it grows a little dim, so that the lantern can shine
      pool(c, x, y + 10, 210 * k, 92 * k, "#ffb65a", 0.55 * near); pool(c, x, y + 16, 90 * k, 46 * k, "#ffe3a0", 0.6 * near);
      for (let i = 0; i < 5; i++) { const o = frac(t * 0.28 + i / 5); g.strokeStyle = `rgba(255,236,196,${0.42 * (1 - o) * near})`; g.lineWidth = 1; g.beginPath(); for (const e of [-1, 1]) { g.moveTo(x - d * (16 + o * 84) * k, y + 2 + e * (4 + o * 24) * k); g.quadraticCurveTo(x - d * (6 + o * 62) * k, y + 2 + e * (3 + o * 15) * k, x - d * (o * 46 - 8) * k, y + 2 + e * (2 + o * 6) * k); } g.stroke(); }
      for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(255,214,130,${(0.5 - i * 0.06) * (0.6 + 0.4 * Math.sin(t * 2.3 + i * 1.6))})`; oval(g, x + Math.sin(t * 1.3 + i * 1.4) * 2.5, y + 5 + i * 5 * k, (10 - i) * k, 1.1); }
      g.save(); g.translate(x, y); g.scale(d * k, k); g.rotate(Math.sin(t * 1.2) * 0.035); lanternBoat(g, t, s.m); g.restore();
      const turn = Math.floor(s.age / 0.45); if (turn !== s.mem.turn) { s.mem.turn = turn; if (x > c.L + 20 && x < c.R - 20) lure(x - d * 44 - 40, y + 22, 6); }
    } },
    { on: "mid", life: (c, s) => { s.mem.x = at(c, c.wide ? 0.44 + s.r * 0.14 : 0.5); s.mem.in = Math.max(s.mem.x - c.L, c.R - s.mem.x) / 34 + 1.4; s.mem.out = (d => (d > 0 ? c.R - s.mem.x : s.mem.x - c.L) / 34 + 3)(s.dir); return s.mem.in + 9 + s.mem.out; }, play(c, s) { // two swans meet, and for a moment their necks make a heart
      const { g, t } = c, a = s.age - s.mem.in, k = s.k * 1.3, half = 39 * k, y = level(c) + 10, x0 = s.mem.x, bow = soft(a, 0.6, 2.8) * (1 - soft(a, 7, 9)), hold = soft(a, 2.2, 3.4) * (1 - soft(a, 6.6, 8.4)), leave = Math.max(0, a - 9), gone = leave < 2 ? leave * leave * 8.5 : leave * 34 - 34;
      pool(c, x0, y - 34 * k, 100 * k, 78 * k, "#ffd3e0", 0.75 * hold); pool(c, x0, y + 12, 170 * k, 40 * k, "#fff0f2", 0.5 * hold);
      if (a > 2.2) for (let i = 0; i < 3; i++) rings(c, x0, y + 5, a - 2.2 - i * 1.5, 46, 0.3, "#fff4f4");
      for (const e of [-1, 1] as const) { // e -1 comes from the left
        const back = a < 0 ? Math.pow(-a / s.mem.in, 1.25) * s.mem.in * 34 + 0 : 0, x = x0 + e * (half + back) + s.dir * gone, lead = e === s.dir, turn = a > 9 && e === s.dir ? soft(a, 9, 10.3) : 0, face = (e < 0 ? 1 : -1) * (1 - 2 * turn) || 0.02, Y = y + Math.sin(t * 1.05 + e) * 0.9 + (lead ? -3 : 3) * soft(a, 9, 12), moving = a < 0 || a > 9.4;
        g.fillStyle = "rgba(8,45,70,.2)"; oval(g, x, Y + 4, 30 * k, 5 * k); if (moving) { const w = Math.sign(face); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1; for (let i = 0; i < 3; i++) { const o = frac(t * 0.45 + i / 3); g.globalAlpha = 1 - o; g.beginPath(); for (const q of [-1, 1]) { g.moveTo(x + w * (18 - o * 20) * k, Y + 3 + q * (2 + o * 3) * k); g.lineTo(x - w * (16 + o * 52) * k, Y + 3 + q * (4 + o * 11) * k); } g.stroke(); } g.globalAlpha = 1; }
        mirrored(g, x, Y, k, Math.abs(face) < 0.12 ? 0.12 * (Math.sign(face) || 1) : face, 0.2, () => swan(g, t + e, bow, s.m));
      }
      if (hold > 0) for (let i = 0; i < 26; i++) { const f = frac(a * 0.09 + noise(i)), q = noise(i, 2) * TAU + a * 0.35, r = (34 + noise(i, 3) * 74) * k; g.save(); g.globalAlpha = hold * Math.sin(f * PI); g.translate(x0 + Math.cos(q) * r, y - 96 * k + f * 108 * k + Math.sin(q) * 8); g.rotate(q * 2 + t * 0.6); petal(g, 1.1 + noise(i, 4) * 0.5, s.m(i % 2 ? "#ffb9cf" : "#ffe3ea")); g.restore(); }
    } },
  ], true);
}

// ------------------------------------------------------------------ the coral reef
const GELLY = ["#ff9fd0", "#9fc4ff", "#c6a4ff", "#8ff0e0", "#ffd0a0"];
function jelly(g: G, x: number, y: number, w0: number, t: number, q: string, a: number) {
  const b = Math.sin(t * 1.7), w = w0 * (1 + b * 0.1), h = 1.25 - b * 0.1, z = w0 / 13; glow(g, x, y - w * 0.2, w0 * 5.4, q, 0.6 * a); g.save(); g.globalAlpha *= a; g.lineCap = "round";
  g.strokeStyle = fade(q, 0.6); g.lineWidth = 1.1 * z; for (let j = -3; j <= 3; j++) { g.beginPath(); g.moveTo(x + j * w * 0.25, y + 2); g.bezierCurveTo(x + j * w * 0.3 + Math.sin(t * 2 + j) * 4 * z, y + 16 * z, x + j * w * 0.2 - Math.sin(t * 2 + j) * 5 * z, y + 30 * z, x + j * w * 0.36 + Math.sin(t * 1.4 + j) * 6 * z, y + (46 + (j % 2) * 8) * z); g.stroke(); }
  g.strokeStyle = fade(mix(q, "#ffffff", 0.5), 0.5); g.lineWidth = 2.6 * z; for (const j of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + j * w * 0.2, y); g.bezierCurveTo(x + j * 5 + 4 * z * Math.sin(t * 1.8 + j), y + 9 * z, x + j * 4 - 4 * z * Math.sin(t * 1.8 + j), y + 17 * z, x + j * 6 * z, y + 25 * z); g.stroke(); }
  const v = g.createRadialGradient(x, y - w * 0.35, w * 0.1, x, y - w * 0.2, w * 1.15); v.addColorStop(0, fade("#ffffff", 0.9)); v.addColorStop(0.45, fade(mix(q, "#ffffff", 0.35), 0.72)); v.addColorStop(1, fade(q, 0.55)); g.fillStyle = v; g.beginPath(); g.moveTo(x - w, y + 3); g.bezierCurveTo(x - w * 1.08, y - w * h, x + w * 1.08, y - w * h, x + w, y + 3); for (let i = 4; i > 0; i--) { const e = -w + (i - 0.5) * (w / 2); g.quadraticCurveTo(x + e + w * 0.13, y + 7 * z, x - w + (i - 1) * (w / 2), y + 3); } g.fill(); g.restore();
}
export type Whale = (g: G, flap: number, top: string, low: string, pale: string, lit: string, tail?: number) => void;
export function reefGraces(whale: Whale, deep: () => string[]) {
  return teller([
    { on: "back", life: () => 30, play(c, s) { // jellyfish rise together, like lamps
      const { g } = c, n = c.wide ? 19 : 9; veil(c, "#071a44", 0.42 * swell(s, 5, 6) * (c.part === "night" ? 0.5 : 1));
      const all = Array.from({ length: n }, (_, i) => ({ i, z: noise(i, 4) })).sort((a, b) => a.z - b.z);
      for (const { i, z } of all) { const from = noise(i, 2) * 9, len = 19 - z * 3, f = part(s.age, from, from + len); if (f <= 0 || f >= 1) continue; const w = (6.5 + z * 11) * s.k, b = s.age * 1.7 + i * 1.9, y = lerp(322, c.T - 50, f + Math.sin(b) * 0.006), x = at(c, 0.03 + 0.94 * frac(i / n + noise(i, 3) * 0.05)) + Math.sin(s.age * 0.35 + i * 2) * 22, under = c.wide && x > at(c, 0.42) ? 1 : clamp((y - c.low + 10) / 40, 0.16, 1); jelly(g, x, y, w, s.age + i * 1.1, GELLY[i % 5], Math.min(1, f * 7) * clamp((1 - f) * 8) * (0.45 + z * 0.55) * under); }
      for (let i = 0; i < 46; i++) { const f = frac(s.age * 0.035 + noise(i, 6)), a = swell(s, 5, 6) * Math.sin(f * PI) * Math.sin(s.age * 1.4 + i) ** 2; glow(g, at(c, noise(i, 5)) + Math.sin(s.age * 0.4 + i) * 9, lerp(330, c.T, f), 6, GELLY[i % 5], a); }
    } },
    { on: "deep", life: (c) => (c.w + (c.wide ? 640 : 400)) / (c.wide ? 36 : 24), play(c, s) { // far away in the blue, a mother and her calf
      const { g } = c, d = s.dir, v = c.wide ? 36 : 24, z = c.wide ? 3 : 1.75, W = deep(), x = edge(c, d, c.wide ? 190 : 120) + d * s.age * v, y = (c.wide ? 196 : Math.max(c.low + 52, 212)) + Math.sin(s.age * 0.32) * 9;
      const one = (X: number, Y: number, k: number, ph: number, far: number) => { const b = Math.sin(s.age * 0.95 + ph), top = mix("#2b5688", W[2], far), low = mix("#163a68", W[3], far), pale = mix("#c4dcec", W[1], far + 0.08), lit = mix("#7fb0d0", W[1], far); g.save(); g.translate(X, Y); g.scale(d * k, k); g.rotate(-0.05 + b * 0.03); whale(g, b, top, low, pale, lit, b); g.restore(); };
      pool(c, x, y - 20, 210 * (z / 3), 90 * (z / 3), mix(W[0], "#ffffff", 0.45), 0.35); g.globalAlpha = 0.92; one(x, y, z, 0, 0.5); const cx = x - d * (34 + Math.sin(s.age * 0.4) * 9) * z * 0.9, cy = y + (27 + Math.sin(s.age * 0.5 + 1) * 3) * z * 0.9; one(cx, cy, z * 0.4, 1.3, 0.42); g.globalAlpha = 1;
      for (let i = 0; i < 9; i++) { const o = frac(s.age * 0.16 + i / 9), q = Math.floor(s.age * 0.16 + i / 9); g.strokeStyle = `rgba(255,255,255,${0.5 * (1 - o)})`; g.lineWidth = 0.8; g.beginPath(); g.arc(x + d * (22 + noise(i + q, 3) * 8) * z - d * o * 60, y - 16 * z - o * 74, (1.1 + noise(i, 2) * 1.6) * (0.7 + o), 0, TAU); g.stroke(); }
    } },
  ], true);
}

// ------------------------------------------------------------------ the Christmas village
type Home = { x: number; y: number; s: number };
export type Green = { homes: (c: Ctx) => Home[]; pond: (c: Ctx) => { x: number; y: number; a: number; b: number } };
const CHOIR: Dress[] = [{ coat: "#b8434f", hat: "#f3e4cf", trim: "#fff6e6" }, { coat: "#3f6f8f", hat: "#d9a441", trim: "#fff2d8" }, { coat: "#4f8a66", hat: "#c8424c", trim: "#fff6e6" }, { coat: "#8a5fa0", hat: "#f0c6d2", trim: "#fff6e6" }];
const SPEED = 40, SING = 5.5;
export function villageGraces(town: Green) {
  const visits = (c: Ctx, d: number) => [...town.homes(c)].sort((a, b) => (a.x - b.x) * d);
  /** Where the singers are, and which houses have heard them. */
  const walk = (c: Ctx, d: number, age: number) => { let x = edge(c, d, 70), left = age, sing = 0, done = 0; for (const h of visits(c, d)) { const to = h.x - d * 20, need = Math.abs(to - x) / SPEED; if (left < need) return { x: x + d * left * SPEED, go: 1, sing: 0, done }; left -= need; x = to; if (left < SING) { sing = soft(left, 0, 1) * (1 - soft(left, SING - 1, SING)); return { x, go: 0, sing, done: done + soft(left, 0.8, 2.6) }; } left -= SING; done++; } return { x: x + d * left * SPEED, go: 1, sing: 0, done }; };
  const self = teller([
    { on: "among front", life: (c, s) => (c.w + 140) / SPEED + visits(c, s.dir).length * SING, play(c, s) { // singers go from house to house, and every window lights up
      const { g, t } = c, d = s.dir, w = walk(c, d, s.age), all = visits(c, d), k = s.k * 0.98, Y = (x: number) => 334 + Math.sin(x * 0.009 + 1) * 5 + (c.wide ? 21 * Math.exp(-(((x - at(c, 0.492)) / 27) ** 2)) : 0); // in front of the snowman
      if (s.on === "among") { veil(c, "#16264f", 0.1 * swell(s, 5, 5) * (c.part === "night" ? 0.4 : 1)); for (let i = 0; i < 4; i++) { const x = w.x - d * i * 17 * k, lamp = i === 0, y = Y(x) + (i % 2) * 3; put(c, x, y, k, d, (q) => { child(q, s.age * 8 + i * 1.3, w.go, lamp ? 0.62 : 0.4, t + i, s.m, CHOIR[i]); if (!lamp) { q.fillStyle = s.m("#fff8e8"); q.beginPath(); q.moveTo(5.5, -16.5); q.lineTo(9.5, -18.5); q.lineTo(10.5, -14.5); q.lineTo(6.5, -12.8); q.fill(); } else { q.strokeStyle = s.m("#6b4a3c"); q.lineWidth = 1.1; q.beginPath(); q.moveTo(7.4, -8); q.lineTo(7.4, -33); q.lineTo(12, -33); q.stroke(); } }, 8); if (lamp) { const lx = x + d * 12 * k, ly = y - 29 * k, f = 0.9 + 0.1 * Math.sin(t * 8); pool(c, lx, y + 3, 62 * k, 15 * k, "#ffcb7a", 0.6 * f); glow(g, lx, ly, 34 * k, "#ffc766", 0.85 * f); g.fillStyle = "#fff0b8"; g.beginPath(); g.roundRect(lx - 2.6 * k, ly - 3.4 * k, 5.2 * k, 7 * k, 1.4); g.fill(); g.strokeStyle = s.m("#5a3b35"); g.lineWidth = 0.9; g.stroke(); } } return; }
      all.forEach((h, i) => { const on = clamp(w.done - i) * (1 - soft(s.age, s.life - 3, s.life)); if (on <= 0) return; for (const wx of [-15.5, 15.5]) { glow(g, h.x + wx * h.s, h.y - 17 * h.s, 36 * h.s, "#ffc15e", 0.75 * on); } pool(c, h.x, h.y + 8, 84 * h.s, 17 * h.s, "#ffcf85", 0.6 * on); glow(g, h.x, h.y - 24 * h.s, 96 * h.s, "#ffb860", 0.36 * on); });
      if (w.sing > 0) { const h = all[Math.min(all.length - 1, Math.floor(w.done))] ?? all[all.length - 1], near = all.reduce((p, q) => (Math.abs(q.x - w.x) < Math.abs(p.x - w.x) ? q : p), h); for (let i = 0; i < 26; i++) { const f = frac(s.age * 0.3 + noise(i)), x0 = w.x - d * noise(i, 2) * 48 * k, x = lerp(x0, near.x + (noise(i, 3) - 0.5) * 34, ease(f)) + Math.sin(s.age * 1.6 + i) * 4, y = lerp(Y(x0) - 24 * k, near.y - 30 * near.s, f) - arc(f, 16); glow(g, x, y, 6.5, i % 3 ? "#ffe3a0" : "#ffffff", w.sing * Math.sin(f * PI)); } } // the song, as light on the air
    } },
    { on: "among front", life: () => 34, play(c, s) { // two skaters dance, and the line they draw is a snowflake
      const { g, t } = c, a = s.age, o = town.pond(c), A = o.a * 0.84, B = o.b * 0.8, turn = part(a, 2, 16), e = ease(turn) * 0.35 + turn * 0.65, rise = soft(a, 17, 21), out = 1 - soft(a, 28, 33), R = c.wide ? 46 : 36, sx = lerp(A, R, rise), sy = lerp(B, R, rise), cy = o.y - rise * (c.wide ? 72 : 62), rose = (q: number) => { const r = Math.cos(3 * q); return [Math.cos(q) * r, Math.sin(q) * r]; }, spin = rise * (a - 17) * 0.05;
      const pt = ([x, y]: number[]) => [o.x + (x * Math.cos(spin) - y * Math.sin(spin)) * sx, cy + (x * Math.sin(spin) + y * Math.cos(spin)) * sy], line = (pts: number[][]) => { pts.forEach((p, i) => { const [x, y] = pt(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); };
      if (s.on === "among") veil(c, "#16264f", 0.1 * swell(s, 4, 5) * (c.part === "night" ? 0.4 : 1)); const flat = s.on === "among"; if (flat ? rise < 1 : rise > 0) {
        g.save(); g.globalAlpha = out * (flat ? 1 - rise : rise); if (!flat) { glow(g, o.x, cy, R * 2.1, "#cfe6ff", 0.75); glow(g, o.x, cy, R * 0.9, "#ffffff", 0.45); } else pool(c, o.x, o.y, o.a * 1.2, o.b * 1.9, "#d6ecff", 0.7 * turn);
        g.lineCap = g.lineJoin = "round"; for (const [w, col] of [[3.4, "rgba(160,205,255,.45)"], [1.15, "#ffffff"]] as [number, string][]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (const h of [0, PI / 2]) { const pts = []; for (let i = 0; i <= 60 * e; i++) pts.push(rose(h + (i / 60) * (PI / 2))); if (pts.length > 1) line(pts); }
          for (let j = 0; j < 6; j++) { const q = (j / 6) * TAU + (j % 2 ? 0 : 0), on = soft(a, 13 + j * 0.3, 18 + j * 0.3); if (on <= 0) continue; const C = Math.cos(q), S = Math.sin(q), P = (u: number, v: number) => [C * u - S * v, S * u + C * v]; line([P(0, 0), P(1.16 * on, 0)]); for (const [u, l] of [[0.45, 0.2], [0.68, 0.24], [0.9, 0.16]]) if (on > u) for (const z of [-1, 1]) { const f = clamp((on - u) * 5); line([P(u, 0), P(u + l * 0.62 * f, z * l * f)]); } } g.stroke(); }
        g.restore();
      }
      if (!flat && rise > 0) for (let i = 0; i < 40; i++) { const f = frac(a * 0.16 + noise(i)), q = noise(i, 2) * TAU + a * 0.2, r = R * (0.4 + noise(i, 3) * 1.1); glow(g, o.x + Math.cos(q) * r, cy + Math.sin(q) * r * 0.9 + f * 34, 4.5, "#ffffff", rise * Math.sin(f * PI) * (out * 0.7 + 0.3 * Math.sin(out * PI)) * 0.9); }
      if (flat) { const show = soft(a, 0, 1.4) * (1 - soft(a, 31.5, 34)); for (const j of [0, 1].sort((p, q) => Math.sin(p * PI + e * PI / 2) - Math.sin(q * PI + e * PI / 2))) { const q = (j ? PI / 2 : 0) + e * (PI / 2), r = Math.cos(3 * q), glide = soft(a, 15.6, 18.4), ex = Math.cos(q) * r, ey = Math.sin(q) * r, circle = (a - 17) * 0.5 + j * PI, X = o.x + lerp(ex, Math.cos(circle) * 0.66, glide) * A, yy = o.y + lerp(ey, Math.sin(circle) * 0.8, glide) * B, near = 0.5 + 0.1 * (yy - o.y) / B, vx = glide > 0.5 ? -Math.sin(circle) : -Math.sin(q) * r - Math.cos(q) * 3 * Math.sin(3 * q), F = Math.max(-1, Math.min(1, vx * 2.4)), face = Math.abs(F) < 0.25 ? (F < 0 ? -0.25 : 0.25) : F; g.globalAlpha = show; put(c, X, yy, k2(c) * (0.45 + near), face, (p) => { p.rotate(-0.1 + Math.sin(a * 1.1 + j) * 0.05); child(p, a * 2.2 + j * 1.6, 0.55, 0.72 + 0.2 * Math.sin(a * 1.3 + j * 2), t, s.m, j ? { coat: "#3f7fb8", hat: "#ffffff", trim: "#fff0d0" } : { coat: "#d8475a", hat: "#fff6e8", trim: "#ffe9c8" }); }, 7); g.globalAlpha = 1; } }
    } },
  ], true);
  return self;
}
const k2 = (c: Ctx) => (c.wide ? 0.86 : 0.72);

// ------------------------------------------------------------------ the mountain trail
export function crane(g: G, flap: number, m: M) { // in flight, neck out and legs behind, about 46 long
  const white = m("#ffffff"), grey = m("#cfd6ea"), ink = m("#3a3552"), wing = (e: number, col: string, tip: string, y: number) => { g.save(); g.translate(1, y); g.scale(1, e); g.fillStyle = col; g.beginPath(); g.moveTo(6, 0); g.quadraticCurveTo(2, -15, -5, -27); g.quadraticCurveTo(-12, -24, -14, -15); g.quadraticCurveTo(-13, -5, -9, 0); g.fill(); g.fillStyle = tip; g.beginPath(); g.moveTo(-5, -27); g.quadraticCurveTo(-12, -24, -14, -15); g.lineTo(-9, -16); g.quadraticCurveTo(-7, -21, -2.5, -22); g.fill(); g.restore(); };
  wing(flap * 0.8, grey, mix(ink, grey, 0.3), -1); g.strokeStyle = ink; g.lineWidth = 1; g.lineCap = "round"; g.beginPath(); g.moveTo(-9, 1); g.lineTo(-25, 3.4); g.moveTo(-9, 0); g.lineTo(-24, 1.8); g.stroke(); g.fillStyle = white; oval(g, -1, 0, 10.5, 3.9, -0.05); g.beginPath(); g.moveTo(-8, -2); g.lineTo(-16, 1); g.lineTo(-8, 3); g.fill();
  g.strokeStyle = white; g.lineWidth = 2.6; g.beginPath(); g.moveTo(7, -0.5); g.quadraticCurveTo(13, -1.6, 20, -2.6); g.stroke(); g.strokeStyle = ink; g.lineWidth = 1.7; g.beginPath(); g.moveTo(11, -0.4); g.quadraticCurveTo(15, -1.2, 19, -1.9); g.stroke(); g.fillStyle = white; oval(g, 20.5, -2.8, 2.5, 1.7, -0.1); g.fillStyle = m("#d8394a"); oval(g, 20.9, -4, 1.4, 0.7, 0.1); g.strokeStyle = m("#8a7f6a"); g.lineWidth = 0.9; g.beginPath(); g.moveTo(22.6, -2.7); g.lineTo(28, -2.1); g.stroke(); wing(flap, white, ink, -1.5);
}
export function peakGraces(place: { top: Top; body: [number, number][] }) {
  return teller([
    { on: "back front", when: (c) => c.part === "morning" || c.part === "evening", life: () => 30, play(c, s) { // the first sun touches the summit, and gold runs down to the valley
      const { g, t } = c, M = place.top, a = s.age, dark = soft(a, 0, 4) * (1 - soft(a, 6, 21)), gold = 1 - soft(a, 24, 30), y = lerp(M.y - 20, H + 60, ease(part(a, 3.6, 20)) * 0.5 + part(a, 3.6, 20) * 0.5), foot = M.y + M.h;
      if (s.on === "front") { const k = soft(y, foot - 20, H + 40) * gold; if (k > 0) { g.globalCompositeOperation = "soft-light"; g.fillStyle = down(g, 290, H, [fade("#ffc04a", 0.2), fade("#ffb53a", 0.95)]); g.globalAlpha = k; g.fillRect(c.L, 290, c.w, H - 290); g.globalCompositeOperation = "source-over"; for (let i = 0; i < 44; i++) { const f = frac(t * 0.05 + noise(i)); glow(g, at(c, noise(i, 2)) + Math.sin(t * 0.5 + i) * 12, lerp(376, 250, f), 7, "#ffdc8a", Math.sin(f * PI) * 0.9); } } return; }
      veil(c, "#2a2b66", 0.2 * dark); g.save(); g.beginPath(); place.body.forEach(([x, q]) => g.lineTo(M.x + x * M.w, M.y + q * M.h)); g.clip();
      g.fillStyle = `rgba(38,44,110,${0.34 * dark})`; g.fillRect(M.x - M.w, y, M.w * 2, H - y); const v = g.createLinearGradient(0, y - 130, 0, y + 26); v.addColorStop(0, fade("#ffcf7a", 0.5 * gold)); v.addColorStop(0.72, fade("#ffab4a", 0.95 * gold)); v.addColorStop(0.86, fade("#ff8f6a", 0.6 * gold)); v.addColorStop(1, fade("#ff7a7a", 0)); g.globalCompositeOperation = "soft-light"; for (let i = 0; i < 2; i++) { g.fillStyle = v; g.fillRect(M.x - M.w, M.y - 10, M.w * 2, H); } g.globalCompositeOperation = "source-over"; g.globalAlpha = 0.2; g.fillStyle = v; g.fillRect(M.x - M.w, M.y - 10, M.w * 2, H); g.restore();
      const first = soft(a, 2.6, 4.2) * (1 - soft(a, 8, 13)), rest = soft(a, 4, 9) * gold, q = 0.85 + 0.15 * Math.sin(t * 2.2); glow(g, M.x, M.y + 6, 64, "#ffd98a", 0.9 * Math.max(first, rest * 0.6)); glow(g, M.x, M.y + 2, 20, "#ffffff", first * q); // a star of light on the very top
      if (first > 0) { g.globalAlpha = first * q; g.fillStyle = "#fffbe8"; for (const [l, w, e] of [[46, 1.5, 0], [30, 1.3, PI / 2], [17, 1, PI / 4], [17, 1, -PI / 4]]) { g.save(); g.translate(M.x, M.y + 2); g.rotate(e); g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, w, l, 0); g.quadraticCurveTo(0, -w, -l, 0); g.fill(); g.restore(); } g.globalAlpha = 1; }
      if (rest > 0) { g.globalCompositeOperation = "lighter"; for (let i = 0; i < 9; i++) { const e = (i - 4) * 0.17 + Math.sin(t * 0.1 + i) * 0.04, l = M.h * 1.15, X = M.x + Math.sin(e) * l, r = g.createLinearGradient(M.x, M.y, X, M.y + Math.cos(e) * l); r.addColorStop(0, fade("#ffcf8a", 0.07 * rest)); r.addColorStop(1, fade("#ffdca0", 0)); g.fillStyle = r; g.beginPath(); g.moveTo(M.x, M.y); g.lineTo(X - 44, M.y + Math.cos(e) * l); g.lineTo(X + 44, M.y + Math.cos(e) * l); g.fill(); } g.globalCompositeOperation = "source-over"; }
    } },
    { on: "back", life: (c) => (c.w + 420) / 38, play(c, s) { // cranes cross in front of the mountain in a slow V
      const { g } = c, M = place.top, d = s.dir, n = c.wide ? 13 : 9, k = c.wide ? 0.78 : 0.56, x0 = edge(c, d, 40) + d * s.age * 38, y0 = (c.wide ? M.y + M.h * 0.36 : M.y + M.h * 0.3) + Math.sin(s.age * 0.3) * 7 - s.age * 0.6, m: M = (v) => mix(s.m(v), c.part === "evening" ? "#ffb48a" : c.part === "morning" ? "#ffd9c0" : "#ffffff", 0.14);
      for (let i = n - 1; i >= 0; i--) { const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, x = x0 - d * row * 41 * k, y = y0 + row * side * 17 * k * (side < 0 ? 0.72 : 1) + Math.sin(s.age * 0.8 + i * 1.9) * 2.2, under = !c.wide || x > at(c, 0.42) ? 1 : clamp((y - c.low) / 24, 0.2, 1); g.save(); g.globalAlpha = under; g.translate(x, y); g.scale(d * k, k); g.rotate(-0.03); crane(g, 0.18 + 0.82 * Math.sin(s.age * 3.1 - row * 0.55 + side * 0.15), m); g.restore(); }
    } },
  ], true);
}

// ------------------------------------------------------------------ the beach at night
export type Sea = { beach: (c: Ctx, x: number) => number; moon: (c: Ctx) => number[]; edge: number; turtle: (g: G, gait: number, go: number, m: M, young?: boolean) => void };
function dolphin(g: G, m: M, bend: number) { // about 52 long, its middle on 0,0
  const v = g.createLinearGradient(0, -9, 0, 9); v.addColorStop(0, m("#7fa6d0")); v.addColorStop(0.45, m("#4a6f9f")); v.addColorStop(0.75, m("#a9c6e0")); v.addColorStop(1, m("#e8f3fb")); g.fillStyle = v; g.beginPath(); g.moveTo(31, 1); g.quadraticCurveTo(26, -1.4, 22, -2.4); g.bezierCurveTo(18, -9, 6, -10, -4, -7); g.quadraticCurveTo(-16, -3.5, -25, 1 + bend); g.lineTo(-25, 3.4 + bend); g.quadraticCurveTo(-12, 5.4, 2, 6.4); g.bezierCurveTo(14, 7, 20, 4.6, 24, 2.6); g.quadraticCurveTo(28, 2.8, 31, 1); g.fill();
  g.fillStyle = m("#3a5b8a"); g.beginPath(); g.moveTo(2, -8.6); g.quadraticCurveTo(-3, -16, -9, -16); g.quadraticCurveTo(-6, -11, -7, -6.4); g.fill(); g.beginPath(); g.moveTo(-23, 2 + bend); g.quadraticCurveTo(-30, -4 + bend * 1.6, -37, -4.5 + bend * 2); g.quadraticCurveTo(-32, 1 + bend * 1.5, -33, 2 + bend * 1.6); g.quadraticCurveTo(-33, 6 + bend * 1.5, -36, 9 + bend * 1.6); g.quadraticCurveTo(-29, 7 + bend, -23, 3.5 + bend); g.fill(); g.beginPath(); g.moveTo(12, 4); g.quadraticCurveTo(8, 12, 1, 14); g.quadraticCurveTo(2, 8, 5, 4.6); g.fill(); g.fillStyle = "#0d1830"; dot(g, 19.5, -1.6, 0.9);
}
export function skyGraces(p: Sea) {
  const KIDS = 11;
  return teller([
    { on: "sea front", life: () => 42, play(c, s) { // little turtles hatch, and follow the moonlight to the sea
      const { g, t } = c, mx = c.wide ? p.moon(c)[0] : at(c, 0.5), n = c.wide ? KIDS : 7, nx = mx - (c.wide ? 128 : 84), ny = 372, a = s.age, light = swell(s, 5, 5), shoreY = p.beach(c, mx);
      if (s.on === "sea") { for (let i = 0; i < 16; i++) { const f = i / 15; pool(c, mx, lerp(p.edge + 3, shoreY - 2, f), 18 + f * 52, 7, "#fff0cf", 0.3 * light); } for (let i = 0; i < 26; i++) { const f = i / 26, y = lerp(p.edge + 2, shoreY - 2, f); g.fillStyle = `rgba(255,248,226,${light * 0.75 * Math.sin(t * 1.8 + i * 2.2) ** 2})`; oval(g, mx + Math.sin(i * 5.1 + t * 0.4) * (6 + f * 22), y, 4 + f * 13 * noise(i, 2), 0.6 + f * 0.7); } }
      else { pool(c, mx, shoreY + 16, 110, 26, "#fff0cc", 0.42 * light); pool(c, nx, ny + 1, 24 * s.k, 7 * s.k, "#2a2440", 0.9 * light); g.fillStyle = fade("#d8c3bf", 0.55 * light); for (let i = 0; i < 9; i++) oval(g, nx + Math.cos(i * 0.7) * 15 * s.k, ny + 1 + Math.sin(i * 0.7) * 4.2 * s.k, 3.4 * s.k, 1.3 * s.k); }
      for (let i = 0; i < n; i++) { const b = a - 3 - i * 1.25, go = 10 + noise(i) * 2.4, tx = mx + (noise(i, 2) - 0.5) * 40, ty = p.beach(c, tx) + 1, f = b / go, z = (0.62 + noise(i, 3) * 0.1) * s.k; if (b < 0) continue;
        if (f < 1 && s.on === "front") { const e = f * (1 + 0.04 * Math.sin(b * 2)), x = lerp(nx, tx, e), y = lerp(ny, ty, e ** 0.9), up = soft(b, 0, 1.1); g.globalAlpha = up; put(c, x, y + Math.sin(i * 3) * 2 * (1 - f), z * lerp(1, 0.86, f), 1, (q) => { q.rotate(-0.2); p.turtle(q, t * 7.5 + i, 1, (v) => mix(s.m(v), "#e8dfc6", 0.2), true); }, 15, (1 - up) * -3); g.globalAlpha = 1; for (let j = 1; j < 6; j++) { const q = e - j * 0.035; if (q < 0) break; g.fillStyle = `rgba(30,28,60,${0.2 * (1 - j / 6)})`; for (const w of [-1, 1]) oval(g, lerp(nx, tx, q), lerp(ny, ty, q ** 0.9) + w * 1.8 + 1, 1.5, 0.7); } }
        else if (f >= 1 && s.on === "sea") { const w = (b - go) / 14; if (w > 1) continue; const x = lerp(tx, mx + (noise(i, 2) - 0.5) * 9, ease(w)), y = lerp(ty - 3, p.edge + 5, w ** 0.8), q = z * (1 - w * 0.72), o = 1 - soft(w, 0.7, 1); g.strokeStyle = `rgba(255,250,230,${0.65 * o})`; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x - 20 * q, y + 11 * q); g.quadraticCurveTo(x - 3, y, x, y - 3 * q); g.quadraticCurveTo(x + 3, y, x + 20 * q, y + 11 * q); g.stroke(); g.fillStyle = fade(s.m("#33474a"), o); oval(g, x, y, 11 * q, 5.5 * q); g.fillStyle = fade(s.m("#8fb0a0"), o); oval(g, x - 1, y - 1.3 * q, 7.5 * q, 3 * q); dot(g, x, y - 6.4 * q, 2.7 * q); } }
    } },
    { on: "sea", life: () => 32, play(c, s) { // every wave breaks in blue light, and a dolphin draws a line of it
      const { g, t } = c, on = swell(s, 4, 6), a = s.age, d = s.dir; veil(c, "#05102e", 0.2 * on); g.save(); g.lineCap = "round"; g.lineJoin = "round";
      for (let j = 0; j < 5; j++) { const f = frac(a * 0.055 + j / 5), id = Math.floor(a * 0.055 + j / 5) * 5 + j, hot = ease(part(f, 0.25, 0.9)) * (1 - part(f, 0.96, 1)); if (hot <= 0.01) continue; const y = (x: number) => lerp(p.edge + 10, p.beach(c, x) + 2, f ** 1.3) + Math.sin(x * 0.019 + id * 2) * (2 + f * 3) + Math.sin(x * 0.047 + id) * 1.3, step = c.w / 44;
        for (let i = 0; i < 44; i++) { const x = c.L + (i + 0.5) * step, k = on * hot * clamp(0.35 + 0.9 * Math.sin(x * 0.011 + id * 2.4) + 0.35 * Math.sin(x * 0.05 + t)); if (k < 0.03) continue; pool(c, x, y(x), step * 1.9, 7 + f * 11, "#3fb8ff", 0.62 * k); g.strokeStyle = `rgba(190,246,255,${0.85 * k})`; g.lineWidth = 0.8 + f * 1.5; g.beginPath(); g.moveTo(x - step / 2, y(x - step / 2)); g.lineTo(x + step / 2, y(x + step / 2)); g.stroke(); } }
      for (let i = 0; i < (c.wide ? 90 : 40); i++) { const x = at(c, noise(i, 2)), v = noise(i, 3), y = lerp(p.edge + 16, p.beach(c, x) + 3, v), k = on * Math.sin(t * (0.8 + noise(i, 4)) + i * 2) ** 8; if (k > 0.05) { glow(g, x, y, 5, "#58d0ff", k); g.fillStyle = `rgba(215,250,255,${k})`; dot(g, x, y, 0.7); } }
      const z = c.wide ? 1.12 : 0.8, v = (c.w * 0.86 + 120) / 19, sea = c.wide ? 303 : 300, T = (b: number) => { const q = frac(b / 3.8), leap = part(q, 0.3, 0.72), up = leap > 0 && leap < 1 ? Math.sin(leap * PI) : 0; return [edge(c, d, 30) + d * b * v, sea + (up ? -up * 44 * z : 5 * Math.sin(q * 9) + 7), up]; }, b = a - 6; // dives and leaps by turns
      if (b > 0) { for (let i = 34; i >= 0; i--) { const q = b - i * 0.075; if (q < 0) continue; const [x, y, up] = T(q), k = on * (1 - i / 35), yy = up ? y + i * i * 0.022 : y; glow(g, x - d * 20 * z, yy, (up ? 9 : 14) * z * (1 - i / 60), "#45c4ff", 0.62 * k); if (i % 2) { g.fillStyle = `rgba(205,250,255,${k * 0.9})`; dot(g, x - d * 20 * z + (noise(Math.floor(q * 13)) - 0.5) * 9, yy + (noise(Math.floor(q * 13), 2) - 0.5) * 9, 0.9); } }
        const [x, y, up] = T(b), [x1, y1] = T(b + 0.06), q = frac(b / 3.8); if (up > 0) { g.save(); g.beginPath(); g.rect(c.L, 0, c.w, sea + 2); g.clip(); g.translate(x, y); g.scale(d * z, z); g.rotate(Math.atan2(y1 - y, Math.abs(x1 - x))); g.globalAlpha = Math.min(1, on * 2); dolphin(g, s.m, Math.sin(a * 7) * 1.8); g.restore(); } for (const w of [0.3, 0.72]) { const e = (q - w) * 3.8, wx = x - d * e * v; if (e > 0) { rings(c, wx, sea + 2, e, 30 * z, 0.16, "#8fe6ff"); pool(c, wx, sea + 2, 60 * z, 12 * z, "#45c4ff", on * clamp(1 - e / 1.3)); } } }
      g.restore();
    } },
  ], true);
}
