import { chisel } from "./detail";
import { rnd } from "../art";
import { wind } from "../weather";
import { moonlight, phased } from "./air";
export { wind };

/** Shared by the painted scenes. Everything is drawn in the landscape's own units: 380 tall, standing on the bottom edge. */
export const TAU = Math.PI * 2, H = 380;
export type G = CanvasRenderingContext2D;
export type Part = "morning" | "day" | "evening" | "night";
/** A habit: its colours, and `a`, how far it has opened (0 waiting, 1 done). */
export type Item = { name?: string; c: string; d: string; l: string; on: boolean; a: number };
export type Ctx = {
  g: G; t: number; dt: number; still: boolean; part: Part; items: Item[];
  L: number; R: number; T: number; w: number; // the part of the drawing you can see
  low: number; wide: boolean; // where your name ends, and whether there is room beside it
  mouse: { x: number; y: number; push: number };
  spots: { x: number; y: number; r: number }[]; // where each habit stands, for hovering and tapping
  rain?: number; snow?: number; // what is falling, 0 to 1
  pop: number[]; hover: number; // 1 just after a habit is tapped, falling to 0; and the one under the pointer
  burst: (x: number, y: number, colors: string[], n: number, kind: Bit["kind"], speed?: number) => void;
};
export type Bit = { x: number; y: number; vx: number; vy: number; age: number; life: number; r: number; color: string; kind: "spark" | "bubble" | "snow" | "petal"; p: number };
/** `back` is painted once per size and time of day, `live` on every frame. */
export type Scene = { pace?: number; back: (c: Ctx) => void; live: (c: Ctx) => void; tap?: (c: Ctx, x: number, y: number) => void; hot?: (c: Ctx, x: number, y: number) => boolean };

export const at = (c: Ctx, u: number) => c.L + c.w * u;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return "#" + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, "0")).join(""); };
export const fade = (h: string, a: number) => `rgba(${rgb(h).join(",")},${a})`;
export const down = (g: G, y0: number, y1: number, stops: string[]) => { const v = g.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => v.addColorStop(i / (stops.length - 1), s)); return v; };
export const dot = (g: G, x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
export const oval = (g: G, x: number, y: number, a: number, b: number, turn = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), turn, 0, TAU); g.fill(); };

/** Soft light, painted once per colour and then only copied. */
const halos = new Map<string, HTMLCanvasElement>();
export function glow(g: G, x: number, y: number, r: number, color: string, alpha = 1) {
  let s = halos.get(color);
  if (!s) {
    s = document.createElement("canvas");
    s.width = s.height = 128;
    const q = s.getContext("2d")!, v = q.createRadialGradient(64, 64, 0, 64, 64, 64);
    [[0, 1], [0.18, 0.62], [0.42, 0.25], [0.7, 0.07], [1, 0]].forEach(([p, a]) => v.addColorStop(p, fade(color, a)));
    q.fillStyle = v;
    q.fillRect(0, 0, 128, 128);
    halos.set(color, s);
  }
  const was = g.globalAlpha;
  g.globalAlpha = was * clamp(alpha);
  g.drawImage(s, x - r, y - r, r * 2, r * 2);
  g.globalAlpha = was;
}

