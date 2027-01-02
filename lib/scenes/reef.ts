import { pebbles, ripples, strata } from "./detail";
import { rnd } from "../art";
import { at, caustics, clamp, dot, down, fade, glow, H, mix, oval, ridge, TAU, type Ctx, type G, type Item, type Scene } from "./kit";
import { reefGraces } from "./graces-a";
import { guests } from "./guests";
import { whale } from "./sky";
import { reefTales, type Sea } from "./tales-a";
import { gapAt, inReef } from "./visits";

const WATER = { morning: ["#2a8fae", "#2189b0", "#125c8e", "#0d3f70"], day: ["#1a86b4", "#1580b4", "#0e5c98", "#0a3b74"], evening: ["#7a5c94", "#3f5c9e", "#23407f", "#152a5c"], night: ["#143163", "#0f2654", "#0a1a40", "#060f2a"] };
const SAND = { morning: "#e2cfae", day: "#e6d3ae", evening: "#a08aa4", night: "#33456f" };
const PALE = "#a9c4cf";
const floor = (x: number) => 330 + Math.sin(x * 0.011) * 7 + Math.sin(x * 0.027 + 2) * 3;

/** Five kinds of coral. Waiting ones are pale and small, finished ones full of colour. */
function coral(g: G, i: number, h: Item, t: number, dim: number) {
  const a = h.a, tint = (c: string) => mix(mix(PALE, c, a), "#0d2350", dim), c = tint(h.c), l = tint(h.l), d = tint(h.d), s = 0.6 + a * 0.4, sway = Math.sin(t * 1.1 + i * 1.7), r = rnd(31 + i * 7);
  g.save();
  g.scale(s, s);
  g.lineCap = "round"; g.lineJoin = "round";
  if (i % 5 === 0) { // branching
    const tips: number[][] = [];
    const grow = (x: number, y: number, ang: number, len: number, w: number, n: number) => {
      const X = x + Math.cos(ang) * len, Y = y + Math.sin(ang) * len;
      g.strokeStyle = mix(d, c, clamp(1.1 - n * 0.24)); g.lineWidth = w;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + X) / 2 + Math.cos(ang + 1.5) * len * 0.12, (y + Y) / 2, X, Y); g.stroke();
      if (!n) return void tips.push([X, Y, w]);
      const m = n > 2 ? 3 : 2;
      for (let j = 0; j < m; j++) grow(X, Y, ang + (j - (m - 1) / 2) * 0.62 + (r() - 0.5) * 0.3 + sway * 0.012, len * (0.72 + r() * 0.12), w * 0.72, n - 1);
    };
    grow(0, 4, -1.57, 19, 9, 3);
    g.fillStyle = mix(l, "#ffffff", 0.35);
    tips.forEach(([x, y, w]) => dot(g, x, y, w * 0.62));
  } else if (i % 5 === 1) { // sea fan
    g.translate(0, 4); g.rotate(sway * 0.035);
    g.fillStyle = fade(c, 0.3);
    g.beginPath(); g.moveTo(0, -8); g.bezierCurveTo(-52, -22, -40, -76, 0, -78); g.bezierCurveTo(42, -76, 50, -22, 0, -8); g.fill();
    g.strokeStyle = c;
    for (let j = -7; j <= 7; j++) { const x = j * 5.6, y = -76 + Math.abs(j) ** 2 * 0.62; g.lineWidth = 2.5 - Math.abs(j) * 0.14; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(j * 0.8, -20, x * 1.1, -34, x, y); g.stroke(); }
    g.strokeStyle = l; g.lineWidth = 1;
    for (let q = 1; q < 6; q++) { g.beginPath(); for (let j = -7; j <= 7; j++) { const f = q / 6.3, x = j * 5.8 * f ** 0.8, y = -76 * f + Math.abs(j) ** 2 * 0.55 * f + (j % 2) * 2; j === -7 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = d; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -12); g.stroke();
  } else if (i % 5 === 2) { // tube sponges
    [[-18, 40, 7], [17, 48, 7.5], [-7, 62, 8.5], [8, 34, 7], [-27, 24, 6]].forEach(([x, h2, w], j) => {
      const top = x * 1.2 + sway * 1.4, v = g.createLinearGradient(x - w, 0, x + w, 0);
      v.addColorStop(0, d); v.addColorStop(0.35, c); v.addColorStop(0.65, l); v.addColorStop(1, c);
      g.fillStyle = v;
      g.beginPath(); g.moveTo(x * 0.5 - w * 0.55, 5); g.quadraticCurveTo(x - w * 0.8, -h2 / 2, top - w, -h2); g.ellipse(top, -h2, w, w * 0.42, 0, Math.PI, 0); g.quadraticCurveTo(x + w * 0.8, -h2 / 2, x * 0.5 + w * 0.55, 5); g.fill();
      g.fillStyle = mix(l, "#ffffff", 0.2); oval(g, top, -h2, w, w * 0.42);
      g.fillStyle = mix(d, "#1a1030", 0.4); oval(g, top, -h2 + 0.4, w * 0.68, w * 0.26);
      if (a > 0.6 && (t * 0.5 + j * 0.3 + i) % 2 < 1.3) { const f = (t * 0.5 + j * 0.3 + i) % 2; g.strokeStyle = `rgba(255,255,255,${0.5 * (1 - f / 1.3)})`; g.lineWidth = 0.9; g.beginPath(); g.arc(top + Math.sin(t * 3 + j) * 2, -h2 - f * 38, 1.4 + f, 0, TAU); g.stroke(); }
    });
  } else if (i % 5 === 3) { // brain coral
    const v = g.createRadialGradient(-10, -30, 3, 0, -12, 44);
    v.addColorStop(0, mix(l, "#ffffff", 0.3)); v.addColorStop(0.45, c); v.addColorStop(1, d);
    g.beginPath(); g.moveTo(-36, 6); g.bezierCurveTo(-42, -26, -20, -46, 2, -45); g.bezierCurveTo(28, -44, 42, -22, 36, 6); g.closePath();
    g.fillStyle = v; g.fill(); g.save(); g.clip();
    g.strokeStyle = fade(d, 0.75); g.lineWidth = 2.1;
    for (let q = 0; q < 7; q++) { g.beginPath(); for (let u = 0; u <= 26; u++) { const p = Math.PI * (u / 26), R = 8 + q * 6.4 + Math.sin(u * 1.5 + q * 2) * 1.9; g.lineTo(-Math.cos(p) * R * 1.05, 6 - Math.sin(p) * R * 1.15); } g.stroke(); }
    g.restore();
  } else { // anemone
    g.fillStyle = d; g.beginPath(); g.moveTo(-15, 5); g.quadraticCurveTo(-11, -14, -19, -21); g.lineTo(19, -21); g.quadraticCurveTo(11, -14, 15, 5); g.fill();
    for (let j = 0; j < 23; j++) {
      const u = j / 22 - 0.5, b = Math.sin(t * 1.5 + j * 0.7 + i) * 5, x = u * 34, X = u * 84 + b, Y = -58 + Math.abs(u) * 48 + (j % 3) * 7;
      g.strokeStyle = j % 2 ? c : mix(c, d, 0.35); g.lineWidth = 4.2;
      g.beginPath(); g.moveTo(x, -19); g.bezierCurveTo(x, -34, X - b * 1.6, -36, X, Y); g.stroke();
      g.fillStyle = mix(l, "#ffffff", 0.45); dot(g, X, Y, 2.7);
    }
  }
  g.restore();
}

