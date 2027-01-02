import { moonlight, phased } from "./air";
import { gust, wind } from "../weather";
import { rnd } from "../art";
import { lerp, at, clamp, dot, down, fade, glow, H, mix, oval, pine, ridge, TAU, type Ctx, type G, type Scene } from "./kit";
import { carrot } from "./cast";
import { villageGraces } from "./graces-a";
import { villageTales, type Town } from "./tales-a";
import { inVillage } from "./visits";

const SKY = { morning: ["#a9c3ea", "#dcc8e4", "#ffd9cf", "#fff0e2"], day: ["#8fbfe8", "#b9d9f2", "#dcecf7", "#f3f8fc"], evening: ["#2f2a5e", "#64437f", "#b3688f", "#f0a58c"], night: ["#0c2240", "#133a55", "#1d5268", "#3b7480"] };
const SNOW = { morning: "#fff4f1", day: "#ffffff", evening: "#e6d3ea", night: "#b9d2e6" };
const HOUSES: [number, number, string, string][] = [[0.09, 1.02, "#c0503f", "#7c2f33"], [0.56, 0.86, "#d99a4e", "#95592f"], [0.945, 0.94, "#5876a8", "#364d7c"]];
const SMALL: typeof HOUSES = [[0.14, 0.92, "#4c8a80", "#2c5a5c"], [0.52, 0.92, "#a8475c", "#6b2b42"]]; // on a phone
const BULBS = ["#ff6f61", "#ffd166", "#6fd3a0", "#7db7ff", "#ff9fd0"];
const ground = (x: number) => 322 + Math.sin(x * 0.009 + 1) * 6;
const homes = (c: Ctx) => (c.wide ? HOUSES : SMALL).map(([u, s, wall, roof]) => ({ x: at(c, u), y: ground(at(c, u)) + 6, s, wall, roof }));
const fir = (c: Ctx) => ({ x: at(c, c.wide ? 0.81 : 0.84), y: 350, s: c.wide ? 142 : 124 });
/** Points of light on the big tree, wound around it. */
const LIGHTS = Array.from({ length: 34 }, (_, i) => { const f = i / 34, w = (1 - f) * 0.29; return [Math.sin(i * 1.9) * w, -(0.12 + f * 0.78), i] as const; });

function house(g: G, x: number, y: number, s: number, wall: string, roof: string, snow: string, dim: number) {
  const m = (c: string) => mix(c, "#1a2750", dim);
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = m("#8a5a4c"); g.fillRect(12, -66, 9, 24); g.fillStyle = snow; g.beginPath(); g.ellipse(16.5, -66, 7, 3.4, 0, 0, TAU); g.fill();
  const v = g.createLinearGradient(-27, 0, 27, 0); v.addColorStop(0, m(wall)); v.addColorStop(1, m(mix(wall, "#2a1a3a", 0.25))); g.fillStyle = v; g.beginPath(); g.moveTo(-27, 0); g.lineTo(-27, -30); g.lineTo(0, -58); g.lineTo(27, -30); g.lineTo(27, 0); g.fill();
  g.strokeStyle = fade("#000000", 0.09); g.lineWidth = 1; for (let i = -25; i < 0; i += 5) { g.beginPath(); g.moveTo(-27, i); g.lineTo(27, i); g.stroke(); }
  g.fillStyle = m(roof); g.beginPath(); g.moveTo(-34, -27); g.lineTo(0, -62); g.lineTo(34, -27); g.lineTo(28, -24); g.lineTo(0, -52); g.lineTo(-28, -24); g.fill();
  g.fillStyle = snow; g.beginPath(); g.moveTo(-36, -28); g.quadraticCurveTo(-18, -50, 0, -67); g.quadraticCurveTo(18, -50, 36, -28); g.quadraticCurveTo(32, -23, 28, -30); g.quadraticCurveTo(23, -27, 20, -36); g.quadraticCurveTo(12, -38, 9, -48); g.quadraticCurveTo(0, -52, -8, -48); g.quadraticCurveTo(-14, -34, -20, -37); g.quadraticCurveTo(-26, -24, -30, -29); g.quadraticCurveTo(-34, -23, -36, -28); g.fill();
  g.strokeStyle = fade("#000000", 0.13); g.lineWidth = 0.6; g.beginPath(); for (let i = 0; i < 11; i++) for (const o of [0, 1]) { const X = -24 + i * 4.9 + o * 2.3, Y = -5 * ((i * 3 + o * 2) % 6); if (Math.abs(X) > 7) { g.moveTo(X, Y); g.lineTo(X, Y - 5); } } g.stroke(); g.fillStyle = m(mix(wall, "#ffffff", 0.28)); g.fillRect(-27, -30, 1.6, 30); g.fillRect(25.4, -30, 1.6, 30); g.fillStyle = m("#b9a99c"); g.fillRect(-28.5, -3, 57, 4); g.fillStyle = m("#8d7f7c"); for (let i = 0; i < 12; i++) g.fillRect(-28 + i * 4.8, -3, 0.6, 4); g.strokeStyle = m("#6e463c"); g.lineWidth = 0.6; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(12, -62 + i * 4); g.lineTo(21, -62 + i * 4); g.moveTo(15 + (i % 2) * 3, -62 + i * 4); g.lineTo(15 + (i % 2) * 3, -58 + i * 4); } g.stroke();
  g.fillStyle = "rgba(226,242,255,.9)"; for (let i = 0; i < 9; i++) { const X = -32 + i * 8 - (i > 4 ? 0.5 : 0), Y = -27 - (Math.abs(X) < 18 ? (18 - Math.abs(X)) * 0.9 : 0), l = 2.4 + ((i * 7) % 5); if (Math.abs(X) < 15) continue; g.beginPath(); g.moveTo(X - 0.9, Y); g.lineTo(X + 0.9, Y); g.lineTo(X, Y + l); g.fill(); } // icicles
  g.strokeStyle = "rgba(120,150,210,.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(-30, -32); g.quadraticCurveTo(-16, -46, -1, -61); g.moveTo(30, -32); g.quadraticCurveTo(17, -46, 3, -60); g.stroke(); // the fold of the snow
  g.fillStyle = m("#5c3428"); g.beginPath(); g.moveTo(-6, 0); g.lineTo(-6, -15); g.quadraticCurveTo(0, -21, 6, -15); g.lineTo(6, 0); g.fill();
  g.strokeStyle = m("#4f9a5e"); g.lineWidth = 1.9; g.beginPath(); g.arc(0, -11.5, 2.6, 0, TAU); g.stroke();
  g.restore();
}

