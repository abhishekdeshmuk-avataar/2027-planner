import { chisel, pebbles, sward } from "./detail";
import { gust } from "../weather";
import { rnd } from "../art";
import { at, boing, clamp, cloud, dot, down, fade, glow, H, lerp, mix, moonAt, orb, oval, peak, pine, rays, ridge, shade, TAU, turf, wind, type Ctx, type G, type Item, type Part, type Scene } from "./kit";
import { peakGraces } from "./graces-a";
import { peakTales } from "./tales-a";
import { gapAt, inPeaks } from "./visits";

const SKY: Record<Part, string[]> = { morning: ["#a5b8e6", "#dfc3dd", "#ffc6b6", "#ffe5b9"], day: ["#66b2f0", "#a3d5f8", "#dcf0fb", "#fbf6e2"], evening: ["#54479c", "#b062a8", "#ff8c8a", "#ffcb8c"], night: ["#0e1a4a", "#233b80", "#40639f", "#7f97c2"] };
const ROCK: Record<Part, string[]> = { morning: ["#e2c8d0", "#8b96d3", "#fffaf6", "#c3cbee"], day: ["#d3d2e2", "#7f98d2", "#ffffff", "#c2d6f4"], evening: ["#d597b0", "#7c5cab", "#fff0ea", "#d3a7d6"], night: ["#566ca6", "#304684", "#dfe9ff", "#8ea5d8"] };
const LAND: Record<Part, string[]> = { morning: ["#b9d0a0", "#93bb8a", "#6fa382", "#4f8a74"], day: ["#aed88c", "#83c274", "#56a467", "#39875a"], evening: ["#a58f98", "#7f7a92", "#5f6786", "#464f76"], night: ["#3c6680", "#2d5470", "#20425f", "#16304c"] };
const lawn = (x: number) => 312 + Math.sin(x * 0.008 + 0.5) * 7;
/** The big mountain, in shares of its width and height. Its top is 0,0. */
type P = [number, number][];
const BODY: P = [[0, 0], [0.07, 0.16], [0.16, 0.36], [0.24, 0.33], [0.34, 0.5], [0.48, 0.62], [0.6, 0.8], [0.8, 1.04], [-0.78, 1.04], [-0.62, 0.85], [-0.5, 0.62], [-0.36, 0.52], [-0.22, 0.34], [-0.16, 0.3], [-0.1, 0.2]];
const RIBS: P[] = [[[-0.16, 0.3], [-0.22, 0.34], [-0.36, 0.52], [-0.45, 0.78], [-0.52, 1.04], [-0.2, 1.04], [-0.25, 0.78], [-0.15, 0.6], [-0.21, 0.45]], [[-0.07, 0.36], [0, 0.34], [0.05, 0.5], [0, 0.64], [0.07, 0.82], [0.03, 1.04], [-0.1, 1.04], [-0.06, 0.8], [-0.12, 0.6]], [[0.24, 0.33], [0.3, 0.52], [0.25, 0.7], [0.32, 1.04], [0.18, 1.04], [0.2, 0.72], [0.15, 0.5]], [[0.48, 0.62], [0.6, 0.8], [0.8, 1.04], [0.55, 1.04], [0.5, 0.82]], [[-0.5, 0.62], [-0.62, 0.85], [-0.78, 1.04], [-0.64, 1.04], [-0.56, 0.86]]];
const CAP: P = [[0, 0], [-0.1, 0.2], [-0.16, 0.3], [-0.12, 0.38], [-0.075, 0.31], [-0.035, 0.42], [0.015, 0.34], [0.065, 0.45], [0.11, 0.35], [0.16, 0.36], [0.07, 0.16]], LEE: P = [[0, 0], [-0.1, 0.2], [-0.16, 0.3], [-0.12, 0.38], [-0.075, 0.31], [-0.045, 0.18]];
const TRAIL: P = [[-0.17, 0.98], [-0.27, 0.87], [-0.1, 0.77], [-0.25, 0.65], [-0.07, 0.55], [-0.15, 0.42], [-0.02, 0.28], [-0.035, 0.14], [0, 0.015]];
const hill = (c: Ctx) => { const y = c.wide ? c.T + 34 : c.low + 20; return { x: at(c, c.wide ? 0.6 : 0.56), y, w: c.wide ? 430 : 240, h: 318 - y }; };
const LEG = TRAIL.slice(1).map(([x, y], i) => Math.hypot(x - TRAIL[i][0], (y - TRAIL[i][1]) * 0.7)), LONG = LEG.reduce((a, b) => a + b, 0);
/** A place on the trail: 0 is the foot, 1 the summit. */
const onTrail = (c: Ctx, f: number) => { const m = hill(c); let d = clamp(f) * LONG, i = 0; while (i < LEG.length - 1 && d > LEG[i]) d -= LEG[i++]; const k = clamp(d / LEG[i]), [a, b] = TRAIL[i], [X, Y] = TRAIL[i + 1]; return { x: m.x + lerp(a, X, k) * m.w, y: m.y + lerp(b, Y, k) * m.h, e: X > a ? 1 : -1 }; };
const back = (x: number) => { const v = x - 1; return 1 + 2.4 * v * v * v + 1.4 * v * v; }; // a spring that overshoots a little