/** Hills and mountains: a line of rounded or jagged noise, filled down to the bottom. */
export function ridge(c: Ctx, seed: number, base: number, amp: number, step: number, sharp: number) {
  const g = c.g, r = rnd(seed), a = r() * 9, b = r() * 9, d = r() * 9, y = (x: number) => base - amp * (0.5 * Math.sin(x / (step * 2.3) + a) + 0.32 * Math.sin(x / step + b) + sharp * (Math.abs(((x / step + d) % 2) - 1) - 0.5));
  g.beginPath();
  g.moveTo(c.L - 5, H + 5);
  for (let x = c.L - 5; x <= c.R + 5; x += 4) g.lineTo(x, y(x));
  g.lineTo(c.R + 5, H + 5);
  g.fill();
  return y;
}
/** Snow on every top above the line, with a ragged edge. */
export function snowcap(c: Ctx, y: (x: number) => number, line: number, color: string) {
  const g = c.g, low = (x: number) => { const v = y(x), d = line - v; return v + Math.max(0, d) * clamp(0.62 + 0.2 * Math.sin(x * 0.31) + 0.16 * Math.sin(x * 0.13 + 1), 0.2, 1); };
  g.fillStyle = color;
  for (let x = c.L; x < c.R; ) {
    if (y(x) >= line) { x += 2; continue; }
    const from = x; while (x < c.R && y(x) < line) x += 2;
    g.beginPath(); for (let i = from; i <= x; i += 2) g.lineTo(i, y(i)); for (let i = x; i >= from; i -= 2) g.lineTo(i, low(i)); g.fill();
  }
}
export function pine(g: G, x: number, y: number, s: number, color: string, snow?: string) {
  g.fillStyle = "#4b3a3d";
  g.fillRect(x - s * 0.05, y - s * 0.12, s * 0.1, s * 0.14);
  for (let i = 0; i < 4; i++) {
    const b = y - s * (0.08 + i * 0.21), w = s * (0.33 - i * 0.066), h = s * 0.36;
    g.fillStyle = mix(color, "#ffffff", i * 0.045);
    g.beginPath(); g.moveTo(x, b - h); g.quadraticCurveTo(x + w * 0.35, b - h * 0.3, x + w, b); g.quadraticCurveTo(x, b + h * 0.16, x - w, b); g.quadraticCurveTo(x - w * 0.35, b - h * 0.3, x, b - h); g.fill();
    if (s > 15) { g.fillStyle = mix(color, "#12203a", 0.2); g.beginPath(); for (let j = 0; j < 5; j++) { const X = x + w * (j / 2.5 - 0.92), z = w * 0.2; g.moveTo(X - z, b + h * 0.03); g.lineTo(X + z * 0.2, b - h * (0.26 - Math.abs(j - 2) * 0.05)); g.lineTo(X + z, b + h * 0.05); } g.moveTo(x, b - h); g.lineTo(x + w * 0.35, b - h * 0.3); g.lineTo(x + w, b); g.lineTo(x + w * 0.4, b - h * 0.05); g.fill(); g.strokeStyle = fade(mix(color, "#ffffff", 0.35), 0.5); g.lineWidth = Math.max(0.4, s * 0.012); g.beginPath(); for (let j = 0; j < 4; j++) { const f = 0.35 + j * 0.16; g.moveTo(x - w * f * 0.35, b - h * (1 - f) + h * 0.05); g.lineTo(x - w * f * 0.85, b - h * (1 - f) + h * 0.2); } g.stroke(); }
    if (snow) { g.fillStyle = snow; g.beginPath(); g.moveTo(x, b - h); g.quadraticCurveTo(x - w * 0.3, b - h * 0.35, x - w * 0.82, b - h * 0.08); g.quadraticCurveTo(x - w * 0.3, b - h * 0.2, x - w * 0.05, b - h * 0.42); g.quadraticCurveTo(x + w * 0.2, b - h * 0.45, x, b - h); g.fill(); }
  }
}

/** The net of light that ripples throw on the floor of a pool. Tiles without a seam. */
let net: HTMLCanvasElement | null = null;
export function caustics(c: Ctx, y0: number, y1: number, alpha: number, squash = 1, color?: string) {
  if (!net) {
    const n = 192, cells = 5, r = rnd(77), pts = Array.from({ length: cells * cells }, () => [r(), r()]);
    net = document.createElement("canvas");
    net.width = net.height = n;
    const q = net.getContext("2d")!, img = q.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = ((x / n) * cells + 0.3 * Math.sin((y / n) * TAU * 2) + cells) % cells, v = ((y / n) * cells + 0.3 * Math.sin((x / n) * TAU * 2 + 1) + cells) % cells, cx = Math.floor(u), cy = Math.floor(v);
      let a = 9, b = 9;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
        const p = pts[((cy + j + cells) % cells) * cells + ((cx + i + cells) % cells)], d = Math.hypot(cx + i + p[0] - u, cy + j + p[1] - v);
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
      }
      img.data.set([255, 255, 255, 255 * clamp(1 - (b - a) * 2.6) ** 3 * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin((x / n) * TAU + 2) * Math.cos((y / n) * TAU)))], (y * n + x) * 4);
    }
    q.putImageData(img, 0, 0);
  }
  const g = c.g;
  g.save();
  g.beginPath(); g.rect(c.L, y0, c.w, y1 - y0); g.clip();
  g.fillStyle = g.createPattern(net, "repeat")!;
  if (color) g.globalCompositeOperation = "soft-light";
  for (const [i, s, a] of [[1, 1, 1], [-1, 0.72, 0.7]]) {
    g.save();
    g.globalAlpha = alpha * a;
    g.translate(Math.sin(c.t * 0.21 * i) * 26 + c.t * 3 * i, Math.cos(c.t * 0.17 * i) * 18);
    g.scale(s, s * squash);
    g.fillRect(-6000, -6000, 14000, 14000);
    g.restore();
  }
  g.restore();
}

