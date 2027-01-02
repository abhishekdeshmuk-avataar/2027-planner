import { pebbles, ripples } from "./detail";
import { gust, wind } from "../weather";
import { rnd } from "../art";
import { at, boing, clamp, cloud, dot, down, fade, glow, H, mix, moonAt, oval, rays, TAU, type Ctx, type G, type Item, type Part, type Scene } from "./kit";
import { desertGraces } from "./graces-b";
import { desertTales, type Sands } from "./tales-b";
import { gapAt, inDesert } from "./visits";

const SKY: Record<Part, string[]> = { morning: ["#a9bfe8", "#e9cbdc", "#ffd6bd", "#ffeccb"], day: ["#4fa9ea", "#8fcaf3", "#cfe9f3", "#fdeccb"], evening: ["#43306f", "#a44d80", "#f07c62", "#ffc575"], night: ["#090f33", "#18225c", "#34407f", "#6d5f97"] };
const LIGHT: Record<Part, string> = { morning: "#fbd3a1", day: "#f9d291", evening: "#f6a062", night: "#7c7ab2" };
const DARK: Record<Part, string> = { morning: "#c98f8d", day: "#d8965a", evening: "#85476c", night: "#31376f" };
const NIGHT = "#1a2156", DUSK = "#5b2f63";

const path = (x: number) => 276 + 9 * Math.sin(x / 148 + 1.1) + 4 * Math.sin(x / 57); // where the camels walk
const front = (x: number) => 322 + 7 * Math.sin(x / 190 + 0.4) + 3 * Math.sin(x / 71 + 2);

