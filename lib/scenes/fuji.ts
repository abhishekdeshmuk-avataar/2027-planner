import { glitter, sward } from "./detail";
import { rnd } from "../art";
import { at, boing, clamp, cloud, dot, down, fade, glow, H, lamp, lerp, mix, moonAt, orb, oval, shade, TAU, wind, type Ctx, type G, type Item, type Part, type Scene } from "./kit";
import { fujiGraces } from "./graces-b";
import { bellAt, bellTower } from "./days-b";
import { fujiTales } from "./tales-b";
import { inFuji } from "./visits";

const SKY: Record<Part, string[]> = { morning: ["#9fb4e4", "#d8c2e2", "#ffc9c4", "#ffe6cc"], day: ["#5fa9ea", "#9accf5", "#d3e9f9", "#f6f3ea"], evening: ["#3d3680", "#94559f", "#f07d86", "#ffc08a"], night: ["#0d1540", "#1c2a72", "#33449a", "#5a62b8"] };
const ROCK: Record<Part, string[]> = { morning: ["#8f9bd2", "#c3b9dc"], day: ["#6d93cc", "#a9c6e6"], evening: ["#8a4f86", "#d98395"], night: ["#3b4ba4", "#4a59b4"] };
const SNOW: Record<Part, string[]> = { morning: ["#fffaf7", "#f3dbe4"], day: ["#ffffff", "#dfeaf8"], evening: ["#ffe9e0", "#f0b3b8"], night: ["#a9b9f5", "#8598e4"] };
const LAKE: Record<Part, string[]> = { morning: ["#f6cfcd", "#b9bfe2", "#7f9fce"], day: ["#b9ddf2", "#74b4e0", "#3f87c2"], evening: ["#f09a92", "#8f5f9f", "#4a4384"], night: ["#4453aa", "#263484", "#141d58"] };
const LAND: Record<Part, string[]> = { morning: ["#a9c79a", "#7fab84", "#5a8f74"], day: ["#a2d283", "#76b86c", "#4c9a60"], evening: ["#8b7d8c", "#646683", "#474e72"], night: ["#3c5a72", "#2c4660", "#1d3049"] };

const shore = (c: Ctx) => (c.wide ? 246 : 252); // where the lake meets the far hills
const mount = (c: Ctx) => { const y = c.wide ? c.T + 40 : c.low + 14; return { x: at(c, c.wide ? 0.565 : 0.5), y, w: c.wide ? 400 : 215, h: shore(c) - y }; };
const spread = (f: number) => 0.064 + 0.936 * f ** 1.4; // half the width of Fuji, from the crater (0) to its foot (1)
const LEFT = 0.4, RIGHT = 0.62; // the lake runs out between the banks
/** The top of the grass, or null over the water. */
const bank = (u: number) => { const v = u < 0.5 ? u / LEFT : (1 - u) / (1 - RIGHT); return v >= 1 ? null : 280 + (u < 0.5 ? 0 : 6) + 58 * v ** 1.7 + 42 * clamp((v - 0.88) / 0.12) ** 2; };
const deck = (u: number) => { const v = (u - (LEFT + RIGHT) / 2) / 0.155; return 331 + 20 * v * v; }; // the bridge
const ROOM = (c: Ctx) => (c.wide ? [[0.035, 0.365], [0.655, 0.845]] : [[0.03, 0.4], [0.62, 0.97]]); // where the trees stand
const house = (c: Ctx) => ({ x: at(c, 0.932), y: 340, k: 1.12 });

type Wood = { limbs: number[][]; buds: { x: number; y: number; r: number; tone: number; o: number }[]; puffs: number[][] };
/** A cherry tree, one unit tall, standing on 0,0. */
function grow(seed: number): Wood {
  const r = rnd(seed), limbs: number[][] = [], buds: Wood["buds"] = [], puffs: number[][] = [];
  const limb = (x: number, y: number, a: number, len: number, w: number, deep: number) => {
    const X = x + Math.sin(a) * len, Y = y - Math.cos(a) * len * 0.86, bend = (r() - 0.5) * len * 0.35; limbs.push([x, y, (x + X) / 2 + bend, (y + Y) / 2, X, Y, w]);
    if (deep > 2) for (let i = 0; i < (deep === 5 ? 6 : 3); i++) { const q = r(); buds.push({ x: lerp(x, X, q) + (r() - 0.5) * 0.09, y: lerp(y, Y, q) + (r() - 0.5) * 0.08, r: 0.011 + r() * 0.012, tone: Math.floor(r() * 3), o: r() }); }
    if (deep === 4) puffs.push([X, Y, 0.075 + r() * 0.04]);
    if (deep === 5) return;
    const n = deep === 0 ? 3 : 2; for (let i = 0; i < n; i++) { const e = n === 3 ? i - 1 : i ? 0.62 : -0.62; limb(X, Y, clamp(a * 0.82 + e * (deep === 0 ? 0.85 : 0.72) + (r() - 0.5) * 0.3, -1.75, 1.75), len * (deep === 0 ? 0.78 : 0.76) * (0.88 + r() * 0.22), w * 0.62, deep + 1); }
  };
  limb(0, 0, (r() - 0.5) * 0.3, 0.27, 0.062, 0);
  return { limbs, buds, puffs };
}
/** `a` 0 is bare wood with buds, 1 is a cloud of blossom in the habit's colours. */
function cherry(g: G, w: Wood, S: number, a: number, bark: string, tones: string[], lean: number) {
  g.save(); g.transform(S, 0, -lean * S, S, 0, 0); g.lineCap = "round"; g.strokeStyle = bark;
  for (const [x, y, mx, my, X, Y, z] of w.limbs) { g.lineWidth = z; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, X, Y); g.stroke(); }
  if (a > 0.05) { g.globalAlpha = 0.5 * a; g.fillStyle = tones[1]; g.beginPath(); for (const [x, y, r] of w.puffs) { const q = r * (0.3 + 0.7 * a); g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU); } g.fill(); g.globalAlpha = 1; }
  for (let k = 0; k < 3; k++) { g.fillStyle = tones[k]; g.beginPath(); for (const b of w.buds) { if (b.tone !== k) continue; const q = b.r * (Math.max(b.o < 0.42 ? 0.62 : 0, clamp(a * 1.7 - b.o * 0.7)) + a * 0.36); if (q <= 0) continue; g.moveTo(b.x + q, b.y); g.arc(b.x, b.y, q, 0, TAU); } g.fill(); }
  g.restore();
}

