import { season, tonight, world } from "../weather";
import { at, clamp, dot, fade, mix, TAU, type Ctx, type G, type Part } from "./kit";

/** The weather and the season, the same in every scene: rain that is really falling, the wet months, petals in spring and leaves in autumn. */
const OWN = ["meadow", "koi", "jungle", "sky", "village"]; // these paint their own rain, or a snowstorm
const TREES: Record<string, number> = { meadow: 1, koi: 0.55, peaks: 1, trees: 1, fuji: 0.8, savanna: 0.5 }; // where something can fall from a branch
const PETAL = ["#ffc4d8", "#ffe3ec", "#ffabc8"], LEAF = ["#e39a35", "#cf5f35", "#e8bd4c", "#b8472f", "#d98238"];
const ease = (x: number) => x * x * (3 - 2 * x), r = Math.random;
type Bit = { u: number; v: number; p: number; s: number; x: number; y: number; on: boolean };

/** Leaves in the colour of the season: most are pink in spring, amber and red in autumn, as they are the rest of the year. */
export function foliage(color: string, i = 0, k = 1, deep = false) {
  const s = season();
  return s === "spring" ? (i % 4 === 3 ? color : mix(color, (deep ? ["#c9688f", "#d98aa6", "#bd5a86"] : ["#ffb3cd", "#ffd0df", "#f79abb"])[i % 3], 0.9 * k)) : s === "autumn" ? mix(color, LEAF[i % 5], 0.82 * k) : color;
}
export function leaf(g: G, s: number, color: string) {
  g.fillStyle = color; g.beginPath(); g.moveTo(-5.5 * s, 0); g.quadraticCurveTo(0, -4.4 * s, 6 * s, 0); g.quadraticCurveTo(0, 4.4 * s, -5.5 * s, 0); g.fill();
  g.strokeStyle = "rgba(90,50,30,.45)"; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-8 * s, 0); g.lineTo(4 * s, 0); g.stroke();
}
export function petal(g: G, s: number, color: string) {
  g.fillStyle = color; g.beginPath(); g.moveTo(-3.4 * s, 0); g.bezierCurveTo(-1.5 * s, -3 * s, 2.6 * s, -2.8 * s, 3.4 * s, -0.6 * s); g.lineTo(2.5 * s, 0); g.lineTo(3.4 * s, 0.6 * s); g.bezierCurveTo(2.6 * s, 2.8 * s, -1.5 * s, 3 * s, -3.4 * s, 0); g.fill();
}

