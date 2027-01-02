import { glitter } from "./detail";
import { wind } from "../weather";
import { rnd } from "../art";
import { at, boing, clamp, dot, down, fade, glow, H, lerp, mix, moonAt, oval, TAU, type Ctx, type G, type Item, type Part, type Scene } from "./kit";
import { fit, spot, starfield, tint, type M } from "./parts";
import { festivalGraces } from "./graces-b";
import { festivalTales } from "./tales-b";
import { inFestival } from "./visits";
import { elephant } from "./savanna";
import { behind, clock, fig, fort, gate, haveli, honey, houses, leaning, marble, temple, type Town } from "./ghat";
import { bustle, crowd, ferry, fleet, rooftops, strings } from "./mela";
import { stage } from "./story";

const SKY: Record<Part, string[]> = { morning: ["#8fa6dc", "#e2b3cb", "#ffc9a0", "#ffe3b0"], day: ["#5fb0e6", "#a5d4f0", "#e3eef0", "#ffeecb"], evening: ["#2f2266", "#8c3d7c", "#ee7352", "#ffc067"], night: ["#0a0d35", "#1e1b5c", "#47307a", "#8a4c80"] };
const RIVER: Record<Part, string[]> = { morning: ["#f0c0a8", "#a894c0", "#6c7cb0"], day: ["#b5dce6", "#6fb5d0", "#3f85ae"], evening: ["#f09a68", "#a04f78", "#4a2c68"], night: ["#6a4080", "#2c2560", "#14143f"] };
const SHORE = 262, FIRE = ["#ff6f7d", "#ffd45e", "#7fe3ff", "#b58bff", "#7df0a5", "#ff9ad5", "#ffa04f"];
type Shell = { x: number; y: number; top: number; c: string; d: string; age: number; n: number; kind: number; seed: number };