/** A dune with a sunny side, a shaded side, and a crest that winds down between them. */
function dune(g: G, x: number, top: number, base: number, a: number, b: number, light: string, dark: string, seed: number) {
  const h = base - top, r = rnd(seed), foot = x - a * (0.1 + r() * 0.15), body = () => { g.beginPath(); g.moveTo(x - a, H); g.lineTo(x - a, base); g.bezierCurveTo(x - a * 0.55, base - h * 0.12, x - a * 0.28, top + h * 0.14, x, top); g.bezierCurveTo(x + b * 0.2, top + h * 0.34, x + b * 0.5, base - h * 0.08, x + b, base); g.lineTo(x + b, H); g.fill(); };
  const v = g.createLinearGradient(x - a * 0.5, top, x - a * 0.2, base + 20); v.addColorStop(0, mix(light, "#ffffff", 0.16)); v.addColorStop(1, light); g.fillStyle = v; body();
  g.save(); g.beginPath(); g.moveTo(x, top);
  g.bezierCurveTo(x + a * 0.14, top + h * 0.3, x - a * 0.26, top + h * 0.52, x - a * 0.02, top + h * 0.74); g.bezierCurveTo(x + a * 0.14, top + h * 0.9, foot + a * 0.1, base, foot, base + 16);
  g.lineTo(x + b, base + 16); g.lineTo(x + b, base); g.bezierCurveTo(x + b * 0.5, base - h * 0.08, x + b * 0.2, top + h * 0.34, x, top); g.clip();
  const s = g.createLinearGradient(x, top, x + b * 0.5, base + 16); s.addColorStop(0, dark); s.addColorStop(1, mix(dark, light, 0.55)); g.fillStyle = s; g.fillRect(x - a, top, a + b, h + 20); // the steep side, where sand has run
  const q = rnd(seed + 40); g.lineWidth = 0.6; for (let i = 0; i < 26; i++) { const f = q(), sx = x + b * f * 0.5 - a * 0.1, sy = top + h * (0.08 + f * 0.5) + q() * h * 0.4; g.strokeStyle = fade(i % 2 ? light : mix(dark, "#3a2040", 0.3), 0.26); g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + 4, sy + h * 0.1, sx + 3 + q() * 12, sy + h * (0.16 + q() * 0.16)); g.stroke(); } g.restore();
  g.save(); g.fillStyle = "rgba(0,0,0,0)"; body(); g.clip(); for (let i = 0; i < 30; i++) { const f = q(), y = top + h * (0.2 + f * 0.95), X = x - a * (0.06 + f * 0.9 * q()) - 8, l = 14 + q() * a * 0.3; g.strokeStyle = fade(i % 3 ? dark : "#ffffff", i % 3 ? 0.26 : 0.3); g.lineWidth = 0.7; g.beginPath(); g.moveTo(X - l, y + l * 0.16); g.bezierCurveTo(X - l * 0.5, y - 1, X - l * 0.2, y + 2, X + l * 0.3, y - l * 0.07); g.stroke(); } g.strokeStyle = fade("#ffffff", 0.35); g.lineWidth = 1; g.beginPath(); g.moveTo(x - a * 0.3, top + h * 0.16); g.quadraticCurveTo(x - a * 0.14, top + h * 0.03, x, top + 0.4); g.stroke(); g.restore();
  g.lineCap = "round"; g.lineWidth = 0.8; // the wind's ripples on the sunny side
  for (let i = 0; i < 9; i++) { const f = 0.34 + i * 0.07, y = top + h * f, X = x - a * (0.1 + f * 0.42), w = a * (0.05 + 0.11 * f); g.strokeStyle = fade(dark, 0.16); g.beginPath(); g.moveTo(X - w, y + 3); g.quadraticCurveTo(X - w * 0.2, y - 2.5, X + w, y + 2); g.stroke(); }
}
function pyramid(g: G, x: number, base: number, w: number, light: string, dark: string) {
  const h = w * 0.62, k = x + w * 0.16;
  g.fillStyle = light; g.beginPath(); g.moveTo(x, base - h); g.lineTo(x - w / 2, base); g.lineTo(k, base); g.fill();
  g.fillStyle = dark; g.beginPath(); g.moveTo(x, base - h); g.lineTo(k, base); g.lineTo(x + w / 2, base); g.fill();
  g.lineWidth = 0.6; for (let i = 1; i < 9; i++) { const f = i / 9, y = base - h * (1 - f); g.strokeStyle = fade(dark, 0.3); g.beginPath(); g.moveTo(x - (w / 2) * f, y); g.lineTo(x + (k - x) * f, y); g.stroke(); g.strokeStyle = fade("#2a1838", 0.1); g.beginPath(); g.moveTo(x + (k - x) * f, y); g.lineTo(x + (w / 2) * f, y); g.stroke(); }
  const q = rnd(Math.round(w)); g.lineWidth = 0.45; for (let i = 0; i < 17; i++) { const f = (i + 1) / 18, y = base - h * (1 - f), d = h / 18; g.strokeStyle = fade(dark, 0.42); g.beginPath(); for (let X = x - (w / 2) * f + q() * 4; X < x + (k - x) * f; X += 3 + q() * 5) { g.moveTo(X, y); g.lineTo(X, y + d); } g.stroke(); g.strokeStyle = fade("#2a1838", 0.15); g.beginPath(); for (let X = x + (k - x) * f + q() * 4; X < x + (w / 2) * f; X += 3 + q() * 5) { g.moveTo(X, y); g.lineTo(X, y + d); } g.stroke(); } // courses of stone, chipped by the years
  for (let i = 0; i < w * 0.3; i++) { const f = 0.15 + q() * 0.85, X = x - (w / 2) * f + q() * (w / 2 + k - x) * f; g.fillStyle = fade(i % 2 ? dark : "#ffffff", 0.24); g.fillRect(X, base - h * (1 - f), 1.5 + q() * 3, h / 22); } g.strokeStyle = fade("#ffffff", 0.4); g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, base - h); g.lineTo(k, base); g.stroke();
}
function palm(g: G, x: number, y: number, s: number, lean: number, t: number, m: (c: string) => string) {
  const X = x + lean * s * 0.34, Y = y - s; g.lineCap = "round";
  for (let i = 0; i < 9; i++) { const f = i / 9, e = (i + 1) / 9, q = (v: number) => [x + lean * s * 0.34 * v * v, y - s * v]; const [a, b] = q(f), [c, d] = q(e); g.strokeStyle = m(i % 2 ? "#8c6141" : "#a3744d"); g.lineWidth = s * (0.085 - f * 0.038); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  for (let i = 0; i < 9; i++) {
    const a = -2.95 + (i / 8) * 2.75, sway = Math.sin(t * 1.1 + i * 0.8) * 0.045 + wind(x, t) * 0.13, l = s * (0.5 + (i % 3) * 0.05), ex = X + Math.cos(a + sway) * l, ey = Y + Math.sin(a + sway) * l * 0.62 + l * 0.3, mx = X + Math.cos(a) * l * 0.55, my = Y + Math.sin(a) * l * 0.85 - l * 0.08;
    g.fillStyle = m(["#3f8f5a", "#57a765", "#2f7a50"][i % 3]); g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(mx, my - l * 0.09, ex, ey);
    for (let j = 4; j > 0; j--) { const f = j / 5, bx = (1 - f) ** 2 * X + 2 * f * (1 - f) * mx + f * f * ex, by = (1 - f) ** 2 * Y + 2 * f * (1 - f) * my + f * f * ey; g.lineTo(bx, by + l * 0.17 * (1 - Math.abs(f - 0.5))); g.lineTo(bx - (ex - X) * 0.04, by + l * 0.02); } g.fill();
  }
  g.fillStyle = m("#7a4a2c"); for (const [a, b] of [[-3, 3], [2, 4], [0, 1]]) dot(g, X + a * s * 0.02, Y + b * s * 0.015, s * 0.035);
}

const CLOTH = [["#d8485a", "#ffd166"], ["#2f8fa8", "#ffe2b0"], ["#7b4fb5", "#ffc2d6"]];
/** A camel one step after another, feet on 0,0, looking to the right. `nod` lifts its head. */
function camel(g: G, x: number, y: number, s: number, gait: number, going: number, nod: number, cloth: string[], m: (c: string) => string, low = 0) {
  const fur = m("#c98f52"), lit = m("#e0ad70"), deep = m("#a06c3a"); g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = g.lineJoin = "round";
  const bob = Math.sin(gait * 2) * 0.7 * going + low * 20; // `low` 1 has folded its legs and sits
  const leg = (hx: number, ph: number, c: string) => {
    const th = Math.sin(ph) * 0.34 * going, lift = Math.max(0, Math.cos(ph)) * 0.75 * going, kx0 = hx + Math.sin(th) * 15, ky0 = -30 + bob + Math.cos(th) * 15, kx = kx0 + (hx + 9 - kx0) * low, ky = ky0 + (-3 - ky0) * low, fx = kx + Math.sin(th - lift) * 14.5 * (1 - low) - 13 * low, fy = Math.min(-1, ky + Math.cos(th - lift) * 14.5 * (1 - low) + low);
    g.strokeStyle = c; g.lineWidth = 5.4; g.beginPath(); g.moveTo(hx, -32 + bob); g.lineTo(kx, ky); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(kx, ky); g.lineTo(fx, fy); g.stroke(); g.fillStyle = c; dot(g, kx, ky, 2.4); oval(g, fx + 1, fy - 0.4, 3, 1.6);
  };
  leg(-13, gait + 0.4, deep); leg(13, gait, deep);
  g.translate(0, bob);
  g.strokeStyle = deep; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-20, -38); g.quadraticCurveTo(-26, -32, -24 + Math.sin(gait) * 1.5, -24); g.stroke(); g.fillStyle = deep; oval(g, -24 + Math.sin(gait) * 1.5, -22.5, 1.5, 2.8);
  const hx = 37 + nod * 1.5 + Math.sin(gait * 2 + 1) * 0.8 * going, hy = -57 - nod * 5; // the neck, thick at the shoulder and thin at the head
  const v = g.createLinearGradient(0, -60, 0, -24); v.addColorStop(0, lit); v.addColorStop(0.55, fur); v.addColorStop(1, deep); g.fillStyle = v;
  g.beginPath(); g.moveTo(11, -45); g.bezierCurveTo(20, -42, 25, -38, 27, -45); g.bezierCurveTo(28, -50, hx - 7, hy, hx - 3, hy - 2); g.lineTo(hx + 1, hy + 4); g.bezierCurveTo(hx - 2, hy + 8, 35, -38, 30, -31); g.bezierCurveTo(26, -26, 19, -25, 12, -27); g.fill();
  g.beginPath(); g.moveTo(-21, -35); g.bezierCurveTo(-21, -43, -15, -46, -10, -49); g.bezierCurveTo(-6, -59, 3, -59, 6, -49); g.bezierCurveTo(12, -46, 19, -45, 20, -37); g.bezierCurveTo(20, -28, 12, -25, 4, -25); g.bezierCurveTo(-5, -23, -10, -24, -15, -27); g.bezierCurveTo(-20, -29, -21, -32, -21, -35); g.fill();
  g.translate(0, -20 * low); leg(-15, gait + Math.PI + 0.4, fur); leg(11, gait + Math.PI, fur); g.translate(0, 20 * low);
  g.fillStyle = m(cloth[0]); g.beginPath(); g.moveTo(-9.500, -50); g.bezierCurveTo(-6, -60.5, 3, -60.5, 6, -50); g.lineTo(9, -35); g.quadraticCurveTo(-1, -32, -12, -35); g.fill(); g.strokeStyle = m(cloth[1]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-11.4, -38); g.quadraticCurveTo(-1, -35, 8.400, -38); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(-10, -47); g.quadraticCurveTo(-1, -44.500, 6.700, -47); g.stroke();
  g.fillStyle = m(cloth[1]); for (let i = 0; i < 6; i++) dot(g, -11 + i * 3.9, -33.6 + Math.sin((i / 5) * Math.PI) * 1.5, 1); oval(g, -1.5, -42, 2, 2.4);
  g.fillStyle = lit; g.beginPath(); g.ellipse(hx + 1, hy + 0.5, 5, 4, 0.1, 0, TAU); g.fill(); g.beginPath(); g.ellipse(hx + 6, hy + 2.4, 4.8, 2.9, 0.2, 0, TAU); g.fill();
  g.fillStyle = fur; g.save(); g.translate(hx - 2, hy - 3); g.rotate(-0.6 - nod * 0.3); oval(g, -1.500, -1, 2.8, 1.3); g.restore();
  g.fillStyle = m("#3a2433"); dot(g, hx + 2.2, hy - 0.8, 0.95); dot(g, hx + 9.6, hy + 1.6, 0.55); g.strokeStyle = m("#3a2433"); g.lineWidth = 0.6; g.beginPath(); g.moveTo(hx + 10.2, hy + 3.700); g.quadraticCurveTo(hx + 7.5, hy + 4.800, hx + 5.400, hy + 3.800); g.stroke();
  g.strokeStyle = m(cloth[0]); g.lineWidth = 1; g.beginPath(); g.moveTo(hx + 4, hy - 2.300); g.lineTo(hx + 4.600, hy + 4.700); g.moveTo(hx + 4.300, hy + 1); g.lineTo(hx - 3, hy + 2); g.stroke();
  g.restore();
}
/** The guide, in a long robe and a head scarf, holding the first camel's rope. */
function guide(g: G, x: number, y: number, s: number, gait: number, going: number, m: (c: string) => string) {
  const st = Math.sin(gait) * 3.4 * going; g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = "round"; g.strokeStyle = m("#5b3a35"); g.lineWidth = 2.2; g.beginPath(); g.moveTo(-0.5, -6); g.lineTo(st, -0.8); g.moveTo(0.5, -6); g.lineTo(-st, -0.8); g.stroke();
  g.fillStyle = m("#f3ece0"); g.beginPath(); g.moveTo(-3.600, -25); g.quadraticCurveTo(0, -28, 3.600, -25); g.lineTo(5.600 + st * 0.25, -4); g.quadraticCurveTo(0, -2.600, -5.600 + st * 0.25, -4); g.fill(); g.fillStyle = m("#cdbfae"); g.beginPath(); g.moveTo(-3.600, -25); g.lineTo(-5.600 + st * 0.25, -4); g.lineTo(-1.5, -3.2); g.lineTo(-1, -24); g.fill();
  g.strokeStyle = m("#c0554a"); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-4.1, -15.5); g.lineTo(4.300, -15.5); g.stroke(); g.fillStyle = m("#a4704e"); dot(g, 0.9, -29, 3); g.fillStyle = m("#d8485a"); g.beginPath(); g.moveTo(3.600, -30); g.quadraticCurveTo(1, -34.5, -3, -31); g.quadraticCurveTo(-5.500, -27, -6, -21); g.quadraticCurveTo(-2, -23.500, -0.500, -28); g.quadraticCurveTo(1.500, -30.500, 3.600, -30); g.fill();
  g.strokeStyle = m("#f3ece0"); g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, -23); g.lineTo(-5, -18); g.stroke(); g.restore();
}

