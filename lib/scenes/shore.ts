import { at, clamp, dot, down, fade, lerp, mix, oval, type Ctx, type G } from "./kit";
import type { M } from "./parts";

/** Each has its own stretch of sand, so nobody walks over anybody.
    The animals on the night beach: two crabs, a hermit crab, a sea turtle, her hatchlings, and sandpipers at the water's edge.
    Each is drawn nose to the right with its feet on 0,0, and where it is follows from the clock alone. */
const frac = (x: number) => x - Math.floor(x), noise = (i: number) => frac(Math.sin(i * 12.9898 + 4.1) * 43758.5453), ease = (x: number) => x * x * (3 - 2 * x);

export function crab(g: G, t: number, go: number, wave: number, m: M) { // about 24 wide
  const shell = m("#e5634c"), dark = m("#a93c38"), pale = m("#ffb08c"), run = t * 15;
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = dark; g.lineWidth = 1.1;
  g.beginPath(); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { const s = Math.sin(run + i * 2.1 + (e > 0 ? 1.6 : 0)) * go; g.moveTo(e * (4.5 + i), -4.2 + i * 0.5); g.lineTo(e * (9.2 + i * 0.5 - i * 1.3), -6.4 + i * 1.7 - Math.max(0, s) * 1.3); g.lineTo(e * (11.8 - i * 1.9) + s * 1.3, 0.2 - Math.max(0, s) * 1.5); } g.stroke();
  for (const e of [-1, 1]) { const up = (e > 0 ? wave : wave * 0.45) * (0.75 + 0.25 * Math.sin(t * 7)); // the claws
    g.strokeStyle = shell; g.lineWidth = 1.9; g.beginPath(); g.moveTo(e * 6, -5.6); g.lineTo(e * 10, -7.6 - up * 1.6); g.stroke();
    g.save(); g.translate(e * 10.4, -8.3 - up * 2.4); g.scale(e, 1); g.rotate(-0.5 - up * 0.7); g.fillStyle = shell; g.beginPath(); g.moveTo(-1.6, 1.4); g.bezierCurveTo(-2.6, -2.2, 1.2, -3.8, 5.4, -2.2); g.quadraticCurveTo(3.2, -1, 2, -0.3); g.quadraticCurveTo(4, -0.1, 5.2, 0.9); g.bezierCurveTo(3, 3.2, -0.4, 3, -1.6, 1.4); g.fill(); g.restore(); }
  const v = g.createLinearGradient(0, -10, 0, -1); v.addColorStop(0, pale); v.addColorStop(0.35, shell); v.addColorStop(1, dark); g.fillStyle = v; g.beginPath(); g.moveTo(-8.4, -6); g.bezierCurveTo(-7, -10.4, 7, -10.4, 8.4, -6); g.bezierCurveTo(7.4, -2.6, 4, -1.4, 0, -1.4); g.bezierCurveTo(-4, -1.4, -7.4, -2.6, -8.4, -6); g.fill();
  g.fillStyle = fade(pale, 0.7); for (const [x, y] of [[-3.6, -7.6], [3.2, -7.8], [0, -6.4]]) dot(g, x, y, 0.55);
  g.strokeStyle = dark; g.lineWidth = 0.9; g.beginPath(); for (const e of [-1, 1]) { g.moveTo(e * 2, -9); g.lineTo(e * 2.5, -11.4); } g.stroke();
  const shut = frac(t / 4.3) > 0.97; for (const e of [-1, 1]) { g.fillStyle = shut ? shell : "#1a1426"; dot(g, e * 2.6, -11.9, 1.15); if (!shut) { g.fillStyle = "#fff"; dot(g, e * 2.6 + 0.35, -12.300, 0.4); } }
}

