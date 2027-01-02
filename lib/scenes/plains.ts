import { shape, line } from "./creatures";
import { clamp, dot, fade, mix, oval, TAU, type G } from "./kit";
import { ease } from "./story";
import type { M } from "./parts";

/** The animals that live on the savanna all day. Each faces right with its feet on 0,0. */

export type Step = { x: number; dir: number; turn: number; go: number; gait: number; stop: number; rest: number };
/** Walks from stop to stop and rests at each one. `stops` are [where, how long]; the feet follow the distance, so they never slide. */
export function roam(t: number, stops: number[][], speed: number, pace: number, from = 0): Step {
  const n = stops.length, legs = stops.map(([x], i) => Math.abs(stops[(i + 1) % n][0] - x) / speed + 1), all = stops.reduce((s, [, r], i) => s + r + legs[i], 0); let q = (((t + from) % all) + all) % all, walked = Math.floor((t + from) / all) * legs.reduce((a, b) => a + (b - 1) * speed, 0);
  for (let i = 0; i < n; i++) {
    const [x, r] = stops[i], [x2] = stops[(i + 1) % n], before = stops[(i + n - 1) % n][0], was = Math.sign(x - before) || 1, will = Math.sign(x2 - x) || 1;
    if (q < r) { const f = was === will ? 1 : clamp((q - r + 0.6) / 0.6); return { x, dir: f < 0.5 ? was : will, turn: was === will ? 1 : Math.max(0.3, Math.abs(1 - 2 * ease(f))), go: 0, gait: walked * pace, stop: i, rest: Math.min(1, q / 1.6, Math.max(0, r - q - 1.1) / 1.6) }; }
    q -= r;
    if (q < legs[i]) { const T = legs[i], ramp = Math.min(1, T / 2), f = (q < ramp ? (q * q) / (2 * ramp) : q > T - ramp ? T - ramp - (T - q) ** 2 / (2 * ramp) : q - ramp / 2) / (T - ramp), d = Math.abs(x2 - x) * f; return { x: x + will * d, dir: will, turn: 1, go: clamp(Math.min(q, T - q) / 0.7), gait: (walked + d) * pace, stop: -1, rest: 0 }; }
    q -= legs[i]; walked += Math.abs(x2 - x);
  }
  return { x: stops[0][0], dir: 1, turn: 1, go: 0, gait: 0, stop: 0, rest: 1 };
}

/** One leg with a knee. Returns where the knee and foot are, for stripes and the like. */
function limb(g: G, x: number, y: number, a: number, go: number, w: number, color: string, hoof: string, out = 0) {
  const L = -y, s = Math.sin(a) * go, up = Math.max(0, Math.cos(a)) * go, kx = x + s * L * 0.16 + up * L * 0.08 + out * 0.5, ky = y + L * 0.5 - up * L * 0.05, fx = x + s * L * 0.36 - up * L * 0.06 + out, fy = -up * L * 0.12;
  g.strokeStyle = color; g.lineCap = g.lineJoin = "round"; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(kx, ky); g.stroke(); g.lineWidth = w * 0.62; g.beginPath(); g.moveTo(kx, ky); g.lineTo(fx, fy - 2); g.stroke(); g.fillStyle = hoof; g.beginPath(); g.moveTo(fx - w * 0.34, fy - 2.6); g.lineTo(fx + w * 0.34, fy - 2.6); g.lineTo(fx + w * 0.5, fy); g.lineTo(fx - w * 0.42, fy); g.fill();
  return [x, y, kx, ky, fx, fy];
}
const walk = (gait: number, i: number) => gait + [0, Math.PI, Math.PI * 0.5, Math.PI * 1.5][i];