function torii(g: G, m: (c: string) => string) {
  const red = m("#d5483c"), dark = m("#9c2f33"), black = m("#3a2c3e");
  g.fillStyle = red; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * 19, -44); g.lineTo(e * 23.5, 0); g.lineTo(e * 19, 0); g.lineTo(e * 15.5, -44); g.fill(); g.fillStyle = black; g.fillRect(e * 21.2 - 3, -4, 6, 5); g.fillStyle = red; }
  g.fillStyle = dark; g.fillRect(-26, -37, 52, 4); g.fillStyle = red; g.fillRect(-26, -37, 52, 2.4); g.fillRect(-2.6, -46, 5.2, 9); g.fillStyle = m("#f1c763"); g.fillRect(-1.5, -44.5, 3, 6);
  g.fillStyle = red; g.beginPath(); g.moveTo(-31, -52); g.quadraticCurveTo(0, -47, 31, -52); g.lineTo(29, -45.5); g.quadraticCurveTo(0, -43, -29, -45.5); g.fill();
  g.fillStyle = black; g.beginPath(); g.moveTo(-34, -56); g.quadraticCurveTo(0, -49.5, 34, -56); g.lineTo(31.5, -51); g.quadraticCurveTo(0, -46.5, -31.5, -51); g.fill();
  g.strokeStyle = m("#f0dcae"); g.lineWidth = 1.7; g.beginPath(); g.moveTo(-17, -33); g.quadraticCurveTo(0, -28, 17, -33); g.stroke();
}
function pagoda(g: G, m: (c: string) => string, lit: number) {
  g.fillStyle = m("#2f2b4c"); g.fillRect(-0.7, -92, 1.4, 16); for (let i = 0; i < 4; i++) oval(g, 0, -79 - i * 3, 2.4 - i * 0.4, 0.7);
  for (let i = 0; i < 5; i++) {
    const y = -i * 15, w = 13 - i * 1.55; g.fillStyle = m("#a8544c"); g.fillRect(-w * 0.68, y - 10, w * 1.36, 10); const on = i < 2 ? lit : lit * 0.25;
    g.fillStyle = mix(m("#5d4258"), "#ffe39a", on); for (const x of [-0.45, -0.12, 0.21]) g.fillRect(x * w, y - 8, w * 0.24, 6);
    g.fillStyle = m("#38345c"); g.beginPath(); g.moveTo(-w - 5, y - 9); g.quadraticCurveTo(-w * 0.6, y - 11, -w * 0.55, y - 16); g.lineTo(w * 0.55, y - 16); g.quadraticCurveTo(w * 0.6, y - 11, w + 5, y - 9); g.quadraticCurveTo(0, y - 11, -w - 5, y - 9); g.fill();
  }
}
function lantern(g: G, x: number, y: number, k: number, m: (c: string) => string, on: number) { // carved stone, with a flame inside
  glow(g, x, y - 17 * k, 40 * k, "#ffd27a", 0.2 + on * 0.75); g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = m("#8b8fa6"); g.fillRect(-5, -3, 10, 3); g.fillRect(-2, -12, 4, 10); g.fillRect(-5.5, -14, 11, 2.4);
  g.fillStyle = mix(m("#6e7290"), "#ffeeb0", 0.25 + on * 0.75); g.fillRect(-3.8, -21, 7.6, 7); g.fillStyle = m("#767a96"); g.fillRect(-0.5, -21, 1, 7); g.beginPath(); g.moveTo(-8, -20.5); g.quadraticCurveTo(-3, -22, 0, -27); g.quadraticCurveTo(3, -22, 8, -20.5); g.fill(); dot(g, 0, -27.5, 1.5); g.restore();
}
/** A paper umbrella, the hand that holds it on 0,0. */
function parasol(g: G, m: (c: string) => string, shadeOf = "#e0503f") { g.save(); g.translate(-6, 11); g.strokeStyle = m("#7a4b3a"); g.lineWidth = 0.9; g.beginPath(); g.moveTo(6, -11); g.lineTo(4, -37); g.stroke(); g.fillStyle = m(shadeOf); g.beginPath(); g.moveTo(-10, -30); g.quadraticCurveTo(-4, -38.5, 4, -39); g.quadraticCurveTo(13, -38, 18, -29); g.quadraticCurveTo(4, -33.5, -10, -30); g.fill(); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 0.6; for (const q of [-4, 1, 7, 12]) { g.beginPath(); g.moveTo(4, -39); g.lineTo(q, -31.2); g.stroke(); } g.restore(); }
/** Someone out for a walk in a kimono. */
function walker(g: G, x: number, y: number, k: number, e: number, robe: string, sash: string, m: (c: string) => string, step: number, shadeOf?: string) {
  g.save(); g.translate(x, y); g.scale(k * e, k); g.fillStyle = m("#4a3140"); g.fillRect(-3 + step, -1.5, 3.2, 1.5); g.fillRect(0.5 - step, -1.5, 3.2, 1.5);
  g.fillStyle = m(robe); g.beginPath(); g.moveTo(-3, -20); g.quadraticCurveTo(-5.5, -10, -4.2 + step * 0.4, -1.2); g.lineTo(4.2 + step * 0.4, -1.2); g.quadraticCurveTo(4.6, -10, 3, -20); g.fill(); g.beginPath(); g.moveTo(1, -19); g.lineTo(7.5, -14); g.lineTo(5, -8.5); g.lineTo(0, -13); g.fill();
  g.fillStyle = m(sash); g.fillRect(-4, -14.5, 7.8, 3.6); g.fillStyle = fade(m("#ffffff"), 0.7); for (const [a, b] of [[-2, -5], [1.8, -7.5], [0.5, -3.5], [5, -12.5]]) dot(g, a, b, 0.7);
  g.fillStyle = m("#fbdcc4"); dot(g, 0.5, -23, 3.3); g.fillStyle = m("#2b2036"); g.beginPath(); g.arc(-0.2, -23.9, 3.6, Math.PI * 0.72, Math.PI * 1.93); g.fill(); dot(g, -2.6, -27, 1.9);
  if (shadeOf) { g.translate(6, -11); parasol(g, m, shadeOf); }
  g.restore();
}
/** `bow` 1 is a deep, polite bow. */
function deer(g: G, x: number, y: number, k: number, e: number, bow: number, tail: number, m: (c: string) => string, stag: boolean) {
  const coat = m("#b8763f"), dark = m("#7d4a2c"); g.save(); g.translate(x, y); g.scale(k * e, k); g.fillStyle = "rgba(20,25,50,.25)"; oval(g, 0, 0.5, 13, 2);
  g.strokeStyle = dark; g.lineWidth = 1.9; g.lineCap = "round"; g.beginPath(); for (const v of [-7, -4.5, 5, 7.5]) { g.moveTo(v, -9); g.lineTo(v + (v < 0 ? -0.6 : 0.4), 0); } g.stroke();
  g.fillStyle = coat; oval(g, 0, -11.5, 10, 4.7, -0.05); g.fillStyle = m("#fff3e2"); oval(g, -9.8, -12.5 + tail, 1.7, 2.3, 0.5); for (const [a, b] of [[-5, -13.5], [-2, -14], [1.5, -13.4], [-3.5, -11.5], [0, -11.6], [4, -13]]) dot(g, a, b, 0.7);
  g.translate(8, -13); g.rotate(bow * 1.5); g.fillStyle = coat; g.beginPath(); g.moveTo(-3, 2.5); g.lineTo(2, -9.5); g.lineTo(5.4, -8.5); g.lineTo(2.5, 3.5); g.fill(); g.translate(4, -10.5); g.rotate(bow * -0.3); g.fillStyle = coat; oval(g, 1.3, 0, 4.3, 2.5, 0.3); g.fillStyle = dark; oval(g, -2.5, -2.6, 2.5, 1.1, -2.5); dot(g, 5.2, 1.2, 0.8); g.fillStyle = "#1d1524"; dot(g, 1.6, -0.7, 0.7);
  if (stag) { g.strokeStyle = m("#dcc09a"); g.lineWidth = 0.9; g.beginPath(); for (const o of [0, 1.6]) { g.moveTo(-0.6 + o, -2.2); g.quadraticCurveTo(-4 + o, -6, -1.5 + o, -10); g.moveTo(-2.4 + o, -5.5); g.lineTo(0.8 + o, -7.5); } g.stroke(); }
  g.restore();
}

