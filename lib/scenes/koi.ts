import { leaf, phased } from "./air";
import { season, wind } from "../weather";
import { rnd } from "../art";
import { at, caustics, clamp, dot, down, fade, glow, H, lamp, mix, oval, TAU, type Ctx, type G, type Item, type Scene } from "./kit";
import { koiGraces } from "./graces-a";
import { koiTales, type Pond } from "./tales-a";
import { inKoi } from "./visits";

const POOL = { morning: ["#a5dcd6", "#79c9c8", "#4bacb4"], day: ["#86dad6", "#55c3c6", "#2d9fac"], evening: ["#5f5a8c", "#4d6a92", "#2c5c78"], night: ["#14305a", "#143d5e", "#0d2b48"] };
const KOI = [{ base: "#fffaf2", a: "#f0562b", b: "#f0562b" }, { base: "#fff6ea", a: "#e8472a", b: "#2a2636" }, { base: "#ff9d3c", a: "#ff7a1f", b: "#ffc070" }, { base: "#fffdf8", a: "#ef6a3a", b: "#2a2636" }, { base: "#ffd76a", a: "#f7b32e", b: "#fff1b5" }, { base: "#f7f3f0", a: "#2f2b3e", b: "#2f2b3e" }];
const N = 15;
type Fish = { rise: number; gulp: number; p: [number, number][]; a: number; v: number; tx: number; ty: number; until: number; s: number; look: (typeof KOI)[0]; spots: number[][]; ph: number };
/** Half the width of the fish, nose to tail. */
const girth = (u: number) => (u < 0.22 ? Math.sqrt(u / 0.22) * 0.92 + 0.06 : 0.98 * (1 - ((u - 0.22) / 0.78) ** 1.5) + 0.1);

function pad(g: G, r: number, turn: number, tint: (c: string) => string, seed: number) {
  g.save(); g.rotate(turn);
  const v = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); v.addColorStop(0, tint("#8fd07a")); v.addColorStop(0.75, tint(seed % 2 ? "#4fa866" : "#5fb566")); v.addColorStop(1, tint("#37895a"));
  g.fillStyle = v; g.beginPath(); g.moveTo(r * 0.12, 0); g.arc(0, 0, r, 0.2, TAU - 0.2); g.closePath(); g.fill();
  g.strokeStyle = fade(tint("#d9f3b8"), 0.5); g.lineWidth = r * 0.028; g.lineCap = "round";
  for (let i = 0; i < 9; i++) { const a = 0.45 + (i / 8) * (TAU - 0.9); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + 0.1) * r * 0.5, Math.sin(a + 0.1) * r * 0.5, Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88); g.stroke(); }
  g.restore();
}
/** Seen from above and a little to the side. Closed it is a bud, open it is a full lotus. */
function lotus(g: G, h: Item, s: number, t: number, tint: (c: string) => string) {
  const a = h.a, l = tint(mix(h.l, "#ffffff", 0.5)), c = tint(mix(h.c, "#ffffff", 0.12));
  for (const [n, len, off, z] of [[10, 1, 0, 0], [9, 0.8, 0.3, 0.35], [6, 0.56, 0.1, 0.7]]) for (let i = 0; i < n; i++) {
    const q = (i / n) * TAU + off + Math.sin(t * 0.4) * 0.03, open = 0.22 + a * 0.78, k = s * len * (0.72 + 0.28 * a), x = Math.cos(q) * k * open, y = Math.sin(q) * k * open * 0.8 - (1 - open) * s * 0.45 - z * s * 0.12, w = s * 0.27 * (0.75 + 0.25 * a);
    const v = g.createLinearGradient(0, 0, x, y); v.addColorStop(0, l); v.addColorStop(1, z > 0.5 ? mix(c, l, 0.35) : c);
    g.fillStyle = v; const nx = -Math.sin(q) * w, ny = Math.cos(q) * w * 0.8, oy = -z * s * 0.1;
    g.beginPath(); g.moveTo(0, oy); g.quadraticCurveTo(x * 0.6 + nx, y * 0.6 + ny + oy, x, y); g.quadraticCurveTo(x * 0.6 - nx, y * 0.6 - ny + oy, 0, oy); g.fill();
    g.strokeStyle = fade(tint(h.d), 0.16); g.lineWidth = 0.6; g.stroke();
  }
  if (a > 0.3) { g.fillStyle = tint("#ffd25e"); dot(g, 0, -s * 0.08, s * 0.17 * a); g.fillStyle = tint("#e8a02f"); for (let i = 0; i < 8; i++) dot(g, Math.cos(i * 0.785) * s * 0.2 * a, -s * 0.08 + Math.sin(i * 0.785) * s * 0.15 * a, s * 0.03); }
}