/** The shells of the beach, each about 16 long: 0 the brown one, 1 a rosy spiral, 2 a striped turban, 3 half a coconut, far too big. */
export function seashell(g: G, kind: number, m: M) {
  if (kind === 3) { g.fillStyle = m("#6a4631"); g.beginPath(); g.arc(-2, 0, 10.5, Math.PI, 0); g.fill(); g.strokeStyle = m("#94694a"); g.lineWidth = 0.7; g.beginPath(); for (const a of [-2.7, -2.2, -1.7, -1.2, -0.7]) { g.moveTo(-2 + Math.cos(a) * 5, Math.sin(a) * 5); g.lineTo(-2 + Math.cos(a) * 9.6, Math.sin(a) * 9.6); } g.stroke(); g.fillStyle = m("#f7efe2"); g.fillRect(-12.5, -1, 21, 1.6); return; }
  const [a, b, c] = [["#fff1dc", "#c99a86", "#a8705f"], ["#ffe3ea", "#e58aa4", "#b8567a"], ["#f4fbff", "#6fa8c8", "#3c6f9c"]][kind], v = g.createLinearGradient(-4, -12, 0, 0); v.addColorStop(0, m(a)); v.addColorStop(1, m(b)); g.fillStyle = v; g.beginPath(); g.moveTo(5.4, -1.2);
  if (kind === 1) { g.bezierCurveTo(7.5, -7, 4, -10.500, 0, -11); g.bezierCurveTo(-3, -13, -8, -14, -12.500, -16); g.bezierCurveTo(-12, -10, -9, -2, -3, -0.3); } else if (kind === 2) { g.bezierCurveTo(8, -7, 5, -13, -1, -13.500); g.bezierCurveTo(-8, -13.500, -11, -7, -8.500, -2.500); g.quadraticCurveTo(-6, -0.4, -3, -0.4); } else { g.bezierCurveTo(7, -7, 3.5, -11.500, -1.5, -11.300); g.bezierCurveTo(-5, -11, -7.5, -9, -10.500, -9.5); g.bezierCurveTo(-9.300, -6, -8, -1.5, -3, -0.4); } g.quadraticCurveTo(2, 0.4, 5.4, -1.2); g.fill();
  g.strokeStyle = fade(m(c), 0.85); g.lineWidth = kind === 2 ? 1.3 : 0.8; g.beginPath(); if (kind === 2) { g.arc(-1.500, -6, 4.500, -2.4, 2.4); g.moveTo(-1, -6); g.arc(-1.500, -6, 1.600, 0, 5); } else { g.moveTo(1.8, -10.3); g.quadraticCurveTo(-1.5, -6, -0.6, -0.3); g.moveTo(-2.6, -11.400); g.quadraticCurveTo(-5.4, -7, -4.3, -1); g.moveTo(-6.4, kind ? -13 : -9.7); g.quadraticCurveTo(-8, -7, -7.2, -3.6); } g.stroke();
}
/** About 18 long. `shell` -1 has lost its house, and there is only a soft pink tail. */
export function hermit(g: G, t: number, go: number, m: M, shell = 0) {
  const body = m("#e88a5c"), dark = m("#a9553c"); g.lineCap = "round"; g.strokeStyle = dark; g.lineWidth = 1;
  g.beginPath(); for (let i = 0; i < 3; i++) { const s = Math.sin(t * 9 + i * 2) * go; g.moveTo(3 + i * 1.3, -3.4); g.lineTo(6.5 + i * 1.5, -4.4); g.lineTo(6.6 + i * 2 + s, 0.2 - Math.max(0, s) * 0.9); } g.stroke();
  g.fillStyle = body; oval(g, 6.4, -3.6, 3.6, 2.1); g.beginPath(); g.ellipse(10.300, -2.4, 2.3, 1.5, 0.4, 0, 7); g.fill();
  g.strokeStyle = body; g.lineWidth = 0.8; g.beginPath(); g.moveTo(8, -5); g.lineTo(9, -7.4); g.moveTo(7, -5.2); g.lineTo(7.4, -7.8); g.stroke(); g.fillStyle = "#1a1426"; dot(g, 9, -7.7, 0.75); dot(g, 7.4, -8.1, 0.75);
  if (shell < 0) { const w = Math.sin(t * 6) * 0.8; g.fillStyle = m("#f6c0a6"); g.beginPath(); g.moveTo(4, -5.4); g.bezierCurveTo(-1, -7.5, -7, -6.5, -9 + w, -9.5); g.bezierCurveTo(-12 + w, -6, -7, -0.6, 3, -1.4); g.fill(); g.strokeStyle = fade(dark, 0.6); g.lineWidth = 0.7; g.beginPath(); for (const x of [0, -3.2, -6]) { g.moveTo(x, -6); g.quadraticCurveTo(x - 1.2, -3.8, x + 0.5, -1.8); } g.stroke(); } else seashell(g, shell, m);
}