/** A habit's tree. `a` 0 is a seedling, 1 is a tall fir; the branches push out one after another. */
function tree(g: G, h: Item, S: number, lean: number, tint: (x: string) => string, t: number) {
  const a = h.a, up = 0.2 + 0.8 * back(clamp(a * 1.05)), T = S * up;
  g.save(); g.transform(1, 0, -lean, 1, 0, 0);
  if (a < 0.6) { // two seed leaves on a stem
    g.save(); g.globalAlpha = 1 - a / 0.6; g.strokeStyle = tint("#4c8a4a"); g.lineWidth = S * 0.026; g.lineCap = "round"; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(S * 0.012, -S * 0.1, 0, -S * 0.2); g.stroke();
    for (const e of [-1, 1]) { g.save(); g.translate(0, -S * 0.17); g.rotate(e * (0.95 + Math.sin(t * 1.6 + e) * 0.08)); g.fillStyle = tint(e < 0 ? "#8fd065" : "#6dba58"); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-S * 0.06, -S * 0.08, 0, -S * 0.17); g.quadraticCurveTo(S * 0.06, -S * 0.08, 0, 0); g.fill(); g.restore(); }
    g.fillStyle = tint(h.c); dot(g, 0, -S * 0.225, S * 0.03); g.restore();
  }
  if (a > 0.04) {
    g.fillStyle = tint("#8a5a44"); g.fillRect(-S * 0.035 * up, -T * 0.16, S * 0.07 * up, T * 0.17); g.fillStyle = tint("#6b4238"); g.fillRect(0, -T * 0.16, S * 0.035 * up, T * 0.17);
    for (let i = 0; i < 5; i++) {
      const k = back(clamp(a * 2.1 - i * 0.24)); if (k <= 0.02) continue; const b = -T * (0.11 + i * 0.165), w = S * (0.31 - i * 0.05) * k, u = T * 0.31, li = tint(mix("#4fa974", "#8fd58a", i * 0.13)), da = tint(mix("#2c7a62", "#4fa574", i * 0.11));
      g.fillStyle = li; g.beginPath(); g.moveTo(0, b - u); g.lineTo(-w, b); g.quadraticCurveTo(-w * 0.5, b + S * 0.035, 0, b + S * 0.012); g.fill();
      g.fillStyle = da; g.beginPath(); g.moveTo(0, b - u); g.lineTo(w, b); g.quadraticCurveTo(w * 0.5, b + S * 0.035, 0, b + S * 0.012); g.fill();
    }
    if (a > 0.55) for (let i = 0; i < 11; i++) { const f = i / 11, y = -T * (0.15 + f * 0.7), w = S * (1 - f) * 0.23, x = Math.sin(i * 2.4) * w, z = S * 0.026 * back(clamp((a - 0.55) * 3 - f * 0.4)); if (z <= 0) continue; g.fillStyle = tint(h.l); for (let j = 0; j < 5; j++) { const q = (j / 5) * TAU + i; dot(g, x + Math.cos(q) * z, y + Math.sin(q) * z, z * 0.78); } g.fillStyle = tint(h.c); dot(g, x, y, z * 0.62); } // it blossoms in the habit's colour
  }
  g.restore();
}

