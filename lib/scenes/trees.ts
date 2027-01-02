import { child, kitty, woodpecker } from "./cast";
import { deer, duck, fox, rabbit } from "./creatures";
import { leaves } from "./detail";
import { roam } from "./plains";
import { arc, ease, frac, noise, put, soft, stage } from "./story";
import { person } from "./troupe";
import { crag, hay, hedgehog, songbird } from "./wilds";
import { foliage } from "./air";
import { wind } from "../weather";
import { rnd } from "../art";
import { at, boing, clamp, dot, down, fade, glow, H, lerp, mix, moonAt, oval, TAU, turf, type Ctx, type G, type Item, type Part, type Scene } from "./kit";
import { darkness, fit, flock, land, puff, specks, spot, starfield, tint, type M } from "./parts";
import { treeGraces } from "./graces-b";
import { treeTales } from "./tales-b";
import { inTrees } from "./visits";

const MIST: Record<Part, string[]> = { morning: ["#b9cfe6", "#e7d6dc", "#ffe4c6", "#e9efc9"], day: ["#8fcbe6", "#bfe3e6", "#e0f1d8", "#d3eab4"], evening: ["#4b3b72", "#a45f86", "#f09a72", "#f7cf8c"], night: ["#0a1533", "#14294f", "#235064", "#3a7170"] };
const ground = (x: number) => 322 + 6 * Math.sin(x / 130 + 1) + 3 * Math.sin(x / 47);
const TALL = [88, 64, 104];
type Nook = { x: number; y: number; q: number; deck: number };

