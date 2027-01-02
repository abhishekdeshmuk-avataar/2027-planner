import { sward } from "./detail";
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
  puff(g, sway, D - 48, 47, 30, leaf, dark, r, 9);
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
function deer(g: G, x: number, y: number, s: number, dir: number, dip: number, t: number, m: M) {
  const fur = m("#c98d5b"), deep = m("#a06a42"); g.save(); g.translate(x, y); g.scale(dir * s, s); g.lineCap = "round";
  for (const [hx, c] of [[-10, deep], [9, deep], [-13, fur], [12, fur]] as [number, string][]) { g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); g.moveTo(hx, -20); g.lineTo(hx + 0.6, -10); g.lineTo(hx - 0.2, 0); g.stroke(); }
  g.fillStyle = fur; g.beginPath(); g.moveTo(-17, -24); g.bezierCurveTo(-16, -33, 6, -31, 13, -33); g.bezierCurveTo(19, -28, 16, -18, 8, -17); g.bezierCurveTo(-4, -15, -16, -15, -17, -24); g.fill(); g.fillStyle = "#fff4e2"; oval(g, -17.500, -25, 2, 3.4, 0.3); for (const [a, b] of [[-9, -27], [-4, -25], [1, -28], [5, -25]]) dot(g, a, b, 0.9);
  g.save(); g.translate(12, -29); g.rotate(0.35 + dip * 1.5); g.fillStyle = fur; g.beginPath(); g.moveTo(-4, 3); g.lineTo(-2, -15); g.lineTo(3, -15); g.lineTo(5, 3); g.fill(); g.translate(0.5, -16); g.rotate(-0.35 - dip * 0.5); g.strokeStyle = m("#8a6a4c"); g.lineWidth = 1.1; g.beginPath(); for (const e of [-1, 1]) { g.moveTo(e, -3); g.quadraticCurveTo(e * 5, -8, e * 3, -14); g.moveTo(e * 3.600, -8); g.lineTo(e * 7, -11); } g.stroke(); g.fillStyle = fur; oval(g, 1, -0.5, 4, 3.4); oval(g, 5.5, 1.2, 3.8, 2.1, 0.25); oval(g, -3.500, -2.600, 3.200, 1.3, 0.5); g.fillStyle = m("#33222b"); dot(g, 9, 1.700, 1); dot(g, 2.4, -1.2, 0.8 * (Math.sin(t * 0.9) > 0.985 ? 0.2 : 1)); g.restore(); g.restore();
}

