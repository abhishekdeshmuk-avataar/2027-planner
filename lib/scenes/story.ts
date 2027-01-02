import { at, clamp, dot, fade, glow, H, oval, TAU, type Ctx, type G } from "./kit";
import type { M } from "./parts";

/** Little stories. Each scene has eight; now and then one of them is played, never one of the last three again, and each has two endings.
    While one is on, or about to start, the other visitors wait, so nobody walks through it. Nothing here runs in calm mode. */
const FIRST = [14, 24], GAP = [26, 46];
/** Graces are the quiet, beautiful ones: two in each scene, slower and much rarer. They keep a clock of their own, and never share the stage with a little story or a big visitor. */
const RARE = { first: [45, 85], gap: [130, 250] };
/** Pictures and tests choose a story and an ending here; -1 leaves both to chance. */
export const cue = { tale: -1, end: -1, grace: -1 };
export const stage = { visit: -99, story: -99, tale: -99, grace: -99, sky: -99 };
export const near = (t: number, mark: number) => Math.abs(t - mark) < 0.4;

/** A story while it is played: `age` in seconds, `dir` the way it runs, `r` and `q` two random numbers, `k` the size on this screen. `is` is true for one frame, when the clock passes that second. */
export type Told = { age: number; life: number; dir: 1 | -1; r: number; q: number; end: number; k: number; m: M; on: string; mem: Record<string, number>; passes: (sec: number) => boolean };
export type Tale = { on: string; life: (c: Ctx, s: Told) => number; play: (c: Ctx, s: Told) => void; when?: (c: Ctx) => boolean };
const pick = ([a, b]: number[]) => a + Math.random() * (b - a);

export function teller(tales: Tale[], rare = false) {
  const first = rare ? RARE.first : FIRST, gap = rare ? RARE.gap : GAP, chosen = () => (rare ? cue.grace : cue.tale), other = () => (rare ? cue.tale : cue.grace);
  const show = (c: Ctx) => { stage.story = c.t; if (rare) stage.grace = c.t; }; // visitors keep away from both; stories keep away from graces
  let wait = pick(first), seen = -1, last: number[] = [], now = -1, s: Told | null = null;
  const step = (c: Ctx, m: M) => {
    if (!s) {
      wait -= c.dt; if (wait > 0 || other() >= 0) return; if (chosen() < 0 && (rare ? near(c.t, stage.tale) || near(c.t, stage.sky) : near(c.t, stage.grace))) return;
      let can = tales.map((_, i) => i).filter((i) => !tales[i].when || tales[i].when!(c)); for (let n = 0; n < last.length && can.length > 1; n++) can = can.filter((i) => i !== last[n]); if (chosen() >= 0) can = [chosen()]; if (!can.length) { wait = 4; return; }
      show(c); if (near(c.t, stage.visit) && chosen() < 0) return;
      now = can[Math.floor(Math.random() * can.length)]; last = [now, ...last].slice(0, tales.length > 4 ? 3 : 1); const told: Told = { age: 0, life: 9, dir: Math.random() < 0.5 ? 1 : -1, r: Math.random(), q: Math.random(), end: cue.end >= 0 ? cue.end : Math.random() < 0.5 ? 0 : 1, k: c.wide ? 1 : 0.8, m, on: tales[now].on, mem: {}, passes: (x) => told.age >= x && told.age - c.dt < x }; s = told; s.life = tales[now].life(c, s);
    }
    s.age += c.dt; s.passes = (x) => s!.age >= x && s!.age - c.dt < x; show(c); if (!rare) stage.tale = c.t; if (s.age >= s.life) { s = null; now = -1; wait = pick(gap); }
  };
  return {
    /** Draws the story if it belongs to this layer. The first call of a frame moves it on. */
    tell(c: Ctx, on: string, m: M) { if (c.still) return; if (c.t !== seen) { seen = c.t; step(c, m); } if (!s || !tales[now].on.split(" ").includes(on)) return; s.m = m; s.on = on; c.g.save(); tales[now].play(c, s); c.g.restore(); },
    /** The story with this number, while it is on. */
    now: (i: number) => (now === i ? s : null),
  };
}

