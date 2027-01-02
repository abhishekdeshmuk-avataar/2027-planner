import { glitter, pebbles, ripples } from "./detail";
import { rnd } from "../art";
import { at, clamp, dot, down, fade, glow, H, lerp, mix, oval, TAU, type Ctx, type G, type Scene } from "./kit";
import { wet as weather, wind, world } from "../weather";
import { moonlight, phased } from "./air";
import { skyGraces } from "./graces-a";
import { onShore, starfish, turtle } from "./shore";
import { shoreTales } from "./tales-a";

const SKY = { morning: ["#1b2a5c", "#40508f", "#8a76a8", "#e2a59a"], day: ["#0d1a45", "#1c3470", "#2f5890", "#5f8fae"], evening: ["#1c1748", "#3e2d72", "#7d4a86", "#d0776f"], night: ["#070d28", "#101d4c", "#1c3568", "#2b5a78"] };
const SEA = { morning: ["#a88aa8", "#5a6299", "#39457c"], day: ["#4f83a8", "#2c5a8c", "#1c3f70"], evening: ["#a5637f", "#533f7c", "#2f2c60"], night: ["#2a5a7c", "#173a66", "#0f2850"] };
const SAND = { morning: ["#c9a9ac", "#75668c"], day: ["#a19fae", "#5c6387"], evening: ["#a87c92", "#56456f"], night: ["#6a6c8e", "#33385f"] };
const LEAF = { morning: "#2c4560", day: "#17405a", evening: "#2a2850", night: "#0d2540" };
const EDGE = 270; // where the sea meets the sky
/** Where the sea meets the sand. */
const beach = (c: Ctx, x: number) => { const u = (x - c.L) / c.w; return 333 + 11 * Math.sin(u * Math.PI) + 2.5 * Math.sin(u * 11 + 1); };

/** A palm, `h` tall, that leans and moves in the wind. */
function palm(g: G, x: number, y: number, h: number, lean: number, t: number, leaf: string, moonlit: string) {
  const w = wind(x, t), X = x + lean * h + w * h * 0.05, Y = y - h, mx = x + lean * h * 0.18, my = y - h * 0.55, on = (f: number) => [(1 - f) ** 2 * x + 2 * f * (1 - f) * mx + f * f * X, (1 - f) ** 2 * y + 2 * f * (1 - f) * my + f * f * Y];
  const trunk = mix(leaf, "#4a3540", 0.45); g.lineCap = "round"; g.fillStyle = trunk; g.beginPath(); for (let i = 0; i <= 12; i++) { const [a, b] = on(i / 12); g.lineTo(a - h * (0.034 - 0.017 * (i / 12)), b); } for (let i = 12; i >= 0; i--) { const [a, b] = on(i / 12); g.lineTo(a + h * (0.034 - 0.017 * (i / 12)), b); } g.fill();
  g.strokeStyle = fade(moonlit, 0.28); g.lineWidth = 0.8; g.beginPath(); for (let i = 1; i < 15; i++) { const [a, b] = on(i / 15), k = h * (0.032 - 0.017 * (i / 15)); g.moveTo(a - k, b); g.quadraticCurveTo(a, b + 1.6, a + k, b); } g.stroke();
  for (const front of [0, 1]) for (let i = front; i < 8; i += 2) { // long leaves that arch and hang
    const q = -Math.PI * (-0.06 + (i / 7) * 1.12) + w * 0.12 + Math.sin(t * 1.3 + i * 1.7) * 0.025, len = h * (0.56 + 0.08 * Math.sin(i * 2.3 + lean * 9)), dx = Math.cos(q), dy = Math.sin(q), ex = X + dx * len, ey = Y + dy * len * 0.78 + len * (0.1 + 0.34 * Math.abs(dx)), cx = X + dx * len * 0.5, cy = Y + dy * len * 0.8 - len * 0.17, P = (f: number) => [(1 - f) ** 2 * X + 2 * f * (1 - f) * cx + f * f * ex, (1 - f) ** 2 * Y + 2 * f * (1 - f) * cy + f * f * ey];
    g.strokeStyle = front ? mix(leaf, moonlit, 0.2) : leaf; g.lineWidth = h * 0.014; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke();
    g.lineWidth = h * 0.0105; g.beginPath(); for (let j = 1; j <= 19; j++) { const f = j / 19, [a, b] = P(f), [a2, b2] = P(Math.min(1, f + 0.03)), l = Math.hypot(a2 - a, b2 - b) || 1, tx = f < 1 ? (a2 - a) / l : dx * 0.6, ty = f < 1 ? (b2 - b) / l : 0.8, k = len * 0.2 * Math.sin(Math.PI * (0.1 + f * 0.8)) ** 0.8; for (const e of [-1, 1]) { g.moveTo(a, b); g.quadraticCurveTo(a + (tx * 0.6 - ty * e * 0.6) * k * 0.6, b + (ty * 0.6 + tx * e * 0.6) * k * 0.6, a + (tx * 0.75 - ty * e * 0.45) * k, b + (ty * 0.75 + tx * e * 0.45) * k + k * 0.4); } } g.stroke();
  }
  g.fillStyle = trunk; for (const [a, b] of [[-0.028, 0.03], [0.03, 0.035], [0.002, 0.05]]) dot(g, X + a * h, Y + b * h, h * 0.026);
}

