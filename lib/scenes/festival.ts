import { wind } from "../weather";
import { rnd } from "../art";
import { at, boing, clamp, dot, down, fade, glow, H, lerp, mix, moonAt, oval, TAU, type Ctx, type G, type Item, type Part, type Scene } from "./kit";
import { fit, spot, starfield, tint, type M } from "./parts";
import { festivalGraces } from "./graces-b";
import { festivalTales } from "./tales-b";
import { inFestival } from "./visits";
import { elephant } from "./savanna";

const SKY: Record<Part, string[]> = { morning: ["#8fa6dc", "#e2b3cb", "#ffc9a0", "#ffe3b0"], day: ["#5fb0e6", "#a5d4f0", "#e3eef0", "#ffeecb"], evening: ["#2f2266", "#8c3d7c", "#ee7352", "#ffc067"], night: ["#0a0d35", "#1e1b5c", "#47307a", "#8a4c80"] };
const RIVER: Record<Part, string[]> = { morning: ["#f0c0a8", "#a894c0", "#6c7cb0"], day: ["#b5dce6", "#6fb5d0", "#3f85ae"], evening: ["#f09a68", "#a04f78", "#4a2c68"], night: ["#6a4080", "#2c2560", "#14143f"] };
const SHORE = 262, FIRE = ["#ff6f7d", "#ffd45e", "#7fe3ff", "#b58bff", "#7df0a5", "#ff9ad5", "#ffa04f"];
type Shell = { x: number; y: number; top: number; c: string; d: string; age: number; n: number; kind: number; seed: number };

