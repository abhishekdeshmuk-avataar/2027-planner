import { leaves } from "./detail";
import { at, clamp, dot, down, fade, glow, H, mix, oval, TAU, type Ctx, type G, type Item, type Part } from "./kit";

/** Pieces that several scenes share. */
export type M = (c: string) => string;
export const tint = (p: Part, night: string, dusk: string, k = 0.5): M => (x) => (p === "night" ? mix(x, night, k) : p === "evening" ? mix(x, dusk, 0.24) : p === "morning" ? mix(x, "#ffdfca", 0.12) : x);
export const darkness = (p: Part) => (p === "night" ? 1 : p === "evening" ? 0.55 : 0);
/** Land below a line, lighter at the top. */
export function land(c: Ctx, y: (x: number) => number, from: number, to: number, a: string, b: string) {
  const g = c.g; g.fillStyle = down(g, from, to, [a, b]); g.beginPath(); g.moveTo(c.L - 2, H + 2);
  for (let x = c.L - 2; x <= c.R + 5; x += 5) g.lineTo(x, y(x));
  g.lineTo(c.R + 5, H + 2); g.fill();
}
/** Where habit `i` of `n` stands, spread over the scene. */
export const spot = (c: Ctx, i: number, n: number, a = c.wide ? 0.09 : 0.1, b = c.wide ? 0.91 : 0.9) => at(c, n === 1 ? 0.5 : a + ((b - a) * i) / (n - 1));
export const fit = (c: Ctx, n: number, wide: number, max = 1) => Math.min(max, (c.w * 0.92) / Math.max(1, n) / wide);