export function fuji(): Scene {
  const life = inFuji(), lady = { u: LEFT, dir: 1, w: 0 }, tale = fujiTales({ peak: mount, spread, left: LEFT, right: RIGHT, deck, house, lady, walker, parasol, herd: (c) => { const d = pack(c)[0]; return { x: at(c, d.u), y: d.y, k: d.k * (c.wide ? 1 : 0.85) }; } });
  const R = Math.random, s = rnd(63), woods = Array.from({ length: 6 }, (_, i) => grow(21 + i * 7)), stars = Array.from({ length: 130 }, () => ({ u: s(), v: s(), r: 0.35 + s() ** 3 * 1.2, p: s() * TAU })), clouds = [0, 1, 2].map((i) => ({ u: i / 3 + s() * 0.12, y: 26 + i * 27, s: 0.45 + s() * 0.35 }));
  const petals = Array.from({ length: 30 }, () => ({ u: s(), v: s(), p: s() * TAU, s: 1.3 + s() * 1.3 })), flies = Array.from({ length: 22 }, () => ({ u: s(), y: 282 + s() * 86, p: s() * TAU })), glints = Array.from({ length: 60 }, () => ({ u: s(), v: s() ** 1.4, p: s() * TAU, w: 5 + s() * 16 }));
  const blades = Array.from({ length: 300 }, () => ({ u: s(), f: s(), h: 4 + s() * 7, l: (s() - 0.5) * 0.5 })), herd = [{ u: 0.128, y: 368, e: 1, k: 1.12, stag: true }, { u: 0.236, y: 371, e: -1, k: 0.85, stag: false }, { u: 0.752, y: 368, e: -1, k: 1.08, stag: false }].map((d) => ({ ...d, bow: 0 }));
  type Boat = { x: number; y: number; age: number; p: number; mine: boolean }; let boats: Boat[] = [], rings: { x: number; y: number; age: number }[] = [], cranes: { x: number; y: number; vx: number; vy: number; p: number; s: number }[] = [], tea: number | null = null, shown = -1;
  const dim = (c: Ctx) => (c.part === "night" ? 0.42 : c.part === "evening" ? 0.18 : 0), paint = (c: Ctx) => { const D = dim(c); return (x: string) => (D ? mix(x, "#1b2560", D) : x); };
  const pack = (c: Ctx) => (c.wide ? herd : [{ ...herd[0], u: 0.2 }].map((d) => Object.assign(herd[0], d))), indoors = (c: Ctx, x: number, y: number) => { const h = house(c); return c.wide && Math.abs(x - h.x) < 42 * h.k && y < h.y + 3 && y > h.y - 48 * h.k; }, stag = (c: Ctx, x: number, y: number) => pack(c).find((d) => Math.hypot(at(c, d.u) - x, d.y - 11 - y) < 17 * d.k);
  const afloat = (c: Ctx, x: number, y: number) => { const u = (x - c.L) / c.w, b = bank(u); return y > shore(c) + 6 && (b === null ? y < deck(u) - 6 || y > deck(u) + 14 : y < b - 4); };
  const moon = (c: Ctx) => (c.wide ? { x: at(c, 0.685), y: c.T + 46, r: 17 } : { x: at(c, 0.73), y: c.low + 14, r: 12 });
  const slope = (c: Ctx, from: number, to: number, y0: number, dy: number) => { const g = c.g; g.beginPath(); g.moveTo(at(c, from), H + 5); for (let i = 0; i <= 60; i++) { const u = lerp(from, to, i / 60), b = bank(clamp(u, 0, 1)); g.lineTo(at(c, u), b === null ? H + 5 : Math.max(b + dy, y0)); } g.lineTo(at(c, to), H + 5); g.fill(); };
  const fujisan = (c: Ctx, flip: boolean) => {
    const g = c.g, M = mount(c), q = rnd(5), [rock, foot] = ROCK[c.part], [snow, shaded] = SNOW[c.part], far = SKY[c.part][3], X = (e: number, f: number) => M.x + e * spread(f) * M.w;
    g.save(); if (flip) { g.translate(0, shore(c) * 2 - 6); g.scale(1, -1); }
    g.beginPath(); for (let i = 0; i <= 40; i++) g.lineTo(X(-1, 1 - i / 40), M.y + (1 - i / 40) * M.h); for (const [e, y] of [[-0.55, 2.5], [-0.1, 1], [0.35, 3], [0.7, 1.2]]) g.lineTo(X(e, 0), M.y + y); for (let i = 0; i <= 40; i++) g.lineTo(X(1, i / 40), M.y + (i / 40) * M.h); g.closePath();
    g.fillStyle = down(g, M.y, M.y + M.h, [rock, rock, foot, mix(foot, far, 0.45)]); g.fill(); g.clip();
    const n = 74; for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) { // snow lies in long streaks that follow the slope
      const e = ((i + 0.5) / n) * 2 - 1 + (q() - 0.5) * 0.02, end = pass ? 0.34 + q() * 0.3 : 0.5 + q() ** 1.5 * 0.42, w = (pass ? 0.9 : 1.6) / n; g.fillStyle = fade(pass ? (q() < 0.42 + e * 0.3 ? shaded : snow) : mix(snow, shaded, 0.35 + q() * 0.4), pass ? 0.95 : 0.85);
      g.beginPath(); for (let j = 0; j <= 9; j++) { const f = (j / 9) * end; g.lineTo(X(e - w * (1 - (j / 9) ** 2.2), f), M.y - 1 + f * M.h); } for (let j = 9; j >= 0; j--) { const f = (j / 9) * end; g.lineTo(X(e + w * (1 - (j / 9) ** 2.2), f), M.y - 1 + f * M.h); } g.fill();
    }
    for (let i = 0; i < 120; i++) { // ravines between the streaks, worn by water
      const e = q() * 2 - 1, f0 = 0.26 + q() * 0.55, f1 = Math.min(1, f0 + 0.07 + q() * 0.22), lit = q() < 0.4 - e * 0.25; g.strokeStyle = fade(lit ? mix(rock, "#ffffff", 0.6) : mix(rock, "#1c2a66", 0.32), lit ? 0.26 : 0.18); g.lineWidth = 0.5 + q() * 0.7; g.beginPath(); for (let j = 0; j <= 5; j++) { const f = lerp(f0, f1, j / 5); g.lineTo(X(e + 0.002 * Math.sin(j + i), f), M.y + f * M.h); } g.stroke();
    }
    g.fillStyle = fade(mix(rock, "#1d4a4a", 0.45), 0.42); g.beginPath(); for (let i = 0; i < 420; i++) { const e = q() * 2 - 1, f = 0.8 + q() ** 0.7 * 0.2, x = X(e, f), y = M.y + f * M.h, k = 1.6 + q() * 2.6; g.moveTo(x - k * 0.45, y); g.lineTo(x, y - k * 1.6); g.lineTo(x + k * 0.45, y); } g.fill(); // the forest at its foot
    const v = g.createLinearGradient(M.x - M.w * 0.3, 0, M.x + M.w * 0.5, 0); v.addColorStop(0, "rgba(255,255,255,.1)"); v.addColorStop(0.45, "rgba(40,40,110,0)"); v.addColorStop(1, "rgba(40,40,110,.24)"); g.fillStyle = v; g.fillRect(c.L, 0, c.w, H);
    g.restore();
  };
  /** The back of the bridge. */
  const span = (c: Ctx, m: (v: string) => string) => {
    const g = c.g;
    const P = (o: number) => { g.beginPath(); for (let i = 0; i <= 30; i++) { const u = lerp(LEFT - 0.022, RIGHT + 0.022, i / 30); g.lineTo(at(c, u), deck(u) + o); } }; g.strokeStyle = m("#5b2a30"); g.lineWidth = 1.8; P(-13); g.stroke(); for (let i = 1; i < 12; i++) { const u = lerp(LEFT - 0.022, RIGHT + 0.022, i / 12); g.beginPath(); g.moveTo(at(c, u), deck(u) - 13); g.lineTo(at(c, u), deck(u)); g.stroke(); }
    g.strokeStyle = m("#4a3038"); g.lineWidth = 4; for (const u of [0.455, 0.51, 0.565]) { g.beginPath(); g.moveTo(at(c, u), deck(u) + 4); g.lineTo(at(c, u), H); g.stroke(); } g.strokeStyle = m("#8a4a3c"); g.lineWidth = 9; P(4); g.stroke(); g.strokeStyle = m("#c98a62"); g.lineWidth = 4; P(0.5); g.stroke();
  };
  /** The lake as a mirror: the sky and the whole mountain, upside down and clear. */
  const mirror = (c: Ctx, k: number) => {
    if (k < 0.01) return; const g = c.g, hz = shore(c), S = SKY[c.part], m = paint(c); g.save(); g.beginPath(); g.moveTo(c.L, hz); for (let i = 0; i <= 80; i++) { const u = i / 80; g.lineTo(at(c, u), bank(u) ?? H); } g.lineTo(c.R, hz); g.clip();
    g.globalAlpha = k; g.fillStyle = down(g, hz, H, [S[3], mix(S[3], S[2], 0.6), S[1]]); g.fillRect(c.L, hz, c.w, H - hz); g.globalAlpha = k * 0.92; g.translate(0, hz); g.scale(1, 0.62); g.translate(0, -hz); fujisan(c, true); g.restore();
    g.save(); g.globalAlpha = k; g.fillStyle = down(g, hz, H, [fade(LAKE[c.part][1], 0), fade(LAKE[c.part][1], 0.34)]); g.beginPath(); g.moveTo(c.L, hz); for (let i = 0; i <= 80; i++) { const u = i / 80; g.lineTo(at(c, u), bank(u) ?? H); } g.lineTo(c.R, hz); g.fill(); const z = c.wide ? 1.05 : 0.86; g.translate(at(c, c.wide ? 0.487 : 0.5), c.wide ? 296 : 300); g.scale(z, z); g.save(); g.scale(1, -0.6); g.globalAlpha = k * 0.5; torii(g, m); g.restore(); g.globalAlpha = 1; torii(g, m); g.restore();
    g.globalAlpha = k; span(c, m); g.globalAlpha = 1;
  };
  const grace = fujiGraces({ left: LEFT, right: RIGHT, deck, shore, mirror, walker, parasol });
  return {
    hot: (c, x, y) => !!stag(c, x, y) || indoors(c, x, y),
    tap(c, x, y) {
      const i = c.spots.findIndex((q, j) => j < c.items.length && Math.hypot(q.x - x, q.y - y) < q.r), d = stag(c, x, y);
      if (i >= 0) return c.burst(x, y, [c.items[i].l, "#ffd9e6", "#ffffff"], 16, "petal", 46); // blossom shaken loose
      if (d) { d.bow = 1; return; }
      if (indoors(c, x, y)) { tea = shown > 0.5 ? 0 : 1; return; }
      if (afloat(c, x, y)) { boats.push({ x, y, age: 0, p: R() * TAU, mine: true }); if (boats.length > 22) boats.splice(boats.findIndex((b) => b.mine), 1); rings.push({ x, y, age: 0 }, { x, y, age: -0.35 }); return; } // set a paper lantern on the lake
      if (y < shore(c)) for (let j = 0; j < 5; j++) { const e = x > at(c, 0.6) ? -1 : 1; cranes.push({ x: x - e * j * 15, y: y + (j % 2 ? 1 : -1) * j * 5, vx: e * (44 + R() * 6), vy: -13 - R() * 5, p: j * 0.7, s: 7.5 + R() * 1.5 }); } // cranes
    },
    back(c) {
      const g = c.g, p = c.part, night = p === "night", S = SKY[p], L = LAND[p], W = LAKE[p], hz = shore(c), M = mount(c), m = paint(c), q = rnd(9), on = night ? 1 : p === "evening" ? 0.85 : 0;
      g.fillStyle = down(g, c.T, hz, S); g.fillRect(c.L, 0, c.w, H);
      if (night) { g.save(); g.globalCompositeOperation = "screen"; for (let i = 0; i < 16; i++) { const f = i / 15; glow(g, lerp(at(c, 0.2), at(c, 0.86), f), lerp(hz - 6, c.T - 10, f) + (q() - 0.5) * 30, 60 + q() * 60, i % 3 ? "#7a56c8" : "#a06ad0", 0.2); } g.restore(); for (let i = 0; i < 150; i++) { const f = q(); g.fillStyle = `rgba(255,255,255,${0.2 + q() * 0.5})`; dot(g, lerp(at(c, 0.2), at(c, 0.86), f) + (q() - 0.5) * 130, lerp(hz - 6, c.T - 10, f) + (q() - 0.5) * 70, 0.3 + q() * 0.4); } } // the Milky Way
      else glow(g, M.x - M.w * 0.5, hz - 10, 300, S[3], 0.75);
      fujisan(c, false);
      const mist = (y: number, h: number, k: number) => { g.fillStyle = down(g, y, y + h, [fade(S[3], 0), fade(S[3], k)]); g.fillRect(c.L, y, c.w, h); }; mist(hz - 60, 60, night ? 0.32 : 0.62);
      const hills = (seed: number, h: number, color: string) => { const a = rnd(seed)() * 9; g.fillStyle = color; g.beginPath(); g.moveTo(c.L, hz + 2); for (let i = 0; i <= 90; i++) { const u = i / 90, e = Math.abs(u - (c.wide ? 0.565 : 0.5)) * 2; g.lineTo(at(c, u), hz - 2 - h * clamp(e * 1.5 - 0.35) * (0.75 + 0.25 * Math.sin(u * 7 + a)) - 2 * Math.sin(u * 23 + a) ** 2); } g.lineTo(c.R, hz + 2); g.fill(); };
      hills(4, 34, mix(ROCK[p][0], S[2], 0.35)); hills(11, 17, mix(L[1], S[2], night ? 0.35 : 0.5));
      for (let i = 0; i < 46; i++) { g.fillStyle = mix(L[2], S[2], 0.42); const x = at(c, q()); oval(g, x, hz - 1, 5 + q() * 9, 2 + q() * 4); }
      // the lake, with the mountain upside down in it
      g.fillStyle = down(g, hz, H, W); g.fillRect(c.L, hz, c.w, H - hz);
      g.save(); g.beginPath(); g.rect(c.L, hz, c.w, H - hz); g.clip(); g.globalAlpha = night ? 0.09 : 0.15; fujisan(c, true); g.restore(); g.fillStyle = down(g, hz, H, [fade(W[0], 0.1), fade(W[1], 0.55), fade(W[2], 0.9)]); g.fillRect(c.L, hz, c.w, H - hz); g.fillStyle = down(g, hz - 2, hz + 9, [fade("#ffffff", 0), fade("#ffffff", night ? 0.13 : 0.35), fade("#ffffff", 0)]); g.fillRect(c.L, hz - 2, c.w, 11);
      glitter(c, hz + 4, 340, 190, "#ffffff", W[2], 71, night ? 0.14 : 0.34);
      for (const u of c.wide ? [0.157, 0.192, 0.247, 0.358, 0.672, 0.712, 0.783] : [0.1, 0.24, 0.76]) { // huts on the far shore
        const x = at(c, u), y = hz + 2; g.fillStyle = m("#5b4a66"); g.fillRect(x - 5, y - 5, 10, 5); g.fillStyle = m("#3d3658"); g.beginPath(); g.moveTo(x - 8, y - 4.5); g.lineTo(x - 4, y - 9); g.lineTo(x + 4, y - 9); g.lineTo(x + 8, y - 4.5); g.fill(); if (on) { glow(g, x, y - 2, 11, "#ffcf7a", 0.7); g.fillStyle = fade("#ffcf7a", 0.22); g.fillRect(x - 4, y + 1, 3, 9); g.fillRect(x + 1, y + 1, 3, 9); } g.fillStyle = on ? "#ffe39a" : m("#e8dccb"); g.fillRect(x - 3.8, y - 4, 2.8, 2.6); g.fillRect(x + 1, y - 4, 2.8, 2.6);
      }
      { const x = at(c, c.wide ? 0.915 : 0.9), k = c.wide ? 0.82 : 0.7; if (on) glow(g, x, hz - 12, 40, "#ffcf7a", 0.6); g.save(); g.translate(x, hz + 1); g.scale(k, k); pagoda(g, m, on); g.restore(); if (on) { g.fillStyle = down(g, hz + 2, hz + 34, [fade("#ffcf7a", 0.28), fade("#ffcf7a", 0)]); g.fillRect(x - 6, hz + 2, 12, 32); } }
      { const x = at(c, c.wide ? 0.487 : 0.5), k = c.wide ? 1.05 : 0.86, y = c.wide ? 296 : 300; g.save(); g.translate(x, y); g.scale(k, k); g.save(); g.scale(1, -0.6); g.globalAlpha = 0.2; torii(g, m); g.restore(); torii(g, m); g.restore(); }
      // the two banks
      for (const [a, b] of [[0, LEFT], [1, RIGHT]]) { g.fillStyle = m("#c9b48c"); slope(c, a, b + (a ? -0.006 : 0.006), 0, -1.5); g.fillStyle = down(g, 280, H, L); slope(c, a, b, 0, 1.5); g.fillStyle = fade(L[2], 0.32); slope(c, a, lerp(a, b, 0.96), 0, 30); }
      const turfAt = (x: number) => { const b = bank((x - c.L) / c.w); return b === null ? H + 99 : b + 3; }; sward(c, turfAt, H, 300, mix(L[0], "#ffffff", 0.2), mix(L[2], "#12304a", 0.3), 72, night ? [] : ["#ffffff", "#ffd3e0", "#ffe79a"]);
      { const r = rnd(73); for (let i = 0; i < 46; i++) { const side = i % 2, u = side ? RIGHT + 0.004 + r() ** 1.6 * 0.2 : LEFT - 0.004 - r() ** 1.6 * 0.2, b = bank(u); if (b === null || !c.wide && i % 3) continue; const x = at(c, u), k = 1.5 + r() * 3.2; g.fillStyle = m("#6f7686"); oval(g, x, b + 0.5, k * 1.3, k * 0.75); g.fillStyle = m("#aeb4bd"); oval(g, x - k * 0.2, b - k * 0.15, k, k * 0.48); if (i % 3 === 0) { g.strokeStyle = m("#5f9a5a"); g.lineWidth = 0.9; g.beginPath(); for (const e of [-2, -0.7, 0.6, 2]) { g.moveTo(x + e, b); g.quadraticCurveTo(x + e, b - 6, x + e * 2.2, b - 9 - r() * 5); } g.stroke(); } } } // stones and reeds along the water
      const path = (w: number, color: string) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = "round"; for (const [a, b] of [[-0.02, LEFT - 0.012], [1.02, RIGHT + 0.012]]) { g.beginPath(); for (let i = 0; i <= 20; i++) { const u = lerp(a, b, i / 20); g.lineTo(at(c, u), 361 - 6 * (i / 20) ** 3 + Math.sin(u * 14) * 2); } g.stroke(); } }; path(15, fade(m("#d8c49c"), 0.25)); path(10, fade(m("#e6d5ae"), night ? 0.42 : 0.7));
      for (let i = 0; i < 60; i++) { const u = q(), b = bank(u); if (b === null) continue; g.fillStyle = fade(q() < 0.5 ? L[0] : L[2], 0.35); oval(g, at(c, u), b + 6 + q() * (H - b), 6 + q() * 16, 1.5 + q() * 2); }
      for (const [u, k, i] of (c.wide ? [[0.015, 46, 1], [0.985, 40, 3]] : [])) { g.save(); g.translate(at(c, u), (bank(u) ?? 300) + 4); cherry(g, woods[i], k, 0.45, m("#5a3b48"), ["#ffd3e0", "#f3b3cb", "#ffeef4"].map((x) => mix(m(x), L[1], 0.25)), 0); g.restore(); } // two old trees at the far ends
      span(c, m);
      if (c.wide) { // the tea house
        const h = house(c); g.save(); g.translate(h.x, h.y); g.scale(h.k, h.k); g.fillStyle = "rgba(15,20,45,.25)"; oval(g, 0, 1, 46, 5); g.fillStyle = m("#7a4c3c"); g.fillRect(-34, -27, 68, 27); g.fillStyle = m("#5a3630"); for (const x of [-34, -12, 9, 31]) g.fillRect(x, -27, 3, 27); g.fillRect(-36, -2, 72, 3);
        g.fillStyle = m("#4d3a44"); g.beginPath(); g.moveTo(-47, -23); g.quadraticCurveTo(-32, -29, -27, -44); g.lineTo(27, -44); g.quadraticCurveTo(32, -29, 47, -23); g.quadraticCurveTo(0, -28, -47, -23); g.fill(); g.strokeStyle = "rgba(255,255,255,.09)"; g.lineWidth = 1; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 4, -44); g.quadraticCurveTo(i * 4.7, -32, i * 6.8, -25); g.stroke(); } g.fillStyle = m("#372a38"); g.beginPath(); g.roundRect(-29, -47, 58, 4, 2); g.fill(); g.restore();
      }
      if (night || p === "evening") shade(c, S[0], night ? 0.42 : 0.5);
    },
    live(c) {
      const { g, t, dt } = c, p = c.part, night = p === "night", dusk = night || p === "evening", S = SKY[p], L = LAND[p], m = paint(c), hz = shore(c), M = mount(c), n = c.items.length, share = n ? c.items.reduce((a, h) => a + h.a, 0) / n : 0, on = night ? 1 : dusk ? 0.85 : 0, O = moon(c);
      if (night) for (const q of stars) { const x = at(c, q.u), y = c.T + q.v * (hz - 40 - c.T); if (Math.abs(x - M.x) < spread(clamp((y - M.y) / M.h)) * M.w && y > M.y) continue; const a = 0.3 + 0.7 * Math.sin(t * 1.1 + q.p) ** 2; g.fillStyle = `rgba(255,255,255,${a})`; dot(g, x, y, q.r); if (q.r > 1.05) glow(g, x, y, 7, "#e6e4ff", a * 0.6); }
      if (night) moonAt(g, O.x, O.y, O.r); else { const y = p === "day" ? O.y : O.y + 34; glow(g, O.x, y, O.r * 6, p === "evening" ? "#ffb072" : "#fff0c0", 0.9); orb(g, O.x, y, O.r, "#fffbe8", p === "evening" ? "#ff9d6b" : "#ffdf8c"); }
      if (!night) for (const b of clouds) cloud(g, c.L - 150 + ((b.u * (c.w + 300) + t * (3 + b.s * 4)) % (c.w + 300)), (c.wide ? c.T : c.low - 30) + b.y, b.s * (c.wide ? 0.8 : 0.5), dusk ? mix(S[2], "#ffffff", 0.35) : "#ffffff", mix(S[1], "#ffffff", 0.4), 0.7);
      // light on the water
      tale.tell(c, "lake", m); grace.tell(c, "lake", m);
      for (const q of glints) { const y = hz + 5 + q.v * 100, x = at(c, (q.u + t * 0.003) % 1), u = (x - c.L) / c.w, b = bank(u); if (b !== null && y > b - 5) continue; g.fillStyle = `rgba(255,255,255,${(night ? 0.13 : 0.32) * Math.sin(t * 0.9 + q.p) ** 2})`; oval(g, x, y, q.w * (0.5 + q.v), 0.7); }
      for (let i = 0; i < 17; i++) { const y = hz + 5 + i * 5, u = (O.x - c.L) / c.w, b = bank(u); if (b !== null && y > b - 5) break; g.fillStyle = fade(night ? "#fff3cf" : dusk ? "#ffd2a0" : "#fffbe6", (0.3 + 0.4 * Math.sin(t * 1.7 + i * 1.9) ** 2) * (1 - i / 26)); oval(g, O.x + Math.sin(t * 0.8 + i * 1.3) * (2 + i * 0.35), y, 5 + Math.sin(t * 1.1 + i * 2.3) * 3 + i * 0.3, 0.9); }
      rings = rings.filter((r) => (r.age += dt) < 2.4); for (const r of rings) if (r.age > 0) { g.strokeStyle = `rgba(255,255,255,${0.55 * (1 - r.age / 2.4)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(r.x, r.y + 2, 4 + r.age * 13, 1.4 + r.age * 4, 0, 0, TAU); g.stroke(); }
      { const x = at(c, c.wide ? 0.487 : 0.5), k = c.wide ? 1.05 : 0.86, y = c.wide ? 296 : 300; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = "#ffffff"; g.globalAlpha = night ? 0.75 : 0.95; for (const [a, b] of [[-9, -30], [0, -28.5], [9, -30]]) { g.save(); g.translate(a, b); g.rotate(wind(x + a, t) * 0.5); g.beginPath(); g.moveTo(-1, 0); g.lineTo(1.4, 0); g.lineTo(0.4, 3); g.lineTo(2, 3); g.lineTo(0, 8); g.lineTo(0, 4.6); g.lineTo(-1.6, 4.6); g.fill(); g.restore(); } g.restore(); } // paper streamers on the gate
      life.lake(c, m);
      { // a ferryman
        const x = at(c, (c.wide ? 0.655 : 0.72) + Math.sin(t * 0.045) * 0.028), y = (c.wide ? 277 : 276) + Math.sin(t * 1.1) * 0.7, k = c.wide ? 1 : 0.78; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = "rgba(10,15,50,.22)"; oval(g, 0, 3, 19, 2.2); g.fillStyle = m("#5b3a34"); g.beginPath(); g.moveTo(-19, -4); g.quadraticCurveTo(0, 1.5, 20, -5.5); g.quadraticCurveTo(15, 4, 8, 4); g.lineTo(-10, 4); g.quadraticCurveTo(-16, 3, -19, -4); g.fill();
        g.strokeStyle = m("#8a6248"); g.lineWidth = 1; g.beginPath(); g.moveTo(-9, -15 + Math.sin(t * 1.1)); g.lineTo(-17 + Math.sin(t * 1.1) * 2, 6); g.moveTo(16, -4); g.lineTo(16, -14); g.stroke(); g.fillStyle = m("#33456e"); g.beginPath(); g.moveTo(-14, 0); g.lineTo(-13, -11); g.lineTo(-8, -11); g.lineTo(-6, 0); g.fill(); g.fillStyle = m("#fbdcc4"); dot(g, -10.5, -13, 2.2); g.fillStyle = m("#d9b36c"); g.beginPath(); g.moveTo(-16, -13.5); g.lineTo(-10.5, -18); g.lineTo(-5, -13.5); g.fill();
        glow(g, 16, -11, 22, "#ffc96b", 0.15 + on * 0.8); g.fillStyle = mix(m("#f2cf9a"), "#ffeab0", on); g.beginPath(); g.roundRect(13.5, -15, 5, 7, 2); g.fill(); g.restore();
      }
      if (!boats.some((b) => !b.mine)) for (const [u, y] of c.wide ? [[0.268, 270], [0.352, 268], [0.565, 300], [0.44, 309], [0.6, 286]] : [[0.4, 285], [0.6, 312]]) boats.push({ x: at(c, u), y, age: 9, p: u * 40, mine: false });
      boats = boats.filter((b) => !b.mine || ((b.age += dt), (b.y -= dt * 0.9), (b.x += Math.sin(t * 0.3 + b.p) * dt * 2.5), b.age < 45 && b.y > hz + 5)); // yours drift away towards the mountain
      for (const b of [...boats].sort((a, z) => a.y - z.y)) { const k = (0.45 + clamp((b.y - hz) / 90) * 0.75) * Math.min(1, 0.4 + b.age * 2.2) * (b.mine ? 1.15 : 1), x = b.x + (b.mine ? 0 : Math.sin(t * 0.16 + b.p) * 9), y = b.y + Math.sin(t * 1.3 + b.p), a = b.mine ? clamp((45 - b.age) / 4) * clamp((b.y - hz - 5) / 4) : 1, f = 0.88 + 0.12 * Math.sin(t * 7 + b.p), lit = b.mine ? Math.max(on, 0.7) : on; g.globalAlpha = a; lamp(g, x, y, k, lit, f, m); g.globalAlpha = 1; }
      // grass that moves
      g.fillStyle = fade(L[0], 0.75); g.beginPath(); for (const b of blades) { const top = bank(b.u); if (top === null || top > 366) continue; const x = at(c, b.u), y = lerp(top + 3, H + 3, b.f), a = b.l + wind(x, t), h = b.h * (0.6 + b.f * 0.6); g.moveTo(x - 0.7, y); g.quadraticCurveTo(x, y - h * 0.5, x + Math.sin(a) * h, y - Math.cos(a) * h); g.quadraticCurveTo(x + 0.7, y - h * 0.4, x + 0.8, y); } g.fill();
      // your habits: a cherry tree each, in bud until it is done
      const [A, B] = ROOM(c), la = A[1] - A[0], lb = B[1] - B[0], nl = n < 2 ? n : clamp(Math.round((n * la) / (la + lb)), 1, n - 1), Z = c.wide ? Math.min(92, 340 / Math.max(nl, 1) + 34, 205 / Math.max(n - nl, 1) + 34) : Math.min(84, 128 / Math.max(nl, 1) + 30);
      const trees = c.items.map((h, i) => { const l = i < nl, k = l ? i : i - nl, of = l ? nl : n - nl, [a, b] = l ? A : B, u = lerp(a, b, (k + 0.5) / of), row = (l ? k : of - 1 - k) % 2, base = Math.min(bank(u) ?? 330, 326) + (row ? 26 : 7), y = Math.min(base, 350), z = Z * (0.9 + ((i * 37) % 5) * 0.045) * (row ? 1.06 : 0.94); return { h, i, x: at(c, u), y, z, gap: ((b - a) * c.w) / of }; });
      c.spots = trees.map((q) => ({ x: q.x, y: q.y - q.z * 0.62, r: clamp(Math.min(q.z * 0.42, q.gap * 0.7), 15, 44) }));
      for (const q of [...trees].sort((a, b) => a.y - b.y)) {
        const { h, i, x, y, z } = q, near = Math.abs(x - c.mouse.x) < 40 && c.mouse.y > y - z && c.mouse.y < y ? clamp((x - c.mouse.x) / 40, -1, 1) * 0.07 * c.mouse.push : 0, b = boing(c, i), sh = Math.sin((1 - c.pop[i]) * 26) * 0.06 * c.pop[i], bark = mix(m("#5a3b48"), "#ffffff", h.a * 0.04), tone = (v: string) => (dusk ? mix(v, "#1b2560", dim(c) * (0.62 - 0.5 * h.a)) : v);
        g.fillStyle = "rgba(15,20,45,.22)"; oval(g, x + 3, y + 1, z * 0.3, 3); if (h.a > 0.03) glow(g, x, y - z * 0.6, z * 0.85, h.l, h.a * (dusk ? 0.55 : 0.35));
        g.save(); g.translate(x, y); g.scale(2 - b, b); cherry(g, woods[i % 6], z, h.a, bark, [tone(mix(h.l, "#ffffff", 0.35)), tone(mix(h.c, h.l, 0.35)), tone(mix(h.l, "#ffffff", 0.75))], -(wind(x, t) * 0.05 + near + sh)); g.restore();
        if (h.a > 0.7) { g.fillStyle = tone(h.l); for (let j = 0; j < 12; j++) oval(g, x + Math.sin(j * 2.7) * z * 0.36, y + 1 + (j % 4) * 2, 1.7 * clamp((h.a - 0.7) * 4), 0.9, j); } // fallen petals
      }
      for (const [u, k] of c.wide ? [[0.163, 0.95], [0.372, 1.12], [0.65, 1.12], [0.862, 0.95]] : [[0.06, 0.8], [0.36, 0.9], [0.665, 0.9]]) lantern(g, at(c, u), 358, k, m, on);
      if (c.wide) { // two friends, a couple, and a cat
        walker(g, at(c, 0.19), 357, 0.8, 1, "#5a78b8", "#f1d9a0", m, 0); walker(g, at(c, 0.203) + 3, 358, 0.86, -1, "#e9d9b4", "#c2584e", m, 0); walker(g, at(c, 0.694), 356, 0.88, 1, "#b06a9c", "#f3e0b0", m, 0); walker(g, at(c, 0.704) + 3, 357, 0.92, -1, "#ded2a6", "#4c7a78", m, 0);
        const x = at(c, 0.274), y = 372, f = Math.sin(t * 0.9) * 0.3; g.fillStyle = "rgba(15,20,45,.22)"; oval(g, x, y, 8, 1.6); g.strokeStyle = m("#d98a4e"); g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 5, y - 2); g.quadraticCurveTo(x - 12, y - 3, x - 10 + f * 3, y - 10); g.stroke(); g.fillStyle = m("#fff7ea"); oval(g, x, y - 5, 5.5, 5.5); dot(g, x + 3, y - 12, 4); g.beginPath(); g.moveTo(x - 0.5, y - 14); g.lineTo(x, y - 18.5); g.lineTo(x + 3, y - 15.5); g.lineTo(x + 6, y - 18.5); g.lineTo(x + 6.6, y - 14); g.fill(); g.fillStyle = m("#d98a4e"); oval(g, x - 2.5, y - 7, 2.8, 2.4); dot(g, x + 1.2, y - 14, 1.7); g.fillStyle = "#1d1524"; if (Math.sin(t * 0.7) > -0.96) { dot(g, x + 2.2, y - 12, 0.6); dot(g, x + 5.2, y - 12, 0.6); }
      }
      const polite = tale.now(2); for (const d of pack(c)) { d.bow = Math.max(0, d.bow - dt / 1.9); const mine = polite && d === pack(c)[0] && polite.mem.turn ? polite : null, nod = Math.min(1, Math.sin(d.bow * Math.PI) * 1.5), graze = d.stag ? 0 : 0.45 * clamp(Math.sin(t * 0.33 + d.u * 9) * 2); deer(g, at(c, d.u), d.y, d.k * (c.wide ? 1 : 0.85), mine ? -1 : d.e, mine ? mine.mem.nod : Math.max(nod, graze), Math.max(0, Math.sin(t * 3 + d.u * 20) - 0.8) * 4, m, d.stag); }
      if (c.wide) { // light in the tea house
        const h = house(c), want = tea ?? (dusk ? 1 : 0); shown = shown < 0 || c.still ? want : shown + (want - shown) * (1 - Math.exp(-dt * 6)); g.save(); g.translate(h.x, h.y); g.scale(h.k, h.k); for (const x of [-29.5, 13.5]) { glow(g, x + 8, -13, 34, "#ffc562", shown * 0.8); g.fillStyle = mix(m("#e9ddc8"), "#ffe39a", shown); g.fillRect(x, -21, 16.5, 16); g.strokeStyle = m("#5a3630"); g.lineWidth = 0.8; g.beginPath(); for (const v of [4.1, 8.2, 12.3]) { g.moveTo(x + v, -21); g.lineTo(x + v, -5); } g.moveTo(x, -13); g.lineTo(x + 16.5, -13); g.stroke(); }
        g.fillStyle = mix(m("#3a2a34"), "#ffcf7a", shown * 0.35); g.fillRect(-9, -21, 18, 21); for (let i = 0; i < 3; i++) { const v = wind(h.x + i * 9, t) * 1.3; g.fillStyle = m("#3d56a6"); g.beginPath(); g.moveTo(-9 + i * 6, -22); g.lineTo(-3.4 + i * 6, -22); g.lineTo(-3.4 + i * 6 + v, -11); g.lineTo(-9 + i * 6 + v, -11); g.fill(); g.fillStyle = m("#ffffff"); dot(g, -6.2 + i * 6 + v * 0.5, -17, 1.3); } g.fillStyle = m("#d5483c"); g.beginPath(); g.moveTo(-52, -17); g.quadraticCurveTo(-41, -26, -30, -17); g.fill(); g.strokeStyle = m("#5a3630"); g.lineWidth = 1; g.beginPath(); g.moveTo(-41, -20); g.lineTo(-41, 3); g.stroke(); g.fillStyle = m("#7a4c3c"); g.fillRect(-52, -3, 20, 2); g.fillRect(-50, -3, 1.5, 6); g.fillRect(-35, -3, 1.5, 6); g.restore();
      }
      { // a walk across the bridge, there and back
        const out = tale.now(1), pair = grace.now(1), here = pair ? 1 - clamp(pair.age / 1.4) + clamp((pair.age - 34.4) / 1.4) : 1; if (!out && here > 0) { g.globalAlpha = here; if (c.still) lady.w = t * 0.03; else if (!pair) lady.w += dt * 0.03; const w = lady.w % 2, f = w < 1 ? w : 2 - w, u = lerp(LEFT - 0.005, RIGHT + 0.005, f); lady.u = u; lady.dir = w < 1 ? 1 : -1; walker(g, at(c, u), deck(u) + 1 - Math.abs(Math.sin(t * 5)) * 0.5, c.wide ? 1.02 : 0.85, lady.dir, "#d9566a", "#f6dfa6", m, Math.sin(t * 5) * 0.9, "#e0503f"); g.globalAlpha = 1; }
        tale.tell(c, "bridge", m); grace.tell(c, "bridge", m); { const on1 = tale.now(1); if (on1 && on1.age > 8 && on1.mem.to) { const goal = on1.end ? (LEFT + RIGHT) / 2 + on1.mem.d * 0.035 : on1.mem.to, f = clamp((goal - LEFT + 0.005) / (RIGHT - LEFT + 0.01)); lady.w = on1.mem.d > 0 ? f : 2 - f; } }
        const P = (o: number, a: number, b: number) => { g.beginPath(); for (let i = 0; i <= 30; i++) { const v = lerp(a, b, i / 30); g.lineTo(at(c, v), deck(v) + o); } g.stroke(); }; g.strokeStyle = m("#a83e3a"); g.lineCap = "round"; g.lineWidth = 2; P(-5, LEFT - 0.026, RIGHT + 0.026); g.lineWidth = 1.2; P(0, LEFT - 0.026, RIGHT + 0.026); for (let i = 0; i <= 10; i++) { const v = lerp(LEFT - 0.024, RIGHT + 0.024, i / 10); g.lineWidth = i % 5 ? 1.6 : 3; g.beginPath(); g.moveTo(at(c, v), deck(v) - (i % 5 ? 6 : 9)); g.lineTo(at(c, v), deck(v) + 5); g.stroke(); if (i % 5 === 0) { g.fillStyle = m("#e2b75a"); dot(g, at(c, v), deck(v) - 10.5, 1.9); } }
      }
      cranes = cranes.filter((b) => b.x > c.L - 80 && b.x < c.R + 80 && b.y > c.T - 40).slice(-30); g.lineCap = "round"; g.lineJoin = "round";
      for (const b of cranes) { b.x += b.vx * dt; b.y += (b.vy + Math.sin(t * 1.5 + b.p) * 3) * dt; const e = Math.sign(b.vx), f = Math.sin(t * 5.5 + b.p), z = b.s; g.save(); g.translate(b.x, b.y); g.scale((e * z) / 8, z / 8); g.rotate(-0.2); g.strokeStyle = "#ffffff"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(3, 0); g.quadraticCurveTo(8, -0.5, 13, -2.5); g.stroke(); g.strokeStyle = "#3a3450"; g.lineWidth = 0.8; g.beginPath(); g.moveTo(13, -2.5); g.lineTo(16, -2.8); g.moveTo(-5, 0.5); g.lineTo(-13, 2.5); g.stroke(); g.fillStyle = "#e0503f"; dot(g, 12.8, -3.2, 0.9); g.fillStyle = "#ffffff"; oval(g, 0, 0, 5.5, 2); for (const o of [1, 0.82]) { g.fillStyle = o === 1 ? "#ffffff" : "#e8e9f6"; g.beginPath(); g.moveTo(2.5, -0.5); g.quadraticCurveTo(1, -7 * f * o, -3, -12 * f * o); g.quadraticCurveTo(-4.5, -5 * f, -3, 0); g.fill(); g.fillStyle = "#3a3450"; g.beginPath(); g.moveTo(-1.3, -8.5 * f * o); g.lineTo(-3, -12 * f * o); g.lineTo(-4, -7 * f * o); g.fill(); } g.restore(); }
      if (!tale.now(5)) { const b = bellAt(c); g.save(); g.translate(b.x, b.y); g.scale(b.k, b.k); bellTower(g, 0, 0, m); g.restore(); }
      tale.tell(c, "front", m); grace.tell(c, "front", m); life.front(c);
      for (const e of [0, 1]) { // leaves at the near corners
        for (let i = 0; i < (c.wide ? 7 : 4); i++) { const x = at(c, e) + (e ? -1 : 1) * (i * 9 - 4), h = (c.wide ? 56 : 38) - i * 6.5, a = (e ? -1 : 1) * (0.1 + i * 0.11) + wind(x, t) * 0.18; g.save(); g.translate(x, H + 6); g.rotate(a); g.strokeStyle = g.fillStyle = mix(L[2], night ? "#0a1230" : "#1d3a40", 0.55); g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h); g.stroke(); for (let j = 1; j < 7; j++) for (const s1 of [-1, 1]) oval(g, s1 * 4.5, -h * (0.16 + j * 0.135), 5.5 - j * 0.35, 2.1, s1 * -0.6); g.restore(); }
      }
      const loose = Math.round(petals.length * (0.35 + 0.65 * share)); for (const q of petals.slice(0, loose)) { const f = (q.v + t * 0.028 * (0.7 + q.s * 0.3)) % 1, x = at(c, (q.u + t * 0.012 + f * 0.1) % 1) + Math.sin(t * 0.9 + q.p) * 12 + wind(at(c, q.u), t) * 26, y = 235 + f * 150; g.save(); g.translate(x, y); g.rotate(t * 1.1 + q.p); g.globalAlpha = Math.sin(f * Math.PI) * (night ? 0.75 : 0.95); g.fillStyle = q.s > 2 ? "#ffd9e6" : "#ffc0d6"; g.beginPath(); g.ellipse(0, 0, q.s * 1.25, q.s * (0.35 + 0.4 * Math.abs(Math.sin(t * 1.7 + q.p))), 0, 0, TAU); g.fill(); g.restore(); }
      if (dusk) for (const q of flies) { const a = Math.sin(t * 0.8 + q.p) ** 2, x = at(c, q.u) + Math.sin(t * 0.4 + q.p) * 20, y = q.y + Math.cos(t * 0.5 + q.p * 2) * 9; glow(g, x, y, 9, "#c9ff8a", a * 0.8); g.fillStyle = `rgba(240,255,190,${a})`; dot(g, x, y, 0.9); }
    },
  };
}