type Look = { body: string; belly: string; fin: string; bars?: string; tall: number };
const LOOKS: Look[] = [{ body: "#f5893a", belly: "#ffb066", fin: "#e36a22", bars: "#fff8ee", tall: 0.43 }, { body: "#ffd34d", belly: "#ffe99a", fin: "#f2a92c", tall: 0.52 }, { body: "#4a7de8", belly: "#8fb6ff", fin: "#ffd34d", tall: 0.4 }, { body: "#f28aa6", belly: "#ffc4cf", fin: "#d65f86", bars: "#fff2f2", tall: 0.46 }];
function fish(g: G, x: number, y: number, s: number, vx: number, vy: number, beat: number, k: Look, dim: number) {
  const m = (c: string) => mix(c, "#0c2658", dim), flick = Math.sin(beat), tall = k.tall * s;
  g.save();
  g.translate(x, y);
  g.scale(vx < 0 ? -1 : 1, 1);
  g.rotate(clamp(vy / (Math.abs(vx) + 12), -0.5, 0.5));
  g.fillStyle = m(k.fin);
  g.beginPath(); g.moveTo(-s * 0.72, 0); g.quadraticCurveTo(-s * (1.05 + 0.08 * flick), -s * 0.12, -s * (1.28 + 0.14 * flick), -s * 0.42); g.quadraticCurveTo(-s * (1.08 + 0.1 * flick), 0, -s * (1.28 + 0.14 * flick), s * 0.42); g.quadraticCurveTo(-s * (1.05 + 0.08 * flick), s * 0.12, -s * 0.72, 0); g.fill();
  g.beginPath(); g.moveTo(-s * 0.45, -tall * 0.7); g.quadraticCurveTo(-s * 0.1, -tall * 1.7, s * 0.4, -tall * 0.75); g.fill();
  g.beginPath(); g.moveTo(-s * 0.4, tall * 0.7); g.quadraticCurveTo(-s * 0.25, tall * 1.5, s * 0.12, tall * 0.85); g.fill();
  const v = g.createLinearGradient(0, -tall, 0, tall); v.addColorStop(0, m(k.body)); v.addColorStop(0.55, m(k.body)); v.addColorStop(1, m(k.belly));
  g.fillStyle = v;
  g.beginPath(); g.moveTo(s, s * 0.03); g.bezierCurveTo(s * 0.7, -tall * 1.15, -s * 0.3, -tall * 1.25, -s * 0.85, -s * 0.07); g.lineTo(-s * 0.85, s * 0.07); g.bezierCurveTo(-s * 0.3, tall * 1.25, s * 0.7, tall * 1.15, s, s * 0.03); g.fill();
  if (k.bars && s > 7) { g.save(); g.clip(); g.fillStyle = m(k.bars); for (const [bx, w] of [[0.42, 0.13], [-0.12, 0.14], [-0.68, 0.08]]) { g.beginPath(); g.ellipse(s * bx, 0, s * w, s, 0.08, 0, TAU); g.fill(); } g.restore(); }
  g.fillStyle = m(mix(k.fin, k.belly, 0.3)); g.save(); g.translate(s * 0.12, tall * 0.25); g.rotate(0.5 + 0.45 * Math.sin(beat * 0.6)); oval(g, -s * 0.16, 0, s * 0.24, s * 0.11); g.restore();
  g.fillStyle = "#fff"; dot(g, s * 0.68, -tall * 0.22, s * 0.115); g.fillStyle = "#1c1a33"; dot(g, s * 0.7, -tall * 0.22, s * 0.07);
  g.restore();
}