/** A house in a tree, feet of the tree on 0,0. Its windows light up when the habit is done. */
function home(g: G, i: number, h: Item, t: number, m: M, night: boolean, blow: number) {
  const r = rnd(i * 5 + 2), D = -TALL[i % 3], a = h.a, bark = m("#7a5340"), lit = m("#a3765a"), deep = m("#54372f"), leaf = m(foliage(mix("#7f9a63", "#5fae58", a), i)), dark = m(foliage(mix("#4d6a4d", "#2f7a4c", a), i, 0.85, true)); g.lineCap = "round"; g.lineJoin = "round";
  const sway = Math.sin(t * 0.7 + i) * 0.8 + blow * 3.4;
  // the crown behind, the trunk, and the branches that hold the floor
  g.fillStyle = dark; oval(g, sway * 0.6, D - 40, 50, 20); for (const [x, y, w, hh] of [[-41, -32, 25, 15], [42, -33, 24, 14], [-24, -49, 29, 18], [26, -50, 28, 18], [0, -64, 33, 18], [-9, -45, 26, 15]]) puff(g, x + sway * (0.6 - y / 90), D + y, w, hh, leaf, dark, r, 7);
  g.strokeStyle = fade(dark, 0.9); g.lineWidth = 0.8; for (let j = 0; j < 9; j++) { const x = -52 + j * 13 + r() * 4, l = 8 + r() * 16; if (Math.abs(x) < 24) continue; g.beginPath(); g.moveTo(x, D - 24); g.quadraticCurveTo(x + sway, D - 24 + l * 0.6, x + sway * 1.8, D - 24 + l); g.stroke(); g.fillStyle = leaf; for (let n = 1; n < 5; n++) oval(g, x + sway * n * 0.4 + (n % 2 ? 1.6 : -1.4), D - 24 + (l * n) / 5, 2, 1.1, n % 2 ? 0.5 : -0.5); } // trailing ivy
  const v = g.createLinearGradient(-9, 0, 9, 0); v.addColorStop(0, lit); v.addColorStop(0.5, bark); v.addColorStop(1, deep); g.fillStyle = v; g.beginPath(); g.moveTo(-15, 3); g.quadraticCurveTo(-7, -6, -7, D * 0.5); g.lineTo(-6, D - 40); g.lineTo(6, D - 40); g.lineTo(7, D * 0.5); g.quadraticCurveTo(8, -6, 17, 3); g.fill();
  g.strokeStyle = fade(deep, 0.55); g.lineWidth = 0.7; g.beginPath(); for (let j = 0; j < 13; j++) { const Y = D + 26 + j * ((-D - 26) / 13), X = -4.5 + ((j * 4) % 9); g.moveTo(X, Y); g.quadraticCurveTo(X + 1.6, Y + 5, X - 0.4, Y + 9); } for (const e of [-1, 1]) { g.moveTo(e * 5, -8); g.quadraticCurveTo(e * 7, -2, e * 12, 2); } g.stroke(); g.strokeStyle = fade(lit, 0.6); g.beginPath(); for (let j = 0; j < 7; j++) { const Y = D + 30 + j * ((-D - 30) / 7); g.moveTo(-5.6, Y); g.lineTo(-5.2, Y + 7); } g.stroke();
  g.strokeStyle = bark; g.lineWidth = 4; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * 4, D + 22); g.quadraticCurveTo(e * 10, D + 10, e * 24, D + 3); g.stroke(); }
  g.strokeStyle = m("#c69a6c"); g.lineWidth = 1.3; g.beginPath(); g.moveTo(12, D + 3); g.lineTo(13, 2); g.moveTo(19, D + 3); g.lineTo(20, 2); for (let y = D + 9; y < 0; y += 7) { g.moveTo(12.5, y); g.lineTo(19.5, y); } g.stroke();
  // the house
  const wall = g.createLinearGradient(-20, 0, 20, 0); wall.addColorStop(0, m("#e3bb86")); wall.addColorStop(1, m("#b5804f")); g.fillStyle = wall; g.beginPath(); g.roundRect(-20, D - 27, 40, 28, 2); g.fill(); g.strokeStyle = fade(deep, 0.3); g.lineWidth = 0.8; for (let y = -22; y < 0; y += 5) { g.beginPath(); g.moveTo(-20, D + y); g.lineTo(20, D + y); g.stroke(); }
  const roof = m(mix(mix(h.c, "#8a7a72", 0.55), h.c, a)), shade = m(mix(mix(h.d, "#5d5350", 0.5), h.d, a)); g.fillStyle = shade; g.beginPath(); g.moveTo(-28, D - 24); g.quadraticCurveTo(-10, D - 34, 0, D - 54); g.quadraticCurveTo(10, D - 34, 28, D - 24); g.quadraticCurveTo(0, D - 19, -28, D - 24); g.fill(); g.fillStyle = roof; g.beginPath(); g.moveTo(-28, D - 24); g.quadraticCurveTo(-10, D - 34, 0, D - 54); g.quadraticCurveTo(5, D - 34, 9, D - 21.600); g.quadraticCurveTo(-10, D - 20, -28, D - 24); g.fill();
  g.strokeStyle = fade(shade, 0.55); g.lineWidth = 0.8; for (const [f, e] of [[0.35, 3], [0.62, 3]]) { g.beginPath(); g.moveTo(-28 * f, D - 54 + 30 * f ** 0.8); g.quadraticCurveTo(0, D - 50 + 32 * f + e, 28 * f, D - 54 + 30 * f ** 0.8); g.stroke(); }
  g.strokeStyle = fade(shade, 0.5); g.lineWidth = 0.55; g.beginPath(); for (let j = 1; j < 7; j++) { const f = j / 7, wd = 27 * f ** 1.25, Y = D - 54 + 30 * f ** 0.85, n = 2 + j * 2; for (let q = 0; q <= n; q++) { const X = -wd + (2 * wd * q) / n; g.moveTo(X, Y); g.lineTo(X * 1.09, Y + 4); } } g.stroke(); g.strokeStyle = fade("#ffffff", 0.32); g.lineWidth = 0.8; g.beginPath(); g.moveTo(-26, D - 25.5); g.quadraticCurveTo(-10, D - 34, -1, D - 52); g.stroke(); // shingles
  const glowing = a * (night ? 1 : 0.75), pane = mix(m("#55677c"), "#ffe08c", a); if (a > 0.03) { glow(g, -9, D - 13, 24, "#ffc356", glowing); glow(g, 9, D - 13, 24, "#ffc356", glowing * 0.7); }
  g.fillStyle = m("#6a4636"); dot(g, -9, D - 13, 6.4); g.fillStyle = pane; dot(g, -9, D - 13, 5); g.strokeStyle = m("#6a4636"); g.lineWidth = 1; g.beginPath(); g.moveTo(-14, D - 13); g.lineTo(-4, D - 13); g.moveTo(-9, D - 18); g.lineTo(-9, D - 8); g.stroke(); g.fillStyle = m("#6a4636"); g.beginPath(); g.roundRect(4, D - 18, 11, 19, [5.5, 5.5, 0, 0]); g.fill(); g.fillStyle = mix(m("#8c5f45"), "#ffd47c", a * 0.55); g.beginPath(); g.roundRect(5.3, D - 16.700, 8.400, 17, [4.2, 4.2, 0, 0]); g.fill(); g.fillStyle = "#ffe9a8"; dot(g, 12, D - 7, 0.8);
  g.fillStyle = m("#96694a"); g.beginPath(); g.roundRect(-31, D, 62, 5, 2); g.fill(); g.fillStyle = m("#c99767"); g.fillRect(-31, D, 62, 1.5); g.strokeStyle = m("#b98a5d"); g.lineWidth = 1.2; g.beginPath(); for (const x of [-30, -25, 24, 30]) { g.moveTo(x, D); g.lineTo(x, D - 11); } g.moveTo(-31, D - 10); g.lineTo(-20, D - 10); g.moveTo(20, D - 10); g.lineTo(31, D - 10); g.stroke();
  for (const e of [-1, 1]) { g.fillStyle = m("#8b5a3c"); g.fillRect(e * 25 - 4, D - 3, 8, 3.4); for (let j = 0; j < 3; j++) { g.fillStyle = leaf; oval(g, e * 25 - 3 + j * 3, D - 4, 2, 1.6); if (a > 0.1) { g.fillStyle = m(j % 2 ? h.l : h.c); dot(g, e * 25 - 3 + j * 3, D - 5.5, 1.7 * a); } } }
  const lx = -27, ly = D + 12 + Math.abs(sway) * 0.2; g.strokeStyle = deep; g.lineWidth = 0.7; g.beginPath(); g.moveTo(lx, D + 5); g.lineTo(lx + sway * 0.6, ly); g.stroke(); if (a > 0.03) glow(g, lx + sway * 0.6, ly + 3, 15, h.l, a * 0.9); g.fillStyle = mix(m("#8d8480"), h.l, a); g.beginPath(); g.ellipse(lx + sway * 0.6, ly + 3.5, 3.3, 4, 0, 0, TAU); g.fill();
  // leaves that hang over the roof
  g.fillStyle = leaf; for (let j = 0; j < 10; j++) { const x = (r() - 0.5) * 76, y = D - 66 + Math.abs(x) * 0.42 + r() * 7; oval(g, x + sway, y, 8 + r() * 4, 5 + r() * 2, (r() - 0.5) * 0.5); } g.fillStyle = m(foliage(mix("#a9bd80", "#a5dc78", a), i, 0.9)); for (let j = 0; j < 9; j++) oval(g, (r() - 0.55) * 62 + sway, D - 70 + r() * 10, 5 + r() * 3, 3 + r() * 1.5);
  if (a > 0.3) for (let j = 0; j < 3; j++) { const f = (t * 0.22 + j / 3) % 1; g.fillStyle = fade(night ? "#cfd8ea" : "#ffffff", 0.4 * a * (1 - f)); dot(g, 9 + Math.sin(f * 5 + i) * 5 + blow * 24 * f, D - 45 - f * 26, 2 + f * 5); }
}
const HILL: Record<Part, { lit: string; rock: string; dark: string; moss: string; deep: string }> = {
  morning: { lit: "#f5d9c4", rock: "#9fa6ae", dark: "#56708a", moss: "#a9cf8c", deep: "#4c8274" }, day: { lit: "#e4ead8", rock: "#90a8a8", dark: "#3f6f80", moss: "#96cf78", deep: "#3a8068" },
  evening: { lit: "#ffb98c", rock: "#96697c", dark: "#4a3566", moss: "#c08a5c", deep: "#59466a" }, night: { lit: "#6f93b8", rock: "#33566e", dark: "#0e2340", moss: "#3c7a78", deep: "#123a4c" },
};
/** Old giants that go up out of the picture, with roots, moss and a few shelves of fungus. */
function giants(c: Ctx, m: M, far: (k: number, base?: string) => string) {
  const { g } = c, r = rnd(611), list: [number, number, number][] = c.wide ? [[0.015, 46, 0.12], [0.18, 30, 0.34], [0.385, 24, 0.46], [0.69, 32, 0.34], [0.815, 26, 0.44], [0.99, 50, 0.1]] : [[0.0, 24, 0.3], [0.985, 26, 0.3]];
  for (const [u, w, k] of list.sort((a, b) => b[2] - a[2])) {
    const x = at(c, u), y = ground(x) + 5, top = c.wide ? -6 : c.low + 44, tone = (v: string) => mix(m(v), far(0.5), k), bark = tone("#7d5644"), lit = tone("#c39873"), dark = tone("#3f2c2c"), v = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); v.addColorStop(0, lit); v.addColorStop(0.3, bark); v.addColorStop(1, dark);
    const body = new Path2D(); body.moveTo(x - w * 1.25, y + 4); body.quadraticCurveTo(x - w * 0.6, y - 8, x - w * 0.52, y - 60); body.lineTo(x - w * 0.4, top); body.lineTo(x + w * 0.4, top); body.lineTo(x + w * 0.52, y - 60); body.quadraticCurveTo(x + w * 0.62, y - 8, x + w * 1.3, y + 4); body.quadraticCurveTo(x + w * 0.5, y - 1, x + w * 0.2, y + 4); body.quadraticCurveTo(x - w * 0.3, y - 1, x - w * 1.25, y + 4); g.fillStyle = v; g.fill(body); g.save(); g.clip(body); g.lineCap = "round";
    for (let i = 0; i < w * 5; i++) { const X = x + (r() - 0.5) * w * 1.1, Y = top + r() * (y - top), l = 14 + r() * 46; g.strokeStyle = fade(i % 3 ? dark : lit, 0.28 + r() * 0.2); g.lineWidth = 0.6 + r() * 0.9; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + 2, Y + l * 0.5, X + (r() - 0.5) * 5, Y + l); g.stroke(); }
    for (let i = 0; i < w * 5; i++) { const f = r() ** 1.7; g.fillStyle = fade(tone("#86bb58"), 0.16 + r() * 0.2); oval(g, x - w * 0.5 + r() * w * 0.7, y - f * 190, 1 + r() * 3, 1.5 + r() * 5); } g.restore();
    if (!c.wide) { g.fillStyle = tone("#3d7a4c"); for (const [e, y1, z] of [[-26, 16, 24], [25, 18, 24], [-10, 2, 28], [14, -8, 24], [-20, 34, 18], [22, 38, 17]]) puff(g, x + e, top + y1, z, z * 0.6, tone("#7fb964"), tone("#37704a"), r, 8); }
    for (let i = 0; i < 3; i++) { const s = r() < 0.5 ? -1 : 1, Y = y - 34 - i * 22 - r() * 14; g.fillStyle = tone("#f0c48c"); g.beginPath(); g.ellipse(x + s * w * 0.48, Y, 6, 2.6, 0, Math.PI, TAU); g.fill(); g.fillStyle = tone("#b5734a"); oval(g, x + s * w * 0.48, Y, 6, 1); }
    for (let i = 0; i < 5; i++) { const X = x + (r() - 0.5) * w * 2.4, K = 8 + r() * 7; g.strokeStyle = tone(i % 2 ? "#5f9f58" : "#4a8550"); g.lineWidth = 1; for (let n = -3; n < 4; n++) { const a = -1.57 + n * 0.36; g.beginPath(); g.moveTo(X, y + 3); g.quadraticCurveTo(X + Math.cos(a) * K * 0.6, y + 3 + Math.sin(a) * K, X + Math.cos(a) * K * 1.4, y + 3 + Math.sin(a) * K * 0.8); g.stroke(); } }
  }
  if (c.wide) for (let i = 0; i < 54; i++) { const u = (i + r()) / 54, e = Math.abs(u - 0.56) / 0.56, y = -10 + e ** 2 * 32 + r() * 15, x = at(c, u), k = 21 + r() * 17; if (e < 0.16) continue; puff(g, x, y, k, k * 0.56, m(["#79b65a", "#5fa255", "#93c765"][i % 3]), m(["#2f6a47", "#27603f"][i % 2]), r, 7); } // the roof of leaves
}
/** A still pool among the trees. */
const MERE = (c: Ctx) => { const x = at(c, c.wide ? 0.8 : 0.79); return { x, y: ground(x) + 5, w: c.wide ? 66 : 36 }; };
function mere(c: Ctx, m: M, sky: string[]) {
  const { g } = c, o = MERE(c), r = rnd(71); g.fillStyle = m("#5f7c4c"); oval(g, o.x, o.y + 1, o.w * 1.1, 9); g.fillStyle = down(g, o.y - 7, o.y + 8, [mix(sky[2], "#4f9fa8", 0.35), m("#3f8f94"), m("#2c6f7c")]); oval(g, o.x, o.y + 1, o.w, 7);
  for (let i = 0; i < 18; i++) { const a = r() * TAU, k = 2.5 + r() * 4, x = o.x + Math.cos(a) * o.w * 1.04, y = o.y + 1 + Math.sin(a) * 8; g.fillStyle = m("#6f7c74"); oval(g, x, y + 1, k * 1.2, k * 0.7); g.fillStyle = m("#aab5a4"); oval(g, x - 0.5, y, k, k * 0.5); g.fillStyle = fade(m("#8fc862"), 0.8); oval(g, x - 1, y - k * 0.3, k * 0.6, k * 0.22); }
  for (const e of [-1, 1]) for (let i = 0; i < 9; i++) { const x = o.x + e * (o.w * 0.86 + r() * 14), l = 12 + r() * 13, a = (r() - 0.5) * 6; g.strokeStyle = m(i % 2 ? "#5c9450" : "#7fb35e"); g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, o.y - 1); g.quadraticCurveTo(x, o.y - l * 0.6, x + a, o.y - l); g.stroke(); if (i % 3 === 0) { g.fillStyle = m("#7c4f33"); oval(g, x + a, o.y - l, 1.4, 3.6); } }
  for (let i = 0; i < 6; i++) { const x = o.x + (r() - 0.5) * o.w * 1.4, y = o.y + (r() - 0.3) * 6; g.fillStyle = m("#5fa75a"); g.beginPath(); g.ellipse(x, y, 4.5, 1.6, 0, 0.4, TAU - 0.1); g.fill(); if (i % 2) { g.fillStyle = m("#ffd9ea"); for (let n = 0; n < 5; n++) oval(g, x + Math.cos(n * 1.256) * 1.6, y - 1.6 + Math.sin(n * 1.256) * 0.8, 1.3, 1); g.fillStyle = m("#f7c948"); dot(g, x, y - 1.8, 0.7); } }
}
/** The animals of the wood. */
function wild(c: Ctx, T: number, m: M) {
  const { g } = c, w = c.wide, U = (u: number) => at(c, u), k = w ? 1 : 0.72, o = MERE(c);
  // a doe with her fawn, and a stag deeper in
  const walks: [number[][], number, number, number, number, "stag" | "doe" | "fawn"][] = [[[[U(w ? 0.66 : 0.6), 13], [U(w ? 0.76 : 0.7), 9], [U(w ? 0.58 : 0.5), 12]], 318, 0.5, 9, 0.17, "stag"], [[[U(0.33), 14], [U(0.45), 11], [U(0.385), 9]], 329, 0.64, 11, 0.15, "doe"], [[[U(0.33) + 30, 12], [U(0.45) - 27, 13], [U(0.385) + 31, 9]], 332, 0.66, 11, 0.24, "fawn"]];
  for (const [stops, y, s, v, pace, kind] of walks) { const q = roam(T, stops, v, pace, kind === "stag" ? 8 : 0), dip = q.stop >= 0 && Math.sin(T * 0.37 + y) > -0.3 ? q.rest : 0; put(c, q.x, ground(q.x) + y - 322, s * k * (kind === "fawn" ? 0.8 : 1), q.dir * q.turn, (z) => deer(z, q.gait, q.go, dip, T + y, m, kind), 22); }
  // rabbits
  for (let i = 0; i < (w ? 5 : 3); i++) { const a = U([0.14, 0.18, 0.62, 0.885, 0.655][i]), q = roam(T, [[a, 7 + noise(i) * 9], [a + (i % 2 ? -44 : 48) * k, 6 + noise(i, 2) * 8], [a + 10, 5]], 30, 1, noise(i, 3) * 40), up = q.go > 0.1 ? Math.abs(Math.sin((q.x - a) * 0.17)) : 0; put(c, q.x, ground(q.x) + 9 + (i % 3) * 5, 0.74 * k, q.dir * q.turn, (z) => rabbit(z, up, T + i * 2, m), 9, up * 7); }
  // a fox that trots through, and a family of hedgehogs
  { const P = 74, a = (T + 46) % P, d = Math.floor((T + 46) / P) % 2 ? -1 : 1, x = (d > 0 ? c.L - 50 : c.R + 50) + d * a * 44; if (a * 44 < c.w + 100) put(c, x, ground(x) + 11, 0.84 * k, d, (z) => fox(z, a * 7.4, 1, T, m), 20); }
  { const q = roam(T, [[U(0.215), 9], [U(0.35), 12], [U(0.27), 7]], 7, 0.9, 12); for (let i = 0; i < 4; i++) { const x = q.x - q.dir * (i ? 9 + i * 11 : 0) * k; put(c, x, 352 + (i % 2), (i ? 0.56 : 1) * k, q.dir * (i ? 1 : q.turn), (z) => hedgehog(z, q.gait + i, q.go, T + i, m), 9); } }
  // ducks on the pool
  for (let i = 0; i < 4; i++) { const a = T * 0.16 - i * 0.42, x = o.x + Math.cos(a) * o.w * 0.66, y = o.y + 1 + Math.sin(a) * 3.4, d = -Math.sin(a) > 0 ? 1 : -1, s = (i ? 0.34 : 0.48) * k; g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x - d * 17 * k, y - 1.5); g.moveTo(x, y); g.lineTo(x - d * 17 * k, y + 2); g.stroke(); g.save(); g.translate(x, y); g.scale(d * s * Math.max(0.35, Math.abs(Math.sin(a))), s); duck(g, T + i, m, i > 0); g.restore(); }
  // a woodpecker on the old tree
  { const x = U(w ? 0.69 : 0.985) - (w ? 17 : 14), q = T % 11, h = Math.floor(T / 11) % 3, y = 246 - h * 17, hit = (q > 3 && q < 4.1) || (q > 6 && q < 7) ? 0.5 + 0.5 * Math.sin(q * 62) : 0; g.save(); g.translate(x, y); g.scale(0.85 * k, 0.85 * k); woodpecker(g, T, hit, m); g.restore(); }
}
const LOOKS = [{ coat: "#d9574a", hair: "#4a2e24", legs: "#3f4f74" }, { coat: "#3f8f86", hair: "#8a5a34", legs: "#5a4638" }, { coat: "#e0a03c", hair: "#2f2428", legs: "#47507a" }];
/** The people of the village, and the birds that share it. */
function folk(c: Ctx, T: number, seen: number, N: Nook[], along: (i: number, f: number) => number[], m: M) {
  const { g } = c, n = N.length, night = c.part === "night", k = c.wide ? 0.72 : 0.56, last = n - 1;
  // somebody goes over the bridges, home to home
  if (n > 1 && seen > 0) for (const [i, kid] of [[0, 0], [1, 1]]) { const P = last * 17 + 12, s = (T + i * 31) % (P * 2), f = s < P ? s : P * 2 - s, way = s < P ? 1 : -1, j = Math.min(last - 1, Math.floor(f / 17)), e = clamp((f - j * 17) / 13), go = e > 0 && e < 1 && f < last * 17 ? 1 : 0, [x, y] = along(j, f >= last * 17 ? 1 : e), lamp = night || c.part === "evening"; const X = f >= last * 17 ? N[last].x - 26 * N[last].q : x, Y = f >= last * 17 ? N[last].deck : y; if (lamp && seen > 0.9) glow(g, X + way * 9 * k, Y - 13 * k, 24, "#ffcf6a", 0.8); g.save(); g.globalAlpha = seen; g.translate(X, Y); g.scale(way * k, k); if (kid) child(g, T * 9, go, 0.35, T, m, { coat: "#f2b63c", trim: "#ffffff" }); else person(g, T * 6.5, go, T, m, LOOKS[0], lamp ? { a: 0.45 } : {}); if (lamp) { g.fillStyle = "#ffe39a"; g.beginPath(); g.roundRect(8, kid ? -15 : -18, 4, 5, 1.5); g.fill(); } g.restore(); }
  // a swing under one of the floors
  if (n > 2) { const q = N[2], a = Math.sin(T * 1.75) * 0.42, L = Math.max(30, q.y - q.deck - 30 * q.q), x = q.x - 27 * q.q, y = q.deck + 4, X = x + Math.sin(a) * L, Y = y + Math.cos(a) * L; g.strokeStyle = m("#d9bd8c"); g.lineWidth = 0.9; for (const e of [-4, 4]) { g.beginPath(); g.moveTo(x + e, y); g.lineTo(X + e * Math.cos(a), Y - e * Math.sin(a)); g.stroke(); } g.save(); g.translate(X, Y); g.rotate(-a); g.scale(k * 1.05, k * 1.05); g.fillStyle = m("#8b5a3c"); g.fillRect(-7, -0.5, 14, 2); g.translate(0, 7); g.rotate(-a * 0.4); person(g, 0, 0, T, m, LOOKS[2], { sit: true, a: -0.7, b: -0.7 }); g.restore(); }
  // a basket goes up and down on a rope
  if (n > 3) { const q = N[3], x = q.x - 29 * q.q, f = (T % 26) / 26, y = lerp(q.y - 3, q.deck + 12, f < 0.1 ? 0 : f < 0.45 ? soft(f, 0.1, 0.45) : f < 0.62 ? 1 : 1 - soft(f, 0.62, 0.95)); g.strokeStyle = m("#d9bd8c"); g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, q.deck + 3); g.lineTo(x, y - 7); g.stroke(); g.fillStyle = m("#b5803f"); g.beginPath(); g.moveTo(x - 6, y - 5); g.lineTo(x + 6, y - 5); g.lineTo(x + 4.5, y + 2); g.lineTo(x - 4.5, y + 2); g.fill(); g.strokeStyle = m("#7d5428"); g.lineWidth = 0.6; g.beginPath(); g.moveTo(x - 5.5, y - 3); g.lineTo(x + 5.5, y - 3); g.moveTo(x - 5, y - 0.8); g.lineTo(x + 5, y - 0.8); g.moveTo(x - 6, y - 5); g.lineTo(x, y - 11); g.lineTo(x + 6, y - 5); g.stroke(); for (const [e, col] of [[-3, "#e2453c"], [0, "#f0a23e"], [3, "#8fbf4a"]] as [number, string][]) { g.fillStyle = m(col); dot(g, x + e, y - 6, 2); } }
  // washing that dries in the wind, under the second bridge
  for (const j of n > 4 ? [0, 3] : []) { const a = N[j], b = N[j + 1], x0 = a.x + 9 * a.q, x1 = b.x - 9 * b.q, y0 = a.deck + 31 * a.q, y1 = b.deck + 34 * b.q; if (x1 - x0 < 80) continue; const at1 = (f: number) => [lerp(x0, x1, f), lerp(y0, y1, f) + 30 * f * (1 - f)]; g.strokeStyle = m("#efe3c8"); g.lineWidth = 0.7; g.beginPath(); for (let i = 0; i <= 12; i++) { const [x, y] = at1(i / 12); g.lineTo(x, y); } g.stroke(); ["#f4f1ea", "#e8705f", "#6fa8dc", "#f2c14e", "#f4f1ea", "#8fc07a"].forEach((col, i) => { const f = 0.24 + i * 0.1, [x, y] = at1(f), s = Math.sin(T * 2.2 + i * 0.8) * 2.2 + wind(x, T) * 9, hh = [13, 11, 15, 10, 14, 11][i], ww = [9, 8, 8, 7, 10, 8][i]; g.fillStyle = m(col); g.beginPath(); g.moveTo(x - ww / 2, y); g.lineTo(x + ww / 2, y + 0.4); g.quadraticCurveTo(x + ww / 2 + s * 0.3, y + hh * 0.5, x + ww / 2 + s, y + hh); g.quadraticCurveTo(x + s, y + hh + 1.5 * Math.sin(T * 3 + i), x - ww / 2 + s, y + hh - 0.5); g.quadraticCurveTo(x - ww / 2 + s * 0.3, y + hh * 0.5, x - ww / 2, y); g.fill(); g.fillStyle = "rgba(30,30,60,.12)"; g.beginPath(); g.moveTo(x + ww * 0.1, y); g.lineTo(x + ww / 2, y); g.lineTo(x + ww / 2 + s, y + hh); g.lineTo(x + ww * 0.15 + s, y + hh); g.fill(); }); }
  // the cat that owns one of the decks, and someone who waters the flowers
  if (seen > 0) { const q = N[Math.min(1, last)], s = roam(T, [[q.x - 24 * q.q, 15], [q.x + 20 * q.q, 11]], 9, 0.8, 5); g.save(); g.globalAlpha = seen; g.translate(s.x, q.deck); g.scale(s.dir * s.turn * 0.62 * q.q, 0.62 * q.q); kitty(g, s.gait, s.go, T, m); g.restore(); const h = N[last], up = 0.5 + 0.5 * Math.sin(T * 0.7); g.save(); g.globalAlpha = seen; g.translate(h.x + 15 * h.q, h.deck); g.scale(k * h.q, k * h.q); person(g, 0, 0, T, m, LOOKS[1], { a: 0.25 + up * 0.25, b: 0.5, lean: 0.06 }); g.translate(10, -19 + up * 2); g.rotate(0.25 + up * 0.3); g.fillStyle = m("#5f8fc0"); g.fillRect(-2, -3, 6, 6); g.strokeStyle = m("#5f8fc0"); g.lineWidth = 1.1; g.beginPath(); g.moveTo(4, 1); g.lineTo(9, -2); g.stroke(); g.restore(); if (up > 0.45 && seen > 0.9) { g.fillStyle = "rgba(220,244,255,.85)"; for (let i = 0; i < 7; i++) { const f = frac(T * 1.7 + i / 7); dot(g, h.x + 15 * h.q + (19 + f * 4) * k * h.q, h.deck - (19 - f * 15) * k * h.q, 0.7); } } }
  // songbirds, from rail to rail
  if (n > 1 && !night) for (let i = 0; i < 4; i++) { const s = T / (6 + i) + i * 0.37, j = Math.floor(s), f = s - j, spotAt = (q: number) => { const e = Math.floor(noise(q + i * 17, 3) * n), h = N[e], side1 = noise(q + i * 9, 5) < 0.5 ? -1 : 1; return [h.x + side1 * 28 * h.q, h.deck - 11 * h.q]; }, [ax, ay] = spotAt(j), [bx, by] = spotAt(j + 1), go = ease(clamp((f - 0.66) / 0.34)), fly = go > 0.01 && go < 0.99 ? 1 : 0, x = lerp(ax, bx, go), y = lerp(ay, by, go) - arc(go, 34); g.save(); g.translate(x, y); g.scale((fly ? Math.sign(bx - ax) || 1 : noise(j + i, 7) < 0.5 ? 1 : -1) * 0.8 * (c.wide ? 1 : 0.8), 0.8 * (c.wide ? 1 : 0.8)); songbird(g, T + i, fly, m, i % 2 ? "#3f74c8" : "#5b5f6e", i % 2 ? "#f09a5a" : "#e8554a"); g.restore(); }
}