/** Seen from above, looking along +x. `air` 0 sits with its legs folded, 1 is stretched out in a leap. */
function toad(g: G, air: number, breath: number, m: (c: string) => string) {
  const skin = m("#5c8f3a"), dark = m("#3f6b2c"); g.lineCap = g.lineJoin = "round";
  for (const e of [-1, 1]) {
    const kx = -3 - air * 5, ky = e * (9 - air * 3.5), fx = -8 - air * 11, fy = e * (8.5 - air * 2.5);
    g.strokeStyle = dark; g.lineWidth = 3.6 - air * 0.8; g.beginPath(); g.moveTo(-6, e * 3.5); g.lineTo(kx, ky); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(kx, ky); g.lineTo(fx, fy); g.stroke();
    g.lineWidth = 0.9; for (const q of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx - Math.cos(q) * 3.6, fy + Math.sin(q) * 3.6 + e); g.stroke(); }
    g.lineWidth = 1.8; g.beginPath(); g.moveTo(4, e * 4.5); g.lineTo(6 + air * 3, e * (8 - air)); g.lineTo(9 + air * 4, e * (8.2 - air)); g.stroke();
  }
  const v = g.createRadialGradient(-1, -2, 1, 0, 0, 12); v.addColorStop(0, m("#8dbb55")); v.addColorStop(0.65, skin); v.addColorStop(1, dark); g.fillStyle = v;
  g.beginPath(); g.moveTo(13, 0); g.bezierCurveTo(12.5, -5.5, 6, -6.6 * breath, 0, -6.8 * breath); g.bezierCurveTo(-7, -6.6 * breath, -10.5, -3.6, -10.5, 0); g.bezierCurveTo(-10.5, 3.6, -7, 6.6 * breath, 0, 6.8 * breath); g.bezierCurveTo(6, 6.6 * breath, 12.5, 5.5, 13, 0); g.fill();
  g.strokeStyle = fade(m("#cfe39a"), 0.8); g.lineWidth = 0.9; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(7, e * 3.4); g.quadraticCurveTo(0, e * 4.6, -8, e * 2.2); g.stroke(); }
  g.fillStyle = fade(dark, 0.75); for (const [x, y, s] of [[-1, 0.6, 1.5], [-5, -1.4, 1.2], [3, -1.4, 1.1], [-4, 1.8, 0.9], [2, 2, 0.8]]) oval(g, x, y, s * 1.2, s);
  for (const e of [-1, 1]) { g.fillStyle = skin; dot(g, 7.6, e * 4.1, 2.3); g.fillStyle = m("#d9a93a"); dot(g, 7.9, e * 4.4, 1.6); g.fillStyle = "#17151f"; oval(g, 7.9, e * 4.5, 1.2, 0.6); }
}

