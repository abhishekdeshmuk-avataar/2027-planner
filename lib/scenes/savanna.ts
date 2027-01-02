import { chisel, leaves, pebbles, sward } from "./detail";
import { season, wind } from "../weather";
import { rnd } from "../art";
import { at, boing, clamp, cloud, dot, down, fade, glow, H, mix, moonAt, oval, rays, TAU, turf, type Ctx, type G, type Item, type Part, type Scene } from "./kit";
import { puff, darkness, fit, flock, land, specks, spot, starfield, tint, type M } from "./parts";
import { savannaGraces } from "./graces-b";
import { soft } from "./story";
import { savannaTales, type Plain } from "./tales-b";
import { gapAt, inSavanna } from "./visits";

const SKY: Record<Part, string[]> = { morning: ["#a6b8e6", "#f0c4cf", "#ffcfa3", "#ffe9b8"], day: ["#4ea3e2", "#8cc8f0", "#cde7ee", "#fbeec6"], evening: ["#4b2a63", "#b0434f", "#f4763c", "#ffc25a"], night: ["#0a1030", "#182250", "#3a3b70", "#7a5a78"] };
const GRASS: Record<Part, [string, string]> = { morning: ["#f0cb83", "#b98a58"], day: ["#ecca72", "#b08a3c"], evening: ["#e0893f", "#6d3340"], night: ["#5f5f8a", "#262b56"] };
const mid = (x: number) => 283 + 5 * Math.sin(x / 170 + 0.5) + 2 * Math.sin(x / 61), near = (x: number) => 330 + 6 * Math.sin(x / 150 + 2) + 3 * Math.sin(x / 63);