/** Darkens the side your name is on, so white words stay easy to read. */
export function shade(c: Ctx, color: string, a: number) {
  const g = c.g, v = c.wide ? g.createLinearGradient(c.L, 0, at(c, 0.62), 0) : g.createLinearGradient(0, c.T, 0, c.low + 40);
  v.addColorStop(0, fade(color, a)); v.addColorStop(0.6, fade(color, a * 0.6)); v.addColorStop(1, fade(color, 0));
  g.fillStyle = v; g.fillRect(c.L, 0, c.w, H);
}
/** Turning rays around the sun. */
export function rays(g: G, x: number, y: number, r: number, len: number, color: string, alpha: number, t: number) {
  const v = g.createRadialGradient(x, y, r, x, y, len); v.addColorStop(0, fade(color, alpha)); v.addColorStop(0.5, fade(color, alpha * 0.4)); v.addColorStop(1, fade(color, 0));
  g.fillStyle = v; g.beginPath();
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + t * 0.03, w = i % 2 ? 0.055 : 0.1; g.moveTo(x, y); g.lineTo(x + Math.cos(a - w) * len, y + Math.sin(a - w) * len); g.lineTo(x + Math.cos(a + w) * len, y + Math.sin(a + w) * len); }
  g.fill();
}
export function orb(g: G, x: number, y: number, r: number, light: string, color: string) { const v = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); v.addColorStop(0, light); v.addColorStop(1, color); g.fillStyle = v; dot(g, x, y, r); }
export function moonAt(g: G, x: number, y: number, r: number) { const shine = moonlight(); glow(g, x, y, r * 5.4, "#cfdcff", 0.42 * shine); glow(g, x, y, r * 2.3, "#fff6de", 0.75 * shine); phased(g, x, y, r, () => { orb(g, x, y, r, "#fffef6", "#ead9b8"); g.fillStyle = "rgba(170,150,140,.24)"; for (const [a, b, k] of [[-0.32, -0.2, 0.22], [0.3, 0.28, 0.27], [0.32, -0.42, 0.14], [-0.16, 0.5, 0.13], [-0.55, 0.22, 0.1]]) dot(g, x + a * r, y + b * r, k * r); }); }
const PUFF = typeof Path2D === "undefined" ? null : new Path2D("M22 72a21 21 0 0 1-2-42 24 24 0 0 1 35-12 38 38 0 0 1 68-1 25 25 0 0 1 34 17 19.500 19.500 0 0 1 8 38z");
export function cloud(g: G, x: number, y: number, s: number, top: string, base: string, a = 1) { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s); g.fillStyle = down(g, 4, 72, [top, base]); g.fill(PUFF!); g.clip(PUFF!);
  for (const [cx, cy, r] of [[72, 40, 40], [35, 43, 27], [124, 46, 28]]) { const v = g.createRadialGradient(cx - r * 0.35, cy - r * 0.5, r * 0.1, cx, cy, r); v.addColorStop(0, "rgba(255,255,255,.62)"); v.addColorStop(0.6, "rgba(255,255,255,.14)"); v.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = v; dot(g, cx, cy, r); }
  g.fillStyle = down(g, 50, 74, ["rgba(110,130,190,0)", "rgba(110,130,190,.2)"]); g.fillRect(-20, 48, 240, 34); g.restore(); }