/** One temple tower with a curved top, a flag and lit niches. */
function spire(g: G, x: number, y: number, w: number, h: number, light: string, dark: string, lit: number, m: M, t: number) {
  const v = g.createLinearGradient(x - w, 0, x + w, 0); v.addColorStop(0, light); v.addColorStop(1, dark); g.fillStyle = v; const base = y - h * 0.34;
  g.fillRect(x - w, base, w * 2, h * 0.34 + 1); g.fillRect(x - w * 1.12, base - 2, w * 2.24, 4);
  g.beginPath(); g.moveTo(x - w * 0.94, base); g.bezierCurveTo(x - w * 0.94, y - h * 0.66, x - w * 0.4, y - h * 0.84, x - w * 0.14, y - h); g.lineTo(x + w * 0.14, y - h); g.bezierCurveTo(x + w * 0.4, y - h * 0.84, x + w * 0.94, y - h * 0.66, x + w * 0.94, base); g.fill();
  g.strokeStyle = fade(dark, 0.55); g.lineWidth = 0.8; g.beginPath(); for (const e of [-0.5, 0, 0.5]) { g.moveTo(x + w * e * 1.1, base); g.quadraticCurveTo(x + w * e * 0.95, y - h * 0.7, x + w * e * 0.2, y - h); } g.stroke(); for (let i = 1; i < 5; i++) { const f = i / 5, q = w * 0.94 * (1 - f ** 1.7 * 0.86); g.beginPath(); g.moveTo(x - q, base - h * 0.66 * f); g.lineTo(x + q, base - h * 0.66 * f); g.stroke(); }
  g.fillStyle = m("#f2b632"); oval(g, x, y - h - 1, w * 0.3, 2); dot(g, x, y - h - 4, 2); g.fillRect(x - 0.5, y - h - 15, 1, 12); const f = Math.sin(t * 2 + x) * 1.6; g.fillStyle = m("#ff7a2e"); g.beginPath(); g.moveTo(x + 0.5, y - h - 15); g.quadraticCurveTo(x + 6, y - h - 16 + f, x + 12, y - h - 12 + f); g.lineTo(x + 0.5, y - h - 9); g.fill();
  const n = w > 14 ? 3 : 1; for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * w * 0.62, hh = h * 0.2; if (lit > 0.2) glow(g, X, base + h * 0.2, 12, "#ffb347", lit * 0.9); g.fillStyle = mix(m("#7a4a4a"), "#ffcf74", lit); g.beginPath(); g.moveTo(X - 3, base + h * 0.34); g.lineTo(X - 3, base + h * 0.34 - hh); g.quadraticCurveTo(X, base + h * 0.34 - hh - 5, X + 3, base + h * 0.34 - hh); g.lineTo(X + 3, base + h * 0.34); g.fill(); }
}
function hall(g: G, x: number, y: number, w: number, h: number, wall: string, dark: string, lit: number, m: M, domes: number) { // a riverside palace with arches
  const v = g.createLinearGradient(x, 0, x + w, 0); v.addColorStop(0, wall); v.addColorStop(1, dark); g.fillStyle = v; g.fillRect(x, y - h, w, h + 1); g.fillStyle = mix(wall, "#ffffff", 0.25); g.fillRect(x - 2, y - h - 2, w + 4, 3); g.fillRect(x, y - h * 0.5, w, 1.6);
  for (let i = 0; i < w / 5; i++) { g.beginPath(); g.arc(x + 2.5 + i * 5, y - h - 2, 1.7, Math.PI, TAU); g.fill(); }
  for (let i = 0; i < domes; i++) { const X = x + (w * (i + 0.5)) / domes, r = Math.min(8, w / domes / 3); g.fillStyle = wall; g.fillRect(X - r * 0.9, y - h - r - 2, r * 1.8, r); g.fillStyle = m("#f0a66a"); g.beginPath(); g.moveTo(X - r, y - h - r - 1); g.bezierCurveTo(X - r * 1.25, y - h - r * 2.3, X - r * 0.3, y - h - r * 2.4, X, y - h - r * 3.1); g.bezierCurveTo(X + r * 0.3, y - h - r * 2.4, X + r * 1.25, y - h - r * 2.3, X + r, y - h - r - 1); g.fill(); g.fillStyle = m("#f2b632"); g.fillRect(X - 0.5, y - h - r * 3.1 - 4, 1, 5); }
  for (const [f, s] of [[0.08, 0.36], [0.57, 0.33]]) for (let i = 0, n = Math.max(2, Math.floor(w / 11)); i < n; i++) { const X = x + ((i + 0.5) * w) / n, Y = y - h * f, hh = h * s, on = lit * ((i * 7 + Math.round(x)) % 4 ? 1 : 0.25); if (on > 0.3) glow(g, X, Y - hh / 2, 10, "#ffb347", on * 0.7); g.fillStyle = mix(m("#6a4050"), "#ffd27a", on); g.beginPath(); g.moveTo(X - 2.8, Y); g.lineTo(X - 2.8, Y - hh * 0.7); g.quadraticCurveTo(X, Y - hh * 1.15, X + 2.8, Y - hh * 0.7); g.lineTo(X + 2.8, Y); g.fill(); }
}
/** A clay lamp on a leaf with flowers, afloat. */
function diya(g: G, i: number, h: Item, t: number, m: M, night: boolean, blow: number) {
  const a = h.a, f = 0.86 + 0.1 * Math.sin(t * 9 + i * 2) + 0.06 * Math.sin(t * 23 + i);
  if (a > 0.02) { glow(g, 0, -24, 74, h.l, a * (night ? 0.62 : 0.36)); glow(g, 0, -26, 44, "#ffbe55", a * f); g.fillStyle = fade("#ffd98a", 0.32 * a); oval(g, 0, 18, 8, 13); oval(g, 0, 26, 5, 9); }
  g.fillStyle = m("#2d6b50"); oval(g, 0, 4, 38, 9); g.fillStyle = m("#4f9a64"); oval(g, 0, 2, 37, 8); g.strokeStyle = fade(m("#a5d88a"), 0.7); g.lineWidth = 1; g.beginPath(); g.moveTo(-35, 2); g.lineTo(35, 2); g.stroke();
  const ring = (front: boolean) => { for (let j = 0; j < 14; j++) { const e = (j / 14) * TAU + 0.2, s = Math.sin(e); if (s > 0 !== front) continue; const x = Math.cos(e) * 28, y = 1 + s * 6, r = 5.6 + (j % 3) * 0.6, c = m(j % 2 ? "#ff9a2e" : "#ffc23a"); g.fillStyle = m(j % 2 ? "#dd6a1e" : "#ee961f"); dot(g, x, y, r); g.fillStyle = c; for (let q = 0; q < 6; q++) dot(g, x + Math.cos(q * 1.05) * r * 0.5, y - 0.6 + Math.sin(q * 1.05) * r * 0.5, r * 0.4); g.fillStyle = m("#ffe07a"); dot(g, x, y - 0.8, r * 0.3); } };
  ring(false); const v = g.createLinearGradient(-22, 0, 22, 0); v.addColorStop(0, m(h.l)); v.addColorStop(0.45, m(h.c)); v.addColorStop(1, m(h.d)); g.fillStyle = v;
  g.beginPath(); g.moveTo(-23, -14); g.quadraticCurveTo(-20, 5, 0, 5); g.quadraticCurveTo(20, 5, 23, -14); g.quadraticCurveTo(0, -5, -23, -14); g.fill(); g.fillStyle = m(h.d); oval(g, 0, -13, 23, 5.4); g.fillStyle = mix(m("#7a4a2e"), "#ffb648", a * 0.8); oval(g, 0, -12.6, 19.500, 4); g.fillStyle = fade("#fff6da", 0.9); for (let j = -3; j < 4; j++) dot(g, j * 5.6, -3.4 - Math.abs(j) ** 1.6 * 0.75, 1.3);
  g.strokeStyle = m("#f7efe0"); g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.moveTo(-3, -12); g.quadraticCurveTo(0, -12, 0, -17); g.stroke();
  if (a > 0.02) { const s = a * f, lean = Math.sin(t * 3.1 + i) * 1.6 + blow * 10; for (const [w, hh, c] of [[6.4, 25, "#ff8f2e"], [4.5, 18.5, "#ffcf4d"], [2.4, 11, "#fffbe0"]] as [number, number, string][]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, -14); g.bezierCurveTo(-w * 1.3 * s, -16 - hh * 0.2 * s, -w * 0.7 * s, -16 - hh * 0.6 * s, lean * s, -15 - hh * s); g.bezierCurveTo(w * 0.8 * s, -16 - hh * 0.6 * s, w * 1.3 * s, -16 - hh * 0.2 * s, 0, -14); g.fill(); } } else { g.fillStyle = m("#4a3a40"); dot(g, 0, -17.500, 1.3); }
  ring(true);
}

