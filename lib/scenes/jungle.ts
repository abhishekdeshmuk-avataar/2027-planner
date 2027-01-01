import { wind } from "../weather";
import { rnd } from "../art";
import { at, boing, clamp, dot, down, fade, glow, H, lerp, mix, moonAt, oval, TAU, type Ctx, type G, type Item, type Part, type Scene } from "./kit";
import { butterfly, darkness, fit, flower, land, puff, specks, spot, starfield, tint, type M } from "./parts";
import { jungleGraces } from "./graces-b";
import { jungleTales, type Falls } from "./tales-b";
import { inJungle } from "./visits";

const AIR: Record<Part, string[]> = { morning: ["#6fa39a", "#b9d3bb", "#ffe3bd", "#d6e6bd"], day: ["#4f9a95", "#8fcbb0", "#d6f0cf", "#bfe3b2"], evening: ["#35345f", "#85557a", "#ee9a78", "#d8a98a"], night: ["#071a2e", "#0f3344", "#1f5560", "#2f6e6c"] };
const bank = (x: number) => 326 + 5 * Math.sin(x / 120 + 2) + 3 * Math.sin(x / 41);
const falls = (c: Ctx) => ({ x: at(c, c.wide ? 0.6 : 0.52), w: c.wide ? 62 : 42, top: c.wide ? Math.max(c.T + 84, 84) : c.low + 24, foot: 292 });