const petals = (g: G, x: number, y: number, r: number, k: number, h: Item, m: (c: string) => string) => { // a cactus flower seen a little from above
  if (k < 0.03) return;
  const [r1, g1, b1] = [1, 3, 5].map((j) => parseInt(h.c.slice(j, j + 2), 16)), leafy = g1 > r1 && g1 > b1, tones = leafy ? [h.c, h.l, "#ffffff"] : [h.d, h.c, h.l]; // a green habit flowers paler, to stand out on the green
  for (const [n, len, c, off] of [[9, 1, tones[0], 0], [8, 0.82, tones[1], 0.35], [6, 0.5, tones[2], 0.1]] as [number, number, string, number][]) { g.fillStyle = m(c); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + off; g.save(); g.translate(x, y); g.scale(1, 0.8); g.rotate(a); oval(g, r * len * 0.55 * k, 0, r * len * 0.5 * k, r * 0.2 * (0.4 + 0.6 * k)); g.restore(); } }
  g.fillStyle = "#ffdf70"; dot(g, x, y, r * 0.2 * k); g.fillStyle = "#fff6cf"; dot(g, x - r * 0.05, y - r * 0.05, r * 0.09 * k);
};
/** Three kinds of cactus, feet on 0,0. `a` 0 is asleep with a bud, 1 stands up straight and flowers. */
function cactus(g: G, i: number, h: Item, t: number, m: (c: string) => string) {
  const a = h.a, green = mix("#6f9c7c", "#3fa46a", a), dark = m(mix(green, "#1d4a4a", 0.42)), mid = m(green), lit = m(mix(green, "#e6f7b8", 0.34)), sway = Math.sin(t * 0.9 + i * 1.7) * 0.012; g.lineCap = g.lineJoin = "round"; g.rotate(sway);
  const grad = (w: number) => { const v = g.createLinearGradient(-w, 0, w, 0); v.addColorStop(0, lit); v.addColorStop(0.45, mid); v.addColorStop(1, dark); return v; };
  const spines = (p: number[][]) => { g.strokeStyle = fade(m("#fdf3cf"), 0.85); g.lineWidth = 0.8; g.beginPath(); for (const [x, y] of p) { g.moveTo(x, y); g.lineTo(x - 2.300, y - 1.700); g.moveTo(x, y); g.lineTo(x + 2.300, y - 1.700); g.moveTo(x, y); g.lineTo(x, y - 2.700); } g.stroke(); };
  const bud = (x: number, y: number, r: number, k = a) => { if (k < 0.97) { g.fillStyle = m(mix(green, h.c, 0.55)); oval(g, x, y, 2.3 * (1 - k * 0.6), 3.200 * (1 - k * 0.6)); } petals(g, x, y - k, r, k, h, m); };
  if (i % 3 === 0) { // saguaro: the arms lift as it wakes
    const up = 9 + a * 13, limb = (side: number, y: number, out: number, top: number) => { const p = () => { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(side * out, y + 1, side * out, y - 9); g.lineTo(side * (out + (1 - a) * 1.5), y - 9 - top); g.stroke(); }; g.strokeStyle = side < 0 ? mid : dark; g.lineWidth = 9.5; p(); g.strokeStyle = side < 0 ? lit : mid; g.lineWidth = 2; g.globalAlpha = 0.55; g.save(); g.translate(-2, 0); p(); g.restore(); g.globalAlpha = 1; return [side * (out + (1 - a) * 1.5), y - 14 - top]; };
    const L = limb(-1, -27, 17, up), R = limb(1, -37, 16, up * 0.8);
    g.fillStyle = grad(8); g.beginPath(); g.roundRect(-8, -75, 16, 78, [8, 8, 3, 3]); g.fill(); g.lineWidth = 1; for (const x of [-4.400, 0, 4.400]) { g.strokeStyle = fade(dark, 0.55); g.beginPath(); g.moveTo(x, -71); g.lineTo(x, 1); g.stroke(); }
    spines([[-2.200, -62], [2.200, -52], [-2.200, -42], [2.200, -31], [-2.200, -20], [2.200, -10], [L[0], L[1] + 11], [R[0], R[1] + 10]]); bud(L[0], L[1], 7.5, clamp(a * 1.6 - 0.6)); bud(R[0], R[1], 7.5, clamp(a * 1.5 - 0.5)); bud(0, -76, 13);
  } else if (i % 3 === 1) { // prickly pear: pads on pads
    const pad = (x: number, y: number, w: number, l: number, turn: number) => { g.save(); g.translate(x, y); g.rotate(turn); const v = g.createLinearGradient(-w, 0, w, 0); v.addColorStop(0, lit); v.addColorStop(0.5, mid); v.addColorStop(1, dark); g.fillStyle = v; g.beginPath(); g.moveTo(0, 2); g.bezierCurveTo(-w * 1.25, -l * 0.25, -w * 1.1, -l, 0, -l); g.bezierCurveTo(w * 1.1, -l, w * 1.25, -l * 0.25, 0, 2); g.fill(); spines([[-w * 0.4, -l * 0.62], [w * 0.34, -l * 0.7], [0, -l * 0.42], [w * 0.38, -l * 0.34], [-w * 0.34, -l * 0.28]]); g.restore(); return [x + Math.sin(turn) * l, y - Math.cos(turn) * l]; };
    const open = 0.52 + (1 - a) * 0.22, P = pad(-11, -25, 11, 26, -open), Q = pad(11, -24, 11, 27, open), B = pad(0, 2, 16, 36, 0), C = pad(1, -31, 11, 27, 0.05);
    bud(P[0], P[1], 9, clamp(a * 1.5 - 0.5)); bud(Q[0], Q[1], 9, clamp(a * 1.6 - 0.6)); bud(C[0], C[1], 12); void B;
  } else { // barrel: round and ribbed, with a crown of flowers
    const w = 21, hi = 37 + a * 3; g.fillStyle = grad(w); g.beginPath(); g.ellipse(0, -hi / 2 + 1, w, hi / 2 + 2, 0, 0, TAU); g.fill(); g.lineWidth = 1.1; for (const e of [-0.78, -0.42, 0, 0.42, 0.78]) { g.strokeStyle = fade(dark, 0.6); g.beginPath(); g.moveTo(e * 3, -hi); g.bezierCurveTo(e * w * 1.28, -hi * 0.8, e * w * 1.28, -hi * 0.2, e * 6, 2); g.stroke(); }
    spines([-0.62, -0.2, 0.2, 0.62].flatMap((e) => [0.28, 0.5, 0.72].map((f) => [e * w * (1 - Math.abs(f - 0.5) * 0.5), -hi * f]))); bud(-9, -hi + 2, 8, clamp(a * 1.6 - 0.6)); bud(9, -hi + 2, 8, clamp(a * 1.5 - 0.5)); bud(0, -hi - 1, 12);
  }
}
function weed(g: G, x: number, y: number, r: number, turn: number, color: string) { // tumbleweed: a tangle of dry twigs
  g.save(); g.translate(x, y); g.rotate(turn); g.strokeStyle = color; g.lineWidth = 0.9; g.beginPath(); for (let i = 0; i < 13; i++) { const a = i * 2.399, b = a + 1.9 + (i % 3) * 0.5; g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.quadraticCurveTo(Math.cos(a + 1) * r * 0.25, Math.sin(a + 1) * r * 0.25, Math.cos(b) * r * 0.94, Math.sin(b) * r * 0.94); } g.stroke(); g.globalAlpha = 0.5; g.beginPath(); g.arc(0, 0, r * 0.93, 0, 5.4); g.stroke(); g.restore();
}