export function air(id: string, rain: (c: Ctx, a: number, color: string, n: number) => void, gloom: (c: Ctx, a: number, color: string, to: number) => void, splash: (c: Ctx, a: number, y0: number, y1: number, n: number, color: string, flat: number) => void, blow: (x: number, t: number) => number) {
  let wait = 20 + r() * 20, left = 0, wet = 0, white = 0, bits: Bit[] = [];
  const flakes = Array.from({ length: 130 }, () => ({ u: r(), v: r(), z: 0.5 + r() * 0.9, p: r() * TAU, x: 0 }));
  const start = (): Bit => ({ u: r(), v: r(), p: r() * TAU, s: 0.7 + r() * 0.55, x: 0, y: 0, on: false });
  return {
    /** Sets how hard it rains and snows in this frame. */
    step(c: Ctx) {
      if (c.still) { c.rain = c.snow = 0; return; }
      if (left > 0) left -= c.dt; else if ((wait -= c.dt) < 0) { left = 40 + r() * 30; wait = 30 + r() * 40; }
      const want = world.now ? world.now.rain : season() === "rains" && left > 0 ? 0.85 : 0, go = (from: number, to: number) => from + clamp(to - from, -c.dt / 5, c.dt / 5);
      wet = go(wet, want); white = go(white, world.now?.snow ?? 0); c.rain = ease(wet); c.snow = ease(white);
    },
    front(c: Ctx) {
      if (c.still) return;
      const { g, t, dt, part: p } = c, a = c.rain ?? 0, snow = c.snow ?? 0, n = c.wide ? 1 : 0.5, tone = shadeOf(p);
      if (a > 0.01 && !OWN.includes(id)) {
        if (id === "reef") splash(c, a * 0.5, c.T + 2, c.T + 30, 22 * n, "#ffffff", 0.16); // rings on the surface, seen from below
        else { gloom(c, a * (p === "day" || p === "morning" ? 1.5 : 0.85), p === "night" ? "#141a40" : p === "evening" ? "#4a3a62" : "#5f6f92", 230); rain(c, a * 0.62, p === "night" ? "#b9c6ee" : "#eef5ff", Math.round(150 * n)); splash(c, a * 0.75, 328, 378, Math.round(26 * n), "#ffffff", 0.24); }
      }
      if (snow > 0.01 && id !== "reef" && id !== "village") {
        g.fillStyle = "#fff"; for (const f of flakes.slice(0, Math.round(130 * n))) { f.x += (8 + blow(at(c, f.u), t) * 60) * f.z * dt; const y = c.T - 6 + ((f.v * 400 + t * 30 * f.z) % (386 - c.T)), x = c.L + ((((f.u * c.w + f.x + Math.sin(t * 0.9 + f.p) * 7) % c.w) + c.w) % c.w); g.globalAlpha = snow * 0.9; dot(g, x, y, 1.5 * f.z); } g.globalAlpha = 1;
      }
      const s = season(), many = TREES[id] ?? 0; if (!many || (s !== "spring" && s !== "autumn") || (id === "fuji" && s === "spring")) return;
      const count = Math.round((c.wide ? 30 : 13) * many); while (bits.length < count) bits.push(start());
      for (const b of bits) { // each one falls, and a gust carries all of them along
        if (!b.on) { b.on = true; b.x = at(c, b.u * 1.2 - 0.2); b.y = 130 + b.v * 240; }
        const w = blow(b.x, t); b.x += (9 + Math.max(0, w) * 95 + Math.sin(t * 0.9 + b.p) * 12) * dt; b.y += (s === "spring" ? 15 : 21) * b.s * (1 - clamp(w) * 0.6) * dt;
        if (b.y > 376 || b.x > c.R + 20) Object.assign(b, { x: at(c, r() * 1.2 - 0.2), y: 128 + r() * 30 });
        if (b.y < c.low + 6 && (!c.wide || b.x < at(c, 0.5))) continue; // never over your name
        g.save(); g.globalAlpha = clamp((b.y - 128) / 22) * clamp((376 - b.y) / 16) * 0.95; g.translate(b.x, b.y); g.rotate(Math.sin(t * 1.5 + b.p) * 1.1 + b.p + w); g.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(t * 1.9 + b.p)));
        const i = Math.floor(b.p * 3); if (s === "spring") petal(g, b.s, tone(PETAL[i % 3])); else leaf(g, b.s * 0.9, tone(LEAF[i % 5])); g.restore();
      }
    },
  };
}
const shadeOf = (p: Part) => (x: string) => (p === "night" ? mix(x, "#1f2a5a", 0.38) : p === "evening" ? mix(x, "#7a3f6a", 0.18) : x);

/** Clips to the lit part of tonight's moon. The left side is lit when it is waning, or growing and seen from the south. */
function lune(g: G, x: number, y: number, r: number, lit: number, right: boolean) {
  const k = clamp(lit), e = right ? 1 : -1; g.beginPath();
  for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + (i / 24) * Math.PI; g.lineTo(x + e * Math.cos(a) * r, y + Math.sin(a) * r); }
  for (let i = 24; i >= 0; i--) { const a = -Math.PI / 2 + (i / 24) * Math.PI; g.lineTo(x + e * Math.cos(a) * r * (1 - 2 * k), y + Math.sin(a) * r); }
  g.closePath();
}
/** Draws a full moon so that only tonight's part of it shines. The rest stays as a dim disc. */
export function phased(g: G, x: number, y: number, r: number, draw: () => void, dim = "#39436e") {
  const m = tonight(), right = m.grows === (world.place ? world.place.lat >= 0 : true);
  if (m.lit > 0.985) return draw();
  g.fillStyle = fade(dim, 0.55); dot(g, x, y, r);
  g.save(); g.translate(x, y); g.rotate(right ? 0.38 : -0.38); g.translate(-x, -y);
  for (const [d, a] of [[0.045, 0.35], [0.02, 0.55], [0, 1]]) { g.save(); g.globalAlpha *= a; lune(g, x, y, r * 1.01, Math.max(0.012, m.lit + d * (m.lit > 0.02 ? 1 : 0)), right); g.clip(); draw(); g.restore(); }
  g.restore();
}
/** How brightly the moon lights the night: a new moon still leaves a little. */
export const moonlight = () => 0.3 + 0.7 * tonight().lit;
/** The same shape as a CSS path, for moons that are not painted on a canvas. `r` is the radius in pixels. */
export function moonPath(r: number) {
  const m = tonight(), right = m.grows === (world.place ? world.place.lat >= 0 : true), k = 1 - 2 * Math.max(0.015, m.lit), far = right ? 1 : 0;
  return `M${r} 0A${r} ${r} 0 0 ${far} ${r} ${2 * r}A${(Math.abs(k) * r).toFixed(2)} ${r} 0 0 ${k > 0 ? 1 - far : far} ${r} 0Z`;
}