/** A paper kite on a string from the steps. A gust lifts it and lays it over, and its tail streams out. */
function paperKite(c: Ctx, u: number, v: number, a: string, b: string, m: M) {
  const { g, t } = c, hx = at(c, u) - (c.wide ? 62 : 40), hy = 246, x0 = at(c, u), w = wind(x0, t), x = x0 + w * 20 + Math.sin(t * 0.5 + u * 9) * 9, y = (c.wide ? c.T + 24 : c.low + 4) + v * 190 - w * 15 + Math.sin(t * 0.8 + u * 20) * 5, k = c.wide ? 1 : 0.78;
  g.strokeStyle = fade(m("#6a4a5a"), 0.5); g.lineWidth = 0.6; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(lerp(hx, x, 0.35) + w * 10, lerp(hy, y, 0.28) + 14, x, y); g.stroke();
  g.save(); g.translate(x, y); g.scale(k, k); g.rotate(0.3 + w * 0.5 + Math.sin(t * 1.9 + u * 7) * 0.06);
  g.strokeStyle = m(b); g.lineWidth = 1.5; g.lineCap = "round"; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(0, 14); for (let j = 1; j <= 8; j++) g.lineTo(e * 1.6 - j * j * w * 0.16 + Math.sin(t * 5 + j * 0.9 + e) * j * 0.28, 14 + j * 2.6); g.stroke(); }
  g.fillStyle = m(a); g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(9, -9, 14, -1); g.lineTo(0, 15); g.lineTo(-14, -1); g.quadraticCurveTo(-9, -9, 0, -14); g.fill();
  g.fillStyle = m(b); g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(9, -9, 14, -1); g.lineTo(0, -1); g.fill(); g.beginPath(); g.moveTo(-14, -1); g.lineTo(0, -1); g.lineTo(0, 15); g.fill();
  g.strokeStyle = fade("#5a3a3a", 0.55); g.lineWidth = 0.7; g.beginPath(); g.moveTo(0, -14); g.lineTo(0, 15); g.moveTo(-14, -1); g.quadraticCurveTo(0, -8, 14, -1); g.stroke(); g.restore();
}