export function zebra(g: G, gait: number, go: number, dip: number, t: number, m: M, foal = false) {
  const coat = m("#fbf6ec"), shade = m("#cfc4bb"), ink = m("#2c2630"), bob = Math.sin(gait * 2) * 0.7 * go; if (foal) g.scale(0.62, 0.66);
  const striped = (p: number[], w: number) => { const [x, y, kx, ky, fx, fy] = p; g.strokeStyle = ink; g.lineWidth = 1.1; g.lineCap = "butt"; g.beginPath(); for (let i = 1; i < 8; i++) { const f = i / 8, up = f < 0.5, q = up ? f * 2 : f * 2 - 1, X = up ? x + (kx - x) * q : kx + (fx - kx) * q, Y = up ? y + (ky - y) * q : ky + (fy - 3 - ky) * q, k = up ? w * 0.48 : w * 0.3; g.moveTo(X - k, Y + 0.5); g.lineTo(X + k, Y - 0.5); } g.stroke(); };
  for (const [x, i] of [[-15, 1], [16, 0]]) striped(limb(g, x, -23, walk(gait, i) + 0.5, go, 5, shade, ink), 5);
  g.save(); g.translate(0, bob); const sw = Math.sin(t * 2.3) * 3; line(g, "M-23-35Q-28-30-27-21", shade, 1.8); g.strokeStyle = ink; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-27, -22); g.quadraticCurveTo(-28 - sw * 0.3, -15, -26.500 - sw, -10); g.stroke();
  // the neck goes under the shoulder
  g.save(); g.translate(17, -36); g.rotate(dip * 1.72 + Math.sin(gait) * 0.03 * go); g.fillStyle = coat; const neck = shape(g, "M-9 6C-8-4-1-15 6-22L14-17C12-9 11 0 7 9z"); g.save(); g.clip(neck); g.strokeStyle = ink; g.lineWidth = 1.9; for (let i = 0; i < 7; i++) { const f = i / 6.5; g.beginPath(); g.moveTo(-10 + f * 15, 4 - f * 25); g.quadraticCurveTo(0 + f * 9, 3 - f * 20, 9 + f * 6, 7 - f * 23); g.stroke(); } g.restore();
  line(g, "M-8.500 1C-7-8-1-17 6.500-23.500", ink, 3.4); line(g, "M-9.800.5C-8.300-8.500-2-18 5.500-24.800", coat, 1.1);
  g.fillStyle = ink; shape(g, "M5-23L4-30Q8-29 9-24z"); g.fillStyle = coat; shape(g, "M5.800-24L5.200-28.400Q7.600-27.500 8.200-24z"); const head = shape(g, "M5-22C9-27 15-25.500 18-20L26-10.500C28-7 25.500-4.500 22.500-5.500L14-10C10-11.500 7-14 5-17z"); g.save(); g.clip(head); g.strokeStyle = ink; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(8 + i * 2.6, -27 + i * 2.2); g.quadraticCurveTo(10 + i * 2.1, -20 + i * 1.9, 7.5 + i * 2.5, -13 + i * 1.5); g.stroke(); } g.fillStyle = ink; oval(g, 25.500, -7, 4.4, 4); g.restore(); g.fillStyle = ink; oval(g, 14, -19.500, 1.3, 1.4); g.fillStyle = "#fff"; dot(g, 14.4, -19.900, 0.4); g.restore();
  g.fillStyle = coat; const body = shape(g, "M-24-32C-25-42-16-45-7-42.500C3-40 10-43 18-44C26-42 27-33 22-26C15-20 0-20.500-10-20.500C-19-20-23-25-24-32z"); g.save(); g.clip(body); g.strokeStyle = ink; g.lineWidth = 2.1; g.lineCap = "round";
  for (let i = 0; i < 8; i++) { const x = -5 + i * 3.9; g.beginPath(); g.moveTo(x + 1, -46); g.quadraticCurveTo(x - 2 - i * 0.1, -34, x + 0.5, -23.5); g.stroke(); } for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-7 - i * 1.2, -45 + i * 1.5); g.quadraticCurveTo(-10 - i * 2, -33 + i * 2.2, -27, -30 + i * 3.8); g.stroke(); }
  g.fillStyle = fade(m("#7b6a70"), 0.3); shape(g, "M-22-25Q0-17 24-28L24-16L-22-16z"); g.fillStyle = "rgba(255,255,255,.22)"; shape(g, "M-22-40Q-8-47 20-44L20-41Q-6-41-22-36z"); g.restore(); g.restore();
  for (const [x, i] of [[-19, 0], [18, 1]]) striped(limb(g, x, -25 + bob, walk(gait, i), go, 6, coat, ink), 6);
}