/** Where the priests, the drums and the dancers stand. */
const DECKS = (c: Ctx) => (c.wide ? [0.66, 0.715, 0.77] : [0.44, 0.56, 0.68]);
/** The riverfront, house by house. */
function front(c: Ctx, b: Town) {
  const X = (u: number) => at(c, u), y = 236, k = c.w / 1000;
  if (c.wide) {
    houses(b, X(0.165), y, [[26 * k, 50, "#e8b25c", 0], [22 * k, 73, "#7fa8cf", 1], [31 * k, 42, "#efc3a6", 2], [20 * k, 63, "#9fc7a2", 3], [27 * k, 53, "#e07c6c", 4]]); fort(b, X(0.012), y, 78 * k, 62); fig(b, X(0.128), y + 4, 0.74); houses(b, X(0.368), y, [[25 * k, 40, "#f3d492", 5], [28 * k, 59, "#b893c6", 6]]); gate(b, X(0.331), y + 1, 50 * k, 108); marble(b, X(0.478), y, 72 * k, 60);
    houses(b, X(0.89), y, [[27 * k, 57, "#ecaa54", 7], [22 * k, 77, "#74b5b4", 8], [32 * k, 46, "#e8929f", 9], [32 * k, 65, "#dccb9f", 10]]); haveli(b, X(0.55), y, 96 * k, 62); honey(b, X(0.806), y, 74 * k, 92); clock(b, X(0.868), y, 22 * k, 112); temple(b, X(0.725), y + 2, 23 * k, 124);
  } else { houses(b, X(0), y, [[24, 33, "#e8b25c", 1], [19, 46, "#7fa8cf", 2]]); fig(b, X(0.37), y + 3, 0.42); gate(b, X(0.225), y + 1, 32, 64); haveli(b, X(0.66), y, 80, 38); clock(b, X(0.95), y, 15, 66); temple(b, X(0.56), y + 2, 12, 54); }
}
const DIAL = (c: Ctx) => (c.wide ? { x: at(c, 0.868), y: 236 - 112 * 0.6, r: 22 * (c.w / 1000) * 0.36 } : { x: at(c, 0.95), y: 236 - 66 * 0.6, r: 5.4 });
const FLAGS = (c: Ctx) => (c.wide ? [[0.725, 108, 1.1], [0.331, 120, 0.7], [0.868, 112, 0.7]] : [[0.56, 181, 0.8]]);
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
  let shells: Shell[] = [], next = 1.5, seen = 1;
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
      // the city climbs away behind, then the riverfront itself, then steps down to the water
      const S = m("#e8ab7e"), Rd = m("#94465a"), y = 236, X = (u: number) => at(c, u), town: Town = { g, m, lit, r: rnd(77) }; behind(town, c.L, c.R, 238, sky[2], c.wide ? 1.25 : 0.8); front(c, town);
      for (let i = 0; i < 6; i++) { const Y = y + i * 4.6; g.fillStyle = mix(m("#f2c89a"), m("#9a5a62"), i * 0.1); g.fillRect(c.L, Y, c.w, 5); g.fillStyle = fade(m("#8a4a58"), 0.5); g.fillRect(c.L, Y + 3.4, c.w, 1.2); g.fillStyle = fade("#ffffff", night ? 0.07 : 0.22); g.fillRect(c.L, Y, c.w, 0.7); const r = rnd(131 + i); g.fillStyle = fade(m("#8a4a58"), 0.34); for (let x = c.L; x < c.R; x += 12 + r() * 20) g.fillRect(x, Y, 0.6, 3.6); for (let j = 0; j < 34; j++) { g.fillStyle = fade(j % 2 ? "#ffffff" : m("#7a3a50"), 0.12); g.fillRect(at(c, r()), Y + 0.8, 4 + r() * 16, 2); } }
      for (const u of DECKS(c)) { const x = X(u), w = c.wide ? 21 : 14; g.fillStyle = m("#b56f62"); g.beginPath(); g.moveTo(x - w, 251); g.lineTo(x + w, 251); g.lineTo(x + w * 0.86, 264); g.lineTo(x - w * 0.86, 264); g.fill(); g.fillStyle = m("#f7d9ae"); oval(g, x, 251.5, w, 3.6); g.fillStyle = m("#e2574c"); oval(g, x, 251.3, w * 0.8, 2.6); g.fillStyle = m("#ffcf6a"); oval(g, x, 251.2, w * 0.62, 1.9); for (let i = 0; i < 9; i++) { g.fillStyle = m(i % 2 ? "#ff9a2e" : "#ffd24a"); dot(g, x - w * 0.9 + (i * w * 1.8) / 8, 254.6 + 2.4 * Math.sin((i / 8) * Math.PI), 1.5); } } // round platforms with flowers
      crowd(c, m);
      for (const [u, col, k, lean] of (c.wide ? [[0.085, "#ef8a34", 1, 0.1], [0.265, "#d8485a", 0.8, -0.14], [0.285, "#f2c14a", 1.05, 0.06], [0.42, "#3f9f98", 0.85, 0.12], [0.545, "#ef8a34", 1.1, -0.08], [0.84, "#b8559c", 0.9, 0.1], [0.945, "#f2c14a", 1, -0.1]] : [[0.08, "#ef8a34", 0.8, 0.1], [0.88, "#3f9f98", 0.8, -0.1]]) as [number, string, number, number][]) { g.save(); g.translate(X(u), y + 17); g.scale(k, k); g.rotate(lean); g.strokeStyle = m("#7a4a3a"); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -24); g.stroke(); for (let i = 0; i < 6; i++) { g.fillStyle = m(i % 2 ? mix(col, "#fff3da", 0.55) : col); const a = -17 + i * 5.67; g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(a * 0.8, -28, a, -17); g.quadraticCurveTo(a + 2.8, -14.5, a + 5.67, -17); g.quadraticCurveTo((a + 5.67) * 0.8, -28, 0, -30); g.fill(); } g.fillStyle = m("#f2b632"); dot(g, 0, -30.5, 1.1); g.restore(); } // parasols of cloth
      g.fillStyle = down(g, SHORE, H, RIVER[p]); g.fillRect(c.L, SHORE, c.w, H); g.fillStyle = down(g, SHORE, SHORE + 34, [fade(m("#7a3a50"), 0.5), fade(m("#7a3a50"), 0)]); g.fillRect(c.L, SHORE, c.w, 34);
      { const r = rnd(141), tall: [number, number, number, string][] = c.wide ? [[0.725, 92, 23, "#dd8f5c"], [0.331, 74, 24, "#8fa48c"], [0.868, 74, 12, "#b9543f"], [0.806, 58, 34, "#d0604f"], [0.598, 46, 46, "#e79a86"], [0.478, 52, 34, "#f3e6d6"], [0.05, 48, 46, "#dba26c"], [0.128, 50, 32, "#4f8a58"], [0.178, 36, 13, "#e8b25c"], [0.202, 50, 11, "#7fa8cf"], [0.25, 44, 22, "#9fc7a2"], [0.394, 40, 26, "#b893c6"], [0.9, 40, 13, "#ecaa54"], [0.927, 52, 11, "#74b5b4"], [0.97, 44, 32, "#e8929f"]] : [[0.225, 42, 14, "#8fa48c"], [0.56, 42, 12, "#dd8f5c"], [0.07, 28, 22, "#7fa8cf"], [0.78, 30, 40, "#e79a86"], [0.95, 44, 7, "#b9543f"]]; // the city upside down in the river, broken by the ripples
        for (const [u, h, w, col] of tall) for (let i = 0; i < h; i += 1.7) { const f = i / h, W2 = w * (w < 24 ? 1 - f ** 1.8 * 0.85 : 1) * (0.78 + r() * 0.34); g.fillStyle = fade(r() < 0.66 ? m(col) : r() < 0.5 ? S : Rd, (night ? 0.16 : 0.27) * (1 - f) ** 0.7); oval(g, at(c, u) + (r() - 0.5) * 7, SHORE + 2 + i, W2, 0.95); if (lit && w > 24 && r() < 0.55) { g.fillStyle = fade("#ffce7a", 0.34 * lit * (1 - f)); oval(g, at(c, u) + (r() - 0.5) * w * 1.7, SHORE + 2 + i, 2 + r() * 3.4, 0.7); } } }
      if (c.wide) { leaning({ g, m, lit, r: rnd(9) }, X(0.243), 274, 62); g.fillStyle = fade(m("#7c86ac"), 0.6); oval(g, X(0.243), 279, 19, 2.6); } // an old temple that has sunk into the river
      glitter(c, SHORE + 3, H, 210, "#fff3dc", RIVER[p][2], 142, night ? 0.16 : 0.26);
      if (!night) { for (let i = 0; i < 26; i++) { const f = i / 26, y = SHORE + 3 + f * 92, w = (16 + 34 * f) * (0.45 + q() * 0.75); g.fillStyle = fade("#fff0c8", 0.5 * (1 - f) + 0.06); oval(g, sun + (q() - 0.5) * 18, y, w, 0.9 + f * 1.1); } }
    },
    live(c) {
      const { g, t, dt, part: p } = c, m = tint(p, "#191550", "#6a2450", 0.46), night = p === "night", lit = night ? 1 : p === "evening" ? 0.85 : 0.12;
      stars(c, night ? 0.9 : p === "evening" ? 0.35 : 0, 170);
      const K = c.still ? 21 : t, mm = night ? (v: string) => mix(v, "#2a2266", 0.3) : m; seen = clamp(seen + (c.t - stage.tale < 50 && c.t >= stage.tale ? -dt : dt) / 1.4);
      for (const [u, y, k] of FLAGS(c)) { const x = at(c, u), w = Math.sin(K * 2.3 + x) * 1.7 - wind(x, K) * 4; g.strokeStyle = m("#8a5a3a"); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x, y - 15 * k); g.stroke(); g.fillStyle = m("#ff7a2e"); g.beginPath(); g.moveTo(x, y - 15 * k); g.quadraticCurveTo(x + 8 * k, y - 16 * k + w, x + 17 * k, y - 10 * k + w); g.quadraticCurveTo(x + 8 * k, y - 8 * k + w, x, y - 5 * k); g.fill(); }
      { const d = DIAL(c), now = new Date(), M1 = now.getMinutes() / 60, h1 = ((now.getHours() % 12) + M1) / 12; if (lit > 0.4) glow(g, d.x, d.y, d.r * 3, "#ffe9b0", lit * 0.7); g.fillStyle = m("#7a3a34"); dot(g, d.x, d.y, d.r * 1.16); g.fillStyle = mix(m("#fbf1dc"), "#fff3cc", lit); dot(g, d.x, d.y, d.r); g.strokeStyle = "#3a2430"; g.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.lineWidth = 0.5; g.beginPath(); g.moveTo(d.x + Math.sin(a) * d.r * 0.8, d.y - Math.cos(a) * d.r * 0.8); g.lineTo(d.x + Math.sin(a) * d.r * 0.92, d.y - Math.cos(a) * d.r * 0.92); g.stroke(); } for (const [f, l, w] of [[h1, 0.5, 1.1], [M1, 0.78, 0.7]]) { g.lineWidth = w; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x + Math.sin(f * TAU) * d.r * l, d.y - Math.cos(f * TAU) * d.r * l); g.stroke(); } } // the clock keeps your time
      rooftops(c, K, mm); strings(c, K, m, lit, FIRE); bustle(c, K, mm, lit, c.still ? 1 : seen, DECKS(c));
      life.steps(c, m, send); tale.tell(c, "steps", night ? (x) => mix(x, "#2a2266", 0.2) : m); fleet(c, K, mm, lit);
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
      tale.tell(c, "river", m); grace.tell(c, "river", m);
      ferry(c, K, mm, lit);
      // your habits
      const n = c.items.length, z = fit(c, n, 84, 1.02);
      c.spots = c.items.map((h, i) => { const x = spot(c, i, n) + Math.sin(t * 0.35 + i) * 2, y = [352, 340, 360][i % 3] + Math.sin(t * 1.1 + i * 1.7) * 1.5, q = z * (1 + (i % 4) * 0.03); g.strokeStyle = fade("#ffffff", 0.16); g.lineWidth = 1; for (const e of [1.25, 1.55]) { g.beginPath(); g.ellipse(x, y + 5 * q, 38 * q * e, 9 * q * e, 0, 0, TAU); g.stroke(); } g.save(); g.translate(x, y); g.scale(q, q); g.rotate(Math.sin(t * 0.9 + i) * 0.025); const b = boing(c, i); g.scale(b, b); diya(g, i, h, c.still ? 0 : t, night ? (v) => mix(v, "#191550", 0.4 * (1 - h.a * 0.75)) : m, night, c.still ? 0 : wind(x, t)); g.restore(); return { x, y: y - 10 * q, r: Math.max(20, 34 * q) }; });
      grace.tell(c, "front", m); life.front(c);
    },
  };
}