export function festival(): Scene {
  const life = inFestival(elephant);
  const s = rnd(41), stars = starfield(s, 120), small = Array.from({ length: 34 }, () => [s(), s(), s() * TAU, 0.6 + s() * 0.6]), glints = Array.from({ length: 60 }, () => [s(), s(), s() * TAU]);
  let shells: Shell[] = [], next = 1.5;
  const open = (c: Ctx) => (c.wide ? Math.max(c.T + 16, 20) : c.low + 8);
  const send = (c: Ctx, x: number, y: number) => { if (shells.length > 15) shells.shift(); const k = Math.floor(Math.random() * FIRE.length); shells.push({ x, y: SHORE - 26, top: clamp(y, open(c) + 24, 168), c: FIRE[k], d: FIRE[(k + 2) % FIRE.length], age: 0, n: 30 + Math.floor(Math.random() * 14), kind: Math.floor(Math.random() * 3), seed: Math.random() * 9 }); };
  const grace = festivalGraces(SHORE), RISE = 0.75, tale = festivalTales({ send, roof: (c) => (c.wide ? { x: at(c, 0.55) + 0.048 * c.w, y: 173 } : { x: at(c, 0.66) + 40, y: 197 }), spire: (c) => (c.wide ? { x: at(c, 0.725), y: 106 } : { x: at(c, 0.56), y: 180 }) });
  return {
    pace: 3.2,
    tap(c, x, y) { send(c, x, y < 190 ? y : 70 + Math.random() * 60); if (y > SHORE + 10) c.burst(x, y, ["#ff9a2e", "#ffc23a", "#ff7a5a"], 12, "petal", 50); },
    back(c) {
      const g = c.g, p = c.part, q = rnd(12), sky = SKY[p], m = tint(p, "#191550", "#6a2450", 0.46), night = p === "night", lit = night ? 1 : p === "evening" ? 0.85 : 0, sun = at(c, c.wide ? (p === "day" ? 0.62 : 0.5) : 0.3);
      g.fillStyle = down(g, c.T, SHORE, sky); g.fillRect(c.L, 0, c.w, H);
      if (night) moonAt(g, at(c, c.wide ? 0.62 : 0.47), c.wide ? Math.max(c.T + 46, 46) : c.low + 14, c.wide ? 17 : 11); else { glow(g, sun, 196, 210, p === "evening" ? "#ffb45e" : "#fff0c0", 0.85); g.fillStyle = p === "evening" ? "#ffe09a" : "#fff9e2"; dot(g, sun, p === "day" ? (c.wide ? 92 : c.low + 14) : 196, p === "day" ? 17 : 27); }
      // the far bank
      const haze = (k: number) => mix(m("#b07a80"), sky[2], k); for (let x = c.L - 10; x < c.R; ) { const w = 16 + q() * 30, h = 14 + q() * 26; g.fillStyle = haze(0.62 + q() * 0.1); g.fillRect(x, 240 - h, w, h + 24); if (q() < 0.4) { g.beginPath(); g.moveTo(x + 2, 240 - h); g.quadraticCurveTo(x + w / 2, 240 - h - 32, x + w - 2, 240 - h); g.fill(); } if (lit) for (let i = 0; i < 3; i++) { g.fillStyle = fade("#ffd27a", 0.6); g.fillRect(x + 3 + q() * (w - 6), 242 - q() * h, 1.6, 2.4); } x += w * 0.92; }
      // the ghat: temples and palaces, then steps down to the water
      const S = m("#e8ab7e"), Sd = m("#a8605c"), R = m("#e28a68"), Rd = m("#94465a"), W = m("#f6dcb4"), Wd = m("#c28f80"), y = 236, X = (u: number) => at(c, u);
      if (c.wide) { const k = c.w / 1000; hall(g, X(0.55), y, 96 * k, 62, W, Wd, lit, m, 3); hall(g, X(0.885), y, 120 * k, 74, S, Sd, lit, m, 3); spire(g, X(0.665), y + 2, 14, 86, R, Rd, lit, m, 0); spire(g, X(0.865), y + 2, 15, 92, W, Wd, lit, m, 1); spire(g, X(0.725), y + 2, 23, 128, S, Sd, lit, m, 2); hall(g, X(0.765), y, 82 * k, 54, R, Rd, lit, m, 2); hall(g, X(0.44), y, 92 * k, 42, S, Sd, lit, m, 2); spire(g, X(0.545), y + 2, 11, 62, R, Rd, lit, m, 3); for (const [u, w, h] of [[0.02, 90, 34], [0.13, 74, 46], [0.25, 96, 32], [0.36, 70, 40]]) hall(g, X(u), y, w * k, h, u > 0.2 ? W : R, u > 0.2 ? Wd : Rd, lit, m, 2); spire(g, X(0.225), y + 2, 11, 62, S, Sd, lit, m, 4); }
      else { hall(g, X(0.02), y, 78, 30, R, Rd, lit, m, 2); hall(g, X(0.66), y, 120, 38, W, Wd, lit, m, 3); spire(g, X(0.35), y + 2, 9, 46, S, Sd, lit, m, 1); spire(g, X(0.56), y + 2, 12, 55, R, Rd, lit, m, 2); }
      for (let i = 0; i < 6; i++) { const Y = y + i * 4.6; g.fillStyle = mix(m("#f2c89a"), m("#9a5a62"), i * 0.1); g.fillRect(c.L, Y, c.w, 5); g.fillStyle = fade(m("#8a4a58"), 0.5); g.fillRect(c.L, Y + 3.4, c.w, 1.2); }
      // people on the steps, and umbrellas
      for (let i = 0; i < (c.wide ? 46 : 20); i++) { const x = at(c, q()), Y = y + 7 + Math.floor(q() * 4) * 4.6, k = 0.85 + q() * 0.3, col = ["#e8484e", "#ffb02e", "#3f8fd0", "#f07ab0", "#4fa86a", "#fff0da", "#9a5fc8"][Math.floor(q() * 7)]; g.fillStyle = m(col); g.beginPath(); g.moveTo(x - 2.7 * k, Y); g.quadraticCurveTo(x - 2 * k, Y - 9 * k, x, Y - 9 * k); g.quadraticCurveTo(x + 2 * k, Y - 9 * k, x + 2.7 * k, Y); g.fill(); g.fillStyle = m("#8a5640"); dot(g, x, Y - 10.4 * k, 1.8 * k); g.fillStyle = m("#2e1f2a"); dot(g, x, Y - 11.1 * k, 1.5 * k); }
      for (const u of c.wide ? [0.09, 0.31, 0.5, 0.63, 0.83, 0.95] : [0.12, 0.46, 0.88]) { const x = X(u), Y = y + 12; g.strokeStyle = m("#7a4a3a"); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, Y + 6); g.lineTo(x + 1, Y - 16); g.stroke(); g.fillStyle = m("#ef8a34"); g.beginPath(); g.moveTo(x - 15, Y - 12); g.quadraticCurveTo(x + 1, Y - 30, x + 17, Y - 12); g.quadraticCurveTo(x + 1, Y - 16, x - 15, Y - 12); g.fill(); g.fillStyle = fade(m("#ffd27a"), 0.8); g.beginPath(); g.moveTo(x - 4, Y - 14); g.quadraticCurveTo(x - 1, Y - 22, x + 1, Y - 21); g.quadraticCurveTo(x + 3, Y - 21, x + 6, Y - 14); g.fill(); }
      g.fillStyle = down(g, SHORE, H, RIVER[p]); g.fillRect(c.L, SHORE, c.w, H); g.fillStyle = down(g, SHORE, SHORE + 34, [fade(m("#7a3a50"), 0.5), fade(m("#7a3a50"), 0)]); g.fillRect(c.L, SHORE, c.w, 34);
      if (!night) { for (let i = 0; i < 26; i++) { const f = i / 26, y = SHORE + 3 + f * 92, w = (16 + 34 * f) * (0.45 + q() * 0.75); g.fillStyle = fade("#fff0c8", 0.5 * (1 - f) + 0.06); oval(g, sun + (q() - 0.5) * 18, y, w, 0.9 + f * 1.1); } }
    },
    live(c) {
      const { g, t, dt, part: p } = c, m = tint(p, "#191550", "#6a2450", 0.46), night = p === "night", lit = night ? 1 : p === "evening" ? 0.85 : 0.12;
      stars(c, night ? 0.9 : p === "evening" ? 0.35 : 0, 170);
      // marigold strings and bulbs over the steps
      const gap = c.wide ? 74 : 56, Y = 224; for (let x0 = c.L - 20; x0 < c.R + gap; x0 += gap) { g.strokeStyle = m("#7a4a3a"); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0, Y - 4); g.lineTo(x0, 246); g.stroke(); for (let j = 0; j <= 10; j++) { const f = j / 10, x = x0 + gap * f + wind(x0, t) * 22 * f * (1 - f), y = Y + 40 * f * (1 - f) + Math.sin(t * 1.2 + x * 0.03) * 0.7; if (j % 2) { const k = (0.55 + 0.45 * Math.sin(t * 2.2 + j * 1.9 + x0)) * lit, col = FIRE[(j + Math.round(x0 / gap) * 3 + 70) % 7]; if (k > 0.1) glow(g, x, y + 2, 9, col, k); g.fillStyle = mix(m("#c9a58c"), col, lit); dot(g, x, y + 2, 1.5); } else { g.fillStyle = m(j % 4 ? "#ff9a2e" : "#ffc23a"); dot(g, x, y, 2.3); } } }
      life.steps(c, m, send); tale.tell(c, "steps", night ? (x) => mix(x, "#2a2266", 0.2) : m);
      if (!night) for (const [u, v, a, b] of c.wide ? [[0.585, 0.13, "#e8484e", "#ffd166"], [0.93, 0.2, "#7a4fc0", "#ff9ac0"]] : [[0.84, 0.16, "#e8484e", "#ffd166"]]) paperKite(c, u as number, v as number, a as string, b as string, m);
      // fireworks, seen twice: in the sky and on the river
      if (!c.still && (night || p === "evening")) { next -= dt; if (next < 0) { send(c, at(c, (c.wide ? 0.42 : 0.12) + Math.random() * (c.wide ? 0.54 : 0.76)), open(c) + 30 + Math.random() * 70); next = 2.4 + Math.random() * 3.4; } }
      const sky = 1;
      for (const b of shells) {
        b.age += dt; const up = clamp(b.age / RISE), y = lerp(b.y, b.top, 1 - (1 - up) ** 2);
        if (up < 1) { g.strokeStyle = fade("#ffe6a8", 0.8 * sky); g.lineWidth = 1.5; g.lineCap = "round"; g.beginPath(); g.moveTo(b.x + Math.sin(b.age * 20) * 0.8, y + 15 * (1 - up) + 3); g.lineTo(b.x, y); g.stroke(); glow(g, b.x, y, 9, "#ffe6a8", sky); continue; }
        const e = b.age - RISE, f = 1 - Math.exp(-e * 2.3), a = clamp(1.25 - e / 1.9) * sky, R = (b.kind === 2 ? 46 : 56) * (c.wide ? 1 : 0.78); if (e < 0.25) glow(g, b.x, y, 90, b.c, (0.25 - e) * 3 * sky); glow(g, b.x, y, R * 1.7, b.c, 0.22 * a);
        g.lineCap = "round"; for (const [num, k, col] of [[b.n, 1, b.c], [Math.round(b.n * 0.55), 0.56, b.d]] as [number, number, string][]) for (let i = 0; i < num; i++) { const w = (i / num) * TAU + b.seed, l = R * k * f * (b.kind === 1 ? 0.8 + 0.25 * Math.sin(i * 2.4) : 1), drop = 13 * e * e * (b.kind === 2 ? 2 : 1), X = b.x + Math.cos(w) * l, Z = y + Math.sin(w) * l + drop, l0 = l * (b.kind === 2 ? 0.5 : 0.76), blink = e > 0.9 ? 0.45 + 0.55 * Math.abs(Math.sin(e * 15 + i * 2)) : 1; g.globalAlpha = a * blink; g.strokeStyle = col; g.lineWidth = 1.3; g.beginPath(); g.moveTo(b.x + Math.cos(w) * l0, y + Math.sin(w) * l0 + drop * 0.6); g.lineTo(X, Z); g.stroke(); g.fillStyle = "#fffbe8"; dot(g, X, Z, 1.3); if (i % 3 === 0) { g.globalAlpha = a * 0.28; g.fillStyle = col; const v = SHORE + 6 + (SHORE - Z) * 0.42; oval(g, X + Math.sin(t * 3 + v) * 2, v, 3.6, 1); } } g.globalAlpha = 1;
      }
      shells = shells.filter((b) => b.age < RISE + 2.4);
      // the river, with small lamps drifting far away
      g.lineCap = "round"; for (const [u, v, f] of glints) { const y = SHORE + 5 + v * 112, k = (y - SHORE) / 118, w = (6 + 24 * k) * (0.5 + 0.5 * Math.sin(t * 0.9 + f)); if (w < 2) continue; const x = at(c, u) + Math.sin(t * 0.3 + f) * 6; g.strokeStyle = fade(v < 0.4 && lit > 0.5 ? "#ffcf8a" : "#ffffff", 0.1 + 0.18 * (1 - k)); g.lineWidth = 0.7 + k; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.stroke(); }
      for (const [u, v, f, k] of small) { const z = 0.25 + v * 0.35, x = c.L - 20 + ((u * (c.w + 40) + t * (2 + v * 4)) % (c.w + 40)), y = SHORE + 7 + v * 40 + Math.sin(t * 0.9 + f) * 0.8, b = 0.8 + 0.2 * Math.sin(t * 8 + f); glow(g, x, y - 4 * z, 26 * z * k, "#ffb54a", b * (0.45 + 0.55 * lit)); g.fillStyle = fade("#ffcf7a", 0.3); oval(g, x, y + 6 * z, 3 * z, 7 * z); g.fillStyle = m("#b5533a"); g.beginPath(); g.ellipse(x, y, 9 * z, 4.5 * z, 0, 0, Math.PI); g.fill(); g.fillStyle = "#ffe9a0"; oval(g, x, y - 5 * z, 2 * z, 5 * z); }
      grace.tell(c, "river", m);
      // a boat goes by
      const k = c.wide ? 1 : 0.68, bx = c.L - 90 + ((t * 11 + 330) % (c.w + 200)), by = 306 + Math.sin(t * 0.8) * 1.3; g.save(); g.translate(bx, by); g.scale(k, k); g.rotate(Math.sin(t * 0.7) * 0.02); g.fillStyle = fade("#1c1440", 0.25); oval(g, 0, 9, 54, 4); for (const [x, col, hh] of [[-19, "#f07ab0", 17], [-6, "#ffb02e", 18], [8, "#4fa86a", 16], [27, "#fff0da", 21]] as [number, string, number][]) { g.fillStyle = m(col); g.beginPath(); g.moveTo(x - 5, 0); g.quadraticCurveTo(x - 4, -hh + 4, x, -hh + 4); g.quadraticCurveTo(x + 4, -hh + 4, x + 5, 0); g.fill(); g.fillStyle = m("#8a5640"); dot(g, x, -hh + 1, 3.3); g.fillStyle = m("#2e1f2a"); dot(g, x, -hh - 0.6, 2.9); } const o = Math.sin(t * 1.5) * 9; g.strokeStyle = m("#6a4030"); g.lineWidth = 1.6; g.beginPath(); g.moveTo(29, -12); g.lineTo(45 + o * 0.4, 11); g.stroke(); g.fillStyle = m("#8c4a34"); g.beginPath(); g.moveTo(-52, -7); g.quadraticCurveTo(-36, 9, 0, 9); g.quadraticCurveTo(36, 9, 53, -8); g.quadraticCurveTo(30, -1, 0, -1); g.quadraticCurveTo(-30, -1, -52, -7); g.fill(); g.strokeStyle = m("#ffc24a"); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-46, -2); g.quadraticCurveTo(0, 7, 47, -3); g.stroke(); if (lit > 0.3) glow(g, 50, -12, 18, "#ffc35a", lit); g.fillStyle = mix(m("#c9a070"), "#ffe49a", lit); g.fillRect(48, -15, 4, 6); g.restore();
      // your habits
      const n = c.items.length, z = fit(c, n, 84, 1.02);
      c.spots = c.items.map((h, i) => { const x = spot(c, i, n) + Math.sin(t * 0.35 + i) * 2, y = [352, 340, 360][i % 3] + Math.sin(t * 1.1 + i * 1.7) * 1.5, q = z * (1 + (i % 4) * 0.03); g.strokeStyle = fade("#ffffff", 0.16); g.lineWidth = 1; for (const e of [1.25, 1.55]) { g.beginPath(); g.ellipse(x, y + 5 * q, 38 * q * e, 9 * q * e, 0, 0, TAU); g.stroke(); } g.save(); g.translate(x, y); g.scale(q, q); g.rotate(Math.sin(t * 0.9 + i) * 0.025); const b = boing(c, i); g.scale(b, b); diya(g, i, h, c.still ? 0 : t, night ? (v) => mix(v, "#191550", 0.4 * (1 - h.a * 0.75)) : m, night, c.still ? 0 : wind(x, t)); g.restore(); return { x, y: y - 10 * q, r: Math.max(20, 34 * q) }; });
      grace.tell(c, "front", m); life.front(c);
    },
  };
}