function turtle(g: G, x: number, y: number, s: number, dir: number, t: number, dim: number) {
  const m = (c: string) => mix(c, "#0c2658", dim), beat = Math.sin(t * 1.5);
  g.save(); g.translate(x, y + beat * 2); g.scale(dir * s, s); g.rotate(-0.08 + beat * 0.03);
  g.fillStyle = m("#5f9b7c");
  g.beginPath(); g.moveTo(-22, 2); g.quadraticCurveTo(-34, 6 + beat * 3, -36, 12 + beat * 4); g.quadraticCurveTo(-26, 12, -17, 7); g.fill();
  g.save(); g.translate(13, 6); g.rotate(0.65 + beat * 0.55); g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(0, 30, -16, 40); g.quadraticCurveTo(-20, 18, -9, -1); g.fill(); g.restore();
  g.beginPath(); g.ellipse(36, -5, 10, 7, -0.12, 0, TAU); g.fill(); g.fillRect(22, -7, 10, 9);
  const v = g.createLinearGradient(0, -22, 0, 8); v.addColorStop(0, m("#c79a57")); v.addColorStop(1, m("#7a5a34"));
  g.fillStyle = v; g.beginPath(); g.moveTo(-26, 5); g.bezierCurveTo(-20, -26, 20, -26, 28, 4); g.quadraticCurveTo(0, 13, -26, 5); g.fill();
  g.strokeStyle = m("#f0d59a"); g.lineWidth = 1.3; g.globalAlpha = 0.7;
  g.beginPath(); g.moveTo(-9, -17); g.lineTo(-5, -5); g.lineTo(8, -5); g.lineTo(13, -16); g.moveTo(-5, -5); g.lineTo(-10, 7); g.moveTo(8, -5); g.lineTo(13, 7); g.moveTo(-5, -5); g.lineTo(-21, -5); g.moveTo(8, -5); g.lineTo(24, -5); g.stroke();
  g.globalAlpha = 1; g.fillStyle = "#1c1a33"; dot(g, 40, -7, 1.4);
  g.restore();
}