export function trees(): Scene {
  const life = inTrees(ground);
  const s = rnd(77), stars = starfield(s, 110), flies = specks(s, 42, 190), dust = specks(s, 30, 120), birds = flock(), ferns = turf(31, [{ y: (x) => ground(x) + 30, gap: 11, h: [9, 20], n: 4, tips: ["#fff2b0", "#ffd0dc", "#ffffff"], bloom: 0.12 }]);
  let nooks: Nook[] = [], run: { from: number; to: number; f: number } | null = null, rest = 12; const tale = treeTales(() => nooks, ground);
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
      // the forest behind, each row nearer and greener
      const far = (k: number, base = "#5d9a6c") => mix(mix(base, sky[2], k), "#0e2a44", night ? 0.35 : 0);
      for (const [k, base, hh, step, w] of [[0.78, 262, 112, 30, 5], [0.58, 282, 104, 42, 7], [0.36, 304, 88, 62, 9]]) {
        for (let x = c.L - 20 + q() * 20; x < c.R + 30; x += step * (0.7 + q() * 0.7)) { const top = Math.max(T + 14, base - hh * (0.75 + q() * 0.5)), col = far(k, foliage("#5d9a6c", Math.floor(Math.abs(x) * 7))); g.fillStyle = mix(col, "#4a3a44", 0.28); g.fillRect(x - w / 2, top + 10, w, base - top + 40); g.fillStyle = fade("#ffffff", 0.12); g.fillRect(x - w / 2, top + 10, w * 0.28, base - top + 40); g.strokeStyle = fade(mix(col, "#1e2c3a", 0.5), 0.3); g.lineWidth = 0.6; g.beginPath(); for (let j = 0; j < 12; j++) { const Y = top + 30 + j * 11 + (x % 5), X = x - w * 0.3 + ((j * 5) % 7) * w * 0.1; g.moveTo(X, Y); g.quadraticCurveTo(X + w * 0.12, Y + 5, X - w * 0.05, Y + 9); } g.stroke(); puff(g, x, top + 20, step * 0.72, 26 + q() * 12, mix(col, "#ffffff", 0.14), col, q, 7); }
        g.fillStyle = down(g, base - 46, base + 30, [fade(sky[3], 0), fade(sky[3], 0.72)]); g.fillRect(c.L, base - 46, c.w, 90);
      }
      // a few houses far away
      for (const [u, y, k] of c.wide ? [[0.2, 214, 0.34], [0.43, 204, 0.3], [0.52, 220, 0.38], [0.8, 210, 0.34]] : [[0.3, Math.max(T + 46, 246), 0.3], [0.72, Math.max(T + 40, 240), 0.28]]) { const x = at(c, u); g.fillStyle = mix(far(0.45), "#7a5a4a", 0.4); g.fillRect(x - 18 * k, y - 26 * k, 36 * k, 27 * k); g.fillRect(x - 28 * k, y, 56 * k, 4 * k); g.fillRect(x - 5 * k, y, 10 * k, 130 * k); g.fillStyle = mix(far(0.4), "#a8604e", 0.4); g.beginPath(); g.moveTo(x - 27 * k, y - 24 * k); g.lineTo(x, y - 52 * k); g.lineTo(x + 27 * k, y - 24 * k); g.fill(); glow(g, x, y - 12 * k, 15, "#ffc866", 0.3 + 0.6 * darkness(p)); g.fillStyle = "#ffe29a"; dot(g, x - 7 * k, y - 13 * k, 4.5 * k); g.fillRect(x + 5 * k, y - 16 * k, 7 * k, 14 * k); }
      land(c, ground, 314, H, m("#a3c673"), m("#4d7f4f")); g.fillStyle = m("#d9c08c"); const V = at(c, 0.47); g.beginPath(); g.moveTo(V - 8, ground(V) + 1); g.quadraticCurveTo(V + 46, 345, V - 40, H + 2); g.lineTo(V + 64, H + 2); g.quadraticCurveTo(V + 92, 345, V + 10, ground(V) + 1); g.fill();
      sward(c, (x) => ground(x) + 2, H, 300, m("#c4e48a"), m("#3a6c48"), 151, night ? ["#9fc8d8"] : ["#ffffff", "#ffe58a", "#f4b8d0"]); { const r = rnd(152); for (let i = 0; i < (c.wide ? 64 : 34); i++) { const f = r(), x = V + 26 + f * 18 + (r() - 0.5) * (20 + f * 70), y = ground(V) + 6 + f * 50; g.fillStyle = m(["#b99a68", "#efdcb0", "#a98a5f"][i % 3]); oval(g, x, y, 1 + r() * 2.2, 0.6 + r() * 0.9); } // stones in the path
        for (let i = 0; i < (c.wide ? 22 : 10); i++) { const x = at(c, r()), y = ground(x) + 6 + r() * 42, k = 6 + r() * 7, col = m(["#5f9a58", "#4a8550", "#7fb35e"][i % 3]); if (Math.abs(x - V - 20) < 60) continue; g.strokeStyle = col; g.lineWidth = 0.8; g.lineCap = "round"; g.beginPath(); for (let j = -3; j <= 3; j++) { const a = -Math.PI / 2 + j * 0.36, ex = x + Math.cos(a) * k * 1.25, ey = y + Math.sin(a) * k + Math.abs(j) * 1.2; g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * k * 0.5, y + Math.sin(a) * k * 0.9, ex, ey); for (let n = 2; n < 7; n++) { const s = n / 7, X = lerp(x, ex, s), Y = lerp(y, ey, s) - Math.sin(s * 3.1) * 1.6, l = k * 0.24 * (1.2 - s); for (const e of [-1, 1]) { g.moveTo(X, Y); g.lineTo(X + Math.cos(a + e) * l, Y + Math.sin(a + e) * l); } } } g.stroke(); } } // ferns
      for (let i = 0; i < 120; i++) { const x = at(c, q()), y = ground(x) + 5 + q() * 54; g.strokeStyle = fade(m(i % 2 ? "#c9e88c" : "#4c7d4d"), 0.5); g.lineWidth = 1; g.beginPath(); for (const e of [-1, 0, 1]) { g.moveTo(x, y); g.lineTo(x + e * 3, y - 6); } g.stroke(); }
      for (let i = 0; i < (c.wide ? 13 : 7); i++) { const x = at(c, q()), y = ground(x) + 16 + q() * 34, k = 0.7 + q() * 0.7; g.fillStyle = m("#fff3e0"); g.beginPath(); g.roundRect(x - 1.7 * k, y - 6 * k, 3.4 * k, 7 * k, 1.5); g.fill(); g.fillStyle = m(i % 3 ? "#e2574c" : "#f0a23e"); g.beginPath(); g.ellipse(x, y - 6 * k, 5.4 * k, 4.6 * k, 0, Math.PI, TAU); g.fill(); g.fillStyle = "#fff"; dot(g, x - 2 * k, y - 8 * k, 0.9 * k); dot(g, x + 1.7 * k, y - 7.600 * k, 0.8 * k); }
    },
    live(c) {
      const { g, t, dt, part: p } = c, m = tint(p, "#0d2340", "#5c2f5c"), night = p === "night", dark = darkness(p);
      stars(c, night ? 1 : dark * 0.4, 180);
      if (!night) { g.save(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 5; i++) { const x = at(c, 0.42 + i * 0.11), a = 0.1 * (0.4 + 0.6 * Math.sin(t * 0.35 + i * 1.7) ** 2), top = c.wide ? 60 : c.low, v = g.createLinearGradient(0, top, 0, 320), warm = p === "evening" ? "#ffb877" : "#fff6cf"; v.addColorStop(0, fade(warm, 0)); v.addColorStop(0.35, fade(warm, a)); v.addColorStop(1, fade("#fff6cf", 0)); g.fillStyle = v; g.beginPath(); g.moveTo(x, top); g.lineTo(x + 20, top); g.lineTo(x - 50, 325); g.lineTo(x - 100, 325); g.fill(); } g.restore(); }
      const dip = Math.max(0, Math.sin(t * 0.28)) ** 2; deer(g, at(c, c.wide ? 0.55 : 0.52), 326, c.wide ? 0.66 : 0.5, 1, dip, t, m); deer(g, at(c, c.wide ? 0.6 : 0.64), 330, c.wide ? 0.44 : 0.34, -1, Math.max(0, Math.sin(t * 0.33 + 2)) ** 2, t, m);
      const n = c.items.length, z = fit(c, n, 84, 1.06); nooks = c.items.map((_, i) => { const q = z * (1 + (i % 4) * 0.03), y = [356, 348, 363][i % 3]; return { x: spot(c, i, n, c.wide ? 0.075 : 0.11, c.wide ? 0.925 : 0.89), y, q, deck: y - TALL[i % 3] * q }; });
      life.back(c, m);
      // bridges, with a string of lights over each
      for (let i = 0; i + 1 < n; i++) {
        const [x0, y0, x1, y1, sag] = rope(i); if (x1 - x0 < 5) continue; const line = (up: number, k: number) => { g.beginPath(); g.moveTo(x0, y0 - up); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - up + sag * k * 2, x1, y1 - up); g.stroke(); };
        g.lineCap = "round"; g.strokeStyle = m("#7d5a40"); g.lineWidth = 1; line(10, 1.05); const num = Math.max(3, Math.round((x1 - x0) / 7)); for (let j = 0; j <= num; j++) { const [x, y] = along(i, j / num); g.strokeStyle = fade(m("#7d5a40"), 0.8); g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 10); g.stroke(); g.fillStyle = m(j % 2 ? "#c2915f" : "#a87a4e"); g.fillRect(x - 2.800, y - 0.5, 5.600, 2.8); }
        g.strokeStyle = fade(m("#4d3a3a"), 0.7); g.lineWidth = 0.7; const ya = y0 - 24 * nooks[i].q, yb = y1 - 24 * nooks[i + 1].q; g.beginPath(); const w = wind((x0 + x1) / 2, t); g.moveTo(x0, ya); g.quadraticCurveTo((x0 + x1) / 2 + w * 10, (ya + yb) / 2 + 12, x1, yb); g.stroke(); const lit = Math.max(c.items[i].a, c.items[i + 1].a) * 0.7 + 0.3 * dark; for (let j = 1; j < 6; j++) { const f = j / 6, x = lerp(x0, x1, f) + w * 20 * f * (1 - f), y = lerp(ya, yb, f) + 24 * f * (1 - f), col = ["#ffd66b", "#ff9a7a", "#9be0c0"][j % 3]; if (lit > 0.1) glow(g, x, y + 1.5, 7, col, lit); g.fillStyle = mix(m("#a79b90"), col, lit); dot(g, x, y + 1.5, 1.4); }
      }
      c.spots = c.items.map((h, i) => { const { x, y, q, deck } = nooks[i]; g.fillStyle = "rgba(20,40,40,.22)"; oval(g, x + 3, y + 2, 26 * q, 4 * q); if (h.a > 0.04) glow(g, x, deck - 24 * q, 70 * q, h.l, h.a * (night ? 0.42 : 0.26)); g.save(); g.translate(x, y); g.scale(q, q); const b = boing(c, i); g.scale(b, b); home(g, i, h, c.still ? 0 : t, night ? (v) => mix(v, "#0d2340", 0.42 * (1 - h.a * 0.5)) : m, night, c.still ? 0 : wind(x, t)); g.restore(); return { x, y: deck - 18 * q, r: Math.max(20, 38 * q) }; });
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