export function gazelle(g: G, gait: number, go: number, dip: number, t: number, m: M, leap = 0) {
  const fur = m("#cf8f4c"), pale = m("#fff4e2"), dark = m("#9a6433"), ink = m("#3a2620"), tuck = leap * 1.1;
  for (const [x, i] of [[-11, 1], [11, 0]]) limb(g, x, -19, walk(gait, i) + 0.4, go, 2.8, dark, ink, tuck * (x < 0 ? -5 : 5)); g.save(); g.translate(0, Math.sin(gait * 2) * 0.5 * go);
  g.strokeStyle = ink; g.lineWidth = 2; g.lineCap = "round"; const sw = Math.sin(t * 9) * (Math.sin(t * 0.7) > 0.2 ? 2.4 : 0.3); g.beginPath(); g.moveTo(-17, -27); g.quadraticCurveTo(-20, -25, -20 - sw, -20); g.stroke();
  g.save(); g.translate(12, -27); g.rotate(dip * 1.9); g.fillStyle = fur; shape(g, "M-5 5C-3-3 0-10 3-16L8-13C7-6 6 0 4 7z"); g.fillStyle = pale; shape(g, "M5-10Q7-3 3 7L1 7Q5-2 3.500-9z"); for (const e of [0, 2.2]) line(g, e ? "M5.700-19C2-25 5-31 3-37" : "M3.700-18.500C-.500-24 2-30-.500-35.500", ink, 1.3); g.fillStyle = dark; oval(g, 0.5, -17.500, 3.4, 1.3, 0.5); g.fillStyle = fur; shape(g, "M2-16C3-21 9-21 11-17L16-12C17-10 15-8.500 13.500-9L7-11C4-12 2-13.500 2-16z"); g.fillStyle = pale; shape(g, "M4-12.500Q10-10 14-9Q12-12.500 6-14z"); line(g, "M9.500-16.500L13.500-11.500", ink, 1.1); g.fillStyle = ink; dot(g, 8.200, -16.800, 1); dot(g, 15.700, -11, 0.9); g.restore();
  g.fillStyle = fur; const b = shape(g, "M-17-24C-18-31-11-32-4-31C4-30 10-33 15-31C18-28 17-22 13-19C5-16-6-17-12-18C-15-19-17-21-17-24z"); g.save(); g.clip(b); g.fillStyle = pale; shape(g, "M-20-19.500Q0-22 20-21L20-12L-20-12z"); oval(g, -17.500, -24, 3, 5); line(g, "M-13-22.500Q0-25 14-23.500", ink, 2.6); g.fillStyle = "rgba(255,255,255,.18)"; shape(g, "M-17-31Q0-34 16-32L16-29.500Q0-30-17-28z"); g.restore(); g.restore();
  for (const [x, i] of [[-13, 0], [12, 1]]) limb(g, x, -20, walk(gait, i), go, 3.2, fur, ink, tuck * (x < 0 ? -6 : 6));
}