export function elephant(g: G, x: number, y: number, s: number, gait: number, up: number, t: number, m: M) {
  const hide = m("#8f8a98"), deep = m("#6c6779"), lit = m("#aaa5b0"), bob = Math.sin(gait * 2) * 0.8; g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = "round"; g.lineJoin = "round";
  const leg = (hx: number, ph: number, c: string) => { const sw = Math.sin(ph) * 6, lift = Math.max(0, Math.cos(ph)) * 2.5; g.strokeStyle = c; g.lineWidth = 11; g.beginPath(); g.moveTo(hx, -28 + bob); g.quadraticCurveTo(hx + sw * 0.3, -15, hx + sw, -6 - lift); g.stroke(); g.fillStyle = m("#d9d2cf"); for (const e of [-3, 0, 3]) oval(g, hx + sw + e + 0.6, -1.2 - lift, 1.3, 1); };
  leg(-15, gait + Math.PI, deep); leg(17, gait, deep); g.translate(0, bob);
  g.strokeStyle = deep; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-29, -42); g.quadraticCurveTo(-36, -34, -33 + Math.sin(t * 2) * 2, -22); g.stroke();
  const v = g.createLinearGradient(0, -60, 0, -14); v.addColorStop(0, lit); v.addColorStop(0.5, hide); v.addColorStop(1, deep); g.fillStyle = v;
  g.beginPath(); g.moveTo(-31, -32); g.bezierCurveTo(-33, -52, -14, -60, 4, -57); g.bezierCurveTo(20, -60, 32, -50, 31, -36); g.bezierCurveTo(30, -20, 16, -17, 0, -16); g.bezierCurveTo(-20, -16, -30, -18, -31, -32); g.fill();
  leg(-21, gait, hide); leg(11, gait + Math.PI, hide);
  g.fillStyle = v; g.beginPath(); g.ellipse(35, -47, 13.5, 14.5, 0.1, 0, TAU); g.fill();
  const P = [[45, -44], [51 + up * 6, -32 - up * 8], [48 + up * 18, -14 - up * 34], [53 + Math.sin(t * 1.3) * 2 + up * 16, -5 - up * 66]]; // the trunk hangs, or lifts to blow
  for (let i = 0; i <= 16; i++) { const f = i / 16, q = (k: number) => (1 - f) ** 3 * P[0][k] + 3 * f * (1 - f) ** 2 * P[1][k] + 3 * f * f * (1 - f) * P[2][k] + f ** 3 * P[3][k]; g.fillStyle = i % 2 ? hide : mix(hide, deep, 0.18); dot(g, q(0), q(1), 6.2 - f * 3.6); }
  g.fillStyle = m("#fff6e4"); g.beginPath(); g.moveTo(42, -36); g.quadraticCurveTo(50, -27, 57, -33); g.quadraticCurveTo(49, -31, 45, -39); g.fill();
  const flap = 1 + 0.1 * Math.sin(t * 1.9); g.save(); g.translate(29, -50); g.scale(flap, 1); g.fillStyle = deep; g.beginPath(); g.moveTo(3, -9); g.bezierCurveTo(-14, -14, -20, 2, -12, 16); g.bezierCurveTo(-7, 24, 2, 18, 5, 6); g.fill(); g.fillStyle = m("#b3939c"); g.beginPath(); g.moveTo(1, -5); g.bezierCurveTo(-10, -9, -15, 3, -9, 13); g.bezierCurveTo(-5, 18, 0, 13, 2, 4); g.fill(); g.restore();
  g.fillStyle = m("#2b2030"); dot(g, 40, -50, 1.4); g.restore();
}
function giraffe(g: G, x: number, y: number, s: number, dir: number, t: number, m: M) {
  const coat = m("#f0c271"), deep = m("#c8934a"), patch = m("#a8622f"), nod = Math.sin(t * 0.45) * 0.05 + Math.sin(t * 0.17) * 0.05; g.save(); g.translate(x, y); g.scale(dir * s, s); g.lineCap = "round";
  const leg = (hx: number, c: string, e: number) => { g.strokeStyle = c; g.lineWidth = 4.4; g.beginPath(); g.moveTo(hx, -50); g.lineTo(hx + e, -24); g.stroke(); g.lineWidth = 2.8; g.beginPath(); g.moveTo(hx + e, -24); g.lineTo(hx + e * 0.4, -2); g.stroke(); g.fillStyle = m("#6b4630"); g.fillRect(hx + e * 0.4 - 2, -2.6, 4.2, 2.6); };
  leg(-11, deep, -1); leg(13, deep, 1); g.strokeStyle = deep; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-18, -55); g.quadraticCurveTo(-24, -48, -22 + Math.sin(t * 2) * 1.5, -36); g.stroke(); g.fillStyle = m("#5b3a2a"); oval(g, -22 + Math.sin(t * 2) * 1.5, -34, 1.4, 3);
  const spots = (pts: number[][]) => { g.fillStyle = patch; for (const [a, b, r] of pts) { g.beginPath(); for (let j = 0; j < 6; j++) { const e = (j / 6) * TAU + a, q = r * (0.85 + 0.25 * Math.sin(a * 3 + j * 2)); g.lineTo(a + Math.cos(e) * q, b + Math.sin(e) * q); } g.fill(); } };
  const body = new Path2D("M-19-55Q-17-64-6-64Q8-66 17-69Q22-60 19-50Q10-43-4-45Q-18-46-19-55z"); g.fillStyle = coat; g.fill(body); g.save(); g.clip(body); spots([[-14, -58, 3.6], [-6, -60, 3.8], [3, -61, 3.8], [11, -63, 3.6], [-10, -51, 3.5], [-1, -52, 4], [8, -54, 4], [16, -57, 3.6], [15, -48, 3.2], [5, -46, 2.6]]); g.restore();
  leg(-15, coat, 0.5); leg(16, coat, -0.5);
  g.save(); g.translate(14, -62); g.rotate(0.3 + nod); const neck = new Path2D("M-7 4Q-3-24-2-46L3.600-46Q5-22 9 2z"); g.fillStyle = coat; g.fill(neck); g.save(); g.clip(neck); spots([[-2, -3, 3.4], [5, -6, 3.2], [-1, -12, 3], [4, -16, 2.8], [-1, -21, 2.6], [3, -26, 2.5], [-0.5, -31, 2.2], [2.5, -36, 2], [0, -41, 1.8]]); g.restore();
  g.strokeStyle = m("#8d5429"); g.lineWidth = 1.8; g.beginPath(); g.moveTo(-6.5, 0); g.quadraticCurveTo(-3.4, -24, -2.4, -45); g.stroke();
  g.translate(0.5, -46); g.rotate(-0.12 - nod); g.strokeStyle = m("#8d5429"); g.lineWidth = 1.5; for (const e of [-0.5, 2.4]) { g.beginPath(); g.moveTo(e, -3); g.lineTo(e - 0.6, -8.4); g.stroke(); g.fillStyle = m("#5b3a2a"); dot(g, e - 0.6, -8.8, 1.2); }
  g.fillStyle = coat; g.beginPath(); g.moveTo(-3.6, 1); g.quadraticCurveTo(-3.6, -5, 2, -5); g.quadraticCurveTo(8, -3.5, 13, 0.5); g.quadraticCurveTo(14.500, 3.5, 11, 4); g.quadraticCurveTo(4, 4.600, -1, 4); g.fill(); g.fillStyle = m("#d9a45c"); oval(g, 11.4, 2, 2.6, 2); g.fillStyle = deep; oval(g, -5, -2.6, 3.4, 1.4, 0.35); g.fillStyle = m("#2b2030"); dot(g, 3.4, -1.6, 1); g.restore(); g.restore();
}
/** An umbrella thorn tree, feet on 0,0. Bare while it waits, a wide green roof with blossom when it is done. */
function acacia(g: G, i: number, h: Item | null, a: number, t: number, m: M) {
  const r = rnd(i * 7 + 3), bark = m("#6d4636"), lit = m("#94674c"), sway = Math.sin(t * 0.8 + i) * 0.01, tips: number[][] = []; g.rotate(sway); g.lineCap = "round"; g.lineJoin = "round";
  const limb = (x0: number, y0: number, x1: number, y1: number, w: number) => { g.strokeStyle = bark; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + (x1 - x0) * 0.25, y0 + (y1 - y0) * 0.65, x1, y1); g.stroke(); g.strokeStyle = fade(lit, 0.7); g.lineWidth = w * 0.25; g.beginPath(); g.moveTo(x0 - w * 0.2, y0); g.quadraticCurveTo(x0 + (x1 - x0) * 0.25 - w * 0.2, y0 + (y1 - y0) * 0.65, x1, y1); g.stroke(); };
  const e = r() < 0.5 ? -1 : 1; limb(0, 2, 2 * e, -28, 7); for (const [X, Y, w] of [[-27, -57, 4], [-9, -62, 3.4], [12, -61, 3.4], [29, -55, 4]]) { limb(2 * e, -27, X, Y, w); tips.push([X, Y]); for (const d of [-9, 8]) limb(X * 0.82, Y * 0.9, X + d, Y - 7, 1.5); }
  const k = 0.5 + 0.5 * a, dark = m(mix("#7d7a45", "#3f7a45", a)), leaf = m(mix("#a9a25c", "#79b04f", a)), pale = m(mix("#c6bd78", "#b5d86f", a));
  for (const [col, dy, sc] of [[dark, 0, 1], [leaf, -4, 0.9], [pale, -8, 0.62]] as [string, number, number][]) { g.fillStyle = col; for (const [x, y, w, hh] of [[-30, -62, 21, 7.5], [-8, -69, 25, 9], [14, -68, 24, 8.5], [33, -60, 19, 7]]) oval(g, x * (0.9 + 0.1 * k) - (sc < 0.7 ? 4 : 0), y + dy, w * k * sc, hh * k * sc); }
  if (h) { for (const [x, y, w] of [[-30, -64, 21], [-8, -72, 25], [14, -71, 24], [33, -62, 19]]) leaves(g, x * (0.9 + 0.1 * k), y, w * k, 8 * k, pale, dark, 26, i * 9 + Math.round(w)); g.strokeStyle = fade(m("#4a2c26"), 0.5); g.lineWidth = 0.6; g.beginPath(); for (let j = 0; j < 7; j++) { const Y = -2 - j * 3.7, X = e * (j / 7) * 1.8 - 2 + ((j * 3) % 5); g.moveTo(X, Y); g.lineTo(X + 0.6, Y - 3.4); } g.stroke(); }
  if (h && a > 0.02) for (let j = 0; j < 26; j++) { const x = (r() - 0.5) * 88, y = -66 + (r() - 0.5) * 15 - 5 * Math.cos(x / 30), q = clamp(a * 1.6 - r() * 0.6); g.fillStyle = m(j % 3 ? h.c : h.l); dot(g, x, y, 2.7 * q); g.fillStyle = "#fff3c4"; dot(g, x, y, 0.8 * q); }
}