/** A big leaf with cuts, like a monstera. */
function monstera(g: G, x: number, y: number, s: number, turn: number, color: string, vein: string) {
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s); g.fillStyle = color; g.beginPath(); g.moveTo(0, 2);
  g.bezierCurveTo(-10, 6, -19, -1, -19, -10); g.lineTo(-10, -11); g.lineTo(-20, -15); g.quadraticCurveTo(-20, -21, -17, -25); g.lineTo(-8, -20); g.lineTo(-15, -29); g.quadraticCurveTo(-9, -37, 0, -40); g.quadraticCurveTo(9, -37, 15, -29); g.lineTo(8, -20); g.lineTo(17, -25); g.quadraticCurveTo(20, -21, 20, -15); g.lineTo(10, -11); g.lineTo(19, -10); g.bezierCurveTo(19, -1, 10, 6, 0, 2); g.fill();
  g.strokeStyle = vein; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -36); for (const k of [-5, -14, -23]) { g.moveTo(0, k); g.lineTo(-11, k - 6); g.moveTo(0, k); g.lineTo(11, k - 6); } g.stroke(); g.restore();
}
function frond(g: G, x: number, y: number, len: number, a: number, color: string, sway = 0) { // a palm leaf
  const X = x + Math.cos(a) * len, Y = y + Math.sin(a) * len + len * 0.34, mx = x + Math.cos(a) * len * 0.55 + sway, my = y + Math.sin(a) * len * 0.75; g.strokeStyle = color; g.lineCap = "round"; g.lineWidth = Math.max(1, len * 0.022); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, X + sway, Y); g.stroke();
  g.lineWidth = Math.max(1, len * 0.045); g.beginPath(); for (let i = 2; i < 15; i++) { const f = i / 15, px = (1 - f) ** 2 * x + 2 * f * (1 - f) * mx + f * f * (X + sway), py = (1 - f) ** 2 * y + 2 * f * (1 - f) * my + f * f * Y, l = len * 0.27 * Math.sin(f * 2.7 + 0.3), dir = Math.atan2(Y - y, X - x); for (const e of [-1, 1]) { g.moveTo(px, py); g.lineTo(px + Math.cos(dir + e * 0.95) * l, py + Math.sin(dir + e * 0.95) * l + l * 0.25); } } g.stroke();
}
function monkey(g: G, x: number, y: number, lean: number, way: number, m: M) { // hangs by one hand from 0,0
  const fur = m("#8a5a3c"), deep = m("#6b432d"), face = m("#f0c79c"); g.save(); g.translate(x, y); g.rotate(lean); g.scale(way * 1.15, 1.15); g.lineCap = "round"; g.strokeStyle = deep; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-4, 24); g.quadraticCurveTo(-22, 26, -20, 12); g.quadraticCurveTo(-19, 5, -13, 9); g.stroke();
  g.strokeStyle = deep; g.lineWidth = 4.4; g.beginPath(); g.moveTo(3, 32); g.quadraticCurveTo(13, 33, 13, 41); g.moveTo(-3, 32); g.quadraticCurveTo(3, 41, -5, 45); g.stroke(); g.strokeStyle = fur; g.beginPath(); g.moveTo(0, 0); g.lineTo(3, 18); g.moveTo(4, 20); g.quadraticCurveTo(16, 24, 18, 14); g.stroke();
  g.fillStyle = fur; oval(g, 0, 26, 7, 9.5); g.fillStyle = face; oval(g, 2, 27.5, 4, 6.4); g.fillStyle = fur; dot(g, 6, 11, 8.2); g.fillStyle = face; dot(g, -1.5, 12, 2.800); dot(g, 13.500, 11, 2.600); g.fillStyle = fur; dot(g, 6, 11, 7.6); g.fillStyle = face; oval(g, 4.400, 9.800, 3, 3.400); oval(g, 9, 9.800, 2.900, 3.400); oval(g, 7, 14, 5, 3.600); g.fillStyle = m("#2c1f26"); dot(g, 4.900, 9.800, 1.2); dot(g, 9.200, 9.800, 1.2); g.strokeStyle = m("#2c1f26"); g.lineWidth = 0.9; g.beginPath(); g.arc(7, 13.5, 2.5, 0.3, 2.8); g.stroke(); g.restore();
}
function parrot(g: G, x: number, y: number, s: number, way: number, t: number, body: string, wing: string, tip: string, m: M) {
  const f = Math.sin(t * 9), lift = f * 11; g.save(); g.translate(x, y); g.scale(way * s, s); g.rotate(-0.08); g.fillStyle = m(tip); g.beginPath(); g.moveTo(-8, 0); g.lineTo(-31, 5); g.lineTo(-28, 1); g.lineTo(-32, 0); g.lineTo(-8, -3); g.fill(); g.fillStyle = m(wing); g.beginPath(); g.moveTo(3, -2); g.quadraticCurveTo(-3, -9 - lift, -13, -13 - lift * 1.2); g.quadraticCurveTo(-10, -5 - lift * 0.4, -7, -1); g.fill();
  g.fillStyle = m(body); oval(g, 0, 0, 11, 4.6); dot(g, 10, -2, 4.4); g.fillStyle = m("#fff6ea"); oval(g, 11.5, -1.800, 2.6, 2.2); g.fillStyle = m("#3a2f38"); g.beginPath(); g.moveTo(13.5, -4); g.quadraticCurveTo(18, -3, 15.5, 2); g.lineTo(13.200, 0); g.fill(); dot(g, 11.800, -2.600, 0.8); g.fillStyle = m(wing); g.beginPath(); g.moveTo(4, -1); g.quadraticCurveTo(-1, -12 - lift, -12, -19 - lift * 1.3); g.quadraticCurveTo(-13, -8 - lift * 0.5, -8, 2); g.fill(); g.fillStyle = m(tip); g.beginPath(); g.moveTo(-12, -19 - lift * 1.3); g.quadraticCurveTo(-13, -9 - lift * 0.5, -8, 2); g.lineTo(-10, 0); g.quadraticCurveTo(-16, -8 - lift * 0.5, -12, -19 - lift * 1.3); g.fill(); g.restore();
}
/** Tropical flowers on a stem, feet on 0,0. */
function bloom(g: G, i: number, h: Item, t: number, m: M) {
  const a = h.a, sway = Math.sin(t * 1.1 + i * 1.3) * 2.6, tall = [66, 74, 58][i % 3] * (0.72 + 0.28 * a), leaf = m(mix("#4f8a5e", "#3fa45c", a)), pale = m(mix("#7fb07a", "#7fd474", a)), deep = m("#1f5f48"); g.lineCap = "round"; g.lineJoin = "round";
  for (const [e, len, w, c] of [[-1.15, 46, 9, deep], [1.1, 48, 9, deep], [-0.62, 42, 8.5, leaf], [0.66, 40, 8, leaf]] as [number, number, number, string][]) { g.save(); g.rotate(e + sway * 0.006); g.fillStyle = c; g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(-w * 1.5, -len * 0.5, 0, -len); g.quadraticCurveTo(w * 1.5, -len * 0.5, 0, 2); g.fill(); g.strokeStyle = fade(pale, 0.8); g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -len * 0.9); g.stroke(); g.restore(); }
  g.strokeStyle = m("#4f9a58"); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-2, -tall * 0.5, sway, -tall); g.stroke(); g.translate(sway, -tall);
  const bud = (x: number, y: number, r: number) => { if (a < 0.96) { g.fillStyle = m("#5d9c5c"); oval(g, x, y, r * (1 - a * 0.5), r * 1.5 * (1 - a * 0.5)); g.fillStyle = m(mix(h.c, "#6f9c6a", 0.35)); oval(g, x, y - r * 0.7, r * 0.6 * (1 - a * 0.5), r * 0.9 * (1 - a * 0.5)); } };
  if (i % 3 === 0) { // hibiscus
    bud(0, 0, 5); if (a > 0.03) { g.save(); g.scale(a, a); g.rotate(-0.15); for (let j = 0; j < 5; j++) { g.save(); g.rotate((j / 5) * TAU); g.fillStyle = m(h.d); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-17, -6, -15, -25, -2, -23); g.bezierCurveTo(14, -25, 17, -8, 0, 0); g.fill(); g.fillStyle = m(h.c); g.beginPath(); g.moveTo(0, -2); g.bezierCurveTo(-14, -7, -12, -22, -2, -20.5); g.bezierCurveTo(11, -22, 14, -8, 0, -2); g.fill(); g.strokeStyle = fade(h.l, 0.8); g.lineWidth = 0.8; g.beginPath(); for (const e of [-4, 0, 4]) { g.moveTo(0, -5); g.lineTo(e, -17); } g.stroke(); g.restore(); } g.fillStyle = m(h.d); dot(g, 0, 0, 4); g.strokeStyle = "#fff0b8"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(6, -6, 9, -15); g.stroke(); g.fillStyle = "#ffcf4d"; for (const [x, y] of [[9, -16], [6, -13], [11, -12], [8, -19], [5, -9]]) dot(g, x, y, 1.5); g.restore(); }
  } else if (i % 3 === 1) { // bird of paradise
    bud(3, -2, 4); g.save(); g.scale(0.35 + a * 0.65, 0.35 + a * 0.65); g.fillStyle = m("#3f8f5e"); g.beginPath(); g.moveTo(-9, 3); g.quadraticCurveTo(6, -7, 31, -5); g.quadraticCurveTo(12, 7, -9, 3); g.fill(); if (a > 0.05) { for (const [turn, len, col] of [[-1.05, 34, h.d], [-0.25, 36, h.d], [-0.78, 37, h.c], [-0.5, 38, h.c], [0.05, 27, h.c]] as [number, number, string][]) { g.save(); g.rotate(turn * a + 0.15); g.fillStyle = m(col); g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(-7, -len * 0.6, 0, -len); g.quadraticCurveTo(8, -len * 0.55, 4, 0); g.fill(); g.fillStyle = fade(h.l, 0.75); g.beginPath(); g.moveTo(-2, -4); g.quadraticCurveTo(-4, -len * 0.55, 0, -len * 0.9); g.quadraticCurveTo(1, -len * 0.5, 0, -4); g.fill(); g.restore(); } g.fillStyle = m("#3d5fd0"); g.beginPath(); g.moveTo(2, -4); g.lineTo(23, -15); g.lineTo(20, -9); g.lineTo(25, -8); g.fill(); } g.restore();
  } else { // a cluster of plumeria
    for (const [x, y, r, d] of [[-10, 2, 10, 0.3], [10, 3, 10, 0.2], [0, -10, 12, 0]]) { bud(x * 0.8, y * 0.8, 3.4); flower(g, x, y, r * 1.12, clamp(a * (1 + d) - d), { ...h, d: h.c, c: mix(h.l, "#ffffff", 0.35), l: "#ffe08a" }, m, 5); }
  }
}