/** 0 to 1 and back: in over the first `a` seconds of the story, out over its last `b`. */
export const swell = (s: Told, a = 3, b = 4) => soft(s.age, 0, a) * (1 - soft(s.age, s.life - b, s.life));
/** One even tone over the whole picture. */
export const veil = (c: Ctx, color: string, a: number) => { if (a <= 0.004) return; c.g.fillStyle = fade(color, a); c.g.fillRect(c.L, 0, c.w, H); };
/** A soft light that lies flat. */
export const pool = (c: Ctx, x: number, y: number, w: number, h: number, color: string, a: number) => { const { g } = c; if (a <= 0.004) return; g.save(); g.translate(x, y); g.scale(w / h, 1); glow(g, 0, 0, h, color, a); g.restore(); };
/** Many small flowers at once, painted colour by colour: [x, y, size, how open]. */
export function meadowful(g: G, list: number[][], color: string, heart: string, m: M) {
  g.fillStyle = m(color); g.beginPath(); for (const [x, y, r, k] of list) if (k > 0.02) for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + x, X = x + Math.cos(a) * r * 0.62 * k, Y = y + Math.sin(a) * r * 0.45 * k; g.moveTo(X + r * 0.5 * k, Y); g.ellipse(X, Y, r * 0.5 * k, r * 0.38 * k, 0, 0, TAU); } g.fill();
  g.fillStyle = m(heart); g.beginPath(); for (const [x, y, r, k] of list) if (k > 0.02) { g.moveTo(x + r * 0.28 * k, y); g.ellipse(x, y, r * 0.28 * k, r * 0.22 * k, 0, 0, TAU); } g.fill();
}

// ---- the ways a story moves
export const ease = (x: number) => x * x * (3 - 2 * x);
/** How far `t` has come from `a` to `b`, 0 to 1. */
export const part = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const soft = (t: number, a: number, b: number) => ease(part(t, a, b));
export const arc = (f: number, h: number) => 4 * h * f * (1 - f);
export const frac = (x: number) => x - Math.floor(x);
export const noise = (i: number, k = 1) => frac(Math.sin(i * 12.9898 * k + k * 4.1) * 43758.5453);
/** Just outside the picture, on the side it comes from (`way` 1 starts at the left). */
export const edge = (c: Ctx, way: number, out = 50) => (way > 0 ? c.L - out : c.R + out);
/** Seconds from the edge to `x` at this speed. */
export const trip = (c: Ctx, way: number, x: number, v: number, out = 50) => Math.abs(x - edge(c, way, out)) / v;
/** Hops of `len` along a distance `d`: how far it has come, and how high it is in this hop. */
export const hops = (d: number, len = 34) => { const n = d / len, e = clamp(frac(n) / 0.75); return { d: (Math.floor(n) + e) * len, up: Math.sin(e * Math.PI) }; };
/** Somebody with a shadow, feet on x, y. */
export const put = (c: Ctx, x: number, y: number, k: number, dir: number, draw: (g: G) => void, wide = 14, lift = 0, dark = "rgba(20,24,50,.24)") => { const { g } = c; g.save(); g.translate(x, y); if (wide) { g.fillStyle = dark; const z = 1 - clamp(lift / 90) * 0.5; oval(g, 1.5, 0.5, wide * k * z, 2.4 * k * z); } g.translate(0, -lift); g.scale(dir * k, k); draw(g); g.restore(); };
/** Drops that jump up from a point and fall back; `a` seconds after it happened. */
export function spray(c: Ctx, x: number, y: number, a: number, n: number, size: number, color: string, lean = 0) {
  if (a < 0 || a > 1.5) return; const { g } = c; g.fillStyle = color; for (let i = 0; i < n; i++) { const v = (0.55 + noise(i, 2) * 0.6) * size, b = (noise(i) - 0.5) * 2 + lean, X = x + b * size * 0.55 * a, Y = y - v * a * 2.1 + 70 * a * a * (0.6 + size / 90); if (Y > y + 2) continue; dot(g, X, Y, (0.9 + noise(i, 3) * 1.3) * (1 - a * 0.3) * Math.min(1.5, 0.6 + size / 60)); }
}
export function rings(c: Ctx, x: number, y: number, a: number, size: number, flat: number, color = "#ffffff") { if (a < 0 || a > 2.4) return; const { g } = c; g.lineWidth = 1.1; for (let j = 0; j < 3; j++) { const b = a - j * 0.28; if (b <= 0) continue; g.strokeStyle = fade(color, 0.6 * clamp(1 - b / 2)); g.beginPath(); g.ellipse(x, y, b * size, b * size * flat, 0, 0, TAU); g.stroke(); } }
/** A puff of dust or snow that spreads and thins. */
export function cloudlet(c: Ctx, x: number, y: number, a: number, size: number, color: string, n = 8) { if (a < 0 || a > 1.6) return; const { g } = c, f = a / 1.6; for (let i = 0; i < n; i++) { const e = (i / (n - 1)) * 2 - 1; g.fillStyle = fade(color, 0.6 * (1 - f) ** 1.5); dot(g, x + e * size * (0.35 + f * 0.9), y - (1 - e * e) * size * (0.25 + f * 0.5) * (0.6 + noise(i) * 0.6), size * (0.16 + f * 0.22) * (0.7 + noise(i, 2) * 0.6)); } }
export { at };