export function koi(): Scene {
  const life = inKoi();
  const r = Math.random, s = rnd(6);
  let fish: Fish[] = [], rings: { x: number; y: number; age: number; k: number }[] = [], food: { x: number; y: number; age: number }[] = [], drip = 61, lastX = 0;
  const pads = [[0.06, 344, 30], [0.12, 366, 21], [0.955, 335, 33], [0.9, 364, 24], [0.985, 290, 18], [0.86, 176, 15], [0.9, 190, 11], [0.42, 372, 14]], petals = Array.from({ length: 13 }, () => ({ u: s(), v: s(), p: s() * TAU, s: 2.4 + s() * 1.8 })), fly = { x: 700, y: 220, tx: 700, ty: 220, until: 0, a: 0 };
  const dim = (c: Ctx) => (c.part === "night" ? 0.5 : c.part === "evening" ? 0.2 : 0);
  const goal = (c: Ctx, f: Fish) => { const top = c.wide ? c.T + 24 : c.low + 20; f.tx = at(c, c.wide ? 0.08 + r() * 0.88 : 0.08 + r() * 0.84); f.ty = c.wide && f.tx < at(c, 0.52) ? Math.min(330, Math.max(c.low + 24, 200) + r() * 120) : top + r() * (350 - top); f.until = c.t + 5 + r() * 6; };
  const born = (c: Ctx) => (fish = KOI.slice(0, c.wide ? 6 : 4).map((look, i) => {
    const spot = { tx: 0, ty: 0 } as Fish; goal(c, spot);
    const x = spot.tx, y = spot.ty, a = s() * TAU, size = [51, 44, 41, 38, 34, 43][i], f: Fish = { rise: 0, gulp: 0, p: Array.from({ length: N }, (_, j) => [x - Math.cos(a) * j * size * 0.115, y - Math.sin(a) * j * size * 0.115]), a, v: 16, tx: x, ty: y, until: 0, s: size, look, spots: Array.from({ length: 5 }, (_, j) => [0.08 + j * 0.18 + s() * 0.06, (s() - 0.5) * 1.1, 0.5 + s() * 0.65, s()]), ph: s() * TAU };
    return f;
  }));
  const swim = (c: Ctx, f: Fish) => {
    const { dt, t } = c, [x, y] = f.p[0];
    if (t > f.until || Math.hypot(f.tx - x, f.ty - y) < 26) goal(c, f);
    let want = Math.atan2(f.ty - y, f.tx - x), speed = 17 + 9 * Math.sin(t * 0.4 + f.ph);
    const mx = x - c.mouse.x, my = y - c.mouse.y, near = Math.hypot(mx, my);
    const far = (o: { x: number; y: number }) => Math.hypot(o.x - x, o.y - y), bite = food.length ? food.reduce((a, b) => (far(b) < far(a) ? b : a)) : null, gap = bite ? far(bite) : 999;
    if (bite) { want = Math.atan2(bite.y - y, bite.x - x); speed = Math.min(150, 45 + gap * 1.2); } // food matters more than the hand that throws it
    else if (near < 75 && c.mouse.push > 0.25 && f.rise < 0.1) { want = Math.atan2(my, mx); speed = 95; }
    if (bite && gap < 15) { food.splice(food.indexOf(bite), 1); f.gulp = 1; if (!rings.some((o) => o.age < 0.5 && far(o) < 40)) rings.push({ x: bite.x, y: bite.y, age: 0, k: 0.6 }); c.burst(bite.x, bite.y, ["#ffffff"], 4, "snow", 50); }
    const up = gap < 80 || f.gulp > 0; f.rise += (+up - f.rise) * (1 - Math.exp(-dt * (up ? 6 : 1.8))); f.gulp = Math.max(0, f.gulp - dt / 0.5);
    f.v += (speed - f.v) * (1 - Math.exp(-dt * (speed > f.v ? 4 : 0.9)));
    const turn = Math.atan2(Math.sin(want - f.a), Math.cos(want - f.a)); f.a += clamp(turn, -1, 1) * dt * (0.6 + f.v * (bite ? 0.05 : 0.022));
    const wag = f.a + Math.sin(t * (1.6 + f.v * 0.075) * 1.7 + f.ph) * 0.3, step = f.s * 0.115;
    f.p[0] = [x + Math.cos(wag) * f.v * dt, y + Math.sin(wag) * f.v * dt];
    for (let i = 1; i < N; i++) { const [a, b] = f.p[i - 1], d = Math.atan2(f.p[i][1] - b, f.p[i][0] - a); f.p[i] = [a + Math.cos(d) * step, b + Math.sin(d) * step]; }
  };
  const outline = (g: G, f: Fish, grow = 1) => {
    const side = (e: number) => f.p.map(([x, y], i) => { const [ax, ay] = f.p[Math.max(0, i - 1)], [bx, by] = f.p[Math.min(N - 1, i + 1)], l = Math.hypot(ax - bx, ay - by) || 1, w = girth(i / (N - 1)) * f.s * 0.2 * grow * e; return [x - ((ay - by) / l) * w, y + ((ax - bx) / l) * w]; });
    const q = [...side(1), ...side(-1).reverse()], n = q.length;
    g.beginPath(); g.moveTo((q[n - 1][0] + q[0][0]) / 2, (q[n - 1][1] + q[0][1]) / 2);
    for (let i = 0; i < n; i++) { const b = q[(i + 1) % n]; g.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + b[0]) / 2, (q[i][1] + b[1]) / 2); }
    g.closePath();
  };
  const dress = (c: Ctx, f: Fish) => {
    const { g, t } = c, d = dim(c) * 0.7, m = (x: string) => mix(x, "#12305a", d), dir = (i: number) => Math.atan2(f.p[i - 1][1] - f.p[i][1], f.p[i - 1][0] - f.p[i][0]), up = f.rise, [x0, y0] = f.p[0];
    g.save(); g.translate(x0, y0); g.scale(1 + up * 0.16, 1 + up * 0.16); g.translate(-x0, -y0); // it looks bigger as it comes up
    g.save(); g.translate(7, 11); g.fillStyle = "rgba(8,50,70,.2)"; outline(g, f, 1.05); g.fill(); g.restore();
    const fin = (i: number, len: number, wide: number) => { for (const e of [-1, 1]) { g.save(); g.translate(...f.p[i]); g.rotate(dir(i) + Math.PI + e * (0.75 + 0.22 * Math.sin(t * 2.2 + f.ph + i))); g.translate(0, 0); oval(g, len * 0.62, 0, len * 0.62, wide); g.restore(); } };
    g.fillStyle = fade(m(mix(f.look.base, "#ffffff", 0.35)), 0.72); fin(4, f.s * 0.3, f.s * 0.095); fin(9, f.s * 0.17, f.s * 0.055);
    const z = f.p[N - 1], back = Math.atan2(z[1] - f.p[N - 4][1], z[0] - f.p[N - 4][0]), sway = Math.sin(t * (1.6 + f.v * 0.075) * 1.7 + f.ph - 2.4) * 0.35, L = f.s * 0.42;
    g.save(); g.translate(...z); g.rotate(back + sway); g.beginPath(); g.moveTo(-3, 0); g.bezierCurveTo(L * 0.3, -L * 0.1, L * 0.7, -L * 0.5, L * 1.1, -L * 0.42); g.quadraticCurveTo(L * 0.72, -L * 0.06, L * 0.74, 0); g.quadraticCurveTo(L * 0.72, L * 0.06, L * 1.1, L * 0.42); g.bezierCurveTo(L * 0.7, L * 0.5, L * 0.3, L * 0.1, -3, 0); g.fill(); g.restore();
    g.save(); outline(g, f); g.fillStyle = m(f.look.base); g.fill(); g.clip();
    for (const [u, off, size, which] of f.spots) { const i = Math.min(N - 2, 1 + Math.floor(u * (N - 2))), q = dir(i), w = f.s * 0.2; g.fillStyle = m(which > 0.62 ? f.look.b : f.look.a); oval(g, f.p[i][0] - Math.sin(q) * off * w, f.p[i][1] + Math.cos(q) * off * w, w * size * 1.25, w * size * 0.8, q + off); }
    g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = f.s * 0.03; g.lineCap = "round"; g.beginPath(); f.p.slice(2, 11).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.restore();
    const q = dir(1), [hx, hy] = f.p[1]; g.fillStyle = "#231f33"; for (const e of [-1, 1]) dot(g, hx + Math.cos(q) * f.s * 0.02 - Math.sin(q) * e * f.s * 0.115, hy + Math.sin(q) * f.s * 0.02 + Math.cos(q) * e * f.s * 0.115, f.s * 0.022);
    if (up > 0.15) { // its mouth breaks the surface
      const x = hx + Math.cos(q) * f.s * 0.14, y = hy + Math.sin(q) * f.s * 0.14, o = up * (0.55 + 0.45 * Math.abs(Math.sin(t * 11 + f.ph)));
      g.fillStyle = m("#ffb7a2"); oval(g, x, y, f.s * 0.055, f.s * 0.08 * (0.5 + o * 0.6), q); g.fillStyle = m("#7a2f3c"); oval(g, x + Math.cos(q) * 0.8, y + Math.sin(q) * 0.8, f.s * 0.032, f.s * 0.055 * o, q);
      g.strokeStyle = `rgba(255,255,255,${up * 0.7})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, f.s * (0.18 + o * 0.06), f.s * (0.14 + o * 0.05), 0, 0, TAU); g.stroke();
    }
    g.restore();
  };
  type Seat = { x: number; y: number; r: number }; let seats: Seat[] = [], frog: { from: Seat; to: Seat; on: number; hop: number; until: number; left: number; a: number } | null = null; // on: which pad, -1 is the water
  const padAt = (x: number, y: number) => seats.findIndex((q) => q.r > 13 && Math.hypot(q.x - x, (q.y - y) / 0.86) < q.r);
  const perch = (i: number): Seat => { const q = seats[i], lotus = i >= seats.length - blooms; return { x: q.x + (lotus ? q.r * 0.42 : 0), y: q.y + (lotus ? q.r * 0.4 : 0), r: q.r }; }; // beside the flower, not on it
  let blooms = 0;
  const lure = (x: number, y: number, n: number, fast = false) => [...fish].sort((a, b) => Math.hypot(a.p[0][0] - x, a.p[0][1] - y) - Math.hypot(b.p[0][0] - x, b.p[0][1] - y)).slice(0, n).forEach((f, i) => { f.tx = x + (fast ? Math.cos(i * 2.1) * 52 : i * 26); f.ty = y + (fast ? Math.sin(i * 2.1) * 26 : i * 12); if (fast && Math.hypot(f.tx - f.p[0][0], f.ty - f.p[0][1]) > 60) f.v = Math.max(f.v, 92); }), shy = (x: number, y: number, far: number) => fish.forEach((f) => { const dx = f.p[0][0] - x, dy = f.p[0][1] - y, q = Math.hypot(dx, dy) || 1; if (q < far) { f.tx = f.p[0][0] + (dx / q) * 90; f.ty = clamp(f.p[0][1] + (dy / q || 1) * 90, 170, 360); f.v = Math.max(f.v, 62); } }), pond: Pond = { seats: [], lure, shy, toad }, tale = koiTales(pond), grace = koiGraces(lure);
  const leap = (c: Ctx, from: Seat, to: Seat, on: number, left: number) => { frog = { from, to, on, hop: 0, until: c.t + 3 + r() * 1.5, left, a: Math.atan2(to.y - from.y, to.x - from.x) }; rings.push({ x: from.x, y: from.y, age: 0, k: 0.8 }); };
  const visit = (c: Ctx, i: number) => {
    const to = perch(i); if (frog) { if (frog.on !== i && frog.hop >= 1) leap(c, frog.on < 0 ? frog.to : perch(frog.on), to, i, 1); return; }
    const e = to.x > at(c, 0.5) ? -1 : 1; leap(c, { x: to.x + e * 62, y: clamp(to.y - 26, c.T + 20, 350), r: 20 }, to, i, 1); c.burst(frog!.from.x, frog!.from.y, ["#ffffff"], 6, "snow", 55);
  };
  const leapfrog = (c: Ctx) => {
    if (!frog) return;
    const { g, t } = c, f = frog; f.hop += c.dt / 0.55;
    if (f.on >= seats.length) { frog = null; return; } // that pad is gone
    if (f.hop >= 1 && f.hop - c.dt / 0.55 < 1) { rings.push({ x: f.to.x, y: f.to.y, age: 0, k: f.on < 0 ? 1.4 : 1 }); if (f.on < 0) { c.burst(f.to.x, f.to.y, ["#ffffff"], 9, "snow", 70); frog = null; return; } }
    if (f.hop >= 1 && t > f.until) {
      const here = perch(f.on), next = seats.map((q, i) => ({ i, d: Math.hypot(q.x - here.x, q.y - here.y) })).filter((q) => q.i !== f.on && seats[q.i].r > 13).sort((a, b) => a.d - b.d)[0];
      if (f.left && next) leap(c, here, perch(next.i), next.i, 0); else { const e = here.x > at(c, 0.5) ? -1 : 1; leap(c, here, { x: here.x + e * 58, y: here.y - 30, r: 20 }, -1, 0); }
      return;
    }
    const e = clamp(f.hop), to = f.on < 0 ? f.to : perch(f.on), up = Math.sin(e * Math.PI), x = f.from.x + (to.x - f.from.x) * e, y = f.from.y + (to.y - f.from.y) * e, z = clamp(Math.min(f.to.r, 26) / 26, 0.62, 1) * (c.wide ? 1 : 0.95);
    g.fillStyle = `rgba(8,40,50,${0.3 - up * 0.12})`; oval(g, x + 2 + up * 12, y + 3 + up * 20, 11 * z, 7 * z, f.a);
    g.save(); g.translate(x, y - up * 26); g.rotate(f.a); g.scale(z * (1 + up * 0.28), z * (1 + up * 0.28)); toad(g, Math.min(1, up * 1.6), 1 + Math.sin(t * 3.2) * 0.03, (q) => mix(q, "#12305a", dim(c))); g.restore();
  };
  return {
    hot: (_, x, y) => padAt(x, y) >= 0,
    tap(c, x, y) { // a pinch of food, and all the koi come
      const i = padAt(x, y); if (i >= 0) return visit(c, i); // on a lily pad, the frog comes instead
      rings.push({ x, y, age: 0, k: 1.6 });
      for (let j = 0; j < 12 && food.length < 48; j++) food.push({ x: clamp(x + (r() - 0.5) * 76, c.L + 14, c.R - 14), y: clamp(y + (r() - 0.5) * 54, c.T + 14, 362), age: -r() * 0.25 });
    },
    back(c) {
      const g = c.g, p = c.part, q = rnd(19), d = dim(c), m = (x: string) => mix(x, "#102a50", d);
      g.fillStyle = down(g, c.T, H, POOL[p]); g.fillRect(c.L, 0, c.w, H);
      for (let i = 0; i < 90; i++) { g.fillStyle = fade(m(["#5b8f94", "#8fb7a8", "#3f7f8c", "#a8bfae"][i % 4]), 0.2 + q() * 0.14); oval(g, at(c, q()), 170 + q() * 210, 5 + q() * 12, 3 + q() * 7, q() * 3); }
      for (const u of [0.02, 0.5, 0.98]) glow(g, at(c, u), 370, 170, m("#1b6f80"), 0.35);
      { const r = rnd(111), n = c.wide ? 620 : 300; for (let i = 0; i < n; i++) { const x = at(c, r()), y = c.T + 30 + r() ** 0.8 * (H - c.T - 30), k = (2 + r() ** 2 * 7) * (0.6 + 0.5 * (y / H)), a = (0.1 + r() * 0.16) * (0.35 + 0.75 * (y / H)), tilt = r() * 3; g.fillStyle = fade(m("#0e5266"), a); oval(g, x + k * 0.22, y + k * 0.26, k, k * 0.68, tilt); g.fillStyle = fade(m(["#7fb0a8", "#a9c4b4", "#5b98a0", "#c4c9ae", "#8fa8b4"][i % 5]), a * 1.25); oval(g, x, y, k * 0.95, k * 0.62, tilt); g.fillStyle = fade("#ffffff", a * 0.55); oval(g, x - k * 0.25, y - k * 0.2, k * 0.42, k * 0.2, tilt); }
        for (let i = 0; i < (c.wide ? 26 : 12); i++) { const x = at(c, r()), y = 190 + r() * 180, q2 = r() * TAU, k = 4 + r() * 4; g.save(); g.translate(x, y); g.rotate(q2); g.fillStyle = fade(m(["#b88a4a", "#8a9a4f", "#a86a4a"][i % 3]), 0.34); g.beginPath(); g.moveTo(-k, 0); g.quadraticCurveTo(0, -k * 0.6, k, 0); g.quadraticCurveTo(0, k * 0.6, -k, 0); g.fill(); g.strokeStyle = fade("#ffffff", 0.16); g.lineWidth = 0.5; g.beginPath(); g.moveTo(-k, 0); g.lineTo(k, 0); g.stroke(); g.restore(); } } // pebbles and old leaves on the floor of the pond
      // the bank: smooth stones and moss at both corners
      for (const e of [0, 1]) for (let i = 0; i < 7; i++) {
        const x = at(c, e ? 1.005 - i * 0.021 : -0.005 + i * 0.021), y = 384 - (6 - i) * 7.5 + q() * 5, w = 17 + q() * 9;
        g.fillStyle = "rgba(8,50,70,.2)"; oval(g, x + 3, y + 5, w, w * 0.66);
        const v = g.createLinearGradient(0, y - w * 0.6, 0, y + w * 0.6); v.addColorStop(0, m(["#c9cfc8", "#b7bdb9", "#d3d1c4"][i % 3])); v.addColorStop(1, m("#7d8a8c")); g.fillStyle = v; oval(g, x, y, w, w * 0.64, (q() - 0.5) * 0.5);
        { const r = rnd(112 + i + e * 9); for (let j = 0; j < 22; j++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.85; g.fillStyle = fade(j % 2 ? "#ffffff" : m("#5d6a70"), 0.28); dot(g, x + Math.cos(a) * d * w, y + Math.sin(a) * d * w * 0.58, 0.4 + r() * 0.8); } g.strokeStyle = fade(m("#5d6a70"), 0.4); g.lineWidth = 0.6; g.beginPath(); g.moveTo(x - w * 0.5, y + r() * 4); g.lineTo(x - w * 0.1, y + 2); g.lineTo(x + w * 0.4, y - r() * 4); g.stroke(); }
        if (i % 2) { g.fillStyle = fade(m("#86b86a"), 0.85); oval(g, x - 4, y - w * 0.36, w * 0.5, w * 0.2, -0.1); }
      }
    },
    live(c) {
      const { g, t, dt } = c, d = dim(c), night = c.part === "night", tint = (x: string) => mix(x, "#12305a", d);
      if (fish.length !== (c.wide ? 6 : 4) || Math.abs(c.w - lastX) > 60) { born(c); lastX = c.w; if (c.still) for (let i = 0; i < 90; i++) { c.dt = 0.04; c.t += 0.04; fish.forEach((f) => swim(c, f)); } }
      caustics(c, c.T, H, night ? 0.12 : c.part === "evening" ? 0.24 : 0.5);
      if (night) { const x = at(c, c.wide ? 0.68 : 0.8), y = Math.max(c.T + 60, c.wide ? 0 : c.low + 44); glow(g, x, y, 90, "#dfe8ff", 0.45); const blob = new Path2D(); for (let i = 0; i <= 64; i++) { const q = (i / 64) * TAU; blob.lineTo(x + Math.cos(q) * 16 + Math.sin(t * 1.4 + Math.sin(q) * 6) * 1.7, y + Math.sin(q) * 16); } phased(g, x, y, 16, () => { g.fillStyle = "rgba(255,250,232,.82)"; g.fill(blob); }, "#2b4a78"); }
      for (const f of fish) { if (!c.still) swim(c, f); if (f.rise < 0.25) dress(c, f); }
      food = food.filter((f) => (f.age += dt) < 14);
      // the skin of the water lies over the fish
      g.save(); g.globalAlpha = 0.16; g.fillStyle = POOL[c.part][1]; g.fillRect(c.L, c.T, c.w, H - c.T); g.restore();
      for (const f of fish) if (f.rise >= 0.25) dress(c, f); // but not over the ones that come up to eat
      for (const [u, y, k] of c.wide ? [[0.17, 262, 1.5], [0.79, 246, 1.35]] : [[0.17, c.low + 58, 1.3], [0.68, c.low + 92, 1.2]]) { const X = at(c, u) + Math.sin(t * 0.17 + u * 9) * 5, Y = y + Math.sin(t * 1.1 + u * 9) * 1.1, w = wind(X, t); g.save(); g.translate(X + w * 5, Y); g.rotate(w * 0.2); lamp(g, 0, 0, k, night ? 1 : c.part === "evening" ? 0.85 : 0.3, 0.9 + 0.1 * Math.sin(t * 6 + u * 20), tint); g.restore(); } // two lamps afloat, which lean in the wind
      if (t > drip) { drip = t + 1.6 + r() * 2.6; rings.push({ x: at(c, r()), y: Math.max(c.low, 180) + r() * 170, age: 0, k: 0.8 }); }
      if (c.mouse.push > 0.97 && (!rings.length || Math.hypot(rings[rings.length - 1].x - c.mouse.x, rings[rings.length - 1].y - c.mouse.y) > 32)) rings.push({ x: c.mouse.x, y: c.mouse.y, age: 0, k: 1.1 });
      rings = rings.filter((o) => (o.age += dt) < 2.6).slice(-26);
      for (const o of rings) for (let j = 0; j < 3; j++) { const a = o.age - j * 0.26; if (a > 0) { g.strokeStyle = `rgba(255,255,255,${0.5 * clamp(1 - a / 2.2)})`; g.lineWidth = 1.1; g.beginPath(); g.ellipse(o.x, o.y, a * 21 * o.k, a * 16 * o.k, 0, 0, TAU); g.stroke(); } }
      life.back(c); pond.seats = seats; tale.tell(c, "back", tint);
      const seen: Seat[] = [];
      const float = (x: number, y: number, k: number, i: number, size: number) => { const X = x + Math.sin(t * 0.35 + i * 2) * 2.5, Y = y + Math.cos(t * 0.42 + i) * 2; g.fillStyle = "rgba(8,50,70,.22)"; oval(g, X + 4, Y + 7, size * k, size * k * 0.86); g.save(); g.translate(X, Y); g.scale(1, 0.86); pad(g, size * k, i * 1.9 + Math.sin(t * 0.2 + i) * 0.09, tint, i); g.restore(); seen.push({ x: X, y: Y, r: size * k }); return [X, Y]; };
      const low = tale.now(2); pads.forEach(([u, y, size], i) => { if (!(y > c.T + 40 && (c.wide || y > c.low + 20))) return; const s = low && size === 33 ? low.mem.sink ?? 0 : 0; g.globalAlpha = 1 - s * 0.68; float(at(c, u), y + s * 3, 1 - s * 0.07, i, size); g.globalAlpha = 1; });
      tale.tell(c, "mid", tint); grace.tell(c, "mid", tint); life.mid(c);
      const n = c.items.length, k = n > 9 ? 0.72 : 1;
      c.spots = c.items.map((h, i) => {
        const [x, y] = float(at(c, (i + 0.7) / (n + 0.4)), [338, 318, 350][i % 3], k * (1 + (i % 4) * 0.05), i + 3, 26);
        if (h.a > 0.05) glow(g, x, y - 5, 48 * k, h.l, h.a * (night ? 0.7 : 0.4));
        g.save(); g.translate(x, y - 2); lotus(g, h, 21 * k * (1 + (i % 4) * 0.05), t + i, tint); g.restore();
        return { x, y, r: 27 * k };
      });
      seats = seen; blooms = n; leapfrog(c); tale.tell(c, "front", tint);
      for (const f of food) { if (f.age < 0) continue; const fall = clamp(1 - f.age / 0.35), y = f.y - fall * fall * 60, x = f.x + Math.sin(t * 1.5 + f.y) * 1.2; g.fillStyle = "rgba(8,50,70,.28)"; oval(g, x + 2 + fall * 12, f.y + 3, 3.2, 2.2); g.fillStyle = tint("#b9682a"); dot(g, x, y, 3.2); g.fillStyle = tint("#ffc266"); dot(g, x - 0.7, y - 0.8, 2.1); }
      for (const q of petals) { const x = at(c, (q.u + t * 0.006 + Math.sin(t * 0.2 + q.p) * 0.01) % 1), y = Math.max(c.T, 150) + ((q.v * 230 + t * 1.8) % 230); g.save(); g.translate(x, y); g.rotate(q.p + t * 0.12 + wind(x, t) * 0.5); if (season() === "autumn") { leaf(g, q.s * 0.3, tint(["#d9562f", "#e8953a", "#c23d33"][Math.floor(q.p * 3) % 3])); g.restore(); continue; } g.fillStyle = tint("#ffc9d8"); g.beginPath(); g.moveTo(0, -q.s); g.bezierCurveTo(q.s, -q.s * 0.8, q.s * 0.8, q.s * 0.8, 0, q.s); g.bezierCurveTo(-q.s * 0.8, q.s * 0.8, -q.s, -q.s * 0.8, 0, -q.s); g.fill(); g.restore(); }
      if (night || c.part === "evening") for (let i = 0; i < 12; i++) { const x = at(c, ((i * 0.37) % 1)) + Math.sin(t * 0.4 + i * 2) * 26, y = 200 + ((i * 53) % 150) + Math.cos(t * 0.5 + i) * 14; glow(g, x, y, 9, "#f4ff9a", Math.max(0, Math.sin(t * 1.3 + i * 1.7)) * 0.95); }
      else { // a dragonfly that darts, then hangs still
        if (t > fly.until) { fly.until = t + 1.6 + r() * 3; fly.tx = at(c, c.wide ? 0.5 + r() * 0.45 : 0.1 + r() * 0.8); fly.ty = Math.max(c.low + 14, 185) + r() * 110; }
        const e = 1 - Math.exp(-dt * 3.4), dx = fly.tx - fly.x, dy = fly.ty - fly.y; fly.x += dx * e; fly.y += dy * e; if (Math.hypot(dx, dy) > 12) fly.a = Math.atan2(dy, dx);
        g.fillStyle = "rgba(8,50,70,.16)"; oval(g, fly.x + 12, fly.y + 20, 9, 2, fly.a);
        g.save(); g.translate(fly.x, fly.y + Math.sin(t * 5) * 1.2); g.rotate(fly.a);
        for (const w of [-1, 1]) for (const b of [0.25, -0.35]) { g.save(); g.rotate(w * (1.45 + b + Math.sin(t * 46) * 0.16)); g.fillStyle = "rgba(255,255,255,.62)"; oval(g, 10, 0, 10, 2.5); g.restore(); }
        g.strokeStyle = "#1f6fa8"; g.lineWidth = 2.1; g.lineCap = "round"; g.beginPath(); g.moveTo(3, 0); g.lineTo(-15, 0); g.stroke(); g.fillStyle = "#164f82"; dot(g, 5, 0, 2.7); g.restore();
      }
      life.front(c);
    },
  };
}