export function turtle(g: G, gait: number, go: number, m: M, young = false) { // about 48 long; she pulls herself along with both front flippers
  const skin = m(young ? "#5f7f78" : "#7fa387"), deep = m(young ? "#3f5a58" : "#4f7464"), shell = m(young ? "#4f6a62" : "#8a6a45"), lit = m(young ? "#7b998c" : "#c79d62"), edge = m(young ? "#33474a" : "#55412f"), s = Math.sin(gait), pull = s * go;
  const flip = (x: number, y: number, a: number, l: number, w: number, c: string) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(-w, -1); g.bezierCurveTo(-w * 1.5, l * 0.45, -w * 1.7, l * 0.8, -w * 0.9, l); g.bezierCurveTo(w * 0.5, l * 0.9, w * 1.3, l * 0.45, w, -1); g.fill(); g.restore(); };
  flip(12, -6, -0.85 + pull * 0.45, 13, 2.6, deep); flip(-14, -4.5, 1.1 - pull * 0.2, 7, 2.2, deep); // the far side
  g.save(); g.translate(0, -Math.max(0, pull) * 0.9);
  g.fillStyle = skin; g.beginPath(); g.moveTo(-17, -5); g.lineTo(-22.5, -1.8); g.lineTo(-15, -2.6); g.fill();
  const nod = 0.06 * Math.sin(gait + 0.8) * go; g.save(); g.translate(15, -7); g.rotate(nod); g.beginPath(); g.moveTo(-3, -3); g.quadraticCurveTo(3, -4.2, 7, -5.3); g.bezierCurveTo(12, -6.6, 15.500, -3.6, 15.300, -1); g.quadraticCurveTo(15, 1.3, 10.500, 1.600); g.quadraticCurveTo(4, 2.4, -3, 3.600); g.fill(); // neck and head
  g.fillStyle = fade(deep, 0.6); for (const [x, y, r] of [[8.500, -4.1, 1], [6, -2.6, 0.9], [7, 0, 0.8], [3.5, -1, 0.9], [11, -5, 0.8]]) dot(g, x, y, r); g.strokeStyle = deep; g.lineWidth = 0.6; g.lineCap = "round"; g.beginPath(); g.moveTo(15.1, -0.4); g.quadraticCurveTo(12.5, 0.6, 10.800, 0); g.stroke(); g.fillStyle = "#141526"; dot(g, 11.600, -2.700, 1.15); g.fillStyle = "#fff"; dot(g, 12, -3.1, 0.4); g.restore();
  g.fillStyle = m(young ? "#8aa096" : "#d9c79a"); g.beginPath(); g.moveTo(-17, -4.5); g.quadraticCurveTo(0, 0.800, 17, -4.800); g.lineTo(17, -7); g.lineTo(-17, -6.5); g.fill();
  const dome = new Path2D("M-20-4.500C-17-11.500-9-17.500 1-17.500 11-17.500 17-11.500 19-6 10-3.500-8-3-20-4.500z"); g.fillStyle = down(g, -18, -3, [lit, shell, edge]); g.fill(dome);
  g.save(); g.clip(dome); g.strokeStyle = fade(edge, 0.75); g.lineWidth = 0.9; g.beginPath(); // the plates
  for (const [a, b] of [[-10.500, -12], [-2.5, -3.4], [5.5, 6.2], [12, 14.500]]) { g.moveTo(a, -18); g.lineTo(a, -14); g.lineTo(b, -8.500); g.lineTo(b - 1, -4); } g.moveTo(-20, -8); g.quadraticCurveTo(0, -5.700, 20, -8.6); g.moveTo(-16, -12.500); g.quadraticCurveTo(0, -15.5, 14, -12.800); g.stroke();
  g.fillStyle = "rgba(255,255,255,.16)"; oval(g, 2, -15.4, 9, 1.5); g.restore(); g.restore();
  flip(10, -5, -0.35 + pull * 0.8, 14, 3, skin); flip(-13, -4, 0.95 - pull * 0.3, 7.5, 2.500, skin);
}