/** Where the moon stands: beside your name when there is room, below it when there is not. */
const moon = (c: Ctx) => (c.wide ? [at(c, 0.63), c.T + (H - c.T) * 0.2] : [at(c, 0.84), Math.max(c.low + 22, c.T + 60)]);
/** One star per habit, strung out over the sea. */
const place = (c: Ctx, i: number, n: number) => {
  const a = c.wide ? 0.44 : 0.1, b = c.wide ? 0.86 : 0.9, y = c.wide ? Math.max(176, c.T + 60) : Math.max(c.low + 66, 190);
  return [at(c, n < 2 ? 0.7 : a + ((b - a) * i) / (n - 1)), y + [16, -16, 8, -24, 20, -6, 12, -18][i % 8]];
};

/** A humpback, nose to the right, about 92 long, its middle on 0,0. `flap` moves the long fins. */
export function whale(g: G, flap: number, top: string, low: string, pale: string, lit: string, tail = 0) {
  const fin = (x: number, y: number, a: number, l: number, c: string) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(-4, 0); g.bezierCurveTo(-9, l * 0.4, -12, l * 0.8, -9, l); g.bezierCurveTo(-1, l * 0.85, 5, l * 0.4, 5, 0); g.fill(); g.restore(); };
  fin(15, 6, -0.5 - flap * 0.5, 27, low);
  g.save(); g.translate(-36, 1); g.rotate(tail * 0.22); g.scale(1, 1 - Math.abs(tail) * 0.3); g.translate(36, -1); g.fillStyle = top; g.beginPath(); g.moveTo(-36, -2); g.bezierCurveTo(-48, -5, -52, -13, -59, -15); g.bezierCurveTo(-59, -7, -55, -2, -49, 0); g.bezierCurveTo(-55, 3, -58, 8, -57, 15); g.bezierCurveTo(-50, 12, -45, 5, -36, 4); g.fill(); g.restore(); // the tail
  const v = g.createLinearGradient(0, -15, 0, 14); v.addColorStop(0, lit); v.addColorStop(0.3, top); v.addColorStop(1, low); g.fillStyle = v; g.beginPath(); g.moveTo(-42, 1); g.bezierCurveTo(-26, -9, -12, -15, 10, -15); g.bezierCurveTo(28, -15, 42, -8, 46, 0); g.bezierCurveTo(45, 9, 30, 15, 12, 14); g.bezierCurveTo(-10, 13, -26, 7, -42, 1); g.fill();
  g.beginPath(); g.moveTo(-17, -11); g.quadraticCurveTo(-20, -18, -25, -18); g.quadraticCurveTo(-25, -12, -27, -8); g.fill();
  const belly = new Path2D("M45 2C44 9 30 15 12 14 2 13.700-6 12-13 9.500 4 9 12 3 24 3Q36 3.500 45 2z"); g.fillStyle = pale; g.fill(belly); g.save(); g.clip(belly); g.strokeStyle = fade(low, 0.5); g.lineWidth = 0.8; g.beginPath(); for (let i = 0; i < 5; i++) { g.moveTo(46, 3 + i * 1.1); g.quadraticCurveTo(22, 4 + i * 2.6, -8, 8 + i * 1.8); } g.stroke(); g.restore();
  g.strokeStyle = fade(low, 0.9); g.lineWidth = 0.9; g.beginPath(); g.moveTo(45, 1.5); g.quadraticCurveTo(34, 3, 25, 1); g.stroke(); g.fillStyle = "#0b1430"; dot(g, 23, -1.5, 1.3); g.fillStyle = "#fff"; dot(g, 23.400, -2, 0.45); g.fillStyle = fade(pale, 0.55); for (const [x, y] of [[41, -5], [37, -8], [33, -10], [38, -4]]) dot(g, x, y, 0.8);
  fin(9, 9, 0.35 + flap * 0.7, 30, top);
}
function seal(g: G, t: number, top: string, low: string, lit: string) { // about 34 long
  const k = Math.sin(t * 9) * 0.2; g.fillStyle = low; g.beginPath(); g.moveTo(-15, 1); g.quadraticCurveTo(-21, -5 + k * 6, -25, -4 + k * 8); g.quadraticCurveTo(-22, 0, -25, 4 + k * 8); g.quadraticCurveTo(-20, 5, -15, 2); g.fill();
  const v = g.createLinearGradient(0, -7, 0, 7); v.addColorStop(0, lit); v.addColorStop(0.4, top); v.addColorStop(1, low); g.fillStyle = v; g.beginPath(); g.moveTo(-17, 1); g.bezierCurveTo(-8, -6, 2, -8, 9, -6); g.bezierCurveTo(13, -10, 20, -8, 20.500, -3.500); g.quadraticCurveTo(20, 0, 15, 1); g.bezierCurveTo(8, 7, -6, 6, -17, 1); g.fill();
  g.fillStyle = low; g.beginPath(); g.moveTo(6, 3); g.quadraticCurveTo(3, 10, -4, 12 + k * 5); g.quadraticCurveTo(-3, 6, 1, 3); g.fill(); g.fillStyle = "#0b1430"; dot(g, 15.5, -5.2, 1); dot(g, 20.300, -3.800, 0.8); g.fillStyle = "#fff"; dot(g, 15.800, -5.600, 0.35); g.strokeStyle = fade(lit, 0.9); g.lineWidth = 0.4; g.beginPath(); g.moveTo(18, -2.500); g.lineTo(23, -0.5); g.moveTo(18, -2); g.lineTo(21.5, 1.5); g.stroke();
}
type Leap = { kind: "whale" | "seal"; x: number; y: number; dir: number; k: number; age: number; life: number; wet: number };