export function starfield(seed: () => number, n: number) {
  const all = Array.from({ length: n }, () => [seed(), seed(), 0.35 + seed() * 1.05, seed() * TAU]);
  return (c: Ctx, dark: number, bottom: number) => { const { g, t } = c; if (!dark) return; g.fillStyle = "#fff"; for (const [u, v, r, p] of all) { const y = c.T + v * (bottom - c.T); g.globalAlpha = dark * (0.3 + 0.65 * Math.sin(t * 1.2 + p) ** 2) * clamp((bottom - y) / 50); dot(g, at(c, u), y, r); } g.globalAlpha = 1; };
}
/** A round flower that opens with `k`. */
export function flower(g: G, x: number, y: number, r: number, k: number, h: Item, m: M, n = 6) {
  if (k < 0.03) return;
  g.save(); g.translate(x, y);
  for (const [s, col] of [[1, h.d], [0.9, h.c], [0.5, h.l]] as [number, string][]) { g.fillStyle = m(col); for (let i = 0; i < n; i++) { g.save(); g.rotate((i / n) * TAU + (s === 0.5 ? 0.3 : 0)); oval(g, 0, -r * 0.55 * k * s, r * 0.36 * k * s, r * 0.52 * k * s); g.restore(); } }
  g.fillStyle = "#ffdf70"; dot(g, 0, 0, r * 0.2 * k); g.restore();
}
/** Birds that take off from where you click. */
export function flock() {
  let all: { x: number; y: number; vx: number; vy: number; age: number; p: number; s: number }[] = [];
  return {
    up(c: Ctx, x: number, y: number, n = 12) { const way = x > at(c, 0.5) ? -1 : 1; for (let i = 0; i < n && all.length < 60; i++) all.push({ x: x + (Math.random() - 0.5) * 50, y: y + (Math.random() - 0.5) * 14, vx: way * (34 + Math.random() * 46), vy: -38 - Math.random() * 34, age: -Math.random() * 0.25, p: Math.random() * TAU, s: 0.75 + Math.random() * 0.6 }); },
    draw(c: Ctx, color: string) {
      const { g, dt } = c; g.strokeStyle = color; g.lineCap = "round"; g.lineJoin = "round";
      for (const b of all) { b.age += dt; if (b.age < 0) continue; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 4 * dt; const f = Math.sin(b.age * 15 + b.p) * 4.5 * b.s, w = 7 * b.s; g.globalAlpha = clamp((9 - b.age) / 2); g.lineWidth = 1.7 * b.s; g.beginPath(); g.moveTo(b.x - w, b.y - f); g.quadraticCurveTo(b.x - w * 0.4, b.y - 2 - f * 0.3, b.x, b.y); g.quadraticCurveTo(b.x + w * 0.4, b.y - 2 - f * 0.3, b.x + w, b.y - f); g.stroke(); }
      g.globalAlpha = 1; all = all.filter((b) => b.age < 9 && b.y > c.T - 20 && b.x > c.L - 30 && b.x < c.R + 30);
    },
  };
}
export function butterfly(g: G, x: number, y: number, s: number, flap: number, color: string, turn = 0) {
  const w = 0.25 + 0.75 * Math.abs(Math.sin(flap)); g.save(); g.translate(x, y); g.rotate(turn); g.fillStyle = color;
  for (const e of [-1, 1]) { g.save(); g.scale(e * w, 1); oval(g, 3.4 * s, -2.2 * s, 3.5 * s, 2.8 * s, -0.5); oval(g, 2.6 * s, 2 * s, 2.5 * s, 2.1 * s, 0.5); g.fillStyle = "rgba(255,255,255,.45)"; oval(g, 3.8 * s, -2.4 * s, 1.3 * s, 1 * s, -0.5); g.fillStyle = color; g.restore(); }
  g.fillStyle = "#3a2b3d"; oval(g, 0, 0, 0.7 * s, 3.2 * s); g.restore();
}
/** A few fireflies, or dust in the light by day. */
export function specks(seed: () => number, n: number, top: number) {
  const all = Array.from({ length: n }, () => [seed(), seed(), seed() * TAU, 0.6 + seed() * 0.8]);
  return (c: Ctx, color: string, a: number, r = 1.3, halo = 9) => { const { g, t } = c; if (a < 0.02) return; for (const [u, v, p, s] of all) { const x = at(c, (u + 0.012 * Math.sin(t * 0.3 * s + p) + 1) % 1) + Math.sin(t * 0.7 * s + p) * 14, y = top + v * (H - top - 20) + Math.cos(t * 0.5 * s + p * 2) * 12, k = a * Math.sin(t * s + p) ** 2; if (k < 0.05) continue; if (halo) glow(g, x, y, halo * s, color, k * 0.8); g.globalAlpha = k; g.fillStyle = mix(color, "#ffffff", 0.5); dot(g, x, y, r * s); g.globalAlpha = 1; } };
}
/** A soft round treetop or bush, lit from the upper left. */
export function puff(g: G, x: number, y: number, w: number, h: number, light: string, dark: string, r: () => number, n = 9) {
  g.fillStyle = dark; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; oval(g, x + Math.cos(a) * w * 0.6, y + Math.sin(a) * h * 0.52, w * (0.36 + r() * 0.1), h * (0.4 + r() * 0.1)); } oval(g, x, y, w * 0.75, h * 0.75);
  g.fillStyle = mix(light, dark, 0.45); for (let i = 0; i < n; i++) oval(g, x - w * 0.1 + (r() - 0.5) * w * 1.1, y - h * 0.14 + (r() - 0.5) * h * 0.85, w * (0.16 + r() * 0.14), h * (0.15 + r() * 0.12));
  g.fillStyle = fade(light, 0.8); for (let i = 0; i < n; i++) oval(g, x - w * 0.2 + (r() - 0.5) * w * 0.95, y - h * 0.32 + (r() - 0.5) * h * 0.55, w * (0.09 + r() * 0.09), h * (0.08 + r() * 0.08));
  if (w > 18) leaves(g, x, y, w, h, light, dark, Math.min(64, Math.round(w * h * 0.045)), Math.round(w * 13 + h * 7) + Math.round(x / 40) * 17);
}