const wheel = (c: Ctx) => (c.wide ? [at(c, 0.685), 236, 38] : [at(c, 0.33), 246, 30]);
const CABINS = ["#e2574c", "#ffd166", "#4fb286", "#5b8def", "#f08bb4", "#a874c9", "#ff9f5a", "#58c4d6"];
function chapel(g: G, x: number, y: number, snow: string, dim: number, lit: boolean) {
  const m = (c: string) => mix(c, "#1a2750", dim), light = lit ? "#ffd98a" : m("#8aa0bd");
  g.save(); g.translate(x, y); g.fillStyle = m("#c9a58f"); g.fillRect(4, -22, 34, 26); g.fillStyle = m("#d8b59d"); g.fillRect(-9, -40, 15, 44);
  g.fillStyle = m("#6b5470"); g.beginPath(); g.moveTo(-11, -40); g.lineTo(-1.5, -68); g.lineTo(8, -40); g.fill(); g.fillStyle = snow; g.beginPath(); g.moveTo(-1.5, -69); g.lineTo(-11.5, -39); g.quadraticCurveTo(-7, -42, -5, -46); g.quadraticCurveTo(-2, -44, -1, -50); g.quadraticCurveTo(0, -58, -1.5, -69); g.fill();
  g.beginPath(); g.moveTo(3, -21); g.lineTo(9, -34); g.lineTo(34, -34); g.lineTo(41, -20); g.quadraticCurveTo(36, -17, 32, -21); g.quadraticCurveTo(24, -17, 18, -21); g.quadraticCurveTo(10, -17, 3, -21); g.fill();
  g.strokeStyle = m("#f0dca8"); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-1.5, -77); g.lineTo(-1.5, -68); g.moveTo(-4.500, -74); g.lineTo(1.500, -74); g.stroke();
  g.strokeStyle = fade(m("#8a6a66"), 0.45); g.lineWidth = 0.5; g.beginPath(); for (let i = 0; i < 10; i++) { const Y = -38 + i * 4.2; g.moveTo(-9, Y); g.lineTo(6, Y); for (let j = 0; j < 3; j++) { const X = -6 + j * 5 + (i % 2) * 2.4; g.moveTo(X, Y); g.lineTo(X, Y + 4.2); } if (i > 4) { g.moveTo(6, Y); g.lineTo(38, Y); for (let j = 0; j < 6; j++) { const X = 10 + j * 5 + (i % 2) * 2.4; g.moveTo(X, Y); g.lineTo(X, Y + 4.2); } } } g.stroke(); // blocks of stone
  if (lit) glow(g, 14, -10, 36, "#ffb860", 0.5); g.fillStyle = light; for (const [a, b] of [[-3.5, -32], [12, -14], [21, -14], [30, -14]]) { g.beginPath(); g.roundRect(a, b, 4.5, 9, [2.2, 2.2, 0, 0]); g.fill(); } g.restore();
}