export function rhino(g: G, gait: number, go: number, dip: number, t: number, m: M, calf = false) {
  const hide = m("#9b928e"), deep = m("#6b6265"), lit = m("#bdb4ac"), horn = m("#e4d8c4"), ink = m("#2c2429"), bob = Math.sin(gait * 2) * 0.6 * go; if (calf) g.scale(0.5, 0.52);
  const leg = (x: number, i: number, c: string) => { const [, , , , fx, fy] = limb(g, x, -21, walk(gait, i), go * 0.8, 11, c, c); g.fillStyle = c; g.fillRect(fx - 4.4, fy - 6, 9, 6); g.fillStyle = m("#d8cfc6"); for (const e of [-2.6, 0.4, 3.2]) oval(g, fx + e, fy - 1, 1.2, 1); };
  leg(-18, 1, deep); leg(20, 0, deep); g.save(); g.translate(0, bob); g.strokeStyle = deep; g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.moveTo(-33, -40); g.quadraticCurveTo(-38, -34, -35 + Math.sin(t * 2) * 2, -25); g.stroke();
  const v = g.createLinearGradient(0, -56, 0, -12); v.addColorStop(0, lit); v.addColorStop(0.45, hide); v.addColorStop(1, deep); g.fillStyle = v; shape(g, "M-34-34C-36-50-22-56-8-52C2-50 8-55 18-56C29-55 35-46 34-36C32-22 20-16 2-15C-18-13-32-18-34-34z");
  line(g, "M17-54C11-42 12-28 17-18", fade(deep, 0.6), 1.5); line(g, "M-15-52C-20-40-19-27-14-17", fade(deep, 0.5), 1.4); line(g, "M19-52C14-42 15-28 19-19", fade(lit, 0.5), 1);
  g.save(); g.translate(29, -42); g.rotate(0.32 + dip * 0.42); const h = g.createLinearGradient(0, -14, 0, 14); h.addColorStop(0, lit); h.addColorStop(0.5, hide); h.addColorStop(1, deep); g.fillStyle = h; shape(g, "M-14-11C2-15 14-9 24-6C33-5 38 1 36 7C34 12 27 12 22 11C12 14 0 17-12 12z"); g.fillStyle = deep; shape(g, "M22 11C27 12 34 12 36 7L28 7z"); g.fillStyle = horn; shape(g, calf ? "M29-5Q32-9 34-10Q34-4 35-1z" : "M28-5C31-13 35-20 41-25C40-16 39-8 37-.500z"); if (!calf) shape(g, "M19-7.500Q22-14 25.500-16Q25.500-10 26-5.500z"); g.fillStyle = hide; shape(g, "M-3-11Q-6-20-1-22Q4-18 3-10z"); g.fillStyle = m("#b79a95"); shape(g, "M-1.500-12Q-3-17-.500-19Q2-16 1.500-11z"); g.fillStyle = ink; dot(g, 15, -2.500, 1.4); dot(g, 33, 3, 1.1); line(g, "M10-5Q15-7.500 19-4.500", fade(deep, 0.7), 1); g.restore();
  if (!calf) { const hop = Math.max(0, Math.sin(t * 0.9)) ** 12 * 3; g.fillStyle = m("#7a5233"); oval(g, -2, -55 - hop, 3.4, 1.9, -0.3); dot(g, 1, -57.400 - hop, 1.5); g.fillStyle = m("#f0c23a"); oval(g, 2.900, -57.200 - hop, 1.4, 0.7); line(g, "M-5-54L-8-52", m("#7a5233"), 1.2); }
  g.restore(); leg(-23, 0, hide); leg(15, 1, hide);
}

