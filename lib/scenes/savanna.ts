import { leaves, pebbles } from "./detail";
import { season, wind } from "../weather";
import { rnd } from "../art";
import { at, boing, clamp, cloud, dot, down, fade, glow, H, mix, moonAt, oval, rays, TAU, turf, type Ctx, type G, type Item, type Part, type Scene } from "./kit";
import { puff, darkness, fit, flock, land, specks, spot, starfield, tint, type M } from "./parts";
import { savannaGraces } from "./graces-b";
import { gazelle, giraffe, lying, rhino, roam, speck, zebra } from "./plains";
import { crag, hay } from "./wilds";
import { noise, pool as sheen, put, soft } from "./story";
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

/** A wild thorn tree, green but without blossom. */
const LEAF: Item = { c: "#8fae5a", d: "#5f7f3e", l: "#c8d98a", a: 0, on: false } as Item, TREE: Record<string, string> = { [mix("#7d7a45", "#3f7a45", 0)]: "#4d7040", [mix("#a9a25c", "#79b04f", 0)]: "#7d9a4c", [mix("#c6bd78", "#b5d86f", 0)]: "#b9c870" };
const LAIR = (c: Ctx) => ({ x: at(c, c.wide ? 0.6 : 0.3), y: 318, k: c.wide ? 1 : 0.66 });
/** The warm rocks where the lions sleep. */
function rocks(c: Ctx, m: M) {
  const { g } = c, { x, y, k } = LAIR(c), r = rnd(91); g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = "rgba(50,30,40,.26)"; oval(g, 8, 2, 84, 6);
  const stone = (d: string, lit: string, base: string, x0: number, x1: number, y0: number) => { const q = new Path2D(d), v = g.createLinearGradient(x0, y0, x1, 4); v.addColorStop(0, m(lit)); v.addColorStop(0.5, m(base)); v.addColorStop(1, m("#6b4a4c")); g.fillStyle = v; g.fill(q); g.save(); g.clip(q); for (let i = 0; i < 46; i++) { const X = x0 + r() * (x1 - x0), Y = y0 + r() * (4 - y0); g.fillStyle = fade(m(i % 2 ? "#f6d7ae" : "#5d3e42"), 0.13); g.beginPath(); g.ellipse(X, Y, 2 + r() * 8, 0.7 + r() * 2, -0.12, 0, TAU); g.fill(); } g.strokeStyle = fade(m("#4f3238"), 0.55); g.lineWidth = 0.9; for (let i = 0; i < 4; i++) { let X = x0 + (x1 - x0) * (0.2 + r() * 0.65), Y = y0; g.beginPath(); g.moveTo(X, Y); for (let j = 0; j < 5; j++) { X += (r() - 0.5) * 7; Y += -y0 / 5; g.lineTo(X, Y); } g.stroke(); } g.restore(); g.strokeStyle = fade(m("#ffe9c6"), 0.55); g.lineWidth = 1; };
  stone("M-22 3C-24-18-16-34 4-37C24-40 44-33 50-20C54-10 56-2 56 3z", "#d8ab83", "#ab7f6c", -22, 56, -38); stone("M-66 3C-70-8-62-20-44-22C-22-25 2-22 8-12C12-5 10 0 10 3z", "#e2b78c", "#b78a72", -66, 10, -23); stone("M40 4C39-7 48-14 60-13C74-12 82-4 82 4z", "#cfa07c", "#a07565", 40, 82, -13); stone("M-84 4C-84-3-76-7-68-5C-61-4-59 0-58 4z", "#cfa07c", "#a07565", -84, -58, -7);
  for (const [X, Y, w] of [[-74, 3, 9], [30, 4, 11], [66, 5, 8], [-30, 4, 8]]) leaves(g, X, Y - 3, w, w * 0.7, m("#d8c67c"), m("#8b8244"), 22, Math.round(X + 200)); g.restore();
}
const CLAY: Record<Part, { lit: string; rock: string; dark: string; moss: string; deep: string }> = {
  morning: { lit: "#ffd2ae", rock: "#cf8f7c", dark: "#80566c", moss: "#b9b878", deep: "#7c8060" }, day: { lit: "#f3c08c", rock: "#c77b55", dark: "#7f4a48", moss: "#a9b866", deep: "#6d8148" },
  evening: { lit: "#ffb25e", rock: "#c9503f", dark: "#5a2546", moss: "#b57a45", deep: "#6e3f45" }, night: { lit: "#7f86ba", rock: "#47497e", dark: "#1a1d4c", moss: "#4a6488", deep: "#232c58" },
};
/** Tablelands of red stone: [middle, half width, top], flat above, sheer at the rim, and a long apron of fallen rock. */
const tables = (c: Ctx, all: number[][], foot: number) => (x: number) => all.reduce((y, [u, w, top]) => { const q = (x - at(c, u)) / w, d = Math.abs(q), h = foot - top, step = q > 0.34 ? h * 0.1 : q < -0.56 ? h * 0.16 : 0; return Math.min(y, d < 0.74 ? top + step : d < 0.8 ? top + step + (h * 0.52 - step) * ((d - 0.74) / 0.06) : d < 1.3 ? top + h * (0.52 + 0.48 * Math.sin((clamp((d - 0.8) / 0.5) * Math.PI) / 2)) : foot + 20); }, foot + 20);
function mesas(c: Ctx, sky: string, grass: string) {
  const { g } = c, w = c.wide, tone = CLAY[c.part], lift = w ? 0 : Math.max(0, c.low + 34 - 176), r = rnd(83);
  for (const [all, seed, far] of (w ? [[[[0.49, 74, 196], [0.66, 128, 206], [0.93, 92, 200]], 41, 0.66], [[[0.02, 92, 176], [0.405, 42, 168]], 43, 0.42], [[[0.215, 128, 146]], 47, 0.14]] : [[[[0.6, 62, 212], [0.94, 54, 206]], 41, 0.62], [[[0.25, 92, 180]], 47, 0.16]]) as [number[][], number, number][]) {
    const top = tables(c, all.map(([u, a, y]) => [u, a, Math.min(y + lift, 226)]), 260); crag(c, { x0: c.L, x1: c.R + 2, top, foot: 262, seed, ...tone, haze: sky, far, green: 0.2, sun: -1 });
    for (const [u, a] of all) { const x0 = at(c, u); for (let i = 0; i < a * 0.5; i++) { const q = (r() * 2 - 1) * 1.28, x = x0 + q * a, apron = Math.abs(q) > 0.8 || r() < 0.3, y = apron ? Math.max(top(x), 222) + r() * (258 - Math.max(top(x), 222)) : top(x) + 1, z = (1.8 + r() * 3.6) * (1 - far * 0.4); if (y > 259 || (Math.abs(q) > 0.69 && Math.abs(q) < 0.9)) continue; g.fillStyle = fade(mix(i % 3 ? tone.deep : tone.moss, sky, far * 0.8), 0.85); oval(g, x, y - z * 0.3, z * 1.25, z * 0.62); } } // bushes along the rim and down the apron
    g.fillStyle = down(g, 224, 260, [fade(grass, 0), fade(mix(grass, sky, far * 0.5), 0.8)]); g.beginPath(); g.moveTo(c.L, 262); for (let x = c.L; x <= c.R + 4; x += 4) g.lineTo(x, Math.max(224, top(x) + 1)); g.lineTo(c.R + 4, 262); g.fill();
  }
}
/** Morning haze that lies along the foot of the cliffs. */
function mist(c: Ctx, T: number, color: string) {
  for (let i = 0; i < 9; i++) { const f = (noise(i) + T * 0.0016 * (1 + noise(i, 2))) % 1, k = c.wide ? 1 : 0.5; sheen(c, at(c, f * 0.8 - 0.05), 236 + noise(i, 3) * 16, (70 + noise(i, 4) * 80) * k, (4 + noise(i, 5) * 5) * k, color, Math.sin(f * Math.PI) * 0.4); }
}
/** The long line of wildebeest, far out on the plain. */
function far(c: Ctx, T: number, m: M) {
  const { g } = c, n = c.wide ? 46 : 20, span = c.w + 260, ink = m("#5a4650"); g.fillStyle = ink; g.beginPath();
  for (let i = 0; i < n; i++) { const k = 0.34 + noise(i, 3) * 0.16, x = c.R + 40 - ((T * 5 + i * (c.wide ? 15 : 13) + noise(i) * 11) % span), y = 262 + Math.sin(x / 90) * 2 + noise(i, 2) * 6; speck(g, x, y, k, T * 4 + i * 2, -1); } g.fill();
  for (let i = 0; i < 7; i++) { const x = c.R + 60 - ((T * 5 + i * (c.wide ? 105 : 40)) % span); sheen(c, x, 263, 46, 4.5, m("#f3d6a2"), 0.34); }
}
/** Giraffes stroll between the high trees and the water. */
function tall(c: Ctx, T: number, m: M) {
  const { g } = c, U = (u: number) => at(c, u), w = c.wide;
  const all: [number, number[][], number, number, boolean, string][] = w
    ? [[0.8, [[U(0.655) + 66, 15, 1], [U(0.775), 11, 2], [U(0.985) - 62, 16, 1], [U(0.84), 4, 0]], 296, 11, false, ""], [0.73, [[U(0.47), 5, 0], [U(0.655) - 62, 17, 1], [U(0.55), 6, 0]], 292, 43, false, ""], [0.82, [[U(0.655) + 104, 13, 0], [U(0.815), 10, 2], [U(0.94), 12, 0], [U(0.85), 5, 0]], 293, 8, true, ""]]
    : [[0.58, [[U(0.56) + 44, 14, 1], [U(0.9), 6, 0], [U(0.86), 9, 2]], 296, 6, false, ""], [0.6, [[U(0.56) + 70, 12, 0], [U(0.95), 7, 0]], 300, 4, true, ""]];
  for (const [k, stops, y, from, young] of all) { const s = roam(T, stops, young ? 13 : 12, 0.075 / k * (young ? 1.7 : 1), from), what = s.stop < 0 ? 0 : stops[s.stop][2], e = s.rest * s.rest * (3 - 2 * s.rest); g.fillStyle = "rgba(60,36,40,.24)"; oval(g, s.x + 5, y, (young ? 20 : 30) * k, 3 * k); g.save(); g.translate(s.x, y); g.scale(s.dir * s.turn * k, k); giraffe(g, s.gait, s.go, what === 1 ? e : 0, what === 2 ? e : 0, T + from, m, young); g.restore(); }
}
/** Lions on their rock, zebras, gazelles and a rhinoceros with her calf. */
function plainsfolk(c: Ctx, T: number, m: M) {
  const { g } = c, w = c.wide, U = (u: number) => at(c, u), L = LAIR(c), low = "rgba(60,36,40,.26)";
  const beast = (x: number, y: number, k: number, d: number, wide: number, draw: (g: G) => void) => put(c, x, y, k, d, draw, wide, 0, low);
  // gazelles, in the distance; now and then one springs for no reason at all
  for (let i = 0; i < (w ? 7 : 3); i++) { const u = w ? (i < 4 ? 0.3 + noise(i, 2) * 0.2 : 0.7 + noise(i, 2) * 0.24) : 0.12 + noise(i, 2) * 0.5, a = U(u), s = roam(T, [[a, 9 + noise(i) * 8], [a + (noise(i, 4) < 0.5 ? -1 : 1) * 46, 7 + noise(i, 5) * 9]], 15, 0.2, noise(i, 6) * 60), y = 293 + noise(i, 3) * 9, q = (T * 0.11 + noise(i, 7) * 3) % 3, hop = s.go > 0.5 && q < 1 ? Math.sin(((q * 9) % 1) * Math.PI) : 0, k = (w ? 0.62 : 0.5) + (y - 293) * 0.012; beast(s.x, y, k, s.dir * s.turn, 15, (v) => { v.translate(0, -hop * 11); gazelle(v, s.gait * 1.4, s.go, s.stop >= 0 && noise(i, 8) < 0.75 ? s.rest : 0, T + i * 3, m, hop); }); }
  // the rhinoceros
  const rh = w ? roam(T, [[U(0.91), 18, 1], [U(0.99), 9, 0], [U(0.855), 12, 1]], 8, 0.17, 5) : null; if (rh) { const calf = roam(T, [[U(0.91) + 50, 17], [U(0.99) + 40, 10], [U(0.855) + 48, 11]], 8, 0.34, 4); beast(calf.x, 322, 0.82, calf.dir * calf.turn, 17, (v) => rhino(v, calf.gait, calf.go, calf.stop >= 0 ? calf.rest * 0.8 : 0, T + 4, m, true)); beast(rh.x, 325, 0.82, rh.dir * rh.turn, 38, (v) => rhino(v, rh.gait, rh.go, rh.stop >= 0 ? rh.rest : 0, T, m)); }
  // the pride
  g.save(); g.translate(L.x, L.y); g.scale(L.k, L.k); const head = (kind: "lion" | "cub") => (v: G) => face(v, T + (kind === "lion" ? 0 : 5), m, kind);
  g.save(); g.translate(15, -36); g.scale(0.9, 0.9); lying(g, T, m, head("lion")); g.restore(); g.save(); g.translate(-30, -21); g.scale(-0.8, 0.8); lying(g, T + 9, m, head("cub")); g.restore(); g.save(); g.translate(-58, 2); g.scale(0.72, 0.72); lying(g, T * 1.2 + 4, m, head("cub"), true); g.restore();
  g.restore();
  // zebras graze in front
  const Z: [number, number, number, number, boolean][] = w ? [[0.16, 307, 0.7, 34, false], [0.235, 318, 0.9, -40, false], [0.035, 319, 0.9, 40, false], [0.385, 319, 0.92, -44, false], [0.425, 322, 0.92, -44, true]] : [[0.6, 318, 0.6, 30, false], [0.8, 322, 0.66, -34, false], [0.9, 324, 0.66, -34, true]];
  Z.map((z, i) => ({ z, i })).sort((a, b) => a.z[1] - b.z[1]).forEach(({ z: [u, y, k, way, foal], i }) => { const a = U(u), j = foal ? i - 1 : i, s = roam(T, [[a, 15 + noise(j, 11) * 9], [a + way, 12 + noise(j, 12) * 10]], 11, 0.17, noise(j, 13) * 70 - (foal ? 0.8 : 0)), up = s.stop >= 0 && !(Math.sin(T * 0.21 + i * 2.3) > 0.55); dips[i] = dips[i] === undefined ? (up ? s.rest : 0) : dips[i] + ((up ? s.rest : 0) - dips[i]) * (1 - Math.exp(-c.dt * 2.5)); beast(s.x, y, k, s.dir * s.turn, foal ? 15 : 27, (v) => zebra(v, s.gait * (foal ? 1.6 : 1), s.go, dips[i], T + i * 2, m, foal)); });
}
const dips: number[] = [];
/** A lion's head, turned a little to us. */
function face(g: G, t: number, m: M, kind: "lion" | "cub") {
  const fur = m("#d3904a"), dark = m("#9c5d2c"), pale = m("#fff0d8"), mane = m("#74351f"), deep = m("#4f2418"), ink = m("#2f1d20"), yawn = Math.max(0, Math.sin(t * 0.23) - 0.93) * 14, doze = Math.sin(t * 0.37) > 0.2 ? 0.2 : 1;
  if (kind === "lion") { const hair = (n: number, r0: number, r1: number, w: number, col: string, k: number) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + noise(i, k) * 0.2, d = Math.max(0, Math.sin(a)), R = r1 * (0.88 + noise(i, k + 1) * 0.2) * (1 + d * 0.42), x = Math.cos(a), y = Math.sin(a), sw = Math.sin(t * 1.1 + i * 0.7) * 0.5; g.moveTo(-1 + x * r0, 1 + y * r0); g.quadraticCurveTo(-1 + x * R * 0.75, 1 + y * R * 0.7, -1 + x * R * 0.96 + sw, 2.4 + y * R + (1 - d) * 1.6); } g.stroke(); };
    g.fillStyle = deep; oval(g, -1, 4, 12.5, 15); hair(46, 6, 15, 2.6, deep, 3); hair(44, 6, 12.6, 2, mane, 5); hair(40, 6, 10.6, 1.3, m("#a8622f"), 7); hair(30, 6, 9.6, 0.8, m("#d39a55"), 9); }
  for (const [x, y] of [[-5.5, -8], [5, -8.6]]) { g.fillStyle = dark; dot(g, x, y, 3.3); g.fillStyle = m("#e8b98c"); dot(g, x + 0.3, y + 0.5, 1.8); }
  g.fillStyle = fur; oval(g, 0.5, 0, 9, 9.2); g.fillStyle = fade(pale, 0.35); oval(g, 2, -4.5, 3, 4); g.fillStyle = pale; oval(g, 0.2, 5.4, 3.5, 2.9); oval(g, 5.8, 5.2, 3.4, 2.8); oval(g, 3, 8 + yawn, 3.1, 2); if (yawn > 0.2) { g.fillStyle = m("#7c2f34"); oval(g, 3, 7 + yawn * 0.5, 2.7, yawn); }
  g.fillStyle = m("#a5695a"); g.beginPath(); g.moveTo(0.6, 1.6); g.lineTo(5.6, 1.4); g.lineTo(3.2, 4.4); g.fill(); g.strokeStyle = ink; g.lineWidth = 0.8; g.beginPath(); g.moveTo(3.2, 4.2); g.lineTo(3.2, 5.6); g.quadraticCurveTo(1.5, 7.4, -0.6, 6.4); g.moveTo(3.2, 5.6); g.quadraticCurveTo(5, 7.2, 7, 6); g.stroke();
  for (const x of [-2.6, 6]) { g.fillStyle = m("#e9b347"); oval(g, x, -2, 1.7, 1.4 * doze); g.fillStyle = ink; oval(g, x + 0.2, -2, 0.9, 1.2 * doze); g.strokeStyle = ink; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - 2, -2.2); g.quadraticCurveTo(x, -4.1 + (1 - doze) * 1.6, x + 2, -2.4); g.stroke(); }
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
      if (p !== "night") for (const [u, y, k] of c.wide ? [[0.335, 116, 0.5], [0.72, 168, 0.42], [0.03, 158, 0.36]] : [[0.1, c.low + 6, 0.3]]) cloud(g, at(c, u), y, k, mix("#ffffff", sky[2], 0.25), mix(sky[2], "#ffffff", 0.2), 0.6);
      // long thin clouds, and red tablelands
      for (let i = 0; i < 9; i++) { const u = q(), y = (c.wide ? 84 : c.low + 6) + q() * 96, w = (c.wide ? 90 : 46) + q() * 120; sheen(c, at(c, u), y, w, 2.4 + q() * 3.4, mix("#ffffff", sky[3], low ? 0.6 : 0.1), p === "night" ? 0.1 : 0.42); }
      if (p !== "night") for (const [u, y, k] of c.wide ? [[0.9, 205, 0.5], [0.97, 196, 0.66], [0.84, 219, 0.36], [1.02, 216, 0.5]] : [[0.95, 214, 0.34], [0.84, 222, 0.24]]) cloud(g, at(c, u), y, k, mix("#ffffff", sky[3], low ? 0.55 : 0.12), mix(sky[2], sky[3], 0.5), 0.72);
      mesas(c, mix(sky[2], sky[3], 0.55), mix(A, sky[3], 0.4));
      // plains, paler the further away they are
      const pale = (k: number) => mix(mix(A, "#8fae5a", p === "day" || p === "morning" ? 0.18 : 0), sky[3], k);
      land(c, (x) => 251 + 2 * Math.sin(x / 120), 250, 290, pale(0.5), pale(0.1));
      for (let i = 0; i < (c.wide ? 15 : 7); i++) { const x = at(c, q()), k = 0.13 + q() * 0.14, y = 254 + k * 34; g.save(); g.translate(x, y); g.scale(k, k); const ink = mix(mix("#5c7a48", "#1a2150", p === "night" ? 0.6 : 0), sky[3], 0.42 - k * 0.5); acacia(g, i + 20, null, 1, 0, () => ink); g.restore(); }
      for (let i = 0; i < (c.wide ? 34 : 14); i++) { const f = q(), x = at(c, q()), y = 259 + f * 17; g.fillStyle = fade(i % 3 ? B : m("#7f9a4e"), 0.1 + f * 0.12); oval(g, x, y, 30 + q() * 70, 1 + f * 1.8); } // cloud shadows and greener ground far out
      { const r = rnd(171); for (let i = 0; i < (c.wide ? 46 : 18); i++) { const x = at(c, r()), y = 256 + r() * 5, w = 4 + r() * 9; g.fillStyle = fade(mix(m("#5d7748"), sky[3], 0.35), 0.75); oval(g, x, y, w, 1.6 + r() * 1.4); } }
      for (const [u, k, y] of c.wide ? [[0.655, 1.06, 294], [0.985, 0.96, 290], [0.385, 0.5, 281]] : [[0.56, 0.68, 292]]) { const x = at(c, u); g.fillStyle = fade(B, 0.34); oval(g, x + 8 * k, y, 46 * k, 3.6 * k); g.save(); g.translate(x, y); g.scale(k, k); acacia(g, Math.round(u * 40), LEAF, 0, 0, (v) => mix(m(TREE[v] ?? v), sky[3], p === "night" ? 0.06 : 0.14)); g.restore(); }
      land(c, mid, 276, 340, mix(A, "#ffffff", 0.1), mix(A, B, 0.5));
      hay(c, (x) => mid(x) + 3, 330, 240, mix(A, "#ffffff", 0.42), B, 163); { const r = rnd(164); for (let i = 0; i < (c.wide ? 16 : 7); i++) { const x = at(c, r()), y = mid(x) + 1 + r() * 12, k = 5 + r() * 7; g.fillStyle = fade(B, 0.35); oval(g, x + 2, y + 1, k * 1.3, 1.6); puff(g, x, y - k * 0.5, k * 1.1, k * 0.8, m(i % 3 ? "#a8ad5c" : "#c9b668"), m(i % 3 ? "#66773c" : "#8a7a40"), r, 6); leaves(g, x, y - k * 0.5, k * 1.1, k * 0.8, m("#d3cf86"), m("#566634"), 16, 165 + i); } if (c.wide) for (const [u, k] of [[0.615, 0.8]]) { const x = at(c, u), y = mid(x) + 16; g.fillStyle = fade(B, 0.35); oval(g, x + 4, y, 13 * k, 2.4); g.fillStyle = m("#b5764a"); g.beginPath(); g.moveTo(x - 9 * k, y); g.quadraticCurveTo(x - 6 * k, y - 12 * k, x - 3 * k, y - 23 * k); g.quadraticCurveTo(x - k, y - 29 * k, x + k, y - 20 * k); g.quadraticCurveTo(x + 4 * k, y - 21 * k, x + 5 * k, y - 11 * k); g.quadraticCurveTo(x + 8 * k, y - 6 * k, x + 10 * k, y); g.fill(); g.fillStyle = fade(m("#6d3f30"), 0.6); g.beginPath(); g.moveTo(x + k, y - 20 * k); g.quadraticCurveTo(x + 4 * k, y - 21 * k, x + 5 * k, y - 11 * k); g.quadraticCurveTo(x + 8 * k, y - 6 * k, x + 10 * k, y); g.lineTo(x + 2 * k, y); g.fill(); g.fillStyle = m("#4f2c24"); for (const [a1, b1] of [[-2, -14], [1, -8], [-4, -5], [3, -13]]) dot(g, x + a1 * k, y + b1 * k, 0.8 * k); } } // thorn bushes, and the towers termites build
      rocks(c, m); const o = pool(c); g.fillStyle = m("#a5793f"); oval(g, o.x, o.y, o.w * 1.12, 11); g.fillStyle = down(g, o.y - 8, o.y + 9, [mix(sky[2], "#4aa3b8", 0.3), mix(sky[1], "#2b6f92", 0.4)]); oval(g, o.x, o.y + 1, o.w, 8);
      land(c, near, 324, H, mix(A, B, 0.22), B);
      hay(c, (x) => near(x) + 2, H, 280, mix(A, "#ffffff", 0.35), mix(B, "#3a2030", 0.3), 166); pebbles(c, (x) => near(x) + 8, H, 50, [m("#b08a68"), m("#8f6d58"), m("#d3b48c")], mix(B, "#3a2030", 0.4), 167);
      for (let i = 0; i < 18; i++) { const x = at(c, q()), y = near(x) + 10 + q() * 36, w = 20 + q() * 50; g.fillStyle = fade(i % 2 ? "#ffffff" : B, 0.09); oval(g, x, y, w, 3); }
    },
    live(c) {
      const T = c.still ? 21 : c.t;
      const { g, t, dt, part: p } = c, m = tint(p, "#141b46", "#6a2c48"), dark = darkness(p), [A, B] = plains(p), sky = SKY[p];
      stars(c, dark * (p === "night" ? 1 : 0.5), 215); if (p === "day") rays(g, at(c, c.wide ? 0.63 : 0.5), c.wide ? Math.max(66, c.T + 66) : c.low + 18, 22, 92, "#fff6d2", 0.2, t);
      const ink = m("#4a3248"); g.strokeStyle = ink; g.lineWidth = 1.3; g.lineCap = "round"; for (let i = 0; i < 7; i++) { const x = c.R + 60 - ((t * 13 + i * 15 + (i % 2) * 9) % (c.w + 200)), y = (c.wide ? 176 : c.low + 34) + Math.abs(i - 3) * 5 + Math.sin(t * 0.6 + i) * 3, f = Math.sin(t * 6 + i) * 2.4; g.beginPath(); g.moveTo(x - 5, y - f); g.quadraticCurveTo(x - 2, y - 1.6, x, y); g.quadraticCurveTo(x + 2, y - 1.6, x + 5, y - f); g.stroke(); }
      mist(c, T, mix(sky[3], "#ffffff", p === "night" ? 0.05 : 0.5)); plain.pool = pool(c); grace.tell(c, "far", m); life.far(c, m);
      // water, flamingos and giraffes
      const o = pool(c); g.strokeStyle = fade("#ffffff", 0.45); g.lineWidth = 0.9; for (let i = 0; i < 8; i++) { const x = o.x - o.w * 0.7 + ((i * 41 + t * 4) % (o.w * 1.4)), y = o.y - 3 + (i % 4) * 2.6, w = (6 + 3 * Math.sin(t + i)) * (1 - Math.abs(x - o.x) / o.w); g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.stroke(); }
      far(c, T, m); tall(c, T, m);
      for (let i = 0; i < (c.wide ? 6 : 4); i++) { const x = o.x - o.w * 0.7 + i * o.w * 0.24, y = o.y + 2 + (i % 2) * 4, e = i % 3 === 1 ? -1 : 1, dip = Math.max(0, Math.sin(t * 0.5 + i * 2.1)) ** 4, herd = tale.now(5), up = herd ? soft(herd.age, 11.6 + i * 0.22, 16.5 + i * 0.22) * (1 - soft(herd.age, 37 + i * 0.3, 41.5 + i * 0.25)) : 0; g.save(); g.translate(x + up * 190, y - up * 150); if (up > 0) { if (up > 0.985) { g.restore(); continue; } g.globalAlpha = 1 - clamp(up * 3 - 2); const f = Math.sin(t * 9 + i) * 9; g.fillStyle = m("#ff8fa3"); for (const w of [-1, 1]) { g.beginPath(); g.moveTo(-4, -12); g.quadraticCurveTo(-2 + w * 5, -18 - f, -8 + w * 10, -19 - f * 1.5); g.quadraticCurveTo(0, -14, 4, -12); g.fill(); } } g.scale(e * 0.78, 0.78); g.strokeStyle = m("#e0708a"); g.lineWidth = 0.9; g.beginPath(); g.moveTo(-1, -9); g.lineTo(-1, 0); g.moveTo(1, -9); g.lineTo(2, -5); g.lineTo(0.5, -2); g.stroke(); g.fillStyle = m("#ff9db0"); oval(g, -0.5, -11.5, 5.4, 3.3, -0.2); g.fillStyle = m("#f0718c"); oval(g, -2.6, -11.4, 3.6, 2, -0.25); const hx = 7 + dip * 2, hy = -21 + dip * 19; g.strokeStyle = m("#ff9db0"); g.lineWidth = 1.7; g.beginPath(); g.moveTo(3.6, -12.500); g.bezierCurveTo(10, -14, 1 + dip * 8, -20 + dip * 8, hx - 1, hy); g.stroke(); g.fillStyle = m("#ff9db0"); dot(g, hx, hy, 1.6); g.strokeStyle = m("#3c2b38"); g.lineWidth = 1.2; g.beginPath(); g.moveTo(hx + 1.3, hy + 0.3); g.lineTo(hx + 3, hy + 1.9); g.stroke(); g.restore(); }
      plain.pool = o; plain.gap = (r) => gapAt(c, r); tale.tell(c, "pond", m); grace.tell(c, "pond", m);
      // the elephants
      if (!c.still) { wait = Math.max(0, wait - dt); const go = wait > 0 ? 0 : 1; walked += dt * 9 * go * (c.wide ? 1 : 0.7); gait += dt * 1.9 * go; call = call.map((v, i) => v + ((who === i && wait > 0.5 ? 1 : 0) - v) * (1 - Math.exp(-dt * 5))); }
      else walked = c.w * 0.6;
      shown = clamp(shown + (grace.now(0) ? -dt : dt) / 5); g.globalAlpha = shown; if (shown > 0) for (const i of [1, 2, 0]) { const [x, y, k] = herd(c, i); g.fillStyle = fade(B, 0.45); oval(g, x + 6 * k, y, 42 * k, 4 * k); elephant(g, x, y, k, gait * (i === 2 ? 1.5 : 1) + i, call[i], t + i, m); if (call[i] > 0.85 && drops.length < 90) for (let j = 0; j < 2; j++) drops.push({ x: x + 69 * k, y: y - 72 * k, vx: -10 + Math.random() * 40, vy: -46 - Math.random() * 34, age: 0 }); }
      g.globalAlpha = 1; g.fillStyle = "#e8f8ff"; for (const d of drops) { d.age += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 130 * dt; g.globalAlpha = clamp((1.3 - d.age) * 2) * 0.9; dot(g, d.x, d.y, 1.3); } g.globalAlpha = 1; drops = drops.filter((d) => d.age < 1.3);
      plainsfolk(c, T, m); life.mid(c);
      // your habits
      blades(c, 0, mix(A, B, 0.45), 0.8); const n = c.items.length, z = fit(c, n, 96, 1.06) * 0.82;
      c.spots = c.items.map((h, i) => { const x = spot(c, i, n), y = [352, 343, 361][i % 3], q = z * (1 + (i % 4) * 0.05); g.fillStyle = fade(m("#4a2c3a"), 0.28); oval(g, x + 4, y + 1, 42 * q, 5 * q); if (h.a > 0.04) glow(g, x, y - 64 * q, 66 * q, h.l, h.a * (p === "night" ? 0.5 : 0.3)); g.save(); g.translate(x, y); g.scale(q, q); const b = boing(c, i); g.scale(b, b); g.rotate(c.still ? 0 : wind(x, t) * 0.05); acacia(g, i, h, h.a, c.still ? 0 : t, (v) => (p === "night" ? mix(v, "#141b46", 0.4 * (1 - h.a * 0.6)) : m(v))); g.restore(); return { x, y: y - 50 * q, r: Math.max(20, 40 * q) }; });
      tale.tell(c, "front", m); life.front(c); birds.draw(c, mix(ink, "#fff3da", p === "night" ? 0.7 : 0)); flies(c, "#ffe48a", p === "night" ? 0.9 : 0); blades(c, 1, mix(B, sky[0], 0.12), 1);
    },
  };
}