export function village(): Scene {
  const life = inVillage(), town: Town = { roof: () => ({ x: 0, y: 0, s: 1, color: "#fff" }), man: null, snow: "#fff" }, tale = villageTales(town);
  const r = rnd(88), flakes = Array.from({ length: 170 }, (_, i) => ({ u: r(), y: r() * H, z: i < 90 ? 0.35 + r() * 0.3 : i < 150 ? 0.7 + r() * 0.35 : 1.3 + r() * 0.8, p: r() * TAU, x: 0 }));
  const pond = (c: Ctx) => ({ x: at(c, c.wide ? 0.385 : 0.32), y: 346, a: c.wide ? 74 : 50, b: 12 });
  let late = 0; const grace = villageGraces({ homes, pond }); let skate = 1, lamp: number[] = [], shown: number[] = [], puffs: { x: number; y: number; age: number; p: number; s: number }[] = []; // lamp: 1 on, 0 off, empty follows the hour
  const at_home = (c: Ctx, x: number, y: number) => homes(c).findIndex((h) => Math.abs(x - h.x) < 34 * h.s && y < h.y + 3 && y > h.y - 72 * h.s);
  return {
    hot: (c, x, y) => at_home(c, x, y) >= 0,
    tap(c, x, y) { // someone inside reaches for the lamp, and puts a log on the fire
      const i = at_home(c, x, y); if (i < 0) return;
      const h = homes(c)[i], was = lamp[i] ?? +(c.part === "night" || c.part === "evening"); lamp[i] = 1 - was;
      if (lamp[i]) for (let j = 0; j < 12; j++) puffs.push({ x: h.x + 16.5 * h.s, y: h.y - 68 * h.s, age: -j * 0.16, p: Math.random() * TAU, s: h.s });
      puffs = puffs.slice(-60);
    },
    back(c) {
      const g = c.g, p = c.part, q = rnd(3), dark = p === "night", dim = dark ? 0.34 : p === "evening" ? 0.14 : 0, snow = SNOW[p];
      g.fillStyle = down(g, c.T, 300, SKY[p]); g.fillRect(c.L, 0, c.w, H);
      if (dark || p === "evening") for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${(dark ? 0.75 : 0.4) * (0.3 + q() * 0.7)})`; dot(g, at(c, q()), c.T + q() * (230 - c.T), 0.4 + q() * 0.8); }
      const ox = at(c, c.wide ? 0.6 : 0.56), oy = c.wide ? c.T + (H - c.T) * 0.24 : Math.max(c.low + 26, c.T + 70);
      if (dark) { glow(g, ox, oy, 110, "#dfeeff", 0.4 * moonlight()); phased(g, ox, oy, 19, () => { g.fillStyle = "#fdf6e0"; dot(g, ox, oy, 19); g.fillStyle = "rgba(190,180,170,.3)"; [[-6, -4, 4], [6, 5, 5], [5, -8, 2.6]].forEach(([x, y, k]) => dot(g, ox + x, oy + y, k)); }); }
      else { const y = p === "day" ? oy : 236; glow(g, ox, y, 150, p === "evening" ? "#ffc58a" : "#fff3cf", 0.7); g.fillStyle = p === "evening" ? "#ffdba4" : "#fffbe9"; dot(g, ox, y, 19); }
      const hill = (k: number) => mix(mix(snow, SKY[p][1], k), "#24386a", dim);
      // a frosted forest, paler the further away it is
      [[7, 258, 7, 120, 0.8, 34, 30], [23, 272, 6, 96, 0.62, 28, 24]].forEach(([seed, base, amp, step, k, tall, more], i) => {
        g.fillStyle = hill(k); const y = ridge(c, seed, base, amp, step, 0), ink = mix(mix("#5f9391", SKY[p][i + 1], 0.66 - i * 0.24), "#1a2750", dim);
        for (let x = c.L - 6; x < c.R + 10; x += 9 + q() * 12) pine(g, x, y(x) + 5, tall + q() * more, ink, fade(mix(snow, SKY[p][1], 0.12), dark ? 0.45 : 0.85));
        g.fillStyle = down(g, base - 30, base + 22, [fade(hill(k), 0), hill(k)]); g.fillRect(c.L, base - 30, c.w, 60);
      });
      const [wx, wy, wr] = wheel(c); // the winter fair: its big wheel turns in `live`
      g.strokeStyle = mix("#8d7aa6", "#1a2750", dim); g.lineWidth = 2.4; g.lineCap = "round"; g.beginPath(); g.moveTo(wx - wr * 0.55, wy + wr + 22); g.lineTo(wx, wy); g.lineTo(wx + wr * 0.55, wy + wr + 22); g.stroke();
      g.fillStyle = hill(0.46); const mid = ridge(c, 17, 286, 13, 90, 0);
      for (let x = c.L; x < c.R; x += 9 + q() * 15) pine(g, x, mid(x) + 3, 17 + q() * 15, mix(mix("#3d7468", SKY[p][2], 0.35), "#1a2750", dim), fade(snow, 0.8));
      if (c.wide) chapel(g, at(c, 0.315), 303, mix(snow, "#ffffff", 0.3), dim, dark || p === "evening");
      g.fillStyle = hill(0.22); ridge(c, 5, 307, 7, 110, 0);
      g.strokeStyle = fade("#54607e", 0.5); g.lineWidth = 1.4; g.beginPath(); g.moveTo(c.L, 304); g.lineTo(c.R, 304); g.stroke();
      g.fillStyle = down(g, 316, H, [mix(snow, "#24386a", dim * 0.5), mix(mix(snow, SKY[p][1], 0.32), "#24386a", dim * 0.6)]); g.beginPath(); g.moveTo(c.L, H); for (let x = c.L; x <= c.R + 6; x += 6) g.lineTo(x, ground(x)); g.lineTo(c.R, H); g.fill();
      { const r = rnd(121), blue = mix(mix(snow, SKY[p][1], 0.7), "#1c2c62", 0.12 + dim), lit = mix(snow, "#ffffff", dark ? 0.35 : 1); // drifts, each with a soft blue side and a bright lip
        for (let i = 0; i < (c.wide ? 30 : 14); i++) { const x = at(c, r()), y = ground(x) + 7 + r() * 50, w = 26 + r() * 62, k = 2.4 + r() * 4.4; g.fillStyle = down(g, y, y + k * 2, [fade(blue, 0.4), fade(blue, 0)]); g.beginPath(); g.moveTo(x - w, y + 1); g.quadraticCurveTo(x - w * 0.2, y - k, x + w, y + 1.5); g.quadraticCurveTo(x, y + k * 3, x - w, y + 1); g.fill(); g.strokeStyle = fade(lit, 0.85); g.lineWidth = 1; g.beginPath(); g.moveTo(x - w, y + 0.6); g.quadraticCurveTo(x - w * 0.2, y - k - 0.4, x + w, y + 1); g.stroke(); }
        for (let i = 0; i < (c.wide ? 240 : 110); i++) { const x = at(c, r()), y = ground(x) + 4 + r() * 54; g.fillStyle = fade(i % 3 ? "#ffffff" : blue, 0.5 + r() * 0.4); dot(g, x, y, 0.35 + r() * 0.65); }
        for (const [u0, u1, y0, y1] of c.wide ? [[0.16, 0.27, 371, 340], [0.9, 0.57, 372, 341]] : [[0.1, 0.4, 372, 348]]) for (let i = 0; i < 26; i++) { const f = i / 25, x = at(c, lerp(u0, u1, f)) + Math.sin(f * 9) * 5, y = lerp(y0, y1, f) + (i % 2) * 2.6; g.fillStyle = fade(blue, 0.75); oval(g, x, y, 1.9, 1); g.fillStyle = fade(lit, 0.9); oval(g, x, y + 1.1, 1.8, 0.4); } // somebody walked home
        for (const [u, y, k] of c.wide ? [[0.03, 337, 1], [0.155, 334, 0.8], [0.6, 331, 0.75], [0.89, 334, 0.9], [0.985, 340, 1.1]] : [[0.02, 336, 0.9], [0.28, 332, 0.7]]) { const x = at(c, u), twig = mix("#7fa596", "#1a2750", dim); g.fillStyle = fade(blue, 0.5); oval(g, x + 3, y + 1, 15 * k, 2.6 * k); g.fillStyle = twig; g.beginPath(); g.ellipse(x, y + 0.5, 14 * k, 8 * k, 0, Math.PI, TAU); g.fill(); for (let j = 0; j < 7; j++) oval(g, x + (j - 3) * 3.6 * k, y - 4 * k - (3 - Math.abs(j - 3)) * 1.7 * k, 4 * k, 4.6 * k); g.fillStyle = lit; for (let j = 0; j < 6; j++) oval(g, x + (j - 2.5) * 3.8 * k, y - 7.5 * k - (2.5 - Math.abs(j - 2.5)) * 1.9 * k, 3.9 * k, 2.3 * k); g.fillStyle = "#d8434f"; for (let j = 0; j < 5; j++) dot(g, x + (j - 2) * 4.6 * k, y - 3 * k - (j % 2) * 2.4 * k, 0.9 * k); } } // berry bushes under snow
      for (const h of homes(c)) { g.fillStyle = "rgba(50,50,110,.14)"; oval(g, h.x + 6, h.y + 1, 38 * h.s, 5); house(g, h.x, h.y, h.s, h.wall, h.roof, mix(snow, "#ffffff", 0.3), dim); }
      const o = pond(c); g.fillStyle = mix(snow, SKY[p][1], 0.45); oval(g, o.x, o.y + 1.5, o.a + 4, o.b + 3); g.fillStyle = down(g, o.y - o.b, o.y + o.b, [mix("#cfe8f5", "#24507a", dim * 1.7), mix("#9fcbe4", "#1d4470", dim * 1.7)]); oval(g, o.x, o.y, o.a, o.b);
      g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 0.8; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(o.x + (q() - 0.5) * o.a, o.y + (q() - 0.5) * o.b, 12 + q() * 16, 2 + q() * 2.4, 0, q() * 3, 3.5 + q() * 2); g.stroke(); }
      const f = fir(c); g.fillStyle = "rgba(50,50,110,.18)"; oval(g, f.x + 5, f.y + 2, f.s * 0.35, 7); pine(g, f.x, f.y + 3, f.s, mix("#2f7358", "#142a4c", dim), fade(mix(snow, "#ffffff", 0.35), 0.95));
      if (c.wide) { // a snowman, dressed for it
        const x = at(c, 0.487), y = 350, w = mix("#ffffff", "#24386a", dim * 0.4); g.fillStyle = "rgba(50,50,110,.16)"; oval(g, x + 4, y + 1, 15, 3); g.fillStyle = w; dot(g, x, y - 9, 11); dot(g, x, y - 24, 8); dot(g, x, y - 36, 6); g.fillStyle = "rgba(90,110,170,.16)"; oval(g, x + 4, y - 9, 5, 9); g.fillStyle = "#2b2740"; dot(g, x - 2, y - 37.500, 0.9); dot(g, x + 2.4, y - 37.500, 0.9); dot(g, x, y - 26, 0.9); dot(g, x, y - 21.500, 0.9); g.fillRect(x - 6.500, y - 43, 13, 2); g.fillRect(x - 4.300, y - 51, 8.600, 9);
        g.strokeStyle = "#c8424c"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 5.500, y - 30.500); g.quadraticCurveTo(x, y - 28, x + 5.500, y - 30.500); g.lineTo(x + 7, y - 22); g.stroke(); g.strokeStyle = "#6b4a3c"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - 7, y - 25); g.lineTo(x - 17, y - 32); g.moveTo(x + 7, y - 25); g.lineTo(x + 17, y - 31); g.stroke();
      }
    },
    live(c) {
      const { g, t, dt } = c, dark = c.part === "night" ? 1 : c.part === "evening" ? 0.8 : c.part === "morning" ? 0.4 : 0.22, snow = SNOW[c.part];
      life.back(c);
      // Santa crosses the sky after sunset
      if (dark > 0.7) {
        const trip = c.w + 520, x = c.R + 90 - ((t * 38 + 40) % trip), y = Math.max(c.wide ? c.T + 92 : c.low + 34, 118) + Math.sin(t * 0.7) * 9, ink = c.part === "night" ? "#0a1a33" : "#2a1f49";
        g.save(); g.globalAlpha = (c.wide ? clamp((x - at(c, 0.5)) / (c.w * 0.1)) : 1) * life.far(); // gone before he reaches your name
        for (let i = 0; i < 18; i++) { const a = (t * 0.7 + i / 18) % 1; glow(g, x + 30 + a * 74, y + 5 + Math.sin(i * 9) * 6 + a * 9, 4.5, "#ffe7a8", (1 - a) * 0.9); }
        g.fillStyle = g.strokeStyle = ink; g.lineCap = "round"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 6, y); g.quadraticCurveTo(x - 24, y - 7, x - 64, y - 5); g.stroke();
        for (let i = 0; i < 4; i++) { const X = x - 14 - i * 17, Y = y - 3 + Math.sin(t * 6 + i) * 1.8, k = Math.sin(t * 9 + i * 1.6) * 3; oval(g, X, Y, 6, 2.7); g.lineWidth = 1.1; g.beginPath(); g.moveTo(X - 4, Y + 1); g.lineTo(X - 7 - k, Y + 8); g.moveTo(X + 4, Y + 1); g.lineTo(X + 7 + k, Y + 8); g.moveTo(X - 5, Y - 1); g.lineTo(X - 9, Y - 6); g.moveTo(X - 9, Y - 6); g.lineTo(X - 7, Y - 12); g.moveTo(X - 8.500, Y - 8); g.lineTo(X - 12, Y - 12); g.stroke(); oval(g, X - 10, Y - 6, 2.7, 1.6, 0.4); }
        glow(g, x - 78, y - 8, 6, "#ff4b3a", 1);
        g.beginPath(); g.moveTo(x + 4, y - 4); g.quadraticCurveTo(x + 6, y + 6, x + 16, y + 6); g.lineTo(x + 27, y + 5); g.quadraticCurveTo(x + 35, y - 2, x + 31, y - 13); g.quadraticCurveTo(x + 26, y - 5, x + 17, y - 4); g.fill(); dot(g, x + 17, y - 11, 5); dot(g, x + 16, y - 18, 3); dot(g, x + 26, y - 11, 5.500); g.beginPath(); g.moveTo(x + 2, y + 9); g.lineTo(x + 32, y + 9); g.stroke(); g.restore();
      }
      { // the wheel of the winter fair
        const [x, y, R] = wheel(c), rim = mix("#e9dcf5", "#5b5f96", dark * 0.55); g.strokeStyle = rim; g.lineWidth = 1.5; for (const k of [1, 0.9]) { g.beginPath(); g.arc(x, y, R * k, 0, TAU); g.stroke(); }
        if (dark > 0.7) glow(g, x, y, R * 1.7, "#ffc98a", 0.22);
        for (let i = 0; i < 8; i++) {
          const a = t * 0.16 + (i / 8) * TAU, X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R; g.strokeStyle = fade(rim, 0.75); g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke();
          for (let j = 1; j < 5; j++) { const b = 0.5 + 0.5 * Math.sin(t * 2.4 - j * 0.9 + i), col = CABINS[(i + j) % 8]; if (dark > 0.35) glow(g, x + Math.cos(a) * R * j * 0.2, y + Math.sin(a) * R * j * 0.2, 4.5, col, b * dark); g.fillStyle = mix(col, "#ffffff", 0.4 * b); dot(g, x + Math.cos(a) * R * j * 0.2, y + Math.sin(a) * R * j * 0.2, 0.9); }
          g.fillStyle = mix(CABINS[i], "#1a2750", dark * 0.12); g.beginPath(); g.roundRect(X - 4.5, Y + 0.5, 9, 7.5, [2, 2, 4, 4]); g.fill(); g.fillStyle = mix("#dbe9f5", "#ffe2a0", dark); g.fillRect(X - 3, Y + 2, 6, 2.4); g.fillStyle = "#fff"; oval(g, X, Y + 0.6, 5, 1.4);
        }
        g.fillStyle = "#ffd98a"; dot(g, x, y, 3.2);
      }
      // the evening train, which can be held up by snow
      if (town.rail?.hold && !tale.now(5)) town.rail.hold = false; if (town.rail?.hold) late += dt;
      { const trip = c.w + 700, x = c.L - 90 + (((t - late) * 27 + c.w * 0.3) % trip), y = 303, ink = mix("#7d2f3c", "#1a2750", dark * 0.35);
        g.save(); g.beginPath(); g.rect(c.L, 0, c.w, H); homes(c).forEach((h) => g.rect(h.x + 27 * h.s, h.y - 64 * h.s, -54 * h.s, 64 * h.s)); g.clip("evenodd");
        for (let i = 0; i < 7; i++) { const a = (t * 0.55 + i / 7) % 1; g.fillStyle = `rgba(255,255,255,${0.55 * (1 - a)})`; dot(g, x + 13 - a * 62, y - 19 - a * 20, 2 + a * 7); }
        g.fillStyle = ink; g.beginPath(); g.roundRect(x - 6, y - 12, 26, 9, 3); g.fill(); g.fillRect(x - 8, y - 17, 10, 14); g.fillRect(x + 11, y - 17, 4, 6); g.fillRect(x - 10, y - 19, 14, 2.5); g.fillStyle = "#ffd98a"; g.fillRect(x - 5.500, y - 14.500, 5, 4); glow(g, x + 25, y - 8, 22, "#ffe7a8", dark * 0.8);
        for (let j = 1; j < 5; j++) { const X = x - 12 - j * 25 + 13; g.fillStyle = mix(["#2f6b6b", "#a8713a", "#4c5c96", "#7d2f3c"][j - 1], "#1a2750", dark * 0.3); g.beginPath(); g.roundRect(X - 11, y - 14, 22, 11, 2); g.fill(); g.fillStyle = fade(snow, 0.9); g.fillRect(X - 11, y - 15, 22, 1.8); g.fillStyle = "#ffd98a"; for (const e of [-7, -1.500, 4]) g.fillRect(X + e, y - 11, 3.600, 4); }
        g.fillStyle = "#2b2740"; for (let e = -104; e < 20; e += 8.300) dot(g, x + e, y - 2, 1.9); g.restore(); town.rail = { x, hold: town.rail?.hold ?? false };
      }
      // lamps in the windows, smoke from the chimneys
      homes(c).forEach((h, i) => {
        const own = lamp[i], want = own ?? 0.35 + dark * 0.65; shown[i] = c.still ? want : (shown[i] ?? want) + (want - (shown[i] ?? want)) * (1 - Math.exp(-dt * 7)); const b = shown[i] * (0.93 + 0.07 * Math.sin(t * 3 + i * 2)); glow(g, h.x, h.y - 18 * h.s, 62 * h.s, "#ffb860", own === undefined ? dark * 0.45 : shown[i] * (0.4 + dark * 0.25));
        for (const [x, y] of [[-20, -22], [11, -22]]) { g.fillStyle = mix("#7f96b5", "#ffd98a", b); g.fillRect(h.x + x * h.s, h.y + y * h.s, 9 * h.s, 10 * h.s); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 1.1 * h.s; g.strokeRect(h.x + x * h.s, h.y + y * h.s, 9 * h.s, 10 * h.s); g.beginPath(); g.moveTo(h.x + (x + 4.500) * h.s, h.y + y * h.s); g.lineTo(h.x + (x + 4.500) * h.s, h.y + (y + 10) * h.s); g.moveTo(h.x + x * h.s, h.y + (y + 5) * h.s); g.lineTo(h.x + (x + 9) * h.s, h.y + (y + 5) * h.s); g.stroke(); }
        g.fillStyle = mix("#7f96b5", "#ffd98a", b); dot(g, h.x, h.y - 38 * h.s, 4 * h.s);
        for (let j = 0; j < 6; j++) { const a = (t * 0.13 + j / 6 + i * 0.21) % 1; g.fillStyle = `rgba(255,255,255,${0.42 * Math.min(1, a * 6) * (1 - a)})`; dot(g, h.x + 16.500 * h.s + a * 16 + Math.sin(t * 0.8 + j * 2 + i) * 4 * a + wind(h.x, t - a) * 40 * a, h.y - 68 * h.s - a * 44, 2 + a * 7); }
      });
      puffs = puffs.filter((q) => (q.age += dt) < 3.4);
      for (const q of puffs) if (q.age > 0) { const a = q.age / 3.4; g.fillStyle = `rgba(255,255,255,${0.6 * Math.min(1, a * 9) * (1 - a)})`; dot(g, q.x + a * 24 + wind(q.x, t - a) * 40 * a + Math.sin(q.age * 2.2 + q.p) * 7 * a, q.y - a * 74, (2.4 + a * 10) * q.s); }
      // two skaters going round
      const o = pond(c); skate = clamp(skate + (grace.now(1) ? -dt : dt) / 1.2); g.globalAlpha = skate;
      if (skate > 0) [["#d8475a", 0], ["#3f7fb8", 2.9]].forEach(([col, ph]) => { const a = t * 0.55 + (ph as number), x = o.x + Math.cos(a) * o.a * 0.7, y = o.y + Math.sin(a) * o.b * 0.55, e = -Math.sign(Math.sin(a)) || 1, k = Math.sin(t * 2.4 + (ph as number)) * 2.4; g.fillStyle = "rgba(40,60,110,.2)"; oval(g, x, y + 1, 6, 1.6); g.strokeStyle = "#2b2f4e"; g.lineCap = "round"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x - k, y); g.moveTo(x, y - 9); g.lineTo(x + k - e * 2, y - Math.abs(k) * 0.5); g.stroke(); g.strokeStyle = col as string; g.lineWidth = 4.6; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + e * 1.3, y - 15.500); g.stroke(); g.lineWidth = 1.7; g.beginPath(); g.moveTo(x + e, y - 15); g.lineTo(x + e * 6, y - 12 + k * 0.5); g.moveTo(x + e, y - 15); g.lineTo(x - e * 5, y - 12 - k * 0.5); g.stroke(); g.fillStyle = "#f3cdb4"; dot(g, x + e * 1.6, y - 20, 2.6); g.fillStyle = col as string; g.beginPath(); g.arc(x + e * 1.6, y - 20.600, 2.8, Math.PI, 0); g.fill(); g.fillStyle = "#fff"; dot(g, x + e * 1.6, y - 23.800, 1.1); });
      g.globalAlpha = 1;
      // the big tree
      const f = fir(c), star = f.y - f.s * 1.06; glow(g, f.x, f.y - f.s * 0.45, f.s * 0.72, "#ffce7a", dark * 0.3);
      for (const [x, y, i] of LIGHTS) { const a = 0.45 + 0.55 * Math.sin(t * 1.8 + i * 1.3) ** 2, X = f.x + x * f.s, Y = f.y + y * f.s, col = BULBS[i % 5]; glow(g, X, Y, 9, col, a * (0.45 + dark * 0.5)); g.fillStyle = mix(col, "#ffffff", 0.35 * a); dot(g, X, Y, 2); }
      glow(g, f.x, star, 34, "#ffe08a", 0.55 + dark * 0.35); g.fillStyle = "#ffd34f"; g.beginPath(); for (let j = 0; j < 10; j++) { const k = j % 2 ? 4 : 9.500, a = (j / 10) * TAU - TAU / 4; g.lineTo(f.x + Math.cos(a) * k, star + Math.sin(a) * k); } g.fill();
      for (const [e, w, h, a, b] of [[-0.3, 16, 13, "#d8475a", "#ffd98a"], [-0.16, 12, 17, "#4f8fc4", "#ffffff"], [0.2, 18, 12, "#4f9a6e", "#ff8f7a"], [0.35, 12, 11, "#a874c9", "#ffe08a"]] as [number, number, number, string, string][]) { const x = f.x + e * f.s; g.fillStyle = mix(a, "#1a2750", dark * 0.15); g.fillRect(x - w / 2, f.y + 8 - h, w, h); g.fillStyle = b; g.fillRect(x - 1.4, f.y + 8 - h, 2.8, h); oval(g, x - 3, f.y + 6.500 - h, 3.2, 1.8, 0.5); oval(g, x + 3, f.y + 6.500 - h, 3.2, 1.8, -0.5); }
      // your habits: glass baubles on a string that ends at the tree. They light up as you finish them
      const n = c.items.length; c.spots = [];
      if (n) {
        const A = [c.L - 8, c.wide ? Math.max(204, c.low + 6) : c.low + 34], B = [f.x - 4, star + 8], sag = c.wide ? 16 : 14, X = (u: number) => A[0] + (B[0] - A[0]) * u, Y = (u: number) => A[1] + (B[1] - A[1]) * u + Math.sin(u * Math.PI) * sag + Math.sin(t * 0.9 + u * 7) * 1.4;
        g.strokeStyle = dark > 0.7 ? "rgba(255,240,220,.6)" : "rgba(70,60,110,.55)"; g.lineWidth = 1.4; g.beginPath(); for (let u = 0; u <= 1.001; u += 0.02) g.lineTo(X(u), Y(u)); g.stroke();
        for (let i = 0; i < 30; i++) { const u = (i + 0.5) / 30, a = 0.4 + 0.6 * Math.sin(t * 1.6 + i * 2.2) ** 2; glow(g, X(u), Y(u) + 2, 6, BULBS[i % 5], a * (0.4 + dark * 0.6)); g.fillStyle = mix(BULBS[i % 5], "#ffffff", 0.45); dot(g, X(u), Y(u) + 2, 1.2); }
        c.items.forEach((h, i) => {
          const u = (i + 0.75) / (n + 0.5), x = X(u), y = Y(u), R = Math.min(11.5, (c.w * 0.62) / n / 2.3) * (0.92 + (i % 3) * 0.06), drop = 5 + (i % 3) * 5, sw = Math.sin(t * 1.3 + i * 1.7) * 0.07 - gust(x, t) * 0.42 + clamp((x - c.mouse.x) / 60, -1, 1) * (Math.abs(x - c.mouse.x) < 40 && Math.abs(y + 20 - c.mouse.y) < 40 ? 0.35 * c.mouse.push : 0);
          c.spots.push({ x, y: y + drop + R, r: Math.max(14, R * 1.35) });
          g.save(); g.translate(x, y); g.rotate(sw); g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, drop); g.stroke(); g.translate(0, drop + R);
          if (h.a > 0.03) glow(g, 0, 0, R * 3.1, h.c, h.a * (0.35 + dark * 0.5));
          const base = mix("#8f9db8", h.c, h.a), v = g.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.05); v.addColorStop(0, mix("#dfe7f2", mix(h.l, "#ffffff", 0.4), h.a)); v.addColorStop(0.5, base); v.addColorStop(1, mix("#66748f", h.d, h.a)); g.globalAlpha = 0.62 + h.a * 0.38; g.fillStyle = v; dot(g, 0, 0, R);
          g.globalAlpha = 0.35 + h.a * 0.5; g.strokeStyle = "#fff"; g.lineWidth = R * 0.12; g.beginPath(); g.ellipse(0, 0, R * 0.93, R * 0.24, 0, 0.15, Math.PI - 0.15); g.stroke(); g.globalAlpha = 1; g.fillStyle = "#f2cf79"; g.fillRect(-R * 0.24, -R * 1.17, R * 0.48, R * 0.26); g.fillStyle = "rgba(255,255,255,.8)"; oval(g, -R * 0.38, -R * 0.42, R * 0.2, R * 0.12, -0.7); g.restore();
        });
      }
      life.sky(c); life.among(c);
      { const dim = c.part === "night" ? 0.34 : c.part === "evening" ? 0.14 : 0, m = (v: string) => mix(v, "#1a2750", dim * 0.7), h = homes(c)[1]; town.roof = () => ({ x: h.x, y: h.y, s: h.s, color: h.roof }); town.snow = mix(mix(snow, "#ffffff", 0.3), "#1a2750", 0); town.man = c.wide ? { x: at(c, 0.487), y: 350 } : null;
        if (c.wide && !(tale.now(2)?.mem.nose)) { g.save(); g.translate(at(c, 0.487), 350 - 35.5); carrot(g, m); g.restore(); } tale.tell(c, "among", m); grace.tell(c, "among", m); }
      // snow, near and far
      const drift = Math.sin(t * 0.23) * 9 + Math.sin(t * 0.61) * 5; g.fillStyle = "#fff";
      for (const s of flakes) {
        const y = c.T + ((s.y + t * 17 * s.z) % (H - c.T + 8)) - 4, base = at(c, 0) + ((((s.u * c.w + t * (6 + drift * 0.12) * s.z) % c.w) + c.w) % c.w) + Math.sin(t * 0.9 * s.z + s.p) * 7;
        s.x += Math.max(0, wind(base, t)) * 55 * s.z * dt; const dx = base + s.x - c.mouse.x, dy = y - c.mouse.y, near = Math.hypot(dx, dy); if (near < 50 && c.mouse.push > 0.2) s.x += (dx / (near || 1)) * 95 * dt * c.mouse.push; s.x *= Math.exp(-dt * 0.8);
        g.globalAlpha = s.z > 1.2 ? 0.75 : 0.9 * Math.min(1, s.z + 0.15); if (s.z > 1.2) glow(g, base + s.x, y, s.z * 2.4, "#ffffff", 0.9); else dot(g, base + s.x, y, s.z * 1.5);
      }
      g.globalAlpha = 1; grace.tell(c, "front", (v) => v); life.front(c);
    },
  };
}