export function trees(): Scene {
  const life = inTrees(ground);
  const s = rnd(77), stars = starfield(s, 110), flies = specks(s, 42, 190), dust = specks(s, 30, 120), birds = flock(), ferns = turf(31, [{ y: (x) => ground(x) + 30, gap: 11, h: [9, 20], n: 4, tips: ["#fff2b0", "#ffd0dc", "#ffffff"], bloom: 0.12 }]);
  let nooks: Nook[] = [], run: { from: number; to: number; f: number } | null = null, rest = 12, out = 1; const tale = treeTales(() => nooks, ground);
  const rope = (i: number): [number, number, number, number, number] => { const a = nooks[i], b = nooks[i + 1], x0 = a.x + 31 * a.q, x1 = b.x - 31 * b.q; return [x0, a.deck, x1, b.deck, Math.min(15, Math.max(2, (x1 - x0) * 0.16))]; };
  const along = (i: number, f: number) => { const [x0, y0, x1, y1, sag] = rope(i); return [lerp(x0, x1, f), lerp(y0, y1, f) + 4 * sag * f * (1 - f)]; };
  const grace = treeGraces(() => nooks, along, ground);
  return {
    tap(c, x, y) {
      c.burst(x, y, ["#8fce6a", "#c7e88a", "#ffd97a"], 14, "petal", 60); if (c.part !== "night") birds.up(c, x, clamp(y, 150, 300), 7);
      if (nooks.length > 1 && !run) { const i = nooks.reduce((b, q, j) => (Math.abs(q.x - x) < Math.abs(nooks[b].x - x) ? j : b), 0), right = i < nooks.length / 2; run = { from: i, to: right ? nooks.length - 1 : 0, f: 0 }; }
    },
    back(c) {
      const g = c.g, p = c.part, q = rnd(14), sky = MIST[p], m = tint(p, "#0d2340", "#5c2f5c"), night = p === "night", T = c.wide ? 0 : c.low + 24;
      g.fillStyle = down(g, c.T, 300, sky); g.fillRect(c.L, 0, c.w, H);
      if (night) moonAt(g, at(c, c.wide ? 0.63 : 0.5), c.wide ? Math.max(58, c.T + 58) : c.low + 12, c.wide ? 21 : 13); else glow(g, at(c, 0.6), c.wide ? 120 : c.low + 20, 230, p === "evening" ? "#ffc98a" : "#fffbe0", 0.8);
      // blue hills, and a far white fall
      const TN = HILL[p]; crag(c, { x0: c.L, x1: c.R + 2, top: (x) => { const u = (x - c.L) / c.w; return (c.wide ? 128 : Math.max(T + 60, 196)) + (c.wide ? 1 : 0.5) * (16 * Math.sin(u * 7 + 0.6) + 9 * Math.sin(u * 15 + 2) + 5 * Math.sin(u * 37) - 34 * Math.exp(-(((u - 0.3) / 0.1) ** 2)) - 22 * Math.exp(-(((u - 0.8) / 0.08) ** 2))); }, foot: 250, seed: 12, ...TN, haze: mix(sky[1], sky[2], 0.5), far: 0.72, green: 0.78, sun: -1 });
      // the forest behind, each row nearer and greener
      const far = (k: number, base = "#5d9a6c") => mix(mix(base, sky[2], k), "#0e2a44", night ? 0.35 : 0);
      for (const [k, base, hh, step, w] of [[0.7, 262, 88, 30, 5], [0.5, 282, 88, 42, 7], [0.26, 304, 76, 62, 9]]) {
        for (let x = c.L - 20 + q() * 20; x < c.R + 30; x += step * (0.7 + q() * 0.7)) { const top = Math.max(T + 14, base - hh * (0.75 + q() * 0.5)), col = far(k, foliage("#5d9a6c", Math.floor(Math.abs(x) * 7))); g.fillStyle = mix(col, "#4a3a44", 0.28); g.fillRect(x - w / 2, top + 10, w, base - top + 40); g.fillStyle = fade("#ffffff", 0.12); g.fillRect(x - w / 2, top + 10, w * 0.28, base - top + 40); g.strokeStyle = fade(mix(col, "#1e2c3a", 0.5), 0.3); g.lineWidth = 0.6; g.beginPath(); for (let j = 0; j < 12; j++) { const Y = top + 30 + j * 11 + (x % 5), X = x - w * 0.3 + ((j * 5) % 7) * w * 0.1; g.moveTo(X, Y); g.quadraticCurveTo(X + w * 0.12, Y + 5, X - w * 0.05, Y + 9); } g.stroke(); puff(g, x, top + 20, step * 0.72, 26 + q() * 12, mix(col, "#ffffff", 0.14), col, q, 7); }
        g.fillStyle = down(g, base - 46, base + 30, [fade(sky[3], 0), fade(sky[3], 0.72)]); g.fillRect(c.L, base - 46, c.w, 90);
      }
      giants(c, m, far);
      // a few houses far away
      for (const [u, y, k] of c.wide ? [[0.2, 214, 0.34], [0.43, 204, 0.3], [0.52, 220, 0.38], [0.8, 210, 0.34]] : [[0.3, Math.max(T + 46, 246), 0.3], [0.72, Math.max(T + 40, 240), 0.28]]) { const x = at(c, u); g.fillStyle = mix(far(0.45), "#7a5a4a", 0.4); g.fillRect(x - 18 * k, y - 26 * k, 36 * k, 27 * k); g.fillRect(x - 28 * k, y, 56 * k, 4 * k); g.fillRect(x - 5 * k, y, 10 * k, 130 * k); g.fillStyle = mix(far(0.4), "#a8604e", 0.4); g.beginPath(); g.moveTo(x - 27 * k, y - 24 * k); g.lineTo(x, y - 52 * k); g.lineTo(x + 27 * k, y - 24 * k); g.fill(); glow(g, x, y - 12 * k, 15, "#ffc866", 0.3 + 0.6 * darkness(p)); g.fillStyle = "#ffe29a"; dot(g, x - 7 * k, y - 13 * k, 4.5 * k); g.fillRect(x + 5 * k, y - 16 * k, 7 * k, 14 * k); }
      land(c, ground, 314, H, m("#a3c673"), m("#4d7f4f")); g.fillStyle = m("#d9c08c"); const V = at(c, 0.47); g.beginPath(); g.moveTo(V - 8, ground(V) + 1); g.quadraticCurveTo(V + 46, 345, V - 40, H + 2); g.lineTo(V + 64, H + 2); g.quadraticCurveTo(V + 92, 345, V + 10, ground(V) + 1); g.fill();
      mere(c, m, sky); hay(c, (x) => ground(x) + 2, H, 250, m("#c9e888"), m("#3a6c48"), 151);
      { const r = rnd(153); for (let i = 0; i < (c.wide ? 46 : 20); i++) { const f = r(), x = at(c, r()), y = ground(x) + 5 + f * 48, k = 0.6 + f * 0.7, col = m(["#ffffff", "#ffe066", "#f59ac0", "#a98bf0", "#7fb2f5"][i % 5]), nn = 3 + Math.floor(r() * 4); if (Math.abs(x - at(c, 0.47) - 20) < 44) continue; for (let n = 0; n < nn; n++) { const X = x + (r() - 0.5) * 17, Y = y + (r() - 0.5) * 6; g.strokeStyle = m("#4f8a4e"); g.lineWidth = 0.7; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 0.6, Y - 6 * k); g.stroke(); g.fillStyle = col; for (let q1 = 0; q1 < 5; q1++) dot(g, X + 0.6 + Math.cos(q1 * 1.256) * 1.5 * k, Y - 6 * k + Math.sin(q1 * 1.256) * 1.3 * k, 1.05 * k); g.fillStyle = m("#f7c948"); dot(g, X + 0.6, Y - 6 * k, 0.8 * k); } } } // wild flowers, in groups
      { const r = rnd(152); for (let i = 0; i < (c.wide ? 64 : 34); i++) { const f = r(), x = V + 26 + f * 18 + (r() - 0.5) * (20 + f * 70), y = ground(V) + 6 + f * 50; g.fillStyle = m(["#b99a68", "#efdcb0", "#a98a5f"][i % 3]); oval(g, x, y, 1 + r() * 2.2, 0.6 + r() * 0.9); } // stones in the path
        for (let i = 0; i < (c.wide ? 22 : 10); i++) { const x = at(c, r()), y = ground(x) + 6 + r() * 42, k = 6 + r() * 7, col = m(["#5f9a58", "#4a8550", "#7fb35e"][i % 3]); if (Math.abs(x - V - 20) < 60) continue; g.strokeStyle = col; g.lineWidth = 0.8; g.lineCap = "round"; g.beginPath(); for (let j = -3; j <= 3; j++) { const a = -Math.PI / 2 + j * 0.36, ex = x + Math.cos(a) * k * 1.25, ey = y + Math.sin(a) * k + Math.abs(j) * 1.2; g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * k * 0.5, y + Math.sin(a) * k * 0.9, ex, ey); for (let n = 2; n < 7; n++) { const s = n / 7, X = lerp(x, ex, s), Y = lerp(y, ey, s) - Math.sin(s * 3.1) * 1.6, l = k * 0.24 * (1.2 - s); for (const e of [-1, 1]) { g.moveTo(X, Y); g.lineTo(X + Math.cos(a + e) * l, Y + Math.sin(a + e) * l); } } } g.stroke(); } } // ferns
      for (let i = 0; i < (c.wide ? 13 : 7); i++) { const x = at(c, q()), y = ground(x) + 16 + q() * 34, k = 0.7 + q() * 0.7; g.fillStyle = m("#fff3e0"); g.beginPath(); g.roundRect(x - 1.7 * k, y - 6 * k, 3.4 * k, 7 * k, 1.5); g.fill(); g.fillStyle = m(i % 3 ? "#e2574c" : "#f0a23e"); g.beginPath(); g.ellipse(x, y - 6 * k, 5.4 * k, 4.6 * k, 0, Math.PI, TAU); g.fill(); g.fillStyle = "#fff"; dot(g, x - 2 * k, y - 8 * k, 0.9 * k); dot(g, x + 1.7 * k, y - 7.600 * k, 0.8 * k); }
    },
    live(c) {
      const { g, t, dt, part: p } = c, m = tint(p, "#0d2340", "#5c2f5c"), night = p === "night", dark = darkness(p);
      stars(c, night ? 1 : dark * 0.4, 180);
      const K = c.still ? 21 : t;
      if (!night) { g.save(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 24; i++) { const s = Math.floor(i / 6), x = at(c, 0.34 + s * 0.15) + (i % 6) * 6, a = 0.036 * (0.35 + 0.65 * Math.sin(K * 0.27 + s * 1.7) ** 2), top = c.wide ? 40 : c.low + 20, v = g.createLinearGradient(0, top, 0, 330), warm = p === "evening" ? "#ffb877" : "#fff3bd"; v.addColorStop(0, fade(warm, 0)); v.addColorStop(0.35, fade(warm, a)); v.addColorStop(1, fade("#fff6cf", a * 0.3)); g.fillStyle = v; g.beginPath(); g.moveTo(x, top); g.lineTo(x + 20, top); g.lineTo(x - 62, 335); g.lineTo(x - 104, 335); g.fill(); } g.restore(); }
      wild(c, K, m);
      const n = c.items.length, z = fit(c, n, 84, 1.06); nooks = c.items.map((_, i) => { const q = z * (1 + (i % 4) * 0.03), y = [356, 348, 363][i % 3]; return { x: spot(c, i, n, c.wide ? 0.075 : 0.11, c.wide ? 0.925 : 0.89), y, q, deck: y - TALL[i % 3] * q }; });
      life.back(c, m);
      // bridges, with a string of lights over each
      for (let i = 0; i + 1 < n; i++) {
        const [x0, y0, x1, y1, sag] = rope(i); if (x1 - x0 < 5) continue; const line = (up: number, k: number) => { g.beginPath(); g.moveTo(x0, y0 - up); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - up + sag * k * 2, x1, y1 - up); g.stroke(); };
        g.lineCap = "round"; g.strokeStyle = m("#7d5a40"); g.lineWidth = 1; line(10, 1.05); const num = Math.max(3, Math.round((x1 - x0) / 7)); for (let j = 0; j <= num; j++) { const [x, y] = along(i, j / num); g.strokeStyle = fade(m("#7d5a40"), 0.8); g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 10); g.stroke(); g.fillStyle = m(j % 2 ? "#c2915f" : "#a87a4e"); g.fillRect(x - 2.800, y - 0.5, 5.600, 2.8); }
        g.strokeStyle = fade(m("#4d3a3a"), 0.7); g.lineWidth = 0.7; const ya = y0 - 24 * nooks[i].q, yb = y1 - 24 * nooks[i + 1].q; g.beginPath(); const w = wind((x0 + x1) / 2, t); g.moveTo(x0, ya); g.quadraticCurveTo((x0 + x1) / 2 + w * 10, (ya + yb) / 2 + 12, x1, yb); g.stroke(); const lit = Math.max(c.items[i].a, c.items[i + 1].a) * 0.7 + 0.3 * dark; for (let j = 1; j < 6; j++) { const f = j / 6, x = lerp(x0, x1, f) + w * 20 * f * (1 - f), y = lerp(ya, yb, f) + 24 * f * (1 - f), col = ["#ffd66b", "#ff9a7a", "#9be0c0"][j % 3]; if (lit > 0.1) glow(g, x, y + 1.5, 7, col, lit); g.fillStyle = mix(m("#a79b90"), col, lit); dot(g, x, y + 1.5, 1.4); }
      }
      c.spots = c.items.map((h, i) => { const { x, y, q, deck } = nooks[i]; g.fillStyle = "rgba(20,40,40,.22)"; oval(g, x + 3, y + 2, 26 * q, 4 * q); if (h.a > 0.04) glow(g, x, deck - 24 * q, 70 * q, h.l, h.a * (night ? 0.42 : 0.26)); g.save(); g.translate(x, y); g.scale(q, q); const b = boing(c, i); g.scale(b, b); home(g, i, h, c.still ? 0 : t, night ? (v) => mix(v, "#0d2340", 0.42 * (1 - h.a * 0.5)) : m, night, c.still ? 0 : wind(x, t)); g.restore(); return { x, y: deck - 18 * q, r: Math.max(20, 38 * q) }; });
      out = clamp(out + (c.t - stage.tale < 50 && c.t >= stage.tale ? -dt : dt) / 1.4); if (n) folk(c, K, c.still ? 1 : out, nooks, along, night ? (v) => mix(v, "#0d2340", 0.28) : m);
      life.mid(c, (r) => (n < 2 ? [at(c, 0.72), 318] : along(Math.min(n - 2, Math.floor(r * (n - 1))), 0.5)));
      tale.tell(c, "mid", night ? (v) => mix(v, "#0d2340", 0.28) : m);
      grace.tell(c, "mid", night ? (v) => mix(v, "#0d2340", 0.28) : m);
      // a squirrel that lives here
      if (!c.still && n > 1) { rest -= dt; if (!run && rest < 0 && !tale.now(0)) { const l = Math.random() < 0.5; run = { from: l ? 0 : n - 1, to: l ? n - 1 : 0, f: 0 }; rest = 20 + Math.random() * 20; } }
      if (run && n > 1) {
        const way = Math.sign(run.to - run.from) || 1, i = run.from; if (i === run.to || i >= n || i < 0) run = null;
        else { const a = nooks[i], b = nooks[i + way]; if (!b) run = null; else { run.f += (dt * 74) / Math.max(30, Math.abs(b.x - a.x)); const X = lerp(a.x, b.x, run.f), j = Math.min(i, i + way), [x0, , x1] = rope(j), f = clamp((X - x0) / Math.max(1, x1 - x0)), Y = X < x0 ? nooks[j].deck : X > x1 ? nooks[j + 1].deck : along(j, f)[1], hop = Math.abs(Math.sin(run.f * 16)) * 3; g.save(); g.translate(X, Y - hop); g.scale(way * 0.95, 0.95); g.rotate(Math.sin(run.f * 32) * 0.12); g.fillStyle = m("#b8592b"); g.beginPath(); g.moveTo(-5, -2); g.bezierCurveTo(-13, -3, -16, -12, -10, -15); g.bezierCurveTo(-6, -16, -6, -11, -8, -10); g.bezierCurveTo(-9, -7, -5, -6, -3, -4); g.fill(); g.fillStyle = m("#d0703a"); oval(g, 0, -4, 6, 3.6, -0.15); dot(g, 6.5, -7, 3); oval(g, 5.6, -10, 1, 1.8); g.fillStyle = "#fff0dc"; oval(g, 1.5, -2.500, 3.800, 1.5); g.fillStyle = "#2b2030"; dot(g, 7.5, -7.600, 0.6); g.restore(); if (run.f >= 1) { run.f = 0; run.from += way; if (run.from === run.to) run = null; } } }
      }
      ferns(c, 0, m("#4f8a4e"), 0.8, m); birds.draw(c, m("#4a5a50"));
      if (night || p === "evening") flies(c, "#e6ff8a", night ? 1 : 0.5); else dust(c, "#fffbe0", 0.5, 1, 0);
      tale.tell(c, "front", m); grace.tell(c, "front", m); life.front(c);
    },
  };
}