type Shot = { x: number; y: number; vx: number; vy: number; age: number; life: number; tail: number };

export function sky(): Scene {
  const r = rnd(41), stars = Array.from({ length: 90 }, () => ({ u: r(), v: r() ** 1.3, r: 0.5 + r() * 1.1, p: r() * TAU, s: 0.6 + r() * 2 })), mist = [0, 1, 2, 3, 4].map((i) => ({ u: r(), y: 262 + i * 5, w: 130 + r() * 150 }));
  const shore = onShore(beach), tale = shoreTales(beach, { edge: EDGE, turtle }), grace = skyGraces({ beach, moon, edge: EDGE, turtle });
  let ribbon: HTMLCanvasElement | null = null, next = 62, meteor: Shot = { x: 0, y: 0, vx: 0, vy: 0, age: 9, life: 1.1, tail: 0.3 }, shots: Shot[] = [];
  let leaps: Leap[] = [], spray: { x: number; y: number; vx: number; vy: number; age: number; r: number; sea: number }[] = [], rings: { x: number; y: number; age: number; k: number }[] = [], whaleAt = 64 + Math.random() * 8, sealAt = 62 + Math.random() * 6, rainAt = 85 + Math.random() * 60, rainTo = 0, wet = 0;
  const drops = Array.from({ length: 130 }, () => [r(), r(), 0.7 + r() * 0.6]);
  const splash = (x: number, y: number, k: number) => { rings.push({ x, y, age: 0, k }); for (let i = 0; i < 46 * k && spray.length < 260; i++) spray.push({ x: x + (Math.random() - 0.5) * 34 * k, y, vx: (Math.random() - 0.5) * 95 * k, vy: -(20 + Math.random() * 100) * Math.sqrt(k), age: 0, r: 0.6 + Math.random() * 1.5 * k, sea: y + 3 }); };
  /** Whales and seals, now and then, at a place you cannot guess. */
  const animals = (c: Ctx) => {
    const { g, t, dt } = c, big = c.wide ? 1 : 0.72, W = SEA[c.part], top = mix("#4a6796", W[1], 0.25), low = mix("#22345f", W[2], 0.35), pale = mix("#e6edf8", W[0], 0.22), lit = mix("#9db9e4", W[0], 0.2);
    if (!c.still && !grace.now(0) && !grace.now(1) && !tale.now(3) && !tale.now(5)) {
      if (t > whaleAt) { whaleAt = t + 16 + Math.random() * 22; leaps.push({ kind: "whale", x: at(c, 0.27 + Math.random() * 0.44), y: 298 + Math.random() * 6, dir: Math.random() < 0.5 ? 1 : -1, k: big * (0.9 + Math.random() * 0.25), age: 0, life: 2.9, wet: 0 }); }
      if (t > sealAt) { sealAt = t + 8 + Math.random() * 13; const n = 1 + Math.floor(Math.random() * 3), dir = Math.random() < 0.5 ? 1 : -1, x = at(c, 0.26 + Math.random() * 0.46), y = 306 + Math.random() * 10; for (let i = 0; i < n; i++) leaps.push({ kind: "seal", x: x - dir * i * 24 * big, y: y + (i % 2) * 5, dir, k: big * (0.85 + Math.random() * 0.25), age: -i * 0.34, life: 1.25, wet: 0 }); }
    }
    for (const q of rings) { q.age += dt; const f = q.age / 2.2; g.strokeStyle = `rgba(232,242,255,${0.55 * (1 - f)})`; g.lineWidth = 1.5; for (const e of [1, 0.6]) { g.beginPath(); g.ellipse(q.x, q.y + 2, (12 + f * 62) * q.k * e, (2.4 + f * 9) * q.k * e, 0, 0, TAU); g.stroke(); } } rings = rings.filter((q) => q.age < 2.2);
    for (const a of leaps) {
      a.age += dt; if (a.age < 0) continue; const f = clamp(a.age / a.life), w = a.kind === "whale", arc = Math.sin(f * Math.PI), X = a.x + a.dir * (f - 0.5) * (w ? 92 : 62) * a.k, Y = a.y + (w ? 50 - 90 * arc : 14 - 42 * arc) * a.k, turn = (w ? -1 : -0.85) + f * (w ? 1.75 : 1.7), side = (w ? 26 : 22) * a.k;
      if (a.wet === 0 && f > (w ? 0.13 : 0.1)) { a.wet = 1; splash(a.x - a.dir * side, a.y, (w ? 0.8 : 0.3) * a.k); } if (a.wet === 1 && f > (w ? 0.82 : 0.84)) { a.wet = 2; splash(a.x + a.dir * side, a.y, (w ? 1.35 : 0.42) * a.k); }
      g.save(); g.beginPath(); g.rect(c.L, 0, c.w, a.y + 1); g.clip(); g.translate(X, Y); g.scale(a.dir * a.k, a.k); g.rotate(turn); if (w) whale(g, Math.sin(a.age * 3.4), top, low, pale, lit); else seal(g, a.age, mix(top, "#6a6f8c", 0.5), low, lit); g.restore();
      const out = clamp(arc * 2.2 - 0.5) * clamp(arc * 3); g.fillStyle = fade(low, 0.3 * out); oval(g, X, a.y + 5 * a.k, (w ? 34 : 13) * a.k, (w ? 4.5 : 1.8) * a.k); g.fillStyle = `rgba(236,244,255,${0.6 * out})`; for (let i = 0; i < 5; i++) oval(g, X + (i - 2) * (w ? 10 : 4) * a.k, a.y + 1 + Math.sin(t * 9 + i * 2), (w ? 8 : 3.2) * a.k, (w ? 1.9 : 0.9) * a.k);
    }
    leaps = leaps.filter((a) => a.age < a.life);
    g.fillStyle = "#eef5ff"; for (const d of spray) { d.age += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 150 * dt; g.globalAlpha = clamp((1.7 - d.age) * 1.6) * 0.9; dot(g, d.x, d.y, d.r); } g.globalAlpha = 1; spray = spray.filter((d) => d.age < 1.7 && (d.vy < 0 || d.y < d.sea));
  };
  /** A shower that passes over: it gathers, falls for a while and clears. */
  const shower = (c: Ctx) => {
    const { g, t, dt } = c; if (c.still) return; if (t > rainAt) { rainTo = t + 18 + Math.random() * 14; rainAt = rainTo + 50 + Math.random() * 90; }
    wet = clamp(wet + ((world.now ? 0 : t < rainTo) ? 1 : -1) * dt / 4); wet = Math.max(wet, c.rain ?? 0); if (wet < 0.01) return; weather.at = performance.now();
    g.strokeStyle = `rgba(232,242,255,${0.5 * wet})`; g.lineWidth = 0.8; for (let i = 0; i < 20; i++) { const s = t * 1.1 + i * 0.37, f = s % 1, j = Math.floor(s), q = Math.abs(Math.sin(i * 91.7 + j * 47.3) * 437.6) % 1, x = at(c, Math.abs(Math.sin(i * 12.9 + j * 78.2) * 437.5) % 1), y = EDGE + 6 + q * 54, k = (y - EDGE) / 60; g.globalAlpha = 1 - f; g.beginPath(); g.ellipse(x, y, (2 + f * 9) * (0.4 + k), (0.6 + f * 2.2) * (0.4 + k), 0, 0, TAU); g.stroke(); } g.globalAlpha = 1;
    g.strokeStyle = `rgba(214,228,250,${0.5 * wet})`; g.lineWidth = 0.9; g.lineCap = "round"; g.beginPath(); for (const [u, v, k] of drops) { const y = c.T - 20 + ((v * 400 + t * 360 * k) % (H - c.T + 40)), x = at(c, u) - (y - 190) * 0.13; g.moveTo(x, y); g.lineTo(x - 2 * k, y + 14 * k); } g.stroke();
  };
  const clouds = (c: Ctx) => { if (wet < 0.01) return; const { g, t } = c; g.fillStyle = down(g, c.T, EDGE, [`rgba(20,28,62,${0.62 * wet})`, `rgba(38,52,92,${0.3 * wet})`]); g.fillRect(c.L, c.T, c.w, EDGE - c.T); for (let i = 0; i < 9; i++) glow2(c, at(c, ((i * 0.618 + t * 0.006) % 1.3) - 0.15), c.T + 12 + ((i * 29) % 46), 170, 34, "#8d9cc4", 0.5 * wet); };
  const strip = () => { // one column of northern light, stretched across the sky
    ribbon = document.createElement("canvas"); ribbon.width = 3; ribbon.height = 128;
    const q = ribbon.getContext("2d")!;
    [["#59f2b0", "#6a8cff"], ["#58d8f0", "#b57bff"], ["#8df5a6", "#f58ad0"]].forEach(([a, b], i) => { const v = q.createLinearGradient(0, 128, 0, 0); v.addColorStop(0, fade(a, 0)); v.addColorStop(0.1, fade(a, 0.85)); v.addColorStop(0.34, fade(mix(a, b, 0.45), 0.42)); v.addColorStop(1, fade(b, 0)); q.fillStyle = v; q.fillRect(i, 0, 1, 128); });
  };
  return {
    tap(c, x, y) { // one shooting star, brightest as it passes the place you clicked
      const life = 1.3, vx = -(330 + Math.random() * 70), vy = 115 + Math.random() * 40, Y = Math.min(y, 222);
      if (shots.length < 5) shots.push({ x: x - (vx * life) / 2, y: Y - (vy * life) / 2, vx, vy, age: 0, life, tail: 0.34 });
    },
    back(c) {
      const g = c.g, p = c.part, q = rnd(9), W = SEA[p], S = SAND[p];
      g.fillStyle = down(g, c.T, EDGE, SKY[p]); g.fillRect(c.L, 0, c.w, H);
      g.save(); g.translate(at(c, 0.62), c.T + (H - c.T) * 0.3); g.rotate(-0.42); // the Milky Way
      for (let i = 0; i < 34; i++) glow(g, (q() - 0.5) * 900, (q() + q() - 1) * 34, 34 + q() * 52, ["#8fa4f0", "#c79be0", "#f0b7c0", "#7fc4e8"][i % 4], p === "night" ? 0.13 : 0.08);
      for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + q() * 0.6})`; dot(g, (q() - 0.5) * 900, (q() + q() + q() - 1.5) * 46, 0.25 + q() * 0.5); }
      g.restore();
      for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + q() * 0.55})`; dot(g, at(c, q()), c.T + (EDGE - 8 - c.T) * q(), 0.35 + q() * 0.6); }
      const [mx, my] = moon(c), R = 19;
      const shine = moonlight(); glow(g, mx, my, 120, "#cfdcff", 0.4 * shine); glow(g, mx, my, 52, "#fff6de", 0.7 * shine);
      const v = g.createRadialGradient(mx - 6, my - 7, 2, mx, my, R * 1.15); v.addColorStop(0, "#fffdf3"); v.addColorStop(0.7, "#f3ead2"); v.addColorStop(1, "#cfc6bd");
      phased(g, mx, my, R, () => { g.fillStyle = v; dot(g, mx, my, R);
      g.fillStyle = "rgba(170,160,160,.28)"; [[-6, -3, 4], [5, 5, 5], [6, -8, 2.6], [-3, 9, 2.4]].forEach(([x, y, k]) => dot(g, mx + x, my + y, k)); });
      // the open sea, a little brighter where it meets the sky
      g.fillStyle = down(g, EDGE, 345, W); g.fillRect(c.L, EDGE, c.w, H - EDGE);
      g.save(); g.beginPath(); g.rect(c.L, EDGE, c.w, H); g.clip(); glow(g, mx, EDGE + 14, 150, "#dfe6ff", 0.2); g.restore(); g.fillStyle = "rgba(225,238,255,.22)"; g.fillRect(c.L, EDGE - 0.4, c.w, 0.9);
      for (let i = 0; i < 130; i++) { const f = q() ** 1.3; g.fillStyle = fade(i % 3 ? W[0] : W[2], 0.35); oval(g, at(c, q()), EDGE + 3 + f * 62, (4 + q() * 14) * (0.5 + f), 0.4 + f * 0.8); }
      glitter(c, EDGE + 2, 334, 260, "#dfeaff", W[2], 93, 0.24);
      // the sand
      g.fillStyle = down(g, 332, H, S); g.beginPath(); g.moveTo(c.L, H); for (let x = c.L; x <= c.R + 6; x += 6) g.lineTo(x, beach(c, x)); g.lineTo(c.R, H); g.fill();
      for (let i = 0; i < 44; i++) { g.fillStyle = fade(i % 2 ? mix(S[0], "#ffffff", 0.2) : S[1], 0.28); const x = at(c, q()); oval(g, x, beach(c, x) + 12 + q() * 34, 14 + q() * 34, 0.8 + q() * 1.6); }
      ripples(c, (x) => beach(c, x) + 6, H, 5, mix(S[0], "#ffffff", 0.35), mix(S[1], "#10142e", 0.35), 91, 0.3); pebbles(c, (x) => beach(c, x) + 6, H, 46, [mix(S[0], "#ffffff", 0.25), S[0], mix(S[1], "#e8b0a0", 0.35)], "#10142e", 92, 0.6);
      for (let i = 0; i < 420; i++) { const x = at(c, q()); g.fillStyle = i % 2 ? "rgba(255,255,255,.2)" : "rgba(20,20,50,.2)"; dot(g, x, beach(c, x) + 9 + q() * 40, 0.3 + q() * 0.5); }
      for (const [u, y, k] of [[0.3, 366, 1], [0.47, 372, 0.8], [0.62, 365, 0.9]]) { const x = at(c, u); g.fillStyle = "rgba(20,20,50,.25)"; oval(g, x + 1, y + 1.6, 4.4 * k, 1.4 * k); g.fillStyle = mix(S[0], "#fff1e6", 0.55); g.beginPath(); g.moveTo(x, y + 2 * k); for (let i = 0; i <= 6; i++) { const a = Math.PI * (1.08 + 0.84 * (i / 6)); g.lineTo(x + Math.cos(a) * 4.6 * k, y + 1 + Math.sin(a) * 4.2 * k); } g.fill(); g.strokeStyle = fade(S[1], 0.6); g.lineWidth = 0.4; g.beginPath(); for (const a of [-0.5, -0.17, 0.17, 0.5]) { g.moveTo(x, y + 2 * k); g.lineTo(x + Math.sin(a * 1.5) * 4 * k, y - 2.4 * k); } g.stroke(); } // shells
      for (const [u, y, k, a, x] of [[0.483, 367, 0.95, 0.3, "#ee8a5f"], [0.125, 371, 0.85, 1.1, "#e27a8c"]] as [number, number, number, number, string][]) starfish(g, at(c, u), y, k, a, mix(x, S[1], 0.2), "rgba(255,240,225,.75)");
    },
    live(c) {
      const { g, t, dt } = c, night = c.part === "night" ? 1 : c.part === "evening" ? 0.65 : 0.42;
      if (!ribbon) strip();
      g.save(); g.beginPath(); g.rect(c.L, 0, c.w, EDGE); g.clip(); g.globalCompositeOperation = "lighter";
      const px = g.getTransform().a, step = Math.max(1, Math.round(4 * px)) / px; // whole pixels, so the columns meet without a seam
      for (let b = 0; b < 3; b++) for (let x = c.L; x < c.R; x += step) {
        const u = (x - c.L) / 1000, y = Math.max(224, c.wide ? 0 : c.low + 90) - b * 20 + Math.sin(u * 5.2 + t * 0.17 + b * 2) * 26 + Math.sin(u * 12 - t * 0.26 + b) * 9, h = 74 + 34 * Math.sin(u * 8 + t * 0.4 + b * 3) + 14 * Math.sin(u * 47 + t * 1.3);
        const a = 0.5 + 0.5 * Math.sin(u * 6 - t * 0.22 + b * 2.4), rays = 0.8 + 0.2 * Math.sin(u * 70 + t * 0.9 + b);
        g.globalAlpha = clamp(a * rays * 0.5 * night * clamp(u * 3 + 0.25)); g.drawImage(ribbon!, b, 0, 1, 128, x, y - h, step, h);
      }
      g.restore();
      g.fillStyle = "#fff";
      for (const s of stars) { const a = 0.35 + 0.65 * Math.sin(t * s.s + s.p) ** 2, x = at(c, s.u) + (c.mouse.push > 0.02 ? (500 - c.mouse.x) * 0.006 * s.r * c.mouse.push : 0), y = c.T + (240 - c.T) * s.v; g.globalAlpha = a; dot(g, x, y, s.r); if (s.r > 1.4) { g.globalAlpha = a * 0.4; g.fillRect(x - s.r * 4, y - 0.2, s.r * 8, 0.4); g.fillRect(x - 0.2, y - s.r * 4, 0.4, s.r * 8); } }
      g.globalAlpha = 1;
      // a shooting star every few seconds
      if (t > next) { next = t + 5 + Math.random() * 7; meteor = { x: at(c, 0.45 + Math.random() * 0.5), y: c.T + 10 + Math.random() * 50, vx: -(210 + Math.random() * 120), vy: 90 + Math.random() * 50, age: 0, life: 1.1, tail: 0.3 }; }
      for (const m of [meteor, ...shots]) {
        if (m.age >= m.life) continue;
        m.age += dt; m.x += m.vx * dt; m.y += m.vy * dt;
        const a = Math.sin(clamp(m.age / m.life) * Math.PI), X = m.x - m.vx * m.tail, Y = m.y - m.vy * m.tail, v = g.createLinearGradient(m.x, m.y, X, Y);
        v.addColorStop(0, `rgba(255,255,255,${a})`); v.addColorStop(1, "rgba(160,190,255,0)"); g.strokeStyle = v; g.lineWidth = 1.6; g.lineCap = "round"; g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(X, Y); g.stroke(); glow(g, m.x, m.y, 9, "#ffffff", a);
      }
      shots = shots.filter((m) => m.age < m.life);
      clouds(c);
      // your constellation: each habit you finish lights its star, and neighbours join up
      const n = c.items.length, spots = c.items.map((_, i) => place(c, i, n));
      c.spots = spots.map(([x, y]) => ({ x, y, r: 17 }));
      g.lineCap = "round";
      for (let i = 1; i < n; i++) {
        const [x, y] = spots[i - 1], [X, Y] = spots[i], a = Math.min(c.items[i - 1].a, c.items[i].a);
        g.setLineDash([1, 5]); g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); g.setLineDash([]);
        if (a > 0.02) { g.strokeStyle = `rgba(226,234,255,${0.85 * a})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (X - x) * a, y + (Y - y) * a); g.stroke(); const f = (t * 0.35 + i * 0.2) % 1; glow(g, x + (X - x) * f, y + (Y - y) * f, 5, "#ffffff", a > 0.9 ? 0.8 * Math.sin(f * Math.PI) : 0); }
      }
      c.items.forEach((h, i) => {
        const [x, y] = spots[i], a = h.a, pulse = 1 + 0.08 * Math.sin(t * 2 + i), s = (4 + a * 7.5) * pulse * (n > 9 ? 0.8 : 1);
        if (a > 0.02) { glow(g, x, y, 34 * a, h.l, 0.85); glow(g, x, y, 16 * a, "#ffffff", 0.7); }
        g.fillStyle = a > 0.5 ? mix(h.l, "#ffffff", 0.65) : "rgba(255,255,255,.5)";
        g.save(); g.translate(x, y); g.rotate(a * 0.2 * Math.sin(t * 0.6 + i)); g.beginPath(); for (let j = 0; j < 8; j++) { const k = j % 2 ? s * 0.27 : s, q = (j / 8) * TAU - TAU / 4; g.lineTo(Math.cos(q) * k, Math.sin(q) * k); } g.closePath(); g.fill(); g.restore();
      });
      // light on the water, mist over it
      const [mx] = moon(c);
      for (let i = 0; i < 23; i++) { const y = EDGE + 2 + i * 2.8, w = (4 + i * 1.3) * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 1.9) ** 2); if (y > beach(c, mx) - 1) break; g.fillStyle = `rgba(255,246,222,${0.42 - i * 0.012})`; oval(g, mx + Math.sin(t * 1.1 + i * 1.3) * (1.5 + i * 0.4), y, w, 0.5 + i * 0.02); }
      // swells roll in, break, run up the sand and slide back
      for (let k = 0; k < 5; k++) for (let i = 0; i < 7; i++) { // each crest is a soft sliver, thickest in the middle
        const f = (t * 0.045 + k / 5 + ((i * 0.618) % 1) * 0.14) % 1, x = at(c, ((i + 0.5) / 7 + k * 0.23 + Math.sin(i * 5 + k * 3) * 0.06) % 1), w = (26 + ((i * 29 + k * 17) % 44)) * (0.45 + f * 0.9), y = lerp(EDGE + 6, beach(c, x) - 3, f ** 1.4), d = 1 + f * 3.4, a = Math.sin(f * Math.PI) ** 0.6 * (0.16 + 0.42 * f);
        g.fillStyle = `rgba(8,18,50,${a * 0.5})`; g.beginPath(); g.moveTo(x - w, y + 1); g.quadraticCurveTo(x, y - d * 0.6, x + w, y + 1); g.quadraticCurveTo(x, y + d * 2.4, x - w, y + 1); g.fill();
        g.fillStyle = `rgba(222,238,255,${a})`; g.beginPath(); g.moveTo(x - w, y + 1); g.quadraticCurveTo(x - w * 0.2, y - d * 1.5, x + w, y + 1); g.quadraticCurveTo(x - w * 0.1, y - d * 0.35, x - w, y + 1); g.fill();
      }
      animals(c); { const sea = (v: string) => mix(v, "#27346b", c.part === "night" ? 0.26 : 0.14); tale.tell(c, "sea", sea); grace.tell(c, "sea", sea); }
      const W = SEA[c.part];
      for (const o of [0, 1]) {
        const run = 0.5 + 0.5 * Math.sin(t * 0.62 + o * 2.4), edge = (x: number) => beach(c, x) + (o ? 1 : 3) + run * (o ? 5 : 8) + Math.sin(x * 0.021 + o * 2 + t * 0.12) * 2.2 + Math.sin(x * 0.057 + o) * 0.9;
        g.fillStyle = fade(mix(W[1], W[2], 0.5), o ? 0.72 : 0.62); g.beginPath(); g.moveTo(c.L, beach(c, c.L) - 6); for (let x = c.L; x <= c.R + 7; x += 7) g.lineTo(x, edge(x)); for (let x = c.R + 7; x >= c.L - 7; x -= 14) g.lineTo(x, beach(c, x) - 3); g.fill();
        g.strokeStyle = `rgba(225,238,255,${0.16 * (0.5 + 0.5 * run)})`; g.lineWidth = 5; g.beginPath(); for (let x = c.L; x <= c.R + 7; x += 7) g.lineTo(x, edge(x) - 2.4); g.stroke();
        g.strokeStyle = `rgba(240,247,255,${(o ? 0.5 : 0.62) * (0.45 + 0.55 * run)})`; g.lineWidth = o ? 1.2 : 1.7; g.beginPath(); for (let x = c.L; x <= c.R + 7; x += 7) g.lineTo(x, edge(x)); g.stroke();
        g.fillStyle = `rgba(240,247,255,${0.4 * run})`; for (let i = 0; i < 46; i++) { const x = at(c, (i * 0.618 + o * 0.3) % 1); dot(g, x, edge(x) - 1.5 - ((i * 37) % 5), 0.4 + ((i * 13) % 7) * 0.1); }
      }
      for (const m of mist) glow2(c, at(c, ((m.u + t * 0.0035) % 1.3) - 0.15), m.y + 8, m.w, 9);
      const leaf = LEAF[c.part], lit = mix(leaf, "#a9c4ee", 0.55);
      for (const [u, y, h, l] of c.wide ? [[0.03, 368, 122, 0.12], [0.075, 362, 86, 0.3], [0.975, 366, 116, -0.16], [0.925, 360, 78, -0.2]] : [[0.05, 368, 70, 0.2], [0.965, 366, 64, -0.2]]) { g.fillStyle = "rgba(15,18,45,.28)"; oval(g, at(c, u) + 8, y + 1, h * 0.16, 2.4); palm(g, at(c, u), y, h, l, t, leaf, lit); }
      // a tent with a lamp in it, and a small fire
      const x = at(c, c.wide ? 0.79 : 0.7), y = 361, f = 0.8 + 0.14 * Math.sin(t * 7.3) + 0.08 * Math.sin(t * 12.7);
      glow(g, x, y - 10, 58, "#ffb560", 0.42); 
      g.fillStyle = down(g, y - 27, y, ["#ffd58a", "#f2913f"]); g.beginPath(); g.moveTo(x, y - 27); g.lineTo(x + 24, y + 2); g.lineTo(x - 24, y + 2); g.fill();
      g.fillStyle = "#b9572c"; g.beginPath(); g.moveTo(x, y - 27); g.lineTo(x + 38, y - 5); g.lineTo(x + 24, y + 2); g.fill();
      g.fillStyle = "#7a3422"; g.beginPath(); g.moveTo(x - 1, y - 20); g.lineTo(x + 7, y + 2); g.lineTo(x - 8, y + 2); g.fill();
      const fx = x - 48; glow(g, fx, y - 2, 40 * f, "#ff9440", 0.75);
      g.strokeStyle = "#5a3a2e"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(fx - 7, y + 3); g.lineTo(fx + 7, y); g.moveTo(fx + 7, y + 3); g.lineTo(fx - 7, y); g.stroke();
      for (const [w, h, col, o] of [[6, 17, "#ff7a35", 0], [4, 12, "#ffb347", 1], [2.2, 7, "#fff0b0", 2]] as [number, number, string, number][]) { const b = Math.sin(t * 9 + o * 2) * 1.6 + wind(fx, t) * h * 0.55; g.fillStyle = col; g.beginPath(); g.moveTo(fx - w, y); g.quadraticCurveTo(fx - w * 0.9, y - h * 0.5, fx + b, y - h * f * 1.1); g.quadraticCurveTo(fx + w * 0.9, y - h * 0.5, fx + w, y); g.fill(); }
      for (let i = 0; i < 6; i++) { const a = (t * 0.45 + i / 6) % 1; g.fillStyle = `rgba(255,190,110,${1 - a})`; dot(g, fx + Math.sin(t * 2 + i * 3) * 6 * a + wind(fx, t) * 34 * a, y - 14 - a * 46, 0.9); }
      shore(c, tale.now(0) ? "hermit" : tale.now(1) ? "crab" : ""); const dusk = c.part === "night" ? 0.3 : c.part === "evening" ? 0.22 : 0.14; tale.tell(c, "front", (v) => mix(v, "#27346b", dusk)); grace.tell(c, "front", (v) => mix(v, "#27346b", dusk));
      shower(c);
    },
  };
}
const glow2 = (c: Ctx, x: number, y: number, w: number, h: number, color = "#cfe0f5", a = 0.3) => { const g = c.g; g.save(); g.translate(x, y); g.scale(w / h, 1); glow(g, 0, 0, h, color, a); g.restore(); };