export function jungle(): Scene {
  const life = inJungle(bank), around: Falls = { fall: { x: 500, w: 60 }, bank, monkey }, tale = jungleTales(around), grace = jungleGraces(around);
  const s = rnd(19), stars = starfield(s, 70), flies = specks(s, 34, 180), streaks = Array.from({ length: 46 }, () => [s() * 2 - 1, s(), 0.5 + s() * 0.6, s()]), foam = Array.from({ length: 30 }, () => [s() * 2 - 1, s(), 0.7 + s() * 0.7]), vines = Array.from({ length: 11 }, (_, i) => ({ u: 0.03 + (i + s() * 0.6) / 11, len: 24 + s() * 52, p: s() * TAU })), fliers = Array.from({ length: 4 }, (_, i) => ({ u: 0.15 + i * 0.22, p: s() * TAU, c: ["#57c3ff", "#ffd257", "#ff8fb8", "#ffffff"][i] }));
  let swing: { f: number; way: number; y: number } | null = null, rest = 9, birdT = 4;
  return {
    tap(c, x, y) { c.burst(x, y, ["#9be07c", "#d4f59a", "#ffe08a"], 12, "petal", 58); if (!swing) swing = { f: 0, way: x > at(c, 0.5) ? -1 : 1, y: c.wide ? 226 : Math.max(232, c.low + 44) }; },
    back(c) {
      const g = c.g, p = c.part, q = rnd(33), air = AIR[p], m = tint(p, "#08243a", "#4f2b55"), night = p === "night", W = falls(c), T = c.wide ? 0 : c.low + 4;
      g.fillStyle = down(g, c.T, 300, air); g.fillRect(c.L, 0, c.w, H); glow(g, W.x, W.top + 20, 230, night ? "#9fd0e8" : p === "evening" ? "#ffcf9a" : "#fffde0", night ? 0.3 : 0.8);
      if (night) moonAt(g, at(c, c.wide ? 0.68 : 0.24), c.wide ? Math.max(c.T + 52, 52) : c.low + 18, c.wide ? 18 : 13);
      const far = (k: number) => mix(mix("#3f8f6c", air[2], k), "#0b2c40", night ? 0.3 : 0);
      for (const [k, base, hh, step] of [[0.66, 232, 78, 52], [0.45, 262, 84, 64]]) { for (let x = c.L - 20; x < c.R + 40; x += step * (0.6 + q() * 0.6)) { const y = Math.max(T + 18, base - hh * (0.5 + q() * 0.6)); puff(g, x, y, step * 0.8, 30, mix(far(k), "#ffffff", 0.12), far(k), q, 7); g.fillStyle = far(k); g.fillRect(x - step * 0.5, y + 10, step, 130); if (q() < 0.4) { g.strokeStyle = far(k - 0.08); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 30); g.quadraticCurveTo(x + 5, y, x + 2, y - 34); g.stroke(); for (let j = 0; j < 7; j++) frond(g, x + 2, y - 34, 24, -2.9 + j * 0.45, far(k - 0.08)); } } g.fillStyle = far(k); g.fillRect(c.L, base - 34, c.w, 170); g.fillStyle = down(g, base - 30, base + 40, [fade(air[2], 0), fade(air[2], 0.5)]); g.fillRect(c.L, base - 30, c.w, 70); }
      g.fillStyle = m("#4f9560"); g.fillRect(c.L, 302, c.w, 60);
      // the cliff, with a gap for the water
      const rock = (e: number) => { const x0 = W.x + e * W.w * 0.47, r2 = rnd(e > 0 ? 3 : 6), steps = 9, wide = c.wide ? (e > 0 ? 300 : 250) : 150, top = (f: number) => W.top + f * 26 + f ** 2.1 * 205; const v = g.createLinearGradient(x0, 0, x0 + e * wide, 0); v.addColorStop(0, m("#8c8a7c")); v.addColorStop(0.35, m("#6a7266")); v.addColorStop(1, m("#3f6a55")); g.fillStyle = v; g.beginPath(); g.moveTo(x0, 306); for (let i = 0; i <= steps; i++) g.lineTo(x0 + e * (r2() * 9 - 2), lerp(300, W.top, i / steps)); for (let i = 1; i <= 12; i++) g.lineTo(x0 + (e * wide * i) / 12, top(i / 12) + (r2() - 0.5) * 9); g.lineTo(x0 + e * wide, 330); g.fill();
        for (let i = 0; i < 26; i++) { const f = r2(), x = x0 + e * (8 + f * wide * 0.72), y = lerp(top(f * 0.72) + 16, 300, r2()), w = 9 + r2() * 20; if (y > 300) continue; g.fillStyle = fade(m(i % 2 ? "#a9a693" : "#3f4d48"), 0.4); g.beginPath(); g.moveTo(x, y); g.lineTo(x + e * w, y + 3); g.lineTo(x + e * w * 0.8, y + 8); g.lineTo(x - e * 2, y + 6); g.fill(); }
        for (let i = 0; i < 24; i++) { const f = i / 23, x = x0 + e * (6 + f * wide), y = top(f) + 3; puff(g, x, y, 15 + r2() * 9 + f * 8, 10 + r2() * 6 + f * 7, m("#8fd070"), m("#2f7a50"), r2, 6); } for (let i = 0; i < 16; i++) { const f = 0.06 + r2() * 0.8; puff(g, x0 + e * wide * f, lerp(top(f) + 20, 300, r2()), 11 + r2() * 9, 7 + r2() * 5, m("#6fb862"), m("#28694a"), r2, 5); } };
      g.fillStyle = m("#4c5f5a"); g.fillRect(W.x - W.w * 0.6, W.top + 4, W.w * 1.2, W.foot - W.top + 10); rock(-1); rock(1);
      const pw = c.wide ? 205 : 128; g.fillStyle = m("#5d6a5c"); oval(g, W.x, 313, pw * 1.05, 25); g.fillStyle = down(g, 292, 336, [mix(m("#bff0e4"), air[2], 0.2), m("#4cb8b0"), m("#1f7d8a")]); oval(g, W.x, 314, pw, 23);
      for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU + 0.2, x = W.x + Math.cos(a) * pw * 1.01, y = 314 + Math.sin(a) * 22, k = 6 + q() * 9; if (Math.sin(a) < -0.3 && Math.abs(Math.cos(a)) < 0.45) continue; g.fillStyle = m("#4c5a55"); oval(g, x, y + 2, k * 1.15, k * 0.62); g.fillStyle = m("#8b9488"); oval(g, x - 1, y - 0.5, k, k * 0.52); g.fillStyle = fade(m("#8fd070"), 0.8); oval(g, x - 2, y - k * 0.3, k * 0.6, k * 0.2); }
      land(c, bank, 318, H, m("#5fa55a"), m("#1d5843")); for (let i = 0; i < 90; i++) { const x = at(c, q()), y = bank(x) + 4 + q() * 50, k = 5 + q() * 6; g.strokeStyle = fade(m(i % 2 ? "#a5dc7c" : "#2a704c"), 0.65); g.lineWidth = 1.2; g.beginPath(); for (const e of [-1, -0.4, 0.4, 1]) { g.moveTo(x, y); g.quadraticCurveTo(x + e * k * 0.5, y - k, x + e * k * 1.2, y - k * 0.8); } g.stroke(); }
    },
    live(c) {
      const { g, t, dt, part: p } = c, m = tint(p, "#08243a", "#4f2b55"), night = p === "night", dark = darkness(p), W = falls(c), air = AIR[p], white = night ? "#bfe0f2" : p === "evening" ? "#ffe6dc" : "#ffffff";
      stars(c, night ? 0.9 : 0, 120);
      // the falls
      const fw = W.w / 2; g.save(); g.beginPath(); g.moveTo(W.x - fw * 0.86, W.top + 2); g.quadraticCurveTo(W.x, W.top - 5, W.x + fw * 0.86, W.top + 2); g.lineTo(W.x + fw * 1.1, W.foot + 8); g.lineTo(W.x - fw * 1.1, W.foot + 8); g.clip(); g.fillStyle = down(g, W.top, W.foot + 8, [mix(white, "#7fd0cf", 0.42), mix(white, "#a5e4de", 0.3), white]); g.fillRect(W.x - W.w, W.top - 8, W.w * 2, W.foot - W.top + 20); g.lineCap = "round"; const tallF = W.foot - W.top;
      for (const [u, v, sp, z] of streaks) { const f = (v + t * 0.55 * sp) % 1, y = W.top + f * f * 0.5 * tallF + f * 0.5 * tallF, l = 16 + f * 40; g.strokeStyle = z < 0.3 ? fade("#5fb5b8", 0.4) : fade(white, 0.75); g.lineWidth = 1 + z * 2.2; g.beginPath(); g.moveTo(W.x + u * fw * (0.86 + f * 0.2), y - l / 2); g.lineTo(W.x + u * fw * (0.9 + f * 0.22), y + l / 2); g.stroke(); } g.restore();
      for (const [u, v, k] of foam) { const f = (v + t * 0.45 * k) % 1; g.fillStyle = fade(white, 0.55 * (1 - f)); dot(g, W.x + u * fw * (1 + f * 0.9), W.foot + 5 - Math.sin(f * 2.4) * 17 * k, 3 + f * 9 * k); } glow(g, W.x, W.foot, W.w * 1.5, white, 0.5);
      if (p === "day" || p === "morning") { g.save(); g.globalAlpha = 0.3 + 0.08 * Math.sin(t * 0.5); g.lineWidth = 3; ["#ff8f8f", "#ffc27a", "#fff09a", "#a5eaa0", "#8fc8ff", "#c5a5f5"].forEach((v, i) => { g.strokeStyle = v; g.beginPath(); g.arc(W.x + W.w * 0.7, W.foot + 6, W.w * 1.36 - i * 3, -2.9, -0.75); g.stroke(); }); g.restore(); }
      const pw = c.wide ? 205 : 128; for (let i = 0; i < 6; i++) { const f = (t * 0.16 + i / 6) % 1; g.strokeStyle = fade(white, 0.5 * (1 - f)); g.lineWidth = 1.2; g.beginPath(); g.ellipse(W.x, 309 + f * 8, 24 + f * pw * 0.74, 5 + f * 13, 0, 0, TAU); g.stroke(); }
      life.back(c, m, W);
      // parrots
      if (!night) { birdT += dt; const X = birdT * 58, far = c.w + 340, x = c.L - 90 + (X % far), y = (c.wide ? 178 : c.low + 42) + Math.sin(birdT * 0.9) * 16; parrot(g, x, y, 0.86, 1, t, "#e8413c", "#2f7fe0", "#ffcf3e", m); parrot(g, x - 62, y + 20 + Math.sin(t) * 5, 0.74, 1, t + 1, "#2f8ee0", "#f5b52e", "#2fa872", m); }
      // vines, and a monkey now and then
      if (c.wide) for (const v of vines) { const x = at(c, v.u); if (v.u < 0.44) continue; const e = Math.sin(t * 0.6 + v.p) * 5 + wind(x, t) * 15, l = v.len; g.strokeStyle = m("#2d6e48"); g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, c.T - 4); g.quadraticCurveTo(x, c.T + l * 0.6, x + e, c.T + l); g.stroke(); g.fillStyle = m("#57a65a"); for (let j = 1; j < 7; j++) { const f = j / 7; oval(g, x + e * f * f + (j % 2 ? 3.5 : -3.5), c.T + l * f, 4, 2, j % 2 ? 0.5 : -0.5); } }
      if (!c.still && !swing) { rest -= dt; if (rest < 0 && !tale.now(0)) { swing = { f: 0, way: Math.random() < 0.5 ? 1 : -1, y: c.wide ? 226 : Math.max(232, c.low + 44) }; rest = 20 + Math.random() * 18; } }
      if (swing) { swing.f += dt / (c.wide ? 4.2 : 2.9); const arcs = c.wide ? 3 : 2, span = (c.w + 160) / arcs, d = swing.f * arcs, k = Math.floor(d), f = d - k, a = -Math.cos(f * Math.PI) * 0.82, len = span / 2 / Math.sin(0.82), px = (swing.way > 0 ? c.L - 80 : c.R + 80) + swing.way * span * (k + 0.5), py = swing.y - 34 - len, hx = px + Math.sin(a) * len * swing.way, hy = py + Math.cos(a) * len; g.strokeStyle = m("#3c7a4c"); g.lineWidth = 2.2; g.beginPath(); g.moveTo(px, py); g.lineTo(hx, hy + 10); g.stroke(); monkey(g, hx, hy, -a * 0.75 * swing.way, swing.way, m); if (swing.f >= 1) swing = null; }
      around.fall = W; tale.tell(c, "mid", m); grace.tell(c, "mid", m); life.mid(c);
      // your habits
      const n = c.items.length, z = fit(c, n, 82, 1);
      c.spots = c.items.map((h, i) => { const x = spot(c, i, n, c.wide ? 0.1 : 0.15, c.wide ? 0.9 : 0.85), y = [360, 350, 368][i % 3], q = z * (1 + (i % 4) * 0.04), top = [66, 78, 62][i % 3] * q; if (h.a > 0.04) glow(g, x, y - top, 54 * q, h.l, h.a * (night ? 0.55 : 0.34)); g.save(); g.translate(x, y); g.scale(q, q); const b = boing(c, i); g.scale(b, b); bloom(g, i, h, c.still ? 0 : t, night ? (v) => mix(v, "#08243a", 0.36 * (1 - h.a * 0.7)) : m); g.restore(); return { x, y: y - top * 0.72, r: Math.max(20, 32 * q) }; });
      // big leaves that frame the view
      const sw = Math.sin(t * 0.5) * 0.03, D = m("#17523f"), E = m("#24704c"), V = fade(m("#7cc47a"), 0.5), k = c.wide ? 1 : 0.4; for (const e of [-1, 1]) { const x = e < 0 ? c.L : c.R; for (let j = 0; j < 4; j++) frond(g, x - e * 4, 352, 88 * k, e < 0 ? -1.15 + j * 0.3 : -Math.PI + 1.15 - j * 0.3, j % 2 ? D : E, Math.sin(t * 0.7 + j) * 2 + wind(x, t) * 6); monstera(g, x - e * 20 * k, H + 4, 1.15 * k, -e * 0.5 + sw, E, V); monstera(g, x - e * 2 * k, H - 26 * k, 1.05 * k, -e * 0.95 - sw, D, V); }
      if (!night) for (const b of fliers) butterfly(g, at(c, b.u) + Math.sin(t * 0.5 + b.p) * 46, 300 + Math.sin(t * 0.8 + b.p * 2) * 26, 1.5, t * 8 + b.p, m(b.c), 0.3 * Math.sin(t + b.p));
      if (dark > 0.4) flies(c, "#d8ff8a", night ? 1 : 0.45); g.fillStyle = down(g, 250, 330, [fade(air[2], 0), fade(air[2], 0.1)]); g.fillRect(c.L, 250, c.w, 80);
      tale.tell(c, "front", m); life.front(c);
    },
  };
}