/** The plains turn green when the rains come. */
const plains = (p: Part) => (season() === "rains" ? [mix(GRASS[p][0], p === "night" ? "#3f6a6a" : "#9cc45a", 0.6), mix(GRASS[p][1], p === "night" ? "#1f3a50" : "#4f8a40", 0.6)] : GRASS[p]);
export function savanna(): Scene {
  const life = inSavanna(near), plain: Plain = { gap: (r) => r, pool: { x: 0, y: 0, w: 1 }, elephant }, tale = savannaTales(plain), grace = savannaGraces(plain);
  const s = rnd(61), stars = starfield(s, 140), flies = specks(s, 20, 265), birds = flock();
  const blades = turf(17, [{ y: (x) => near(x) + 4, gap: 7, h: [8, 17], n: 4 }, { y: () => 383, gap: 8, h: [15, 30], n: 4 }]);
  let shown = 1, walked = 300, gait = 0, call = [0, 0, 0], drops: { x: number; y: number; vx: number; vy: number; age: number }[] = [], who = -1, wait = 0;
  const herd = (c: Ctx, i: number) => { const k = (c.wide ? 1 : 0.68) * [1, 0.86, 0.5][i], x = c.L - 90 + (walked % (c.w + 420)) - [0, 104, 188][i] * (c.wide ? 1 : 0.68); return [x, mid(x) + 5, k]; };
  const over = (c: Ctx, x: number, y: number) => [0, 1, 2].findIndex((i) => { const [X, Y, k] = herd(c, i); return Math.abs(x - X - 8 * k) < 48 * k && y > Y - 66 * k && y < Y + 5; });
  const pool = (c: Ctx) => ({ x: at(c, c.wide ? 0.79 : 0.74), y: 306, w: c.wide ? 86 : 52 });
  return {
    hot: (c, x, y) => over(c, x, y) >= 0,
    tap(c, x, y) {
      const i = over(c, x, y);
      if (i >= 0) { who = i; wait = 2.6; return; }
      birds.up(c, x, clamp(y, 200, 350), 14);
    },
    back(c) {
      const g = c.g, p = c.part, q = rnd(5), sky = SKY[p], [A, B] = plains(p), m = tint(p, "#141b46", "#6a2c48"), low = p === "morning" || p === "evening", sx = at(c, c.wide ? 0.63 : 0.5), sy = low ? 212 : c.wide ? Math.max(66, c.T + 66) : c.low + 18;
      g.fillStyle = down(g, c.T, 256, sky); g.fillRect(c.L, 0, c.w, H);
      if (p === "night") moonAt(g, sx, sy, c.wide ? 20 : 15); else { glow(g, sx, sy, low ? 260 : 120, p === "evening" ? "#ffb04a" : "#fff2c0", 0.9); g.fillStyle = p === "evening" ? "#ffd978" : "#fff8df"; dot(g, sx, sy, low ? (c.wide ? 46 : 34) : 19); }
      if (p !== "night") for (const [u, y, k] of c.wide ? [[0.36, 142, 0.5], [0.72, 168, 0.42], [0.03, 158, 0.36]] : [[0.1, c.low + 6, 0.3]]) cloud(g, at(c, u), y, k, mix("#ffffff", sky[2], 0.25), mix(sky[2], "#ffffff", 0.2), 0.6);
      // the great mountain, flat on top, with snow
      const mx = at(c, c.wide ? 0.27 : 0.24), mw = c.wide ? 300 : 150, my = c.wide ? 168 : Math.max(c.low + 30, 205), stone = mix(mix("#7f86b8", sky[2], 0.5), "#1a2150", p === "night" ? 0.45 : 0);
      g.fillStyle = down(g, my, 256, [stone, mix(stone, sky[3], 0.75)]); g.beginPath(); g.moveTo(mx - mw, 258); g.bezierCurveTo(mx - mw * 0.55, 246, mx - mw * 0.36, my + 12, mx - mw * 0.17, my + 2); g.quadraticCurveTo(mx - mw * 0.08, my - 3, mx, my + 2); g.quadraticCurveTo(mx + mw * 0.09, my - 3, mx + mw * 0.16, my + 3); g.bezierCurveTo(mx + mw * 0.38, my + 16, mx + mw * 0.6, 247, mx + mw, 258); g.fill(); g.save(); g.clip(); chisel(g, mx, my - 16, mw * 0.86, 262 - my, c.wide ? 240 : 120, 161, mix(stone, "#ffffff", 0.5), mix(stone, "#2a3468", 0.45), 0.26, 0.2); g.restore();
      g.fillStyle = mix("#ffffff", sky[1], p === "night" ? 0.55 : 0.12); g.beginPath(); g.moveTo(mx - mw * 0.24, my + 9); g.quadraticCurveTo(mx - mw * 0.17, my + 1, mx - mw * 0.1, my); g.quadraticCurveTo(mx, my + 3, mx + mw * 0.1, my); g.quadraticCurveTo(mx + mw * 0.18, my + 3, mx + mw * 0.24, my + 10); for (const [e, d] of [[0.19, 11], [0.14, 24], [0.1, 13], [0.05, 27], [0, 14], [-0.05, 23], [-0.09, 12], [-0.14, 25], [-0.19, 12]]) g.lineTo(mx + mw * e, my + d * mw / 300); g.fill(); g.save(); g.clip(); chisel(g, mx, my - 12, mw * 0.5, 44, 36, 162, "#ffffff", mix(stone, sky[1], 0.4), 0.5, 0.2); g.restore();
      // plains, paler the further away they are
      const pale = (k: number) => mix(mix(A, "#8fae5a", p === "day" || p === "morning" ? 0.18 : 0), sky[3], k);
      land(c, (x) => 251 + 2 * Math.sin(x / 120), 250, 290, pale(0.5), pale(0.1));
      for (let i = 0; i < (c.wide ? 15 : 7); i++) { const x = at(c, q()), k = 0.13 + q() * 0.14, y = 254 + k * 34; g.save(); g.translate(x, y); g.scale(k, k); const ink = mix(mix("#5c7a48", "#1a2150", p === "night" ? 0.6 : 0), sky[3], 0.42 - k * 0.5); acacia(g, i + 20, null, 1, 0, () => ink); g.restore(); }
      land(c, mid, 276, 340, mix(A, "#ffffff", 0.1), mix(A, B, 0.5));
      sward(c, (x) => mid(x) + 3, 330, 240, mix(A, "#ffffff", 0.42), B, 163); { const r = rnd(164); for (let i = 0; i < (c.wide ? 16 : 7); i++) { const x = at(c, r()), y = mid(x) + 1 + r() * 12, k = 5 + r() * 7; g.fillStyle = fade(B, 0.35); oval(g, x + 2, y + 1, k * 1.3, 1.6); puff(g, x, y - k * 0.5, k * 1.1, k * 0.8, m(i % 3 ? "#a8ad5c" : "#c9b668"), m(i % 3 ? "#66773c" : "#8a7a40"), r, 6); leaves(g, x, y - k * 0.5, k * 1.1, k * 0.8, m("#d3cf86"), m("#566634"), 16, 165 + i); } if (c.wide) for (const [u, k] of [[0.615, 0.8]]) { const x = at(c, u), y = mid(x) + 16; g.fillStyle = fade(B, 0.35); oval(g, x + 4, y, 13 * k, 2.4); g.fillStyle = m("#b5764a"); g.beginPath(); g.moveTo(x - 9 * k, y); g.quadraticCurveTo(x - 6 * k, y - 12 * k, x - 3 * k, y - 23 * k); g.quadraticCurveTo(x - k, y - 29 * k, x + k, y - 20 * k); g.quadraticCurveTo(x + 4 * k, y - 21 * k, x + 5 * k, y - 11 * k); g.quadraticCurveTo(x + 8 * k, y - 6 * k, x + 10 * k, y); g.fill(); g.fillStyle = fade(m("#6d3f30"), 0.6); g.beginPath(); g.moveTo(x + k, y - 20 * k); g.quadraticCurveTo(x + 4 * k, y - 21 * k, x + 5 * k, y - 11 * k); g.quadraticCurveTo(x + 8 * k, y - 6 * k, x + 10 * k, y); g.lineTo(x + 2 * k, y); g.fill(); g.fillStyle = m("#4f2c24"); for (const [a1, b1] of [[-2, -14], [1, -8], [-4, -5], [3, -13]]) dot(g, x + a1 * k, y + b1 * k, 0.8 * k); } } // thorn bushes, and the towers termites build
      const o = pool(c); g.fillStyle = m("#a5793f"); oval(g, o.x, o.y, o.w * 1.12, 11); g.fillStyle = down(g, o.y - 8, o.y + 9, [mix(sky[2], "#4aa3b8", 0.3), mix(sky[1], "#2b6f92", 0.4)]); oval(g, o.x, o.y + 1, o.w, 8);
      for (let i = 0; i < 90; i++) { const x = at(c, q()), y = mid(x) + 8 + q() * 36; if (Math.abs(x - o.x) < o.w * 1.15 && Math.abs(y - o.y) < 14) continue; g.strokeStyle = fade(i % 2 ? B : mix(A, "#ffffff", 0.3), 0.45); g.lineWidth = 1; g.beginPath(); for (const e of [-3, 0, 3]) { g.moveTo(x, y); g.quadraticCurveTo(x + e * 0.3, y - 4, x + e, y - 6 - q() * 3); } g.stroke(); }
      land(c, near, 324, H, mix(A, B, 0.22), B);
      sward(c, (x) => near(x) + 2, H, 280, mix(A, "#ffffff", 0.35), mix(B, "#3a2030", 0.3), 166); pebbles(c, (x) => near(x) + 8, H, 50, [m("#b08a68"), m("#8f6d58"), m("#d3b48c")], mix(B, "#3a2030", 0.4), 167);
      for (let i = 0; i < 18; i++) { const x = at(c, q()), y = near(x) + 10 + q() * 36, w = 20 + q() * 50; g.fillStyle = fade(i % 2 ? "#ffffff" : B, 0.09); oval(g, x, y, w, 3); }
    },
    live(c) {
      const { g, t, dt, part: p } = c, m = tint(p, "#141b46", "#6a2c48"), dark = darkness(p), [A, B] = plains(p), sky = SKY[p];
      stars(c, dark * (p === "night" ? 1 : 0.5), 215); if (p === "day") rays(g, at(c, c.wide ? 0.63 : 0.5), c.wide ? Math.max(66, c.T + 66) : c.low + 18, 22, 92, "#fff6d2", 0.2, t);
      const ink = m("#4a3248"); g.strokeStyle = ink; g.lineWidth = 1.3; g.lineCap = "round"; for (let i = 0; i < 7; i++) { const x = c.R + 60 - ((t * 13 + i * 15 + (i % 2) * 9) % (c.w + 200)), y = (c.wide ? 176 : c.low + 34) + Math.abs(i - 3) * 5 + Math.sin(t * 0.6 + i) * 3, f = Math.sin(t * 6 + i) * 2.4; g.beginPath(); g.moveTo(x - 5, y - f); g.quadraticCurveTo(x - 2, y - 1.6, x, y); g.quadraticCurveTo(x + 2, y - 1.6, x + 5, y - f); g.stroke(); }
      plain.pool = pool(c); grace.tell(c, "far", m); life.far(c, m);
      // water, flamingos and giraffes
      const o = pool(c); g.strokeStyle = fade("#ffffff", 0.45); g.lineWidth = 0.9; for (let i = 0; i < 8; i++) { const x = o.x - o.w * 0.7 + ((i * 41 + t * 4) % (o.w * 1.4)), y = o.y - 3 + (i % 4) * 2.6, w = (6 + 3 * Math.sin(t + i)) * (1 - Math.abs(x - o.x) / o.w); g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.stroke(); }
      giraffe(g, at(c, c.wide ? 0.895 : 0.9), 297, c.wide ? 0.94 : 0.6, -1, t, m); giraffe(g, at(c, c.wide ? 0.955 : 0.62), 303, c.wide ? 0.72 : 0.44, c.wide ? -1 : 1, t + 5, m);
      for (let i = 0; i < (c.wide ? 6 : 4); i++) { const x = o.x - o.w * 0.7 + i * o.w * 0.24, y = o.y + 2 + (i % 2) * 4, e = i % 3 === 1 ? -1 : 1, dip = Math.max(0, Math.sin(t * 0.5 + i * 2.1)) ** 4, herd = tale.now(5), up = herd ? soft(herd.age, 11.6 + i * 0.22, 16.5 + i * 0.22) * (1 - soft(herd.age, 37 + i * 0.3, 41.5 + i * 0.25)) : 0; g.save(); g.translate(x + up * 190, y - up * 150); if (up > 0) { if (up > 0.985) { g.restore(); continue; } g.globalAlpha = 1 - clamp(up * 3 - 2); const f = Math.sin(t * 9 + i) * 9; g.fillStyle = m("#ff8fa3"); for (const w of [-1, 1]) { g.beginPath(); g.moveTo(-4, -12); g.quadraticCurveTo(-2 + w * 5, -18 - f, -8 + w * 10, -19 - f * 1.5); g.quadraticCurveTo(0, -14, 4, -12); g.fill(); } } g.scale(e * 0.78, 0.78); g.strokeStyle = m("#e0708a"); g.lineWidth = 0.9; g.beginPath(); g.moveTo(-1, -9); g.lineTo(-1, 0); g.moveTo(1, -9); g.lineTo(2, -5); g.lineTo(0.5, -2); g.stroke(); g.fillStyle = m("#ff9db0"); oval(g, -0.5, -11.5, 5.4, 3.3, -0.2); g.fillStyle = m("#f0718c"); oval(g, -2.6, -11.4, 3.6, 2, -0.25); const hx = 7 + dip * 2, hy = -21 + dip * 19; g.strokeStyle = m("#ff9db0"); g.lineWidth = 1.7; g.beginPath(); g.moveTo(3.6, -12.500); g.bezierCurveTo(10, -14, 1 + dip * 8, -20 + dip * 8, hx - 1, hy); g.stroke(); g.fillStyle = m("#ff9db0"); dot(g, hx, hy, 1.6); g.strokeStyle = m("#3c2b38"); g.lineWidth = 1.2; g.beginPath(); g.moveTo(hx + 1.3, hy + 0.3); g.lineTo(hx + 3, hy + 1.9); g.stroke(); g.restore(); }
      plain.pool = o; plain.gap = (r) => gapAt(c, r); tale.tell(c, "pond", m); grace.tell(c, "pond", m);
      // the elephants
      if (!c.still) { wait = Math.max(0, wait - dt); const go = wait > 0 ? 0 : 1; walked += dt * 9 * go * (c.wide ? 1 : 0.7); gait += dt * 1.9 * go; call = call.map((v, i) => v + ((who === i && wait > 0.5 ? 1 : 0) - v) * (1 - Math.exp(-dt * 5))); }
      else walked = c.w * 0.6;
      shown = clamp(shown + (grace.now(0) ? -dt : dt) / 5); g.globalAlpha = shown; if (shown > 0) for (const i of [1, 2, 0]) { const [x, y, k] = herd(c, i); g.fillStyle = fade(B, 0.45); oval(g, x + 6 * k, y, 42 * k, 4 * k); elephant(g, x, y, k, gait * (i === 2 ? 1.5 : 1) + i, call[i], t + i, m); if (call[i] > 0.85 && drops.length < 90) for (let j = 0; j < 2; j++) drops.push({ x: x + 69 * k, y: y - 72 * k, vx: -10 + Math.random() * 40, vy: -46 - Math.random() * 34, age: 0 }); }
      g.globalAlpha = 1; g.fillStyle = "#e8f8ff"; for (const d of drops) { d.age += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 130 * dt; g.globalAlpha = clamp((1.3 - d.age) * 2) * 0.9; dot(g, d.x, d.y, 1.3); } g.globalAlpha = 1; drops = drops.filter((d) => d.age < 1.3);
      life.mid(c);
      // your habits
      blades(c, 0, mix(A, B, 0.45), 0.8); const n = c.items.length, z = fit(c, n, 96, 1.06);
      c.spots = c.items.map((h, i) => { const x = spot(c, i, n), y = [352, 343, 361][i % 3], q = z * (1 + (i % 4) * 0.05); g.fillStyle = fade(m("#4a2c3a"), 0.28); oval(g, x + 4, y + 1, 42 * q, 5 * q); if (h.a > 0.04) glow(g, x, y - 64 * q, 66 * q, h.l, h.a * (p === "night" ? 0.5 : 0.3)); g.save(); g.translate(x, y); g.scale(q, q); const b = boing(c, i); g.scale(b, b); g.rotate(c.still ? 0 : wind(x, t) * 0.05); acacia(g, i, h, h.a, c.still ? 0 : t, (v) => (p === "night" ? mix(v, "#141b46", 0.4 * (1 - h.a * 0.6)) : m(v))); g.restore(); return { x, y: y - 50 * q, r: Math.max(20, 40 * q) }; });
      tale.tell(c, "front", m); life.front(c); birds.draw(c, mix(ink, "#fff3da", p === "night" ? 0.7 : 0)); flies(c, "#ffe48a", p === "night" ? 0.9 : 0); blades(c, 1, mix(B, sky[0], 0.12), 1);
    },
  };
}