export function peaks(): Scene {
  const life = inPeaks(), spotFor = { top: { x: 0, y: 0, w: 1, h: 1 }, gap: (r: number) => r }, tale = peakTales(spotFor, lawn), high = { top: spotFor.top, body: BODY }, grace = peakGraces(high);
  const R = Math.random, s = rnd(51), clouds = [0, 1, 2, 3].map((i) => ({ u: i / 4 + s() * 0.1, y: 60 + ((i * 53) % 120), s: 0.5 + s() * 0.45 })), motes = Array.from({ length: 34 }, () => ({ u: s(), y: 190 + s() * 180, p: s() * TAU, r: 0.8 + s() * 1.4 })), stars = Array.from({ length: 80 }, () => ({ u: s(), v: s(), r: 0.5 + s() * 1.1, p: s() * TAU }));
  const grass = turf(44, [
    { y: (x) => lawn(x) + 4, gap: 5, h: [4, 10], n: 2, thick: () => 0.7 },
    { y: (x) => lawn(x) + 18 + ((x * 7) % 34), gap: 11, h: [6, 15], n: 4, tips: ["#ffffff", "#ffd66e", "#ffa8c4", "#b9a4ff"], bloom: 0.08, thick: (x) => 0.55 + 0.35 * Math.sin(x * 0.02) },
    { y: () => H + 5, gap: 4.5, h: [16, 36], n: 2, tips: ["#ffffff", "#ff9db8", "#ffd66e", "#b9a4ff"], bloom: 0.08, thick: (x) => 0.7 + 0.3 * Math.sin(x * 0.026) },
    { y: () => H + 6, gap: 5, h: [10, 24], n: 2 },
  ]);
  type Bird = { x: number; y: number; vx: number; vy: number; p: number; s: number }; let birds: Bird[] = [], blooms: { x: number; y: number; age: number; k: string; s: number }[] = [], lit = 1, puff = 0, jump = 0, climb = -1, top = 0, nextBirds = 61, slide: { x: number; y: number; age: number; v: number }[] = [];
  const sheep = [0.2, 0.5, 0.655].map((u, i) => ({ u, home: u, hop: 0, e: i % 2 ? 1 : -1, y: [330, 325, 336][i], until: 63 + i * 2, eat: i * 2 }));
  const flock = (x: number, y: number, n: number, way: number) => { for (let i = 0; i < n; i++) birds.push({ x: x + (R() - 0.5) * 26, y: y + (R() - 0.5) * 18, vx: way * (42 + R() * 34), vy: -22 - R() * 30, p: R() * TAU, s: 4.5 + R() * 3.5 }); };
  const cabin = (c: Ctx) => ({ x: at(c, c.wide ? 0.812 : 0.86), y: 331, k: c.wide ? 1.3 : 0.8 }), herd = (c: Ctx) => (c.wide ? sheep : sheep.slice(0, 1)), dim = (c: Ctx) => (c.part === "night" ? 0.38 : c.part === "evening" ? 0.16 : 0);
  const ranges = (c: Ctx) => {
    const g = c.g, [a, b, w, d] = ROCK[c.part], S = SKY[c.part], k = c.wide ? 1 : 0.6;
    for (const [u, W, h, seed, far] of [[0.1, 210, 128, 4, 0.55], [0.36, 230, 112, 8, 0.6], [0.86, 250, 152, 6, 0.5], [0.99, 200, 128, 15, 0.5], [0.24, 170, 84, 19, 0.3], [0, 180, 104, 23, 0.25], [0.93, 230, 112, 27, 0.25]]) peak(g, at(c, u), 316, W * k, h * k, seed, mix(a, S[2], far), mix(b, S[2], far), mix(w, S[2], far * 0.5), mix(d, S[2], far * 0.6), 0.3);
  };
  return {
    pace: 1.5,
    hot(c, x, y) { const b = cabin(c), m = onTrail(c, climb); return Math.hypot(x - m.x, y - m.y + 16) < 22 || (Math.abs(x - b.x) < 38 * b.k && y > b.y - 52 * b.k && y < b.y) || herd(c).some((q) => Math.hypot(at(c, q.u) - x, q.y - 9 - y) < 17); },
    tap(c, x, y) {
      const b = cabin(c), m = onTrail(c, climb), M = hill(c), i = c.spots.findIndex((q, j) => j < c.items.length && Math.hypot(q.x - x, q.y - y) < q.r), sh = herd(c).find((q) => Math.hypot(at(c, q.u) - x, q.y - 9 - y) < 17);
      if (Math.hypot(x - m.x, y - m.y + 16) < 22) { jump = 1; return c.burst(m.x, m.y - 30, ["#ffd34d", "#ff8fa8", "#ffffff"], 16, "spark", 80); }
      if (i >= 0) { flock(x, y - 20, 6, R() < 0.5 ? -1 : 1); return c.burst(x, y - 10, c.items[i].on ? ["#5fae72", c.items[i].l, "#8fd08a"] : ["#8fd065", "#6dba58"], 11, "petal", 34); }
      if (sh) { sh.hop = 1; sh.e *= -1; return; }
      if (Math.abs(x - b.x) < 38 * b.k && y > b.y - 52 * b.k && y < b.y) { lit = lit ? 0 : 1; puff = 1; return; }
      if (y > lawn(x) + 4) { for (let j = 0; j < 5; j++) blooms.push({ x: x + (R() - 0.5) * 66, y: clamp(y + (R() - 0.5) * 22, lawn(x) + 8, 376), age: -j * 0.06, k: ["#ff8fa8", "#ffd34d", "#b48bf0", "#ffffff", "#ff9d6b"][Math.floor(R() * 5)], s: 0.9 + R() * 0.8 }); return; } // flowers come up where you touch the grass
      if (y > M.y - 6 && y < M.y + M.h * 0.5 && Math.abs(x - M.x) < M.w * 0.04 + (y - M.y) * 0.75) { for (let j = 0; j < 22; j++) slide.push({ x: x + (R() - 0.5) * 30, y: y + (R() - 0.5) * 10, age: -R() * 0.3, v: 30 + R() * 40 }); return; } // loose snow
      flock(x, y, 8, x > at(c, 0.6) ? -1 : 1);
    },
    back(c) {
      const g = c.g, p = c.part, q = rnd(12), S = SKY[p], [a, b, w, d] = ROCK[p], L = LAND[p], m = hill(c);
      g.fillStyle = down(g, c.T, 310, S); g.fillRect(c.L, 0, c.w, H); glow(g, at(c, 0.7), 270, 380, S[3], 0.8);
      ranges(c);
      const put = (pts: P, color: string | CanvasGradient) => { g.fillStyle = color; g.beginPath(); pts.forEach(([x, y]) => g.lineTo(m.x + x * m.w, m.y + y * m.h)); g.fill(); };
      const mist = (y: number, h: number, k: number) => { g.fillStyle = down(g, y, y + h, [fade(mix(S[3], "#ffffff", 0.3), 0), fade(mix(S[3], "#ffffff", 0.3), k)]); g.fillRect(c.L, y, c.w, h); }; mist(226, 90, p === "night" ? 0.28 : 0.62);
      put(BODY, down(g, m.y, m.y + m.h, [mix(a, "#ffffff", 0.18), a, mix(a, S[3], 0.3)])); for (const r of RIBS) put(r, down(g, m.y, m.y + m.h, [b, b, mix(b, S[2], 0.4)])); put(CAP, w); put(LEE, d);
      g.save(); g.beginPath(); BODY.forEach(([x, y]) => g.lineTo(m.x + x * m.w, m.y + y * m.h)); g.clip(); // the grain of the rock
      for (let i = 0; i < 520; i++) { const x = m.x + (q() - 0.5) * 1.5 * m.w, y = m.y + q() * m.h; g.fillStyle = i % 2 ? "rgba(255,255,255,.14)" : "rgba(70,60,130,.08)"; g.fillRect(x, y, 0.8 + q() * 1.6, 1 + q() * 5); }
      chisel(g, m.x, m.y, m.w * 0.74, m.h, c.wide ? 300 : 170, 61, mix(a, "#ffffff", 0.55), mix(b, S[0], 0.35), 0.24, 0.3); chisel(g, m.x, m.y, m.w * 0.42, m.h * 0.44, 46, 62, "#ffffff", mix(d, b, 0.35), 0.34, 0.12);
      g.restore();
      const T = (x: string) => mix(x, "#1a2a5e", dim(c)); g.fillStyle = mix(L[0], S[3], 0.4); const r1 = ridge(c, 9, 306, 6, 120, 0); for (let x = c.L - 4; x < c.R + 6; x += (12 + q() * 26) * (c.wide ? 1 : 0.7)) pine(g, x, r1(x) + 5, 22 + q() * 30, mix(T("#4d9a8c"), S[2], 0.32));
      g.fillStyle = down(g, 306, H, [L[0], L[1], L[2]]); g.beginPath(); g.moveTo(c.L, H); for (let x = c.L; x <= c.R + 6; x += 6) g.lineTo(x, lawn(x)); g.lineTo(c.R, H); g.fill();
      g.fillStyle = fade(L[2], 0.35); g.beginPath(); g.moveTo(c.L, H); for (let x = c.L; x <= c.R + 6; x += 6) g.lineTo(x, 352 + Math.sin(x * 0.011 + 2) * 9); g.lineTo(c.R, H); g.fill();
      sward(c, (x) => lawn(x) + 3, H, 260, mix(L[0], "#ffffff", 0.22), L[3], 64, p === "night" ? [] : ["#ffffff", "#ffe08a", "#f7b6cc"]); pebbles(c, (x) => lawn(x) + 12, H, 26, [mix(a, L[2], 0.3), mix(b, L[2], 0.35)], L[3], 65);
      const f = onTrail(c, 0), door = cabin(c); g.strokeStyle = fade(mix("#f3e2b8", L[1], p === "night" ? 0.6 : 0.2), 0.75); g.lineCap = "round"; for (const [w0, o] of [[9, 0], [6, 1]]) { g.lineWidth = w0; g.globalAlpha = o ? 1 : 0.5; g.beginPath(); g.moveTo(door.x, door.y + 2); g.bezierCurveTo(door.x - 20, 366, at(c, 0.6), 340, at(c, 0.52), 346); g.bezierCurveTo(at(c, 0.46), 350, f.x + 60, 334, f.x, f.y + 6); g.stroke(); } g.globalAlpha = 1; // the path from the door to the trail
      if (p === "night" || p === "evening") shade(c, S[0], p === "night" ? 0.4 : 0.5);
    },
    live(c) {
      const { g, t, dt } = c, p = c.part, night = p === "night", dusk = night || p === "evening", S = SKY[p], L = LAND[p], D = dim(c), T = (x: string) => (D ? mix(x, "#1a2a5e", D) : x), M = hill(c), n = c.items.length, share = n ? c.items.filter((h) => h.on).length / n : 0;
      jump = Math.max(0, jump - dt / 1.1); puff = Math.max(0, puff - dt * 0.5);
      if (night) for (const s0 of stars) { const x = at(c, s0.u), y = c.T + s0.v * 150; if (Math.abs(x - M.x) < (y - M.y) * 0.8) continue; const a = 0.3 + 0.7 * Math.sin(t * 1.3 + s0.p) ** 2; g.fillStyle = `rgba(255,255,255,${a})`; dot(g, x, y, s0.r); if (s0.r > 1.3) glow(g, x, y, 8, "#ffffff", a * 0.6); }
      { // the sun or the moon, beside the summit
        const x = at(c, c.wide ? 0.795 : 0.87), y = c.wide ? (p === "day" ? 186 : 204) : c.low + 34, r = c.wide ? 30 : 19; g.save(); g.beginPath(); g.rect(c.L, 0, c.w, H); g.moveTo(M.x, M.y); for (const [a, b] of [...BODY].reverse()) g.lineTo(M.x + a * M.w, M.y + b * M.h); g.clip("evenodd");
        if (night) moonAt(g, x, y - 12, r * 0.85); else { glow(g, x, y, r * 5, p === "evening" ? "#ffb072" : "#fff0b8", 0.9); orb(g, x, y, r, "#fffbe8", p === "evening" ? "#ffb46b" : "#ffdc86"); } if (!night) rays(g, x, y, r, c.wide ? 420 : 220, "#fff3cf", 0.42, t); g.restore();
      }
      for (const b of clouds) cloud(g, c.L - 180 + ((b.u * (c.w + 360) + t * (4 + b.s * 5)) % (c.w + 360)), Math.max(c.T + b.y * (c.T > 100 ? 0.35 : 1), c.wide ? 0 : c.low - 26 + b.y * 0.3), b.s * (c.wide ? 1 : 0.6), dusk ? mix(S[2], "#ffffff", 0.4) : "#ffffff", mix(S[1], "#ffffff", 0.45), night ? 0.3 : 0.8);
      { const x = M.x, y = M.y + 3; for (let i = 0; i < 12; i++) { const a = (t * 0.22 + i / 12) % 1; g.fillStyle = `rgba(255,255,255,${0.5 * Math.sin(a * Math.PI)})`; oval(g, x + a * 70 + Math.sin(i * 5) * 4, y + a * 12 + Math.sin(i * 9 + t) * 4, 4 + a * 10, 1.5 + a * 3); } } // wind lifts snow off the top
      slide = slide.filter((q) => (q.age += dt) < 1.8); for (const q of slide) if (q.age > 0) { q.v += 70 * dt; q.y += q.v * dt; q.x += (q.x > M.x ? 1 : -1) * q.v * 0.45 * dt; g.fillStyle = `rgba(255,255,255,${0.85 * (1 - q.age / 1.8)})`; dot(g, q.x, q.y, 3 + q.age * 6); }
      // the trail, and how far up you are today
      if (climb < 0 || c.still) climb = c.still ? share : 0; const step0 = clamp(share - climb, -1, 1), going = Math.abs(step0) > 0.004, speed = Math.sign(step0) * Math.min(Math.abs(step0), dt * 0.16); climb = clamp(climb + speed);
      for (let i = 0; i <= 46; i++) { const f = i / 46, q = onTrail(c, f), been = f <= climb; if (been) glow(g, q.x, q.y, 7, "#ffd34d", 0.8); g.fillStyle = "rgba(60,50,120,.35)"; dot(g, q.x + 0.5, q.y + 0.9, been ? 2.5 : 1.9); g.fillStyle = been ? "#ffd34d" : "#ffffff"; dot(g, q.x, q.y, been ? 2.4 : 1.8); }
      const flag = (x: number, y: number, k: number, z: number) => { g.strokeStyle = T("#fff6ea"); g.lineWidth = 1.8 * z; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 22 * z); g.stroke(); const q = gust(x, t), w = Math.sin(t * (4 + k)) * (1.3 + q * 1.8) - q * 2.5; g.fillStyle = T(k === 1 ? "#ff6f61" : "#ffb53c"); g.beginPath(); g.moveTo(x, y - 22 * z); g.quadraticCurveTo(x + 7 * z, y - 24 * z + w, x + 15 * z, (y - 17 * z) + w); g.quadraticCurveTo(x + 7 * z, y - 15 * z - w, x, y - 12 * z); g.fill(); }, z = c.wide ? 1 : 0.7;
      { const a = onTrail(c, 0.17); flag(a.x - 3, a.y, 1, z); } if (climb > 0.985 && n) flag(M.x + 7 * z, M.y + 2, 2, z * 1.25);
      if (climb > 0.985 && share === 1 && !top) { top = 1; if (!c.still) for (let i = 0; i < 4; i++) c.burst(M.x + (i - 1.5) * 26, M.y - 8 - (i % 2) * 14, ["#ffd34d", "#ff8fa8", "#8fd8ff", "#c6a4ff"], 22, "spark", 130); } if (share < 1) top = 0;
      { // the climber
        const q = onTrail(c, climb), hop = Math.sin(jump * Math.PI) * 15 + (top ? Math.abs(Math.sin(t * 3.2)) * 3 : 0), w = going ? Math.sin(t * 9) : 0, cheer = Math.max(jump, top), e = q.e, N = T("#2b3468"); g.save(); g.translate(q.x, q.y - hop); g.scale(z * 1.18 * e, z * 1.18); g.fillStyle = "rgba(40,35,100,.25)"; oval(g, 0, hop + 0.5, 8, 2); g.lineCap = "round";
        g.strokeStyle = N; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-2, -9); g.lineTo(-2 - w * 3, -1); g.moveTo(2, -9); g.lineTo(2.5 + w * 3, -1 - Math.max(0, w) * 2); g.stroke(); g.fillStyle = T("#a85a3a"); oval(g, -1.5 - w * 3, -0.6, 3, 1.7); oval(g, 3.2 + w * 3, -0.6 - Math.max(0, w) * 2, 3, 1.7);
        g.fillStyle = T("#ff8a5c"); g.beginPath(); g.roundRect(-11, -23, 8, 13, 3); g.fill(); g.fillStyle = T("#ffd34d"); g.beginPath(); g.roundRect(-11, -26, 8, 4, 2); g.fill(); g.fillStyle = T("#3d6fd0"); g.beginPath(); g.roundRect(-6, -23, 12, 16, 5); g.fill();
        const arm = cheer ? -1.9 + Math.sin(t * 10) * 0.3 : 0.3 + w * 0.2; g.strokeStyle = T("#5b8be6"); g.lineWidth = 3.4; g.beginPath(); g.moveTo(3, -18); g.lineTo(3 + Math.cos(arm) * 8, -18 + Math.sin(arm) * 8); g.stroke(); if (cheer) { g.beginPath(); g.moveTo(-3, -18); g.lineTo(-9, -26 - Math.sin(t * 10) * 2); g.stroke(); } else { g.strokeStyle = T("#8a5a44"); g.lineWidth = 1.5; g.beginPath(); g.moveTo(11 + w, -20); g.lineTo(13 - w * 2, 0); g.stroke(); }
        g.fillStyle = "#fbd7bd"; dot(g, 0.5, -30, 7.6); g.strokeStyle = "#33264a"; g.lineWidth = 1.2; for (const o of [-1.6, 4]) { g.beginPath(); g.arc(o, -30, 1.5, Math.PI, 0); g.stroke(); } g.fillStyle = "#e4574f"; g.beginPath(); g.arc(1.4, -27.6, 2.2, 0, Math.PI); g.fill(); g.fillStyle = "#f9a398"; dot(g, -3.6, -27.4, 1.3); dot(g, 5.8, -27.4, 1.3);
        g.fillStyle = N; g.beginPath(); g.moveTo(-7.4, -32); g.quadraticCurveTo(-7, -41, 0.5, -41); g.quadraticCurveTo(8, -41, 8.4, -32); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(-8, -34.500, 17, 3.800, 1.900); g.fill(); dot(g, 0, -42, 2.600); g.restore();
      }
      life.back(c, M, T); spotFor.top = M; spotFor.gap = (r) => gapAt(c, r); tale.tell(c, "back", T); high.top = M; grace.tell(c, "back", T); life.mid(c);
      grass(c, 0, L[1]);
      { // the cabin
        const b = cabin(c), on = lit ? (dusk ? 1 : 0.55) : 0; for (let j = 0; j < 9; j++) { const a = (t * 0.13 + j / 9) % 1; g.fillStyle = `rgba(255,255,255,${0.7 * Math.min(1, a * 6) * (1 - a)})`; dot(g, b.x + 17 * b.k + wind(b.x, t) * 34 * a + a * 14 + Math.sin(t + j * 2) * 3 * a, b.y - 57 * b.k - a * 54, (2.4 + a * 8.500) * (1 + puff * 1.3)); }
        g.save(); g.translate(b.x, b.y); g.scale(b.k, b.k); g.fillStyle = "rgba(40,50,90,.2)"; oval(g, 4, 1, 44, 5); g.fillStyle = T("#9a5a48"); g.fillRect(12, -54, 9, 22); g.fillStyle = T("#fffaf4"); g.beginPath(); g.roundRect(10.500, -57, 12, 4.500, 2); g.fill(); g.fillStyle = T("#c98254"); g.beginPath(); g.moveTo(-30, 0); g.lineTo(-30, -22); g.lineTo(0, -44); g.lineTo(30, -22); g.lineTo(30, 0); g.fill(); g.strokeStyle = "rgba(90,45,30,.24)"; g.lineWidth = 1; for (let y = -20; y < 0; y += 4.500) { g.beginPath(); g.moveTo(-30, y); g.lineTo(30, y); g.stroke(); }
        g.fillStyle = T("#d6dcf2"); g.beginPath(); g.moveTo(0, -51); g.lineTo(39, -22); g.lineTo(35, -17); g.lineTo(0, -42); g.fill(); g.fillStyle = T("#ffffff"); g.beginPath(); g.moveTo(0, -51); g.lineTo(-39, -22); g.lineTo(-35, -17); g.lineTo(0, -42); g.fill(); g.fillStyle = T("#7a4636"); g.beginPath(); g.roundRect(-6, -17, 12, 17, 2); g.fill(); g.fillStyle = "#ffd34d"; dot(g, 3, -8, 1);
        for (const x of [-23, 13]) { glow(g, x + 5, -13, 26, "#ffc562", on * 0.8); g.fillStyle = T("#fff6ea"); g.fillRect(x - 1.500, -19.500, 13, 13); g.fillStyle = mix(T("#8fa9cc"), "#ffe08a", on); g.fillRect(x, -18, 10, 10); g.strokeStyle = T("#fff6ea"); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 5, -18); g.lineTo(x + 5, -8); g.moveTo(x, -13); g.lineTo(x + 10, -13); g.stroke(); } g.restore();
      }
      for (const [u, y, k, a, b] of (c.wide ? [[0.34, 329, 1.15, "#8f8fe0", "#6a6bc0"], [0.96, 336, 1.3, "#ff9d7a", "#d96f5a"]] : []) as [number, number, number, string, string][]) { const x = at(c, u); if (dusk) glow(g, x, y - 8, 40, "#ffc562", 0.7); g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = "rgba(40,50,90,.18)"; oval(g, 2, 1, 21, 3); g.fillStyle = T(b); g.beginPath(); g.moveTo(3, -18); g.quadraticCurveTo(15, -14, 20, 0); g.lineTo(3, 0); g.fill(); g.fillStyle = T(a); g.beginPath(); g.moveTo(3, -18); g.quadraticCurveTo(-12, -14, -18, 0); g.lineTo(9, 0); g.fill(); g.fillStyle = dusk ? "#ffe08a" : T("#50508a"); g.beginPath(); g.moveTo(2, -13); g.lineTo(6, 0); g.lineTo(-6, 0); g.fill(); g.restore(); }
      for (const q of herd(c)) { // sheep wander, graze, and jump when you tap them
        if (t > q.until) { q.until = t + 5 + R() * 6; q.home = clamp(q.u + (R() - 0.5) * 0.09, 0.06, 0.74); } const go = q.home - q.u, walk = Math.abs(go) > 0.002; if (walk) { q.u += Math.sign(go) * dt * 0.009; if (!q.hop) q.e = Math.sign(go); } q.hop = Math.max(0, q.hop - dt / 0.7); const up = Math.sin(q.hop * Math.PI) * 20, eat = !walk && !q.hop ? 0.5 + 0.5 * Math.sin(t * 0.8 + q.eat) : 0, w = walk ? Math.sin(t * 8) * 2 : 0; g.save(); g.translate(at(c, q.u), q.y - up); g.scale(q.e * (c.wide ? 1.2 : 0.85), c.wide ? 1.2 : 0.85); g.fillStyle = "rgba(40,50,90,.2)"; oval(g, 0, up + 0.5, 11, 2); g.strokeStyle = T("#4a4058"); g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); for (const [x, o] of [[-5, w], [-2, -w], [3, w], [6, -w]]) { g.moveTo(x, -5); g.lineTo(x + o, 0); } g.stroke(); g.fillStyle = T("#fffdf6"); for (const [x, y, r] of [[-6, -9, 5], [0, -11, 6], [6, -9, 5], [-3, -7, 5], [3, -7, 5]]) dot(g, x, y, r); g.save(); g.translate(10, -12 + eat * 7); g.rotate(eat * 0.6); g.fillStyle = T("#4a4058"); oval(g, 1, 0, 4.4, 3.2, 0.35); oval(g, -2.600, -2.200, 2.4, 1.1, -0.5); g.fillStyle = "#fff"; dot(g, 1.500, -1, 0.9); g.fillStyle = T("#fffdf6"); dot(g, -1.600, -3, 2.4); g.restore(); g.restore();
      }
      if (t > nextBirds) { nextBirds = t + 6 + R() * 6; flock(c.R + 20, Math.max(c.wide ? 178 : c.low + 20, 150) + R() * 30, 5 + Math.floor(R() * 4), -1); for (const b of birds.slice(-8)) b.vy *= 0.1; }
      birds = birds.filter((b) => b.x > c.L - 60 && b.x < c.R + 60 && b.y > c.T - 40).slice(-60); g.strokeStyle = night ? "#dfe8ff" : "#4a4a80"; g.lineCap = "round";
      for (const b of birds) { b.x += b.vx * dt; b.y += (b.vy + Math.sin(t * 2 + b.p) * 6) * dt; b.vy *= Math.exp(-dt * 0.35); const f = Math.sin(t * 11 + b.p) * b.s * 0.75; g.lineWidth = 1.6; g.beginPath(); g.moveTo(b.x - b.s * 1.3, b.y - f); g.quadraticCurveTo(b.x - b.s * 0.5, b.y - b.s * 0.35 - f * 0.3, b.x, b.y); g.quadraticCurveTo(b.x + b.s * 0.5, b.y - b.s * 0.35 - f * 0.3, b.x + b.s * 1.3, b.y - f); g.stroke(); }
      grass(c, 1, L[2], 1, T);
      // your habits: a seedling each, and a whole tree once it is done
      const slot = c.w / (n + 0.4), k = Math.min(1, slot / 74) * (n > 9 ? 0.9 : 1);
      c.spots = c.items.map((h, i) => {
        const x = at(c, (i + 0.7) / (n + 0.4)), y = [356, 344, 364][i % 3], Z = (c.wide ? 122 : 100) * k * (1 + (i % 4) * 0.06), near = Math.abs(x - c.mouse.x) < 46 && c.mouse.y > y - Z ? clamp((x - c.mouse.x) / 46, -1, 1) * 0.12 * c.mouse.push : 0, sh = Math.sin((1 - c.pop[i]) * 26) * 0.1 * c.pop[i], b = boing(c, i), tall = Z * (0.2 + 0.8 * h.a);
        g.fillStyle = "rgba(30,50,70,.2)"; oval(g, x + 6 * k, y + 2, (9 + h.a * 34) * k, (2.4 + h.a * 4) * k); if (h.a < 0.5) { g.fillStyle = T("#9a7455"); oval(g, x, y + 1, 11 * k, 3.6 * k); }
        if (h.a > 0.05) glow(g, x, y - tall * 0.5, tall * 0.75, h.l, h.a * (dusk ? 0.5 : 0.3));
        g.save(); g.translate(x, y); g.scale(2 - b, b); tree(g, h, Z, -(wind(x, t) * 0.09 * (0.4 + h.a * 0.6) + near + sh), (v) => (D ? mix(v, "#1a2a5e", D * (1 - 0.55 * h.a)) : v), t + i); g.restore();
        if (h.a > 0.7) for (let j = 1; j < 4; j += 2) { const X = x + (j - 2) * 15 * k + 3, Y = y + 5 + (j % 2) * 4, q = clamp((h.a - 0.7) * 4) * 2.3 * k; g.fillStyle = T(j % 2 ? h.l : h.c); for (let e = 0; e < 5; e++) dot(g, X + Math.cos((e / 5) * TAU) * q, Y + Math.sin((e / 5) * TAU) * q, q * 0.75); g.fillStyle = "#fff3c0"; dot(g, X, Y, q * 0.6); }
        return { x, y: y - Math.max(20, tall * 0.5), r: Math.max(24, tall * 0.42) };
      });
      blooms = blooms.filter((b) => (b.age += dt) < 14).slice(-90);
      for (const b of blooms) if (b.age > 0) { const q = back(clamp(b.age / 0.6)) * clamp((14 - b.age) / 1.2) * b.s, sway = wind(b.x, t) * 5; g.strokeStyle = T("#3f8a58"); g.lineWidth = 1.6; g.beginPath(); g.moveTo(b.x, b.y); g.quadraticCurveTo(b.x, b.y - 8 * q, b.x + sway * q, b.y - 17 * q); g.stroke(); g.fillStyle = T(b.k); for (let j = 0; j < 5; j++) dot(g, b.x + sway * q + Math.cos((j / 5) * TAU + b.x) * 3.4 * q, b.y - 17 * q + Math.sin((j / 5) * TAU + b.x) * 3.4 * q, 2.7 * q); g.fillStyle = b.k === "#ffd34d" ? "#ff9d3c" : "#ffd34d"; dot(g, b.x + sway * q, b.y - 17 * q, 2 * q); }
      tale.tell(c, "front", T); grace.tell(c, "front", T); grass(c, 2, L[2], 1, T); grass(c, 3, L[3]);
      for (const m of motes) { const x = at(c, (m.u + t * 0.006) % 1) + Math.sin(t * 0.6 + m.p) * 14, y = m.y + Math.cos(t * 0.5 + m.p) * 12, a = Math.sin(t * 1.2 + m.p) ** 2; if (dusk) glow(g, x, y, 13, night ? "#eaff8a" : "#ffd98a", a * 0.85); g.fillStyle = `rgba(255,255,240,${a * 0.9})`; dot(g, x, y, m.r); }
    },
  };
}