function sandpiper(g: G, t: number, go: number, peck: number, m: M) { // about 14 tall
  const back = m("#a98a72"), dark = m("#6a5348"), white = m("#fbf5ee"), s = t * 22; g.lineCap = "round"; g.strokeStyle = m("#3c3340"); g.lineWidth = 0.8;
  g.beginPath(); for (const e of [0, Math.PI]) { const k = Math.sin(s + e) * go * 3; g.moveTo(0, -5); g.lineTo(k * 0.4 - 0.5, -2.600); g.lineTo(k, -Math.max(0, Math.cos(s + e)) * go * 1.200); } g.stroke();
  g.save(); g.translate(0, -6.200); g.rotate(peck * 0.75); g.fillStyle = back; g.beginPath(); g.moveTo(-8.500, -0.600); g.quadraticCurveTo(-4, -4, 2, -3); g.quadraticCurveTo(4.500, -2, 4, 1); g.quadraticCurveTo(0, 3, -4, 1.400); g.fill(); g.fillStyle = white; g.beginPath(); g.moveTo(-5, 1); g.quadraticCurveTo(0, 1.500, 4.500, -2.500); g.quadraticCurveTo(5.400, 1.600, 1, 2.700); g.quadraticCurveTo(-3, 2.800, -5, 1); g.fill();
  g.strokeStyle = fade(dark, 0.8); g.lineWidth = 0.6; g.beginPath(); g.moveTo(-8, -0.5); g.quadraticCurveTo(-3, -1, 1, 0); g.moveTo(-5, -1.800); g.quadraticCurveTo(-2, -2, 1, -1.300); g.stroke();
  g.fillStyle = back; dot(g, 5, -4.300, 2.300); g.fillStyle = white; dot(g, 5.600, -3.500, 1.400); g.fillStyle = "#15131f"; dot(g, 5.800, -4.800, 0.5); g.strokeStyle = m("#3c3340"); g.lineWidth = 0.800; g.beginPath(); g.moveTo(7, -4.100); g.lineTo(11.500, -3.300); g.stroke(); g.restore();
}

/** A starfish that lies on the sand. */
export function starfish(g: G, x: number, y: number, k: number, turn: number, color: string, pale: string) {
  g.save(); g.translate(x, y); g.scale(k, k * 0.55); g.rotate(turn); g.fillStyle = "rgba(20,20,50,.25)"; g.strokeStyle = color; const arm = () => { g.beginPath(); for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI * 2, r = i % 2 ? 2.300 : 6.500; if (i) g.lineTo(Math.cos(a) * r, Math.sin(a) * r); else g.moveTo(r, 0); } g.closePath(); };
  g.save(); g.translate(0.800, 1.800); arm(); g.fill(); g.restore(); g.lineJoin = "round"; g.lineWidth = 2; g.fillStyle = color; arm(); g.fill(); g.stroke(); g.fillStyle = pale; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; for (const r of [2, 3.800, 5.400]) dot(g, Math.cos(a) * r, Math.sin(a) * r, 0.550); } g.restore();
}

/** Somewhere new every `every` seconds: on the way for the first part of it, then a rest. */
function roam(t: number, seed: number, every: number, moving: number) {
  const s = t / every + seed * 0.37, j = Math.floor(s), f = s - j, a = noise(j + seed * 53), b = noise(j + 1 + seed * 53), p = clamp(f / moving);
  return { u: lerp(a, b, ease(p)), dir: b >= a ? 1 : -1, go: Math.sin(p * Math.PI) ** 0.5 * Math.min(1, Math.abs(b - a) * 6), still: f > moving ? (f - moving) / (1 - moving) : 0, step: ease(p) * Math.abs(b - a) };
}