/** A giraffe that strolls, eats from high branches (`eat`) and spreads her front legs to drink (`sip`). */
export function giraffe(g: G, gait: number, go: number, eat: number, sip: number, t: number, m: M, young = false) {
  const coat = m("#f4cb83"), deep = m("#c9964f"), patch = m("#a35f2d"), ink = m("#2b2030"), hoof = m("#5b3f31"), amble = (i: number) => gait + [0, 0.5, Math.PI, Math.PI + 0.5][i], roll = Math.sin(gait) * 0.9 * go; if (young) g.scale(0.6, 0.56);
  const leg = (x: number, y: number, i: number, c: string, out = 0) => { const p = limb(g, x, y, amble(i), go, 4.6, c, hoof, out); g.fillStyle = patch; for (const [f, r] of [[0.16, 1.5], [0.44, 1.2]]) oval(g, p[0] + (p[2] - p[0]) * f * 1.6, p[1] + (p[3] - p[1]) * f * 1.6, r, r * 1.3); g.fillStyle = c; dot(g, p[2], p[3], 2.4); };
  const tilt = sip * 0.2, drop = sip * 9; leg(-12, -50, 2, deep); leg(14, -52 + drop, 3, deep, sip * 17);
  g.save(); g.translate(-12, -54); g.rotate(tilt); g.translate(12, 54 + roll); const sw = Math.sin(t * 2.1) * 2.4; line(g, "M-18-56Q-24-50-22.500-39", deep, 1.4); g.strokeStyle = m("#4a3027"); g.lineWidth = 2.2; g.lineCap = "round"; g.beginPath(); g.moveTo(-22.500, -40); g.quadraticCurveTo(-23 - sw * 0.4, -35, -22 - sw, -30); g.stroke();
  const tiles = (x0: number, y0: number, cols: number, rows: number, s: number, lean = 0) => { g.fillStyle = patch; g.beginPath(); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const X = x0 + (i + (j % 2) * 0.5) * s + lean * j, Y = y0 + j * s * 0.86, r = s * 0.44; for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + 0.4, q = r * (0.84 + 0.3 * Math.abs(Math.sin(i * 5.1 + j * 3.3 + k * 2.1))); k ? g.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q) : g.moveTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } g.closePath(); } g.fill(); };
  g.fillStyle = coat; const body = shape(g, "M-20-54C-20-62-13-65-5-64.500C5-65 11-69 18-71C24-66 23-55 19-49C11-43-4-44-11-44C-17-45-20-49-20-54z"); g.save(); g.clip(body); tiles(-20, -70, 8, 6, 6.2); g.fillStyle = fade(m("#7a4526"), 0.22); shape(g, "M-22-48Q0-41 24-52L24-40L-22-40z"); g.fillStyle = "rgba(255,246,220,.28)"; shape(g, "M-20-61Q0-68 22-72L22-67Q0-62-20-56z"); g.restore();
  g.save(); g.translate(15, -62); g.rotate(0.44 + eat * 0.14 + sip * 1.92 - tilt + Math.sin(gait + 0.6) * 0.045 * go + Math.sin(t * 0.5) * 0.025 * (1 - go)); g.fillStyle = coat; const neck = shape(g, "M-9 5C-5-14-4.500-32-3-50L3.600-50C4.500-32 7-12 9 5z"); g.save(); g.clip(neck); tiles(-7, -49, 4, 13, 4.9); g.fillStyle = "rgba(255,246,220,.25)"; shape(g, "M4-50Q5-20 10 5L6 5Q3-20 2-50z"); g.restore(); line(g, "M-8 1C-5.500-16-4.900-32-3.600-50", m("#87491f"), 2.1);
  g.translate(0.3, -50); g.rotate(-0.34 - eat * 0.4 - sip * 0.42 - Math.sin(gait + 0.6) * 0.04 * go); const chew = (eat > 0.5 ? Math.sin(t * 7) * 0.9 : Math.sin(t * 4) * 0.3 * (1 - go)) * (1 - sip), ear = Math.sin(t * 1.3) > 0.9 ? Math.sin(t * 22) * 0.4 : 0;
  for (const e of [-0.6, 2.6]) { g.strokeStyle = m("#9a5d2c"); g.lineWidth = 1.7; g.beginPath(); g.moveTo(e, -4); g.lineTo(e - 0.8, -10); g.stroke(); g.fillStyle = ink; dot(g, e - 0.9, -10.400, 1.5); }
  g.save(); g.translate(-2.500, -3); g.rotate(0.35 + ear); g.fillStyle = deep; oval(g, -4, 0, 4.4, 1.7); g.fillStyle = m("#f7dcc0"); oval(g, -3.800, 0.2, 2.9, 0.8); g.restore();
  g.fillStyle = m("#e2b06c"); shape(g, "M2 2Q8 4 14.500 3.600Q15 6.800 11.500 7Q5 7 1 4z"); g.fillStyle = coat; g.save(); g.translate(0, -chew * 0.3); shape(g, "M-4.500 1C-4.500-5 0-7 4-6C8.500-5 12-1.500 15.500.500C17.500 2.500 16 5 13 5C7 5 1 5-2.500 5z"); g.fillStyle = patch; oval(g, -0.4, 0.8, 2, 1.5); oval(g, 3.600, 2, 1.4, 1); g.fillStyle = m("#fbe6c6"); oval(g, 13.300, 2.400, 2.700, 2.100); g.fillStyle = ink; dot(g, 14.300, 1.400, 0.6); oval(g, 4, -2.600, 1.3, 1.4 * (Math.sin(t * 0.9) > 0.985 ? 0.15 : 1)); g.fillStyle = "#fff"; dot(g, 4.400, -3, 0.42); line(g, "M2.300-4.300Q4.300-5.300 6-3.600", ink, 0.7); g.restore();
  if (eat > 0.6) { const r = Math.max(0, Math.sin(t * 1.1)) ** 2; if (r > 0.05) line(g, "M14 4L18 1", m("#6a5a86"), 1.4); g.fillStyle = m("#6fa64a"); for (let i = 0; i < 3; i++) oval(g, 15 + i * 1.5, 3.6 + chew + (i % 2), 1.9, 0.9, i); } g.restore(); g.restore();
  leg(-16, -51, 0, coat); leg(17, -54 + drop, 1, coat, sip * -13 + sip * 24);
}