/** A mountain with a sunny side, a shaded side and snow that runs down the gullies. */
export function peak(g: G, x: number, base: number, w: number, h: number, seed: number, light: string, dark: string, snow: string, snowDark: string, line = 0.42) {
  const r = rnd(seed), top = base - h, n = 7, side = (e: number) => Array.from({ length: n + 1 }, (_, i) => { const f = i / n; return [x + e * w * (f + (i && i < n ? (r() - 0.5) * 0.09 : 0)), top + h * (f ** 0.9 + (i && i < n ? (r() - 0.5) * 0.07 : 0))]; });
  const a = side(-1), b = side(1), mid = Array.from({ length: n + 1 }, (_, i) => [x + (i % 2 ? 1 : -1) * w * 0.05 * (i / n) + w * 0.12 * (i / n), top + h * (i / n)]);
  const fill = (p: number[][], color: string) => { g.fillStyle = color; g.beginPath(); p.forEach(([X, Y]) => g.lineTo(X, Y)); g.fill(); };
  fill([...a, ...[...b].reverse()], light); fill([...mid, ...[...b].reverse()], dark);
  g.save(); g.beginPath(); [...a, ...[...b].reverse()].forEach(([X, Y]) => g.lineTo(X, Y)); g.clip();
  const edge = (e: number, color: string) => { const p = [[x, top - 4]], k = 6; for (let i = 0; i <= k; i++) p.push([x + e * w * line * 1.15 * (1 - i / k) + (i === k ? w * 0.03 : 0), top + h * line * ((i % 2 ? 0.62 : 1.06) + (r() - 0.5) * 0.2)]); fill(p, color); };
  chisel(g, x, top, w, h, 46, seed + 70, "#ffffff", dark, 0.2, 0.3); edge(1, snowDark); edge(-1, snow); chisel(g, x, top, w * 0.7, h * line, 12, seed + 71, "#ffffff", snowDark, 0.4, 0.2);
  g.restore();
}
type Row = { y: (x: number) => number; gap: number; h: [number, number]; n: number; thick?: (x: number) => number; tips?: string[]; bloom?: number }; // bloom: the share of tufts that flower
/** Rows of living blades: grass, sea grass or reeds. They lean in the current and bend away from the pointer. */
export function turf(seed: number, rows: Row[]) {
  const r = rnd(seed), beds = rows.map((w) => {
    const out: { x: number; y: number; h: number; w: number; lean: number; soft: number; tip: string | null }[] = [];
    for (let x = -8; x < 1008; x += w.gap * (0.6 + r() * 0.8)) {
      if (w.thick && r() > w.thick(x)) continue;
      const h = w.h[0] + r() * (w.h[1] - w.h[0]), y = w.y(x);
      for (let i = 0; i < w.n; i++) out.push({ x: x + (i - (w.n - 1) / 2) * h * 0.12, y, h: h * (0.6 + r() * 0.5), w: Math.max(0.8, h * 0.055), lean: (i - (w.n - 1) / 2) * 0.17 + (r() - 0.5) * 0.24, soft: 0.8 + r() * 0.5, tip: w.tips && i === 0 && r() < (w.bloom ?? 0.3) ? w.tips[Math.floor(r() * w.tips.length)] : null });
    }
    return out.sort((a, b) => a.y - b.y);
  });
  return (c: Ctx, i: number, color: string, force = 1, dim: (x: string) => string = (x) => x) => {
    const { g, t, mouse } = c, tips: [number, number, string, number][] = [];
    g.fillStyle = color; g.beginPath();
    for (const b of beds[i]) {
      if (b.x < c.L - 20 || b.x > c.R + 20) continue;
      let bend = b.lean + wind(b.x, t) * b.soft * force; const dx = b.x - mouse.x;
      if (mouse.push > 0.01 && Math.abs(dx) < 60 && Math.abs(b.y - b.h / 2 - mouse.y) < b.h / 2 + 34) bend += Math.sign(dx || 1) * (1 - Math.abs(dx) / 60) * 1.1 * mouse.push;
      const a = clamp(bend, -1.2, 1.2), x = b.x + Math.sin(a) * b.h, y = b.y - Math.cos(a) * b.h, mx = b.x + Math.sin(a) * b.h * 0.22, my = b.y - b.h * 0.55;
      g.moveTo(b.x - b.w, b.y); g.quadraticCurveTo(mx - b.w * 0.7, my, x, y); g.quadraticCurveTo(mx + b.w * 0.7, my, b.x + b.w, b.y);
      if (b.tip) tips.push([x, y, b.tip, b.h]);
    }
    g.fill();
    for (const [x, y, k, h] of tips) { g.fillStyle = dim(k); g.beginPath(); for (let j = 0; j < 5; j++) { const a = (j / 5) * TAU, q = 1.3 + h * 0.035; g.moveTo(x, y); g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, q * 0.8, 0, TAU); } g.fill(); g.fillStyle = dim("#ffd66e"); dot(g, x, y, 1 + h * 0.018); }
  };
}
/** A paper lamp afloat on the water. `lit` 0 is out, 1 is burning; `f` is the flicker. */
export function lamp(g: G, x: number, y: number, k: number, lit: number, f: number, m: (c: string) => string) {
  glow(g, x, y - 6 * k, 32 * k, "#ffcb6e", (0.12 + lit * 0.8) * f); g.fillStyle = fade("#ffd98a", 0.12 + lit * 0.25); oval(g, x, y + 7 * k, 3.5 * k, 6 * k); g.fillStyle = m("#6a4436"); g.fillRect(x - 6 * k, y - 1.2 * k, 12 * k, 2.6 * k); g.fillStyle = mix(m("#fff4dc"), "#ffeeb4", lit); g.fillRect(x - 4.5 * k, y - 11 * k, 9 * k, 10 * k);
  g.fillStyle = fade("#ffb04a", 0.35 * lit); g.fillRect(x - 4.5 * k, y - 5 * k, 9 * k, 4 * k); g.fillStyle = m("#8a5a44"); g.fillRect(x - 0.4 * k, y - 11 * k, 0.8 * k, 10 * k); g.fillRect(x - 5.2 * k, y - 11.8 * k, 10.4 * k, 1.2 * k);
}
/** A tapped or hovered habit gives a springy little jump. */
export const boing = (c: Ctx, i: number) => 1 + 0.2 * (c.pop[i] ?? 0) * Math.sin((1 - (c.pop[i] ?? 0)) * 17 + 0.6) + (c.hover === i ? 0.06 : 0);