export function onShore(beach: (c: Ctx, x: number) => number) {
  const set = (c: Ctx, x: number, y: number, k: number, dir: number, wide: number, draw: (g: G) => void) => { const { g } = c; g.save(); g.translate(x, y); g.fillStyle = "rgba(14,16,42,.32)"; oval(g, 1, 0.400, wide * k, wide * k * 0.14); g.scale(dir * k, k); draw(g); g.restore(); };
  return (c: Ctx, off = "") => { // `off` names whoever is busy in a story
    const { t } = c, k = c.wide ? 1 : 0.82, dim = c.part === "night" ? 0.3 : c.part === "evening" ? 0.22 : 0.14, m: M = (x) => mix(x, "#27346b", dim), span = (u: number, a: number, b: number) => at(c, lerp(a, b, u));
    // sandpipers run along the wet sand
    for (const i of c.wide ? [0, 1, 2] : [0, 1]) { const r = roam(t - i * 0.5, 3, 7, 0.42), x = span(r.u, 0.16, c.wide ? 0.66 : 0.42) + i * 17 * k, peck = r.still ? clamp(Math.sin(r.still * 26 + i * 2) * 2.2) : 0; set(c, x, beach(c, x) + 15 + i * 1.5, k * 0.95, r.dir, 6, (g) => sandpiper(g, t + i, r.go, peck, m)); }
    // the turtle crosses the beach, rests, and comes back
    const W = c.wide ? 56 : 30, q = frac(t / (W * 2) + 0.12) * 2, back = q > 1, p = q % 1, walk = ease(clamp(p / 0.86)), far = c.wide ? 0.29 : 0.24, turn = clamp((p - 0.9) / 0.1), face = Math.cos(turn * Math.PI) * (back ? -1 : 1), go = clamp(Math.min(p / 0.03, (0.86 - p) / 0.03)), X = at(c, 0.17 + (back ? 1 - walk : walk) * far);
    set(c, X, 373, k * 0.98, Math.abs(face) < 0.16 ? 0.16 * (Math.sign(face) || 1) : face, 21, (g) => turtle(g, t * 2.3, go, m));
    // little ones hurry down to the water, now and then
    const h = frac(t / 46 + 0.5) * 46; for (let i = 0; i < (c.wide ? 5 : 3); i++) { const f = (h - i * 0.9) / (15 + noise(i + 9) * 4); if (f <= 0 || f >= 1) continue; const x = at(c, c.wide ? 0.46 : 0.3) + (i * (c.wide ? 13 : 8) + f * (20 + i * 5)) * k, y = lerp(374 + (i % 2) * 2, beach(c, x) + 5, f); c.g.globalAlpha = clamp(f * 10) * clamp((1 - f) * 7); set(c, x, y, k * (0.3 - f * 0.05), 1, 17, (g) => turtle(g, t * 11 + i * 2, 1, m, true)); } c.g.globalAlpha = 1;
    if (off !== "hermit") { const r = roam(t, 7, 17, 0.7), x = span(r.u, c.wide ? 0.87 : 0.78, c.wide ? 0.95 : 0.93); set(c, x, 371, k * 0.95, r.dir, 9, (g) => hermit(g, t, r.go, m)); }
    for (const [seed, a, b, y, s, every] of c.wide ? [[1, 0.63, 0.73, 376, 1, 6.5], [2, 0.505, 0.59, 374, 0.85, 8]] : [[1, 0.56, 0.74, 376, 1, 6.5]]) { if (off === "crab" && seed === 1) continue; const r = roam(t, seed, every, 0.38), x = span(r.u, a, b); set(c, x, y, k * s, 1, 10, (g) => crab(g, t + seed, r.go, r.still ? Math.sin(clamp(r.still * 1.6) * Math.PI) : 0, m)); }
  };
}
