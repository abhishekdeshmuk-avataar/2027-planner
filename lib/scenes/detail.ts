import { rnd } from "../art";

/** Fine brushwork for the painted backs: rock, leaves, grass, sand, stone. It is painted once, so it costs nothing while the scene moves. Each helper has its own dice, so nothing else in a picture shifts. */
type G = CanvasRenderingContext2D;
type View = { g: G; L: number; R: number; w: number; wide: boolean };
type Y = (x: number) => number;
const TAU = Math.PI * 2, rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, fade = (h: string, a: number) => `rgba(${rgb(h).join(",")},${a})`;

/** Small leaves over a crown of foliage: dark ones low, light ones where the sun falls. */
export function leaves(g: G, x: number, y: number, w: number, h: number, light: string, dark: string, n: number, seed: number) {
  for (const [color, a, up] of [[dark, 0.5, 0.2], [light, 0.75, -0.26]] as [string, number, number][]) {
    const r = rnd(seed + (up > 0 ? 1 : 2)); g.fillStyle = fade(color, a); g.beginPath();
    for (let i = 0; i < n; i++) { const q = r() * TAU, d = Math.sqrt(r()), X = x + Math.cos(q) * d * w * 0.86 - w * 0.08, Yy = y + h * up + Math.sin(q) * d * h * 0.62, t = r() * TAU, k = 1.3 + r() * 1.5, u = Math.cos(t) * k, v = Math.sin(t) * k; g.moveTo(X - u, Yy - v); g.quadraticCurveTo(X - v * 0.7, Yy + u * 0.7, X + u, Yy + v); g.quadraticCurveTo(X + v * 0.7, Yy - u * 0.7, X - u, Yy - v); }
    g.fill();
  }
}
/** Chips and gullies that run down from a summit at x,top. Clip to the mountain first. */
export function chisel(g: G, x: number, top: number, w: number, h: number, n: number, seed: number, light: string, dark: string, a = 0.2, from = 0.1) {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) {
    const f = from + (1 - from) * r() ** 0.8, e = r() * 2 - 1, X = x + e * w * (0.04 + f), Yy = top + h * f, s = (e * w * 0.9) / h, L = h * (0.05 + r() * 0.13), k = w * (0.006 + r() * 0.016), lit = r() < 0.55 - e * 0.25;
    g.fillStyle = fade(lit ? light : dark, a * (0.5 + r() * 0.8)); g.beginPath(); g.moveTo(X, Yy); g.lineTo(X + s * L * 0.6 + k, Yy + L * 0.55); g.lineTo(X + s * L + k * 0.5, Yy + L); g.lineTo(X + s * L * 0.7 - k, Yy + L * 0.72); g.fill();
    if (i % 3 === 0) { g.strokeStyle = fade(dark, a * 1.3); g.lineWidth = 0.6; g.beginPath(); g.moveTo(X + k, Yy); g.lineTo(X + s * L * 0.5 + k * 0.4, Yy + L * 0.5); g.lineTo(X + s * L * 1.3 + k * 1.5, Yy + L * 1.25); g.stroke(); }
  }
}
/** Ground that grass grows on: soft patches of light and shade, tufts, and a few tiny flowers. Nearer is bigger. */
export function sward(c: View, y: Y, to: number, n: number, light: string, dark: string, seed: number, buds: string[] = []) {
  const { g } = c, r = rnd(seed), m = c.wide ? n : Math.round(n * 0.5);
  for (let i = 0; i < m * 0.45; i++) { const x = c.L + r() * c.w, v = y(x), f = r(), Yy = v + 3 + f * (to - v); if (v > to) continue; g.fillStyle = fade(i % 2 ? light : dark, 0.1 + r() * 0.1); g.beginPath(); g.ellipse(x, Yy, 12 + r() * 34 * (0.5 + f), 1.2 + f * 3.2, 0, 0, TAU); g.fill(); }
  for (const [color, a] of [[dark, 0.5], [light, 0.6]] as [string, number][]) {
    g.strokeStyle = fade(color, a); g.lineWidth = 0.75; g.lineCap = "round"; g.beginPath();
    for (let i = 0; i < m * 1.6; i++) { const x = c.L + r() * c.w, v = y(x), f = r() ** 0.8, Yy = v + 2 + f * (to - v), k = 1.8 + f * 4.2; if (v > to) continue; for (const e of [-1, -0.35, 0.3, 0.9]) { g.moveTo(x + e * 0.8, Yy); g.quadraticCurveTo(x + e * k * 0.35, Yy - k * 0.8, x + e * k * 0.85, Yy - k * (1.3 - Math.abs(e) * 0.45)); } }
    g.stroke();
  }
  if (buds.length) for (let i = 0; i < m * 0.3; i++) { const x = c.L + r() * c.w, v = y(x), f = r(), Yy = v + 4 + f * (to - v), k = 0.55 + f * 0.75; if (v > to) continue; g.fillStyle = fade(buds[i % buds.length], 0.9); g.beginPath(); for (let j = 0; j < 4; j++) { const q = (j / 4) * TAU; g.moveTo(x, Yy); g.arc(x + Math.cos(q) * k, Yy + Math.sin(q) * k * 0.8, k * 0.7, 0, TAU); } g.fill(); }
}
/** Lines that wind or water leave in sand: each has a shaded side and a lit side. */
export function ripples(c: View, y: Y, to: number, n: number, light: string, dark: string, seed: number, a = 0.3) {
  const { g } = c, r = rnd(seed), rows = 11;
  for (let j = 0; j < rows; j++) {
    const f = (j + 0.4) / rows, p = r() * 9, wave = 0.5 + f * 1.3;
    for (let i = 0; i < (c.wide ? n : n * 0.45); i++) {
      const x0 = c.L + r() * c.w, len = 26 + r() * 74 * (0.5 + f), at = (x: number) => { const v = y(x); return v + 4 + f ** 1.25 * (to - v) + Math.sin(x / (8 + f * 12) + p + Math.sin(x / 47) * 2) * wave; };
      for (const [color, o, k] of [[dark, 0, 1], [light, 0.9 + f * 0.5, 0.9]] as [string, number, number][]) { g.strokeStyle = fade(color, a * k * (0.55 + r() * 0.6)); g.lineWidth = 0.55 + f * 0.75; g.beginPath(); for (let x = x0; x <= x0 + len; x += 4) g.lineTo(x, at(x) + o); g.stroke(); }
    }
  }
}
/** Small stones, each with a shadow, a lit top and a speck or two. */
export function pebbles(c: View, y: Y, to: number, n: number, tones: string[], shadow: string, seed: number, big = 1) {
  const { g } = c, r = rnd(seed);
  for (let i = 0; i < (c.wide ? n : n * 0.5); i++) {
    const x = c.L + r() * c.w, v = y(x), f = r(), Yy = v + 4 + f * (to - v - 4), k = (0.7 + r() ** 3 * 3.4) * (0.55 + f * 0.6) * big, t = tones[Math.floor(r() * tones.length)]; if (v > to) continue;
    g.fillStyle = fade(shadow, 0.35); g.beginPath(); g.ellipse(x + k * 0.5, Yy + k * 0.5, k * 1.5, k * 0.5, 0, 0, TAU); g.fill(); g.fillStyle = t; g.beginPath(); g.ellipse(x, Yy, k * 1.25, k * 0.85, (r() - 0.5) * 0.6, 0, TAU); g.fill(); g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.ellipse(x - k * 0.3, Yy - k * 0.32, k * 0.65, k * 0.3, -0.2, 0, TAU); g.fill();
  }
}
/** Layers, cracks and ledges in a wall of rock. Clip to it first. */
export function strata(g: G, x0: number, y0: number, x1: number, y1: number, n: number, light: string, dark: string, seed: number, tilt = 0.06) {
  const r = rnd(seed), w = x1 - x0, h = y1 - y0; g.lineCap = "round";
  for (let i = 0; i < n; i++) { let x = x0 + r() * w, y = y0 + r() * h; const len = 3 + Math.floor(r() * 5), pts: number[][] = [[x, y]]; for (let j = 0; j < len; j++) { x += 5 + r() * 11; y += (r() - 0.5) * 4 + tilt * 9; pts.push([x, y]); } for (const [color, o, a] of [[dark, 0, 0.42], [light, 1.1, 0.26]] as [string, number, number][]) { g.strokeStyle = fade(color, a * (0.5 + r() * 0.7)); g.lineWidth = 0.6 + r() * 0.8; g.beginPath(); pts.forEach(([a1, b1]) => g.lineTo(a1, b1 + o)); g.stroke(); } }
  for (let i = 0; i < n * 0.3; i++) { let x = x0 + r() * w, y = y0 + r() * h; g.strokeStyle = fade(dark, 0.34); g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 9; y += 5 + r() * 8; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < n * 2.4; i++) { g.fillStyle = fade(i % 2 ? light : dark, 0.16 + r() * 0.14); g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 0.8 + r() * 3, 0.5 + r() * 1.3, r() * 0.6, 0, TAU); g.fill(); }
}
/** Fine lines of light and shade on still water. */
export function glitter(c: View, y0: number, y1: number, n: number, light: string, dark: string, seed: number, a = 0.3) {
  const { g } = c, r = rnd(seed); for (let i = 0; i < (c.wide ? n : n * 0.5); i++) { const f = r() ** 1.2, k = 3 + r() * 10 + f * 16; g.fillStyle = fade(i % 2 ? light : dark, a * (0.35 + r() * 0.65)); g.beginPath(); g.ellipse(c.L + r() * c.w, y0 + f * (y1 - y0), k, 0.3 + f * 0.55, 0, 0, TAU); g.fill(); }
}
