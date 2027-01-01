import { rnd } from "../art";
import { at, boing, clamp, cloud, dot, down, fade, glow, H, mix, moonAt, oval, rays, TAU, type Ctx, type G, type Item, type Part, type Scene } from "./kit";
import { butterfly, darkness, land, puff, specks, starfield, tint, type M } from "./parts";

const SKY: Record<Part, string[]> = { morning: ["#a9b4ea", "#dcc3ea", "#ffd0cf", "#ffe7c9"], day: ["#62aceb", "#9dd0f4", "#d5ebf6", "#f8f2e6"], evening: ["#513a86", "#a85c9c", "#f58a7c", "#ffcf8e"], night: ["#0c1338", "#1c2660", "#3b3f86", "#6b5c9c"] };
const FIELD: Record<Part, string> = { morning: "#a98bdc", day: "#9b7fdb", evening: "#9a62b4", night: "#5a51a0" };
const back = (x: number) => 250 + 5 * Math.sin(x / 210 + 0.6), fore = (x: number) => 292 + 3 * Math.sin(x / 160);

/** A clump of lavender, standing on x, y. `a` 0 is green with closed buds, 1 is in flower. */
function clump(g: G, x: number, y: number, r: number, a: number, lean: number, bud: string, c: string, l: string, leaf: string, leafDark: string) {
  g.fillStyle = leafDark; oval(g, x, y - r * 0.3, r * 1.02, r * 0.52); g.strokeStyle = leaf; g.lineCap = "round"; g.lineWidth = Math.max(0.6, r * 0.07); g.beginPath();
  const n = r > 9 ? 9 : 6, tops: number[][] = []; for (let i = 0; i < n; i++) { const e = i / (n - 1) - 0.5, hh = r * (1.5 + 0.35 * Math.cos(e * 5) + 0.16 * Math.sin(i * 5.1)), X = x + e * r * 2.1 + lean * hh, Y = y - hh; g.moveTo(x + e * r * 1.1, y - r * 0.2); g.quadraticCurveTo(x + e * r * 1.5, y - hh * 0.5, X, Y); tops.push([X, Y, e]); } g.stroke();
  const k = 0.45 + a * 0.55; for (const [X, Y, e] of tops) { const turn = e * 0.55 + lean, h = r * 0.5 * k; g.fillStyle = mix(bud, c, a); oval(g, X, Y, r * 0.15 * k, h, turn); g.fillStyle = mix(bud, l, a); oval(g, X - r * 0.04, Y - h * 0.3, r * 0.09 * k, h * 0.5, turn); }
}
function house(g: G, x: number, y: number, k: number, m: M, lit: number) {
  const r = rnd(4), wall = (X: number, Y: number, w: number, h: number) => { const v = g.createLinearGradient(X, 0, X + w, 0); v.addColorStop(0, m("#f1dcbc")); v.addColorStop(1, m("#cfae89")); g.fillStyle = v; g.fillRect(X, Y, w, h); g.fillStyle = fade(m("#a98661"), 0.35); for (let i = 0; i < w * h / 42; i++) g.fillRect(X + r() * (w - 4), Y + 2 + r() * (h - 3), 2 + r() * 3, 1.2); };
  const roof = (X: number, Y: number, w: number, h: number) => { g.fillStyle = m("#c8704e"); g.beginPath(); g.moveTo(X - 3, Y); g.lineTo(X + w * 0.16, Y - h); g.lineTo(X + w * 0.84, Y - h); g.lineTo(X + w + 3, Y); g.fill(); g.strokeStyle = fade(m("#8f4636"), 0.5); g.lineWidth = 0.7; for (let i = 1; i < w / 4; i++) { const f = i / (w / 4); g.beginPath(); g.moveTo(X + w * f, Y); g.lineTo(X + w * (0.16 + f * 0.68), Y - h); g.stroke(); } };
  const pane = (X: number, Y: number, w = 5, h = 8) => { if (lit > 0.3) glow(g, X + w / 2, Y + h / 2, 13, "#ffc66b", lit * 0.8); g.fillStyle = mix(m("#6f8fa8"), "#ffdf94", lit); g.fillRect(X, Y, w, h); g.fillStyle = m("#7d8fc0"); g.fillRect(X - 2.6, Y, 2.2, h); g.fillRect(X + w + 0.4, Y, 2.2, h); };
  g.save(); g.translate(x, y); g.scale(k, k); wall(-44, -26, 40, 28); roof(-44, -26, 40, 11); g.fillStyle = m("#d9bb96"); g.fillRect(18, -52, 6, 12); g.fillStyle = m("#b4593f"); g.fillRect(17, -53, 8, 2.4); wall(-8, -36, 46, 38); roof(-8, -36, 46, 13);
  pane(-37, -19); pane(-20, -19); pane(-1, -29); pane(12, -29); pane(25, -29); pane(25, -14); g.fillStyle = m("#6e84b8"); g.beginPath(); g.roundRect(9, -15, 9, 17, [4.5, 4.5, 0, 0]); g.fill(); g.restore();
}
const cypress = (g: G, x: number, y: number, h: number, m: M) => { const v = g.createLinearGradient(x - h * 0.13, 0, x + h * 0.13, 0); v.addColorStop(0, m("#5f9a62")); v.addColorStop(1, m("#2c5a4b")); g.fillStyle = v; g.beginPath(); g.moveTo(x, y - h); g.bezierCurveTo(x + h * 0.17, y - h * 0.55, x + h * 0.16, y - h * 0.1, x + h * 0.05, y); g.lineTo(x - h * 0.05, y); g.bezierCurveTo(x - h * 0.16, y - h * 0.1, x - h * 0.17, y - h * 0.55, x, y - h); g.fill(); };