/** A lion lying with its head up, forepaws stretched out; the tail hangs over the edge. */
export function lying(g: G, t: number, m: M, head: (g: G) => void, cub = false) {
  const fur = m("#cd8c4a"), lit = m("#e3ad6c"), dark = m("#98602f"), pale = m("#f4d8ab"), tuft = m("#4f2a1e"), breath = Math.sin(t * 1.3) * 0.5, flick = Math.sin(t * 1.1) > 0.3 ? Math.sin(t * 3.4) * 5 : 0; if (cub) g.scale(0.5, 0.5);
  g.lineCap = g.lineJoin = "round"; g.strokeStyle = fur; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-36, -8); g.bezierCurveTo(-46, -7, -47, 3, -46 - flick * 0.5, 13); g.stroke(); g.fillStyle = tuft; oval(g, -46 - flick * 0.6, 15, 2, 3.8, flick * 0.05);
  const v = g.createLinearGradient(0, -24, 0, 0); v.addColorStop(0, lit); v.addColorStop(0.45, fur); v.addColorStop(1, dark); g.fillStyle = dark; shape(g, "M10-8C20-8 32-5 39-3.600L39-.800L12-.500z"); g.fillStyle = v;
  g.beginPath(); g.moveTo(-38, -3); g.bezierCurveTo(-42, -15, -32, -21 - breath, -20, -17.500 - breath); g.bezierCurveTo(-8, -15.500 - breath, 2, -18, 11, -23.500); g.bezierCurveTo(21, -25, 26, -17, 24, -7); g.bezierCurveTo(22, -2, 14, -0.5, 4, -0.5); g.lineTo(-33, -0.4); g.closePath(); g.fill();
  g.fillStyle = fade(pale, 0.5); shape(g, "M-16-3.500Q0-8 16-5Q8-.500-14-.600z"); g.fillStyle = v; shape(g, "M-36-4C-38-14-28-17-20-13C-14-9-15-3-20-1L-34-.500z"); line(g, "M-20.500-13C-14.500-9-15-3.500-20-1.200", fade(dark, 0.7), 1); g.fillStyle = lit; shape(g, "M-28-2.800C-20-4.500-12-4-7-2.600Q-6-.300-9-.200L-27-.200z"); line(g, "M19-19C14-13 15-6 20-3", fade(dark, 0.55), 1);
  g.fillStyle = lit; shape(g, "M14-5.500C24-7 36-4.800 42-3.400Q45-1.800 42.500-.200L17-.200z"); for (const x of [39, 41]) line(g, `M${x}-2.200L${x}-.600`, fade(dark, 0.7), 0.6);
  g.save(); g.translate(19, -29 - breath * 0.4); g.rotate(Math.sin(t * 0.31) * 0.09); g.scale(0.8, 0.8); head(g); g.restore();
}

/** One wildebeest, far off: just its shape, for a line that reaches the horizon. */
export function speck(g: G, x: number, y: number, k: number, a: number, d: number) {
  g.moveTo(x - 9 * k * d, y - 8 * k); g.quadraticCurveTo(x, y - 12 * k, x + 7 * k * d, y - 14 * k); g.lineTo(x + 13 * k * d, y - 9 * k); g.lineTo(x + 10 * k * d, y - 6 * k); g.lineTo(x + 5 * k * d, y - 6 * k); g.quadraticCurveTo(x, y - 4 * k, x - 8 * k * d, y - 5.500 * k); g.closePath();
  for (const [o, p] of [[-7, 0], [-5, 3.1], [3, 3.1], [5, 0]]) { const s = Math.sin(a + p) * 2.6 * k; g.moveTo(x + o * k * d - 0.5 * k, y - 7 * k); g.lineTo(x + o * k * d + s - 0.4 * k, y); g.lineTo(x + o * k * d + s + 0.6 * k, y); g.lineTo(x + o * k * d + 0.9 * k, y - 7 * k); g.closePath(); }
}