export function desert(): Scene {
  const life = inDesert(front), sands: Sands = { pool: { x: 0, y: 0, w: 1 }, front, gap: (r) => r, size: 1, camel, guide, weed }, tale = desertTales(sands), grace = desertGraces(sands, path);
  const s = rnd(41), stars = Array.from({ length: 150 }, () => [s(), s() ** 1.3, 0.35 + s() * 1.1, s() * TAU]), dust = Array.from({ length: 30 }, () => ({ u: s(), y: 262 + s() * 110, l: 10 + s() * 30, v: 0.05 + s() * 0.07, p: s() * TAU }));
  let walked = 430, going = 1, rest = 0, gait = 0, nod = [0, 0, 0], who = -1, weeds: { x: number; y: number; h: number; vy: number; vx: number; r: number; turn: number }[] = [], next = 9, star: { x: number; y: number; age: number } | null = null, skyNext = 7;
  const size = (c: Ctx) => (c.wide ? 1.02 : 0.74), gap = (c: Ctx) => 92 * size(c);
  const lead = (c: Ctx) => c.L - 60 + (walked % (c.w + 560)); // the guide; the camels follow
  const where = (c: Ctx, i: number) => { const x = lead(c) - 34 * size(c) - 24 - i * gap(c); return [x, path(x) + 2]; };
  const near = (c: Ctx, x: number, y: number) => [0, 1, 2].findIndex((i) => { const [X, Y] = where(c, i); return Math.abs(x - X - 6) < 38 * size(c) && y > Y - 66 * size(c) && y < Y + 6; });
  const sun = (c: Ctx) => { const p = c.part, low = p === "evening" || p === "morning"; return [at(c, c.wide ? 0.6 : 0.5), low ? 214 : c.wide ? Math.max(c.T + 62, 62) : c.low + 16]; };
  const pond = (c: Ctx) => ({ x: at(c, c.wide ? 0.885 : 0.84), y: 301, w: c.wide ? 62 : 40 });
  const tint = (p: Part) => (x: string) => (p === "night" ? mix(x, NIGHT, 0.5) : p === "evening" ? mix(x, DUSK, 0.26) : p === "morning" ? mix(x, "#ffd9c0", 0.12) : x);
  return {
    hot: (c, x, y) => near(c, x, y) >= 0,
    tap(c, x, y) {
      const i = near(c, x, y);
      if (i >= 0) { who = i; rest = 3.2; const [X, Y] = where(c, i); c.burst(X + 40 * size(c), Y - 66 * size(c), ["#ff8fa8", "#ffd166", "#ffffff"], 12, "petal", 34); return; }
      if (y < 250) return;
      c.burst(x, y, [mix(LIGHT[c.part], "#ffffff", 0.45)], 16, "snow", 60);
      if (weeds.length < 5) weeds.push({ x, y: clamp(y + 6, 330, 372), h: 4, vy: 95, vx: x > at(c, 0.5) ? -95 : 95, r: 11, turn: 0 });
    },
    back(c) {
      const g = c.g, p = c.part, q = rnd(8), L = LIGHT[p], D = DARK[p], sky = SKY[p], m = tint(p);
      g.fillStyle = down(g, c.T, 262, sky); g.fillRect(c.L, 0, c.w, H);
      const [sx, sy] = sun(c);
      if (p === "night") moonAt(g, sx, sy, c.wide ? 19 : 15);
      else { glow(g, sx, sy, p === "day" ? 130 : 210, p === "day" ? "#fff3c4" : p === "evening" ? "#ffb25e" : "#ffdcae", 0.85); g.fillStyle = p === "evening" ? "#ffe0a0" : "#fff8e2"; dot(g, sx, sy, p === "day" ? 19 : 26); }
      if (p !== "night") for (const [u, y, k] of c.wide ? [[0.4, 128, 0.42], [0.74, 168, 0.36], [0.06, 172, 0.34]] : [[0.12, c.low + 8, 0.3]]) cloud(g, at(c, u), y, k, mix("#ffffff", sky[2], 0.2), mix(sky[2], "#ffffff", 0.25), 0.62);
      // the far desert, paler the further away it is
      const far = (k: number) => [mix(L, sky[3], k), mix(D, sky[3], k)];
      const [a1, b1] = far(0.58); for (const [u, w] of c.wide ? [[0.435, 74], [0.5, 116], [0.565, 58]] : [[0.16, 54], [0.34, 86]]) pyramid(g, at(c, u), 252, w, a1, b1);
      const roof = c.wide ? 0 : c.low + 26, T = (v: number) => Math.min(246, Math.max(v, roof));
      const [a2, b2] = far(0.44); dune(g, at(c, 0.3), T(224), 262, c.w * 0.34, c.w * 0.3, a2, b2, 3); dune(g, at(c, 0.67), T(218), 264, c.w * 0.24, c.w * 0.4, a2, b2, 9);
      const [a3, b3] = far(0.24); dune(g, at(c, 0.1), T(196), 276, c.w * 0.3, c.w * 0.32, a3, b3, 5); dune(g, at(c, 0.87), T(184), 278, c.w * 0.27, c.w * 0.3, a3, b3, 7);
      // the dune the camels cross
      const fill = (y: (x: number) => number, from: number, to: number, c0: string, c1: string) => { g.fillStyle = down(g, from, to, [c0, c1]); g.beginPath(); g.moveTo(c.L, H); for (let x = c.L; x <= c.R + 5; x += 5) g.lineTo(x, y(x)); g.lineTo(c.R, H); g.fill(); };
      fill(path, 262, 330, mix(L, "#ffffff", 0.14), mix(L, D, 0.34));
      g.lineCap = "round"; g.lineWidth = 1; for (let i = 0; i < 46; i++) { const x = at(c, q()), y = path(x) + 9 + q() * 34, w = 14 + q() * 34; g.strokeStyle = fade(i % 3 ? D : "#ffffff", i % 3 ? 0.17 : p === "night" ? 0.05 : 0.2); g.beginPath(); g.moveTo(x - w, y + 2); g.quadraticCurveTo(x, y - 3, x + w, y + 1); g.stroke(); }
      ripples(c, path, 326, 5, mix(L, "#ffffff", 0.6), mix(D, L, 0.2), 81, p === "night" ? 0.16 : 0.3);
      // the oasis
      const o = pond(c); g.fillStyle = m("#8fb25f"); oval(g, o.x, o.y, o.w * 1.13, 11.5); g.fillStyle = m("#6c9a52"); oval(g, o.x + 3, o.y + 1.5, o.w * 1.05, 9.5); g.fillStyle = down(g, o.y - 8, o.y + 9, [mix(sky[1], "#3fb1c0", p === "night" ? 0.15 : 0.45), mix(sky[2], "#1c8a9c", p === "night" ? 0.2 : 0.62)]); oval(g, o.x, o.y + 1, o.w * 0.94, 7.5);
      // the near sand
      fill(front, 316, H, mix(L, "#ffffff", 0.08), mix(L, D, 0.42));
      for (let i = 0; i < 60; i++) { const x = at(c, q()), y = front(x) + 7 + q() * 50, w = 16 + q() * 44; g.strokeStyle = fade(i % 3 ? D : "#ffffff", i % 3 ? 0.2 : p === "night" ? 0.06 : 0.24); g.lineWidth = 1 + q() * 0.6; g.beginPath(); g.moveTo(x - w, y + 2.5); g.quadraticCurveTo(x - w * 0.1, y - 4, x + w, y + 1.5); g.stroke(); }
      ripples(c, (x) => front(x) + 2, H, 6, mix(L, "#ffffff", 0.6), D, 82, p === "night" ? 0.17 : 0.34); pebbles(c, (x) => front(x) + 4, H, 90, [m("#b98a67"), m("#d3aa82"), m("#98705a"), m("#e6c79c")], D, 83, 0.8);
      { const r = rnd(84); g.lineWidth = 0.8; for (let i = 0; i < (c.wide ? 15 : 6); i++) { const x = at(c, r()), y = front(x) + 10 + r() * 36; g.strokeStyle = fade(m(i % 2 ? "#b59a52" : "#8f9a55"), 0.85); g.beginPath(); for (let j = -3; j <= 3; j++) { g.moveTo(x + j * 0.5, y); g.quadraticCurveTo(x + j, y - 5, x + j * 2.3, y - 7 - r() * 4); } g.stroke(); } } // dry grass
      for (let i = 0; i < 26; i++) { const x = at(c, q()), y = front(x) + 8 + q() * 44, r = 1 + q() * 3; g.fillStyle = fade(D, 0.5); oval(g, x + r * 0.5, y + r * 0.4, r * 1.5, r * 0.5); g.fillStyle = m(["#b98a67", "#d3aa82", "#98705a"][i % 3]); oval(g, x, y, r * 1.2, r * 0.8); }
      if (c.wide) { const x = at(c, 0.045), y = 348; g.fillStyle = fade(D, 0.4); oval(g, x + 8, y + 9, 46, 6); for (const [dx, dy, w, h] of [[-18, 0, 27, 25], [14, 3, 22, 17]]) { const v = g.createLinearGradient(x + dx - w, 0, x + dx + w, 0); v.addColorStop(0, m("#e2a06d")); v.addColorStop(0.55, m("#c27850")); v.addColorStop(1, m("#8d5245")); g.fillStyle = v; g.beginPath(); g.moveTo(x + dx - w, y + dy + 8); g.bezierCurveTo(x + dx - w, y + dy - h * 0.8, x + dx - w * 0.3, y + dy - h * 1.2, x + dx + w * 0.2, y + dy - h); g.bezierCurveTo(x + dx + w * 0.9, y + dy - h * 0.8, x + dx + w, y + dy, x + dx + w, y + dy + 8); g.fill(); } }
    },
    live(c) {
      const { g, t, dt, part: p } = c, night = p === "night", dark = night ? 1 : p === "evening" ? 0.45 : 0, m = tint(p), D = DARK[p], k = size(c), [sx, sy] = sun(c);
      if (dark) for (const [u, v, r, q] of stars) { g.fillStyle = "#fff"; g.globalAlpha = dark * (0.35 + 0.6 * Math.sin(t * 1.3 + q) ** 2) * clamp((215 - (c.T + v * 205)) / 60); dot(g, at(c, u), c.T + v * 200, r); }
      g.globalAlpha = 1;
      if (p === "day") rays(g, sx, sy, 22, 96, "#fff6d2", 0.22, t);
      if (night) { skyNext -= dt; if (skyNext < 0 && !star) { star = { x: at(c, 0.35 + Math.random() * 0.5), y: c.T + 20 + Math.random() * 50, age: 0 }; skyNext = 11 + Math.random() * 14; }
        if (star) { star.age += dt; const f = star.age / 0.9, x = star.x - f * 150, y = star.y + f * 55, v = g.createLinearGradient(x, y, x + 62, y - 23); v.addColorStop(0, fade("#ffffff", 0.95 * (1 - f))); v.addColorStop(1, fade("#ffffff", 0)); g.strokeStyle = v; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 62, y - 23); g.stroke(); if (f >= 1) star = null; } }
      else for (let i = 0; i < 2; i++) { // two kites on the warm air
        const a = t * (0.2 + i * 0.05) + i * 2.5, x = at(c, c.wide ? 0.72 : 0.66) + Math.cos(a) * (56 + i * 22), y = (c.wide ? 150 : c.low + 20) + i * 12 + Math.sin(a) * 15, e = -Math.sin(a), f = Math.max(0, Math.sin(t * 0.5 + i * 2)) ** 6 * Math.sin(t * 9) * 3; g.strokeStyle = m("#5a4058"); g.lineWidth = 1.5; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 9, y - 2 - e * 2 - f); g.quadraticCurveTo(x - 4, y - 3.500, x, y); g.quadraticCurveTo(x + 4, y - 3.500, x + 9, y - 2 + e * 2 - f); g.stroke();
      }
      life.far(c, m);
      // the caravan
      if (!c.still) { rest = Math.max(0, rest - dt); going += ((rest > 0 ? 0 : 1) - going) * (1 - Math.exp(-dt * 4)); walked += dt * 11 * going * k; gait += dt * 2.6 * going; nod = nod.map((n, i) => n + ((rest > 0 && who === i ? 0.6 + 0.4 * Math.sin(t * 7) : 0) - n) * (1 - Math.exp(-dt * 6))); }
      else walked = c.w * 0.62;
      const X = lead(c), Y = path(X) + 2, shadow = (x: number, y: number, w: number) => { g.fillStyle = fade(D, 0.34); oval(g, x + 7 * k, y - 0.5, w * k, 2.600 * k); };
      g.strokeStyle = m("#6b4a3a"); g.lineWidth = 0.7;
      for (let i = 2; i >= 0; i--) { const [x, y] = where(c, i), [nx, ny] = i ? where(c, i - 1) : [X, Y], hx = x + 42 * k, hy = y - (55 + nod[i] * 5) * k, ex = i ? nx - 20 * k : X - 5 * k, ey = i ? ny - 36 * k : Y - 18 * k; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo((hx + ex) / 2, Math.max(hy, ey) + 7 * k, ex, ey); g.stroke(); }
      for (let i = 2; i >= 0; i--) { const [x, y] = where(c, i); shadow(x, y, 27); camel(g, x, y, k * (1 - i * 0.05), gait + i * 1.7, going, nod[i], CLOTH[i], m); }
      shadow(X, Y, 7); guide(g, X, Y, k * 1.12, gait * 1.5, going, m);
      if (dark > 0.6) { const [lx, ly] = [X + 4 * k, Y - 13 * k]; glow(g, lx, ly, 30 * k, "#ffc46b", 0.75); g.fillStyle = "#ffe6a6"; dot(g, lx, ly, 1.700 * k); }
      // the oasis: palms, and light on the water
      const o = pond(c); g.save(); g.beginPath(); g.ellipse(o.x, o.y + 1, o.w * 0.94, 7.5, 0, 0, TAU); g.clip(); g.strokeStyle = fade("#ffffff", night ? 0.3 : 0.55); g.lineWidth = 0.9; for (let i = 0; i < 9; i++) { const x = o.x - o.w + ((i * 47 + t * 5) % (o.w * 2)), y = o.y - 4 + (i % 5) * 2.400, w = 6 + 4 * Math.sin(t * 1.3 + i); g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.stroke(); } g.restore();
      palm(g, o.x - o.w * 0.72, o.y - 3, c.wide ? 66 : 52, -0.5, t, m); palm(g, o.x + o.w * 0.66, o.y - 2, c.wide ? 84 : 62, 0.45, t + 2, m); palm(g, o.x + o.w * 0.9, o.y + 2, c.wide ? 54 : 42, 0.8, t + 4, m);
      // sand on the wind
      for (const d of dust) { const x = c.L - 40 + ((d.u + t * d.v) % 1) * (c.w + 80), y = d.y + Math.sin(t * 0.8 + d.p) * 4, a = 0.34 * Math.sin(t * 0.7 + d.p) ** 2 + gust(x, t) * 0.3, v = g.createLinearGradient(x - d.l, 0, x + d.l, 0); v.addColorStop(0, fade("#fff3da", 0)); v.addColorStop(0.6, fade("#fff3da", a * (night ? 0.4 : 1))); v.addColorStop(1, fade("#fff3da", 0)); g.strokeStyle = v; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - d.l, y + 1); g.quadraticCurveTo(x, y - 2, x + d.l, y); g.stroke(); }
      life.mid(c); sands.size = k; sands.pool = o; sands.gap = (r) => gapAt(c, r); tale.tell(c, "ground", m); grace.tell(c, "ground", m);
      // your habits
      const n = c.items.length, room = (c.w * 0.95) / Math.max(1, n), z = Math.min(1.02, room / 62);
      c.spots = c.items.map((h, i) => {
        const x = at(c, n === 1 ? 0.5 : (c.wide ? 0.13 : 0.1) + (i * (c.wide ? 0.78 : 0.8)) / (n - 1)), y = [355, 345, 364][i % 3], q = z * (1 + (i % 4) * 0.05);
        g.fillStyle = fade(D, 0.42); g.beginPath(); g.ellipse(x + 17 * q, y + 1, 30 * q, 4.600 * q, 0.03, 0, TAU); g.fill();
        const hi = [76, 62, 40][i % 3] * q; if (h.a > 0.04) glow(g, x, y - hi * 0.9, (46 + hi * 0.25) * q, h.l, h.a * (night ? 0.55 : 0.3));
        g.save(); g.translate(x, y); g.scale(q, q); const b = boing(c, i); g.scale(2 - b, b); cactus(g, i, h, c.still ? 0 : t, (v) => (night ? mix(v, NIGHT, 0.34 * (1 - h.a * 0.7)) : p === "evening" ? mix(v, DUSK, 0.16) : v)); g.restore();
        return { x, y: y - hi * 0.55, r: Math.max(20, hi * 0.66) };
      });
      tale.tell(c, "front", m); grace.tell(c, "front", m); life.front(c);
      // tumbleweed
      if (!c.still) { next -= dt; if (next < 0 && weeds.length < 2) { weeds.push({ x: c.L - 20, y: 366, h: 0, vy: 50, vx: 62, r: 9, turn: 0 }); next = 16 + Math.random() * 18; } }
      for (const w of weeds) { w.x += w.vx * dt; w.h += w.vy * dt; w.vy -= 210 * dt; if (w.h < 0) { w.h = 0; w.vy = 32 + Math.random() * 46; } w.turn += (w.vx / w.r) * dt * 0.8; g.fillStyle = fade(D, 0.36 * (1 - Math.min(0.7, w.h / 40))); oval(g, w.x + 3, w.y + 1, w.r * 0.95, 2.300); weed(g, w.x, w.y - w.r - w.h, w.r, w.turn, m("#8a6238")); }
      weeds = weeds.filter((w) => w.x > c.L - 40 && w.x < c.R + 40);
    },
  };
}