export function lavender(): Scene {
  const s = rnd(23), stars = starfield(s, 130), motes = specks(s, 22, 250), flit = Array.from({ length: 6 }, (_, i) => ({ u: s(), p: s() * TAU, c: ["#fff3b0", "#ffffff", "#ffb7c9", "#ffd27a", "#bfe0ff", "#ffc79e"][i] })), bees = Array.from({ length: 7 }, () => ({ x: 0, y: 0, u: s(), p: s() * TAU, go: 0 }));
  let spin = 0.6, turn = 0, up: { x: number; y: number; age: number; p: number; c: string }[] = [];
  const mill = (c: Ctx) => ({ x: at(c, c.wide ? 0.79 : 0.78), y: 262, k: c.wide ? 1.05 : 0.72 }), on = (c: Ctx, x: number, y: number) => { const w = mill(c); return Math.hypot(x - w.x, y - (w.y - 62 * w.k)) < 46 * w.k || (Math.abs(x - w.x) < 18 * w.k && y > w.y - 62 * w.k && y < w.y); };
  const sunAt = (c: Ctx): [number, number] => [at(c, c.wide ? 0.62 : 0.48), c.part === "morning" || c.part === "evening" ? 210 : c.wide ? Math.max(64, c.T + 64) : c.low + 18];
  return {
    hot: on,
    tap(c, x, y) {
      if (on(c, x, y)) { spin = 7; return; }
      c.burst(x, y, ["#c9b2ff", "#a98bea", "#f3eaff"], 16, "petal", 62);
      for (let i = 0; i < 7 && up.length < 30; i++) up.push({ x: x + (Math.random() - 0.5) * 40, y: y + (Math.random() - 0.5) * 16, age: -i * 0.07, p: Math.random() * TAU, c: flit[i % 6].c });
    },
    back(c) {
      const g = c.g, p = c.part, sky = SKY[p], q = rnd(9), m = tint(p, "#151c4c", "#693766"), F = FIELD[p], [sx, sy] = sunAt(c), low = sy > 200, dark = darkness(p);
      g.fillStyle = down(g, c.T, 250, sky); g.fillRect(c.L, 0, c.w, H);
      if (p === "night") moonAt(g, sx, sy, c.wide ? 20 : 15); else { glow(g, sx, sy, low ? 220 : 120, p === "evening" ? "#ffc07a" : "#fff2c6", 0.85); g.fillStyle = p === "evening" ? "#ffe6ae" : "#fffae6"; dot(g, sx, sy, low ? 30 : 19); }
      if (p !== "night") for (const [u, y, k] of c.wide ? [[0.38, 132, 0.52], [0.88, 176, 0.4], [0.05, 160, 0.38], [0.66, 168, 0.3]] : [[0.12, c.low + 6, 0.32]]) cloud(g, at(c, u), y, k, "#ffffff", mix(sky[2], "#ffffff", 0.35), 0.75);
      const hill = (k: number, green = "#7fa39a") => mix(mix(green, sky[2], k), "#1a2156", p === "night" ? 0.4 : 0);
      land(c, (x) => (c.wide ? 206 + 20 * Math.sin(x / 190 + 2.4) + 7 * Math.sin(x / 73) : 215 + 7 * Math.sin(x / 48)), 190, 255, hill(0.62, "#8d9fd0"), hill(0.8, "#8d9fd0")); land(c, (x) => (c.wide ? 228 : 234) + (c.wide ? 11 : 6) * Math.sin(x / 140 + 0.4) + 4 * Math.sin(x / 51), 212, 262, hill(0.35), hill(0.6));
      for (let i = 0; i < (c.wide ? 34 : 15); i++) { const x = at(c, q()), y = 232 + 11 * Math.sin(x / 140 + 0.4) + q() * 12; puff(g, x, y, 7 + q() * 6, 5 + q() * 3, hill(0.25, "#86b07c"), hill(0.2, "#4f7f6c"), q, 5); }
      // the big field behind, in rows that run to one point
      const V = at(c, 0.5), rows = c.wide ? 44 : 22; land(c, back, 246, 300, mix(F, sky[3], 0.3), mix(F, "#3c2a78", 0.18)); g.save(); g.beginPath(); g.moveTo(c.L, H); for (let x = c.L; x <= c.R + 5; x += 5) g.lineTo(x, back(x)); g.lineTo(c.R, H); g.clip();
      for (let i = -rows; i <= rows; i++) { const X = V + (i * c.w * 1.5) / rows, w = (c.w * 1.5) / rows; g.fillStyle = fade(mix("#6f9a5c", "#2a3270", dark * 0.6), 0.5); g.beginPath(); g.moveTo(V + (X - V) * 0.18, 244); g.lineTo(X + w * 0.16, 322); g.lineTo(X - w * 0.16, 322); g.fill(); g.fillStyle = fade(mix(F, "#ffffff", 0.35), 0.4); g.beginPath(); g.moveTo(V + (X + w * 0.5 - V) * 0.18, 244); g.lineTo(X + w * 0.62, 322); g.lineTo(X + w * 0.38, 322); g.fill(); } g.restore();
      // the farm
      const fx = at(c, c.wide ? 0.33 : 0.27), fk = c.wide ? 0.98 : 0.68; g.fillStyle = m("#87ac63"); oval(g, fx, 262, 86 * fk, 7); for (const [dx, h] of [[-66, 52], [-56, 64], [50, 58], [61, 70], [72, 50]]) cypress(g, fx + dx * fk, 262, h * fk, m); house(g, fx, 260, fk, m, dark);
      const w = mill(c); g.fillStyle = m("#87ac63"); oval(g, w.x, w.y + 1, 44 * w.k, 6); g.save(); g.translate(w.x, w.y); g.scale(w.k, w.k); const v = g.createLinearGradient(-16, 0, 16, 0); v.addColorStop(0, m("#f7ead4")); v.addColorStop(1, m("#c5a888")); g.fillStyle = v; g.beginPath(); g.moveTo(-15, 1); g.lineTo(-11, -58); g.lineTo(11, -58); g.lineTo(15, 1); g.fill(); g.fillStyle = m("#8a5f66"); g.beginPath(); g.moveTo(-14, -57); g.lineTo(0, -78); g.lineTo(14, -57); g.fill(); g.fillStyle = m("#7385bd"); g.beginPath(); g.roundRect(-4, -14, 8, 15, [4, 4, 0, 0]); g.fill(); if (dark > 0.3) glow(g, 0, -38, 14, "#ffc66b", dark * 0.8); g.fillStyle = mix(m("#6f8fa8"), "#ffdf94", dark); g.beginPath(); g.arc(0, -38, 3, 0, TAU); g.fill(); puff(g, 21, -4, 9, 7, m("#8fbf6d"), m("#4f8058"), q, 6); g.restore();
      // the earth between your rows
      land(c, fore, 288, H, mix(m("#9cbb6e"), F, 0.12), mix(m("#6d8f54"), "#3a2f66", 0.16));
      for (let i = 0; i < 150; i++) { const x = at(c, q()), y = fore(x) + 4 + q() * 84, k = (y - 280) / 90; g.strokeStyle = fade(m(i % 2 ? "#c2dc8c" : "#55794a"), 0.55); g.lineWidth = 0.6 + k * 0.7; g.beginPath(); for (const e of [-1, 0, 1]) { g.moveTo(x, y); g.lineTo(x + e * 3 * k, y - 3 - 5 * k); } g.stroke(); }
    },
    live(c) {
      const { g, t, dt, part: p } = c, m = tint(p, "#151c4c", "#693766"), dark = darkness(p), night = p === "night", F = FIELD[p], [sx, sy] = sunAt(c);
      stars(c, night ? 1 : dark * 0.5, 200); if (p === "day") rays(g, sx, sy, 22, 92, "#fff6d2", 0.2, t);
      const w = mill(c); spin += (0.6 - spin) * (1 - Math.exp(-dt * 0.5)); if (!c.still) turn += spin * dt * 0.8;
      g.save(); g.translate(w.x, w.y - 62 * w.k); g.scale(w.k, w.k); g.rotate(turn); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.strokeStyle = m("#7a5548"); g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -42); g.stroke(); g.fillStyle = m("#fff6e6"); g.beginPath(); g.moveTo(0.8, -9); g.lineTo(10, -11); g.lineTo(10, -41); g.lineTo(0.8, -41); g.fill(); g.strokeStyle = fade(m("#a98368"), 0.8); g.lineWidth = 0.7; g.beginPath(); for (let j = 0; j < 5; j++) { g.moveTo(0.8, -15 - j * 6); g.lineTo(10, -16 - j * 5.6); } g.moveTo(5.4, -10); g.lineTo(5.4, -41); g.stroke(); } g.fillStyle = m("#7a5548"); dot(g, 0, 0, 3); g.restore();
      // your rows, and a few that are always in flower when you have only a few habits
      const n = c.items.length, N = Math.max(n, c.wide ? 9 : 5), first = Math.floor((N - n) / 2), V = at(c, 0.5), gap = (c.w * (c.wide ? 0.98 : 0.95)) / N, big = Math.min(c.wide ? 27 : 22, gap * 0.36), rowAt = (i: number) => c.L + c.w * 0.5 + (i - (N - 1) / 2) * gap, leaf = m("#7fa860"), leafDark = m("#56804f"), steps = 8;
      const place = (i: number, f: number) => { const y = 296 + 80 * f ** 1.35, z = 0.34 + 0.66 * ((y - 296) / 80); return [V + (rowAt(i) - V) * z * (c.wide ? 1 : 1.02), y, big * z]; };
      c.spots = c.items.map(() => ({ x: 0, y: 0, r: 0 }));
      for (let j = 0; j < steps; j++) for (let i = 0; i < N; i++) {
        const h: Item | undefined = c.items[i - first], f = j / (steps - 1), b = h ? boing(c, i - first) : 1, [x, y, r0] = place(i, f), r = r0 * b, a = h ? h.a : 1, pale = (v: string) => (night ? mix(v, "#151c4c", h ? 0.34 * (1 - h.a * 0.6) : 0.5) : m(v));
        if (j === steps - 2 && h && h.a > 0.05) glow(g, x, y - r, r * 2.6, h.l, h.a * (night ? 0.42 : 0.22));
        clump(g, x, y, r, a, 0.09 * Math.sin(t * 1.1 - x * 0.011 + y * 0.01) + 0.02, mix(leaf, "#8d86b0", 0.3), pale(h ? mix(h.c, "#8c62d8", 0.34) : F), pale(h ? mix(h.l, "#d9c6ff", 0.25) : mix(F, "#ffffff", 0.38)), leaf, leafDark);
        if (h && j === steps - 2) c.spots[i - first] = { x, y: y - r * 0.8, r: Math.max(20, Math.min(gap * 0.5, r * 1.5)) };
      }
      // bees and butterflies
      if (!night) { for (const b of flit) { const x = at(c, (b.u + 0.05 * Math.sin(t * 0.2 + b.p) + 1) % 1) + Math.sin(t * 0.9 + b.p) * 26, y = 296 + Math.sin(t * 0.7 + b.p * 2) * 24 + 16 * Math.sin(t * 2.1 + b.p); butterfly(g, x, y, 1.15, t * 9 + b.p, m(b.c), 0.3 * Math.sin(t + b.p)); }
        for (const b of bees) { const x = at(c, b.u) + Math.sin(t * 1.3 + b.p) * 34 + Math.sin(t * 5 + b.p) * 4, y = 318 + Math.sin(t * 1.9 + b.p * 3) * 18; g.fillStyle = "rgba(255,255,255,.7)"; oval(g, x - 0.6, y - 2.4, 1.7, 1.1 + 0.6 * Math.sin(t * 50 + b.p)); g.fillStyle = "#ffc933"; oval(g, x, y, 2.6, 1.8); g.fillStyle = "#3a2b3d"; g.fillRect(x - 0.9, y - 1.6, 0.8, 3.2); g.fillRect(x + 0.7, y - 1.5, 0.8, 3); } }
      for (const b of up) { b.age += dt; if (b.age < 0) continue; butterfly(g, b.x + Math.sin(b.age * 3 + b.p) * 16, b.y - b.age * 42, 1.5 * clamp(b.age * 4), b.age * 15 + b.p, night ? mix(b.c, "#b9c4ff", 0.3) : b.c, 0.4 * Math.sin(b.age * 3 + b.p)); } up = up.filter((b) => b.y - b.age * 42 > c.T - 10 && b.age < 9);
      motes(c, night ? "#ffe58a" : "#fff6d8", night ? 0.9 : p === "day" ? 0.3 : 0.6, 1.2, night ? 9 : 5);
    },
  };
}