export function reef(): Scene {
  const life = inReef();
  const r = Math.random, s = rnd(12);
  const swim = Array.from({ length: 9 }, (_, i) => ({ u: s(), y: 215 + s() * 95, x: NaN, vx: (i % 2 ? 1 : -1) * 16, vy: 0, ty: 260, tu: s(), size: 8 + s() * 6, look: LOOKS[i % 4], beat: s() * 9, until: 0 }));
  const sea: Sea = { gap: (q) => q, coral: () => ({ x: 0, y: 0 }), clown: () => {}, sand: SAND.day }, tale = reefTales(sea); let hour: Ctx["part"] = "day"; const grace = reefGraces(whale, () => WATER[hour]);
  const visit = guests();
  const bubbles = Array.from({ length: 26 }, () => ({ u: s(), y: s() * H, r: 0.8 + s() * 2.4, p: s() * TAU })), motes = Array.from({ length: 46 }, () => ({ u: s(), y: s() * H, r: 0.4 + s() * 0.9, p: s() * TAU }));
  const kelp = [0.015, 0.045, 0.075, 0.925, 0.955, 0.985, 0.7, 0.72].map((u, i) => ({ u, h: i > 5 ? 62 + s() * 20 : 95 + s() * 75, p: s() * TAU }));
  const school = Array.from({ length: 26 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, X: 0, Y: 0 }));
  return {
    tap(c, x, y) {
      c.burst(x, y, ["#ffffff"], 15, "bubble", 55); visit.scare(x, y);
      for (const q of school) { const dx = q.X - x, dy = q.Y - y, far = Math.hypot(dx, dy) || 1, k = (130 + 200 * Math.exp(-far / 200)) * (0.7 + r() * 0.6), a = Math.atan2(dy, dx) + (r() - 0.5) * 1.5; q.vx += Math.cos(a) * k; q.vy += Math.sin(a) * k * 0.7; }
      for (const f of swim) { const dx = f.x - x, dy = f.y - y, far = Math.hypot(dx, dy) || 1; if (far < 300) { f.vx += (dx / far) * 230 * (1 - far / 340); f.vy += (dy / far) * 130 * (1 - far / 340); } }
    },
    back(c) {
      const g = c.g, p = c.part, dim = p === "night" ? 0.55 : p === "evening" ? 0.28 : 0, m = (x: string) => mix(x, "#0d2350", dim), q = rnd(5);
      g.fillStyle = down(g, c.T, H, WATER[p]); g.fillRect(c.L, 0, c.w, H);
      const deep = WATER[p][2];
      g.fillStyle = fade(mix(deep, WATER[p][0], 0.45), 0.55); ridge(c, 3, 268, 26, 74, 0.5);
      g.fillStyle = mix(deep, WATER[p][3], 0.25); ridge(c, 8, 300, 22, 52, 0.4); g.save(); g.clip(); strata(g, c.L, 282, c.R, 340, c.wide ? 110 : 50, mix(deep, WATER[p][0], 0.6), mix(deep, "#04143a", 0.5), 101); g.restore();
      g.globalAlpha = 0.5; // a far garden, only shapes
      for (let i = 0; i < 16; i++) { g.save(); g.translate(at(c, q()), 304 + q() * 8); g.scale(0.42, 0.42); coral(g, i, { c: mix(deep, "#d58aa8", 0.35), d: mix(deep, "#5a5fa0", 0.4), l: mix(deep, "#e9b5a0", 0.4), on: true, a: 1 }, 0, dim); g.restore(); }
      g.globalAlpha = 1;
      g.fillStyle = down(g, 322, H, [m(SAND[p]), mix(m(SAND[p]), WATER[p][3], 0.42)]);
      g.beginPath(); g.moveTo(c.L, H); for (let x = c.L; x <= c.R + 6; x += 6) g.lineTo(x, floor(x)); g.lineTo(c.R, H); g.fill();
      g.strokeStyle = fade(mix(m(SAND[p]), "#7a6240", 0.5), 0.28); g.lineWidth = 1.3;
      for (let i = 0; i < 34; i++) { const x = at(c, q()), y = 342 + q() * 34, w = 14 + q() * 26; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y - 4, x + w, y); g.stroke(); }
      for (let i = 0; i < 26; i++) { g.fillStyle = m(["#c9b79a", "#f2e3cb", "#b59a86", "#e8b9a4"][i % 4]); oval(g, at(c, q()), 345 + q() * 30, 1.5 + q() * 3, 1 + q() * 2); }
      ripples(c, floor, H, 6, mix(m(SAND[p]), "#ffffff", 0.4), mix(m(SAND[p]), "#5a4a6a", 0.5), 102, 0.36); pebbles(c, (x) => floor(x) + 4, H, 120, [m("#c9b79a"), m("#f2e3cb"), m("#b59a86"), m("#e8b9a4"), m("#9fb0b4")], mix(deep, "#04143a", 0.4), 103, 0.8);
      { const r = rnd(104); for (let i = 0; i < (c.wide ? 20 : 9); i++) { const x = at(c, r()), y = floor(x) + 4 + r() * 12, n = 5 + Math.floor(r() * 5), col = m(["#4f9a7a", "#6fb06a", "#3f8a86"][i % 3]); g.strokeStyle = fade(col, 0.8); g.lineWidth = 1.2; g.lineCap = "round"; g.beginPath(); for (let j = 0; j < n; j++) { const e = (j - (n - 1) / 2) * 1.6; g.moveTo(x + e, y); g.quadraticCurveTo(x + e * 1.2 + 2, y - 7, x + e * 2 - 1, y - 9 - r() * 9); } g.stroke(); } } // sea grass
      // rocks that frame the view, with small corals living on them
      for (const [u, w, h] of c.wide ? [[-0.01, 78, 62], [1.01, 92, 78]] : [[-0.05, 40, 48], [1.05, 46, 62]]) {
        const x = at(c, u), v = g.createLinearGradient(0, floor(x) - h, 0, H); v.addColorStop(0, m("#5b6f8c")); v.addColorStop(1, m("#2b3b5e"));
        g.fillStyle = v; g.beginPath(); g.moveTo(x - w, H); g.bezierCurveTo(x - w, floor(x) - h * 0.7, x - w * 0.35, floor(x) - h * 1.15, x, floor(x) - h * 0.85); g.bezierCurveTo(x + w * 0.5, floor(x) - h * 0.95, x + w, floor(x) - h * 0.35, x + w, H); g.fill(); g.save(); g.clip(); strata(g, x - w, floor(x) - h * 1.1, x + w, H, 64, m("#9fb4cf"), m("#1a2748"), 105 + Math.round(w), 0.12); { const r = rnd(106); for (let i = 0; i < 46; i++) { const X = x + (r() * 2 - 1) * w, Y = floor(x) - h + r() * (H - floor(x) + h), k = 1 + r() * 1.8; g.fillStyle = m(["#d9cfc0", "#a9c0a0", "#c79fb8"][i % 3]); dot(g, X, Y, k); g.fillStyle = m("#33405f"); dot(g, X, Y, k * 0.4); } } g.restore();
        for (let i = 0; i < 5; i++) { const e = (i - 2) / 2.4; g.save(); g.translate(x + e * w * 0.72, floor(x) - h * (0.82 - e * e * 0.5) + 6); g.scale(0.36, 0.36); g.rotate(e * 0.6); const k = [["#ff9b7a", "#c9533b", "#ffd2bd"], ["#c792ea", "#7b4bb0", "#e9d2fb"], ["#ffd166", "#c98a1f", "#fff0bd"], ["#ff8fb1", "#b8456f", "#ffd3df"], ["#74d3ae", "#2f8f74", "#c5f2df"]][(i + (u > 0 ? 2 : 0)) % 5]; coral(g, i + 1, { c: k[0], d: k[1], l: k[2], on: true, a: 1 }, 0, dim); g.restore(); }
      }
    },
    live(c) {
      const { g, t, dt } = c, night = c.part === "night", dim = night ? 0.45 : c.part === "evening" ? 0.2 : 0;
      // sunlight, or moonlight, coming down through the waves
      g.save(); g.globalCompositeOperation = "lighter";
      const ray = night ? "#5f86d8" : c.part === "evening" ? "#ffb08a" : "#c8fbff";
      for (let i = 0; i < 9; i++) {
        const x = at(c, 0.36 + i * 0.075) + Math.sin(t * 0.18 + i * 2.1) * 22, w = 9 + (i % 3) * 8, lean = -70 + i * 8 + Math.sin(t * 0.13 + i) * 14, a = (night ? 0.07 : 0.13) * (0.45 + 0.55 * Math.sin(t * 0.5 + i * 1.9) ** 2), v = g.createLinearGradient(0, c.T, 0, 330);
        v.addColorStop(0, fade(ray, a)); v.addColorStop(1, fade(ray, 0)); g.fillStyle = v;
        g.beginPath(); g.moveTo(x - w / 2, c.T - 4); g.lineTo(x + w / 2, c.T - 4); g.lineTo(x + lean + w * 2.2, 335); g.lineTo(x + lean - w * 1.6, 335); g.fill();
      }
      g.restore();
      caustics(c, 334, H, night ? 0.14 : 0.5, 0.34);
      caustics(c, c.T, c.T + 12, night ? 0.12 : 0.4, 0.3);
      g.fillStyle = "#fff";
      for (const m of motes) { g.globalAlpha = 0.16 + 0.22 * Math.sin(t * 0.9 + m.p) ** 2; dot(g, at(c, (m.u + t * 0.004) % 1), (m.y + Math.sin(t * 0.3 + m.p) * 9), m.r); }
      g.globalAlpha = 1;
      hour = c.part; grace.tell(c, "deep", (x) => x);
      // a far school turning together
      for (let i = 0; i < 26; i++) {
        const trip = c.w + 260, q = school[i], home = c.L - 130 + ((t * 20 + 300) % trip) - (i % 7) * 13 - Math.sin(i * 3.1) * 16, level = Math.max(c.low + 8, 205) + Math.sin(t * 0.5 + i * 0.12) * 12 + Math.floor(i / 7) * 9 + Math.sin(i * 5.3) * 6;
        q.vx += (-1.7 * q.x - 2.1 * q.vx) * dt; q.vy += (-1.7 * q.y - 2.1 * q.vy) * dt; q.x += q.vx * dt; q.y += q.vy * dt; // frightened, then drawn back to the others
        const x = (q.X = home + q.x), y = (q.Y = clamp(level + q.y, c.T + 6, 326)), hurry = Math.hypot(q.vx, q.vy), beat = Math.sin(t * 9 + i + q.x * 0.25);
        g.save(); g.translate(x, y); g.rotate(Math.atan2(q.vy, 20 + q.vx) * clamp(hurry / 12));
        g.fillStyle = fade(night ? "#7f9fd8" : "#bfe6f2", 0.55 + 0.3 * clamp(hurry / 60)); oval(g, 0, 0, 4.6, 1.7, Math.cos(t * 0.5 + i * 0.12) * 0.2); g.beginPath(); g.moveTo(-4, 0); g.lineTo(-7.4, -2.2 - beat); g.lineTo(-7.4, 2.2 - beat); g.fill(); g.restore();
      }
      { const trip = c.w + 1000, x = c.R + 60 - ((t * 15 + c.w * 0.55) % trip); turtle(g, x, Math.max(c.low - 10, 196) + Math.sin(t * 0.3) * 10, 0.8, -1, t, dim + 0.12); }
      life.back(c); grace.tell(c, "back", (x) => x);
      // kelp
      for (const k of kelp) {
        const x = at(c, k.u), y = floor(x) + 8, n = 9; let px = x, py = y;
        for (let i = 1; i <= n; i++) {
          const f = i / n, X = x + Math.sin(t * 0.8 + k.p - f * 2.6) * 15 * f * f + Math.sin(t * 0.3 + k.p) * 9 * f, Y = y - k.h * f, green = mix(mix("#2f7f5c", "#8fcf74", f), "#0c2658", dim + 0.1);
          g.strokeStyle = green; g.lineWidth = 4.2 * (1 - f * 0.7); g.lineCap = "round"; g.beginPath(); g.moveTo(px, py); g.lineTo(X, Y); g.stroke();
          g.fillStyle = green; oval(g, X + (i % 2 ? 6 : -6) * (1 - f * 0.4), Y, 8 * (1.1 - f * 0.5), 2.7, (i % 2 ? -0.6 : 0.6) + Math.sin(t + i) * 0.12);
          px = X; py = Y;
        }
      }
      // your habits
      const n = c.items.length;
      c.spots = c.items.map((h, i) => {
        const x = at(c, (i + 0.7) / (n + 0.4)), y = [352, 341, 362][i % 3], k = (n > 9 ? 0.72 : 0.96) * (1 + (i % 4) * 0.06);
        g.fillStyle = "rgba(20,30,70,.2)"; oval(g, x, y + 5, 34 * k, 6 * k);
        if (h.a > 0.05) glow(g, x, y - 34 * k, 74 * k, h.l, h.a * (night ? 0.4 : 0.2));
        g.save(); g.translate(x, y); g.scale(k, k); coral(g, i, h, t, dim * 0.5 * (1 - h.a * 0.6)); g.restore();
        const tall = (24 + h.a * 14) * k; return { x, y: y - tall * 0.8, r: tall };
      });
      // fish that keep clear of your pointer
      const top = c.wide ? 205 : Math.max(205, c.low + 20);
      for (const f of swim.slice(0, c.wide ? 9 : 5)) {
        if (Number.isNaN(f.x)) f.x = at(c, c.wide && c.T > 100 ? 0.55 + f.u * 0.4 : f.u);
        if (t > f.until) { f.until = t + 4 + r() * 7; f.tu = c.wide && c.T > 100 ? 0.55 + r() * 0.4 : 0.05 + r() * 0.9; f.ty = top + r() * (325 - top); }
        const dx = at(c, f.tu) - f.x, dy = f.ty - f.y, far = Math.hypot(dx, dy) || 1, mx = f.x - c.mouse.x, my = f.y - c.mouse.y, near = Math.hypot(mx, my);
        if (far < 18) f.until = 0;
        let ax = (dx / far) * 26, ay = (dy / far) * 14;
        if (near < 70 && c.mouse.push > 0.2) { ax += (mx / near) * 420; ay += (my / near) * 260; }
        f.vx = (f.vx + ax * dt) * Math.exp(-dt * 0.7); f.vy = (f.vy + ay * dt) * Math.exp(-dt * 1.3);
        f.x += f.vx * dt; f.y = clamp(f.y + f.vy * dt, top - 8, 345);
        if (f.x < c.L - 60 || f.x > c.R + 60) f.x = clamp(f.x, c.L - 30, c.R + 30);
        f.beat += dt * (5 + Math.hypot(f.vx, f.vy) * 0.22);
        fish(g, f.x, f.y, f.size, f.vx, f.vy, f.beat, f.look, dim * 0.8);
      }
      visit.draw(c, dim * 0.8); // others come and go
      if (night || c.part === "evening") for (let i = 0; i < 3; i++) { // jellyfish come out when it gets dark
        const x = at(c, [0.88, 0.62, 0.78][i]) + Math.sin(t * 0.2 + i * 2) * 26, y = Math.max(c.wide ? 150 : c.low + 30, 150) + i * 26 + Math.sin(t * 0.5 + i) * 14, b = Math.sin(t * 1.6 + i * 2), w = (11 + i * 2.5) * (1 + b * 0.1), q = ["#ff9fd0", "#9fc4ff", "#c6a4ff"][i];
        glow(g, x, y, 46, q, 0.5);
        g.strokeStyle = fade(q, 0.55); g.lineWidth = 1.2;
        for (let j = -3; j <= 3; j++) { g.beginPath(); g.moveTo(x + j * w * 0.24, y + 2); g.bezierCurveTo(x + j * w * 0.3 + Math.sin(t * 2 + j) * 4, y + 14, x + j * w * 0.2 - Math.sin(t * 2 + j) * 5, y + 24, x + j * w * 0.34 + Math.sin(t * 1.4 + j) * 5, y + 37); g.stroke(); }
        g.fillStyle = fade(mix(q, "#ffffff", 0.35), 0.75); g.beginPath(); g.moveTo(x - w, y + 3); g.bezierCurveTo(x - w * 1.05, y - w * 1.25, x + w * 1.05, y - w * 1.25, x + w, y + 3); g.quadraticCurveTo(x, y + 7 + b * 2, x - w, y + 3); g.fill();
      }
      life.front(c); sea.coral = (q) => { const all = c.spots.length ? c.spots : [{ x: at(c, 0.7), y: 300 }], i = Math.floor(q * all.length); return all[clamp(i, c.wide && all.length > 2 ? 1 : 0, all.length - 1)]; }; sea.gap = (q) => gapAt(c, q); sea.sand = SAND[c.part]; sea.clown = (q, x, y, z, vx, vy, beat) => fish(q, x, y, z, vx, vy, beat, LOOKS[0], dim); tale.tell(c, "front", (v) => mix(v, "#0c2658", dim));
      for (const b of bubbles) {
        const y = H - ((b.y + t * (13 + b.r * 7)) % (H - c.T)), x = at(c, b.u) + Math.sin(t * 1.6 + b.p) * 5, a = clamp((y - c.T) / 40) * 0.7;
        g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 0.7; g.beginPath(); g.arc(x, y, b.r, 0, TAU); g.stroke();
        g.fillStyle = `rgba(255,255,255,${a})`; dot(g, x - b.r * 0.35, y - b.r * 0.35, b.r * 0.26);
      }
      g.globalAlpha = 1;
    },
  };
}