type Box = { x: number; y: number; X: number; Y: number };
/** Where the buttons and your name lie over a scene, in the scene's own units. */
export const covered = (hero: HTMLElement, to: (x: number, y: number) => number[]): Box[] => [...hero.querySelectorAll(".pills .chip,.pills .sky,.hello h1,.hello p")].map((e) => { const r = e.getBoundingClientRect(), [x, y] = to(r.left, r.top), [X, Y] = to(r.right, r.bottom); return { x, y, X, Y }; });

/** A habit's name on a small white label, over the place where the habit stands. `z` is the size of the letters. */
export function nameTag(g: G, font: string, z: number, view: { L: number; R: number; T: number }, s: { x: number; y: number; r: number }, h: { name?: string; d: string; on: boolean }, alpha: number, keep: Box[] = []) {
  const full = h.name ?? "", name = full.length > 26 ? full.slice(0, 25) + "…" : full;
  g.save(); g.globalAlpha = alpha; g.font = `700 ${z}px ${font}`; g.textBaseline = "middle"; g.textAlign = "center";
  const w = g.measureText(name).width + z * (h.on ? 3 : 1.7), H2 = z * 1.95, x = Math.max(view.L + w / 2 + 6, Math.min(view.R - w / 2 - 6, s.x)), above = Math.max(view.T + H2, s.y - s.r - H2 * 0.75), hit = keep.some((k) => x + w / 2 > k.x && x - w / 2 < k.X && above + H2 / 2 > k.y && above - H2 / 2 < k.Y), y = (hit ? s.y + s.r + H2 * 0.75 : above) + (1 - alpha) * 5; // under it, when a button is in the way
  g.shadowColor = "rgba(15,20,50,.3)"; g.shadowBlur = 14; g.fillStyle = "#fff"; g.beginPath(); g.roundRect(x - w / 2, y - H2 / 2, w, H2, H2 / 2); g.fill(); g.shadowBlur = 0; g.shadowColor = "transparent";
  g.fillStyle = "#2b2440"; g.fillText(name, x + (h.on ? z * 0.62 : 0), y + z * 0.05);
  if (h.on) { const X = x - w / 2 + z * 1.12; g.fillStyle = h.d; dot(g, X, y, z * 0.56); g.strokeStyle = "#fff"; g.lineWidth = z * 0.15; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(X - z * 0.24, y); g.lineTo(X - z * 0.05, y + z * 0.2); g.lineTo(X + z * 0.27, y - z * 0.2); g.stroke(); }
  g.restore();
}
