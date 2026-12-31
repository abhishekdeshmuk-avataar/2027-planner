import { clamp, mix, oval, dot, TAU, type Ctx, type G } from "./kit";

/** Fish that visit the reef: one swims in from the side, looks around and leaves again. Each is drawn facing right around 0, 0. */
type M = (c: string) => string;
type Kind = { size: number; pace: number; draw: (g: G, t: number, m: M, puff: number) => void; line: [number, number]; group?: number };
const eye = (g: G, x: number, y: number, r: number) => { g.fillStyle = "#fff"; dot(g, x, y, r); g.fillStyle = "#1c1a33"; dot(g, x + r * 0.2, y, r * 0.62); };
const shape = (g: G, path: string) => g.fill(new Path2D(path));

const angel: Kind = { size: 1, pace: 17, line: [215, 285], draw(g, t, m) { // tall and flat, with long fins that trail
  const w = Math.sin(t * 3) * 2;
  g.fillStyle = m("#f7f2dc"); shape(g, `M4-11Q-8-22 ${-24 + w}-40Q-13-20-13-6zM2 11Q-9 22 ${-20 + w} 36Q-13 18-12 6z`);
  g.fillStyle = m("#f2c230"); shape(g, `M-12-3L${-21 + w * 0.6}-9Q-18 0 ${-21 + w * 0.6} 9L-12 3z`);
  g.save(); const body = new Path2D("M21 2Q15-3 11-9Q3-17-8-12Q-14-5-14 0Q-14 6-8 12Q3 16 11 8Q15 5 21 4z"); g.fillStyle = m("#f7f2dc"); g.fill(body); g.clip(body);
  g.fillStyle = m("#f2c230"); g.fillRect(-10, -20, 7, 40); g.fillStyle = m("#2c2a44"); g.fillRect(5, -20, 6.5, 40); g.fillRect(-16, -20, 6.5, 40); g.restore(); eye(g, 12.6, -2, 1.7);
} };
const puffer: Kind = { size: 1, pace: 12, line: [225, 310], draw(g, t, m, puff) { // blows itself up when it is startled
  const k = 1 + puff * 0.75, w = Math.sin(t * 7) * 2.5;
  g.fillStyle = m("#e8a94c"); shape(g, `M${-12 * k} 0L${-21 * k}${(-5 + w).toFixed(2)}Q${-18 * k} 0 ${(-21 * k).toFixed(2)} ${(5 + w).toFixed(2)}z`);
  const v = g.createLinearGradient(0, -11 * k, 0, 11 * k); v.addColorStop(0, m("#e3a044")); v.addColorStop(0.52, m("#f6cf7c")); v.addColorStop(0.6, m("#fff6e3")); v.addColorStop(1, m("#fff6e3"));
  g.strokeStyle = m("#d99a45"); g.lineWidth = 1.1; g.lineCap = "round"; for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, r = 10.5 * k, q = r + 1.2 + puff * 5; g.beginPath(); g.moveTo(Math.cos(a) * r * 1.15, Math.sin(a) * r); g.lineTo(Math.cos(a) * q * 1.15, Math.sin(a) * q); g.stroke(); }
  g.fillStyle = v; oval(g, 0, 0, 13 * k, 10.5 * k); g.fillStyle = m("#a8682a"); for (const [x, y, r] of [[-6, -6, 1.7], [0, -8, 1.3], [-2, -3.5, 1.4], [-9, -1.5, 1.2], [4, -5.5, 1.2]]) dot(g, x * k, y * k, r * k);
  g.fillStyle = m("#efb863"); g.save(); g.translate(-1 * k, 2 * k); g.rotate(Math.sin(t * 11) * 0.5); oval(g, -3, 0, 4.5, 2.6); g.restore();
  eye(g, 8 * k, -3.2 * k, 2.7 + puff); g.strokeStyle = m("#a8682a"); g.beginPath(); g.arc(10.6 * k, 2.6 * k, 1.5, 0.4, 2.4); g.stroke();
} };
const tang: Kind = { size: 0.8, pace: 27, line: [215, 300], group: 5, draw(g, t, m) {
  const w = Math.sin(t * 9) * 2.4; g.fillStyle = m("#2f6fe0"); shape(g, "M14 1Q7-13-7-11Q-14-6-14 0Q-14 6-7 11Q7 12 14 1z"); g.fillStyle = m("#16284f"); shape(g, "M7-5Q-3-10-13-4L-13 3Q-9-3-3 1Q3 4 1-3Q4-4 7-5z");
  g.fillStyle = m("#ffd23f"); shape(g, `M-13-2L${-22 + w * 0.4}-7Q-18 0 ${-22 + w * 0.4} 7L-13 2z`); eye(g, 8.6, -2, 1.7);
} };
const parrot: Kind = { size: 1.05, pace: 21, line: [230, 315], draw(g, t, m) {
  const w = Math.sin(t * 6) * 3, v = g.createLinearGradient(-20, 0, 20, 0); v.addColorStop(0, m("#8b6be0")); v.addColorStop(0.5, m("#28b8a8")); v.addColorStop(1, m("#5fd6b0"));
  g.fillStyle = m("#f27aa5"); shape(g, `M-17-3L${-29 + w * 0.5}-10Q-24 0 ${-29 + w * 0.5} 10L-17 3zM-13-7Q-2-15 10-8L8-5zM-10 7Q-4 13 3 8z`);
  g.fillStyle = v; shape(g, "M21 1Q17-10 3-10Q-9-10-19-3L-19 3Q-9 10 3 10Q17 10 21 2z"); g.strokeStyle = "rgba(255,255,255,.26)"; g.lineWidth = 0.9; for (let i = 0; i < 4; i++) for (let j = -1; j < 2; j++) { g.beginPath(); g.arc(-11 + i * 6 + (j ? 0 : 3), j * 5, 3, -1.3, 1.3); g.stroke(); }
  g.fillStyle = m("#ffd27a"); g.save(); g.translate(5, 2); g.rotate(0.5 + Math.sin(t * 6) * 0.5); oval(g, -4, 0, 5.6, 2.5); g.restore(); g.fillStyle = m("#fff3da"); shape(g, "M19-2Q24-1 23 1Q23 4 19 4z"); eye(g, 14, -3.4, 1.9);
} };
const lion: Kind = { size: 1, pace: 11, line: [240, 305], draw(g, t, m) {
  const w = Math.sin(t * 1.8); g.lineCap = "round";
  for (const [n, x0, y0, a0, da, len] of [[9, -8, -7, -2.5, 0.2, 21], [8, 3, 5, 1, 0.24, 20]] as number[][]) for (let i = 0; i < n; i++) { const a = a0 + i * da + w * 0.05, x = x0 + i * (y0 < 0 ? 2 : -1.2), X = x + Math.cos(a) * len, Y = y0 + Math.sin(a) * len; g.strokeStyle = m(i % 2 ? "#fff0e2" : "#b8432f"); g.lineWidth = 2.1; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo((x + X) / 2 + w * 2, (y0 + Y) / 2, X, Y); g.stroke(); }
  g.fillStyle = m("#d9705a"); shape(g, `M-15-2Q-24-8 ${-27 + w}-7Q-23 0 ${-27 + w} 7Q-24 8-15 2z`);
  g.save(); const body = new Path2D("M18 1Q14-9 2-9Q-8-8-16-2L-16 2Q-8 8 2 8Q14 9 18 2z"); g.fillStyle = m("#c4523a"); g.fill(body); g.clip(body); g.fillStyle = m("#fff0e2"); for (let x = -15; x < 14; x += 5.4) { g.beginPath(); g.moveTo(x, -10); g.lineTo(x + 1.8, -10); g.lineTo(x + 3.4, 10); g.lineTo(x + 1.6, 10); g.fill(); } g.restore(); eye(g, 11.5, -2.6, 1.8);
} };
const horse: Kind = { size: 1.05, pace: 7, line: [245, 300], draw(g, t, m) { // upright, driven by one small fin
  g.lineCap = g.lineJoin = "round"; const w = Math.sin(t * 1.6) * 0.08; g.rotate(w);
  g.fillStyle = m("#ffe2a0"); g.save(); g.translate(-6, 1); g.scale(0.7 + 0.3 * Math.sin(t * 17), 1); shape(g, "M0-5Q-10-4-9 2Q-7 6 0 5z"); g.restore();
  const v = g.createLinearGradient(-6, 0, 8, 0); v.addColorStop(0, m("#e07f35")); v.addColorStop(1, m("#ffc46b")); g.strokeStyle = m("#ea9443");
  g.lineWidth = 4.6; g.beginPath(); g.moveTo(-1, 9); g.quadraticCurveTo(-3, 17, 2, 20); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(1, 19.5); g.bezierCurveTo(10, 23, 11, 13, 5, 14.5); g.stroke();
  g.fillStyle = v; shape(g, "M-3-14Q-9-4-5 4Q-4 10-1 12Q5 9 6 1Q7-5 3-10z"); shape(g, "M-4-13Q-5-22 3-22Q8-21 9-17L18-14.500Q19-12.500 17-12L8-12Q3-9-1-10z"); g.fillStyle = m("#e07f35"); shape(g, "M-3-20L-5-26L0-23L3-27L4-21z");
  g.strokeStyle = m("#c96a2a"); g.lineWidth = 0.9; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-5 + i * 0.5, -6 + i * 3.6); g.quadraticCurveTo(1, -4 + i * 3.6, 5.6 - i * 0.6, -6.5 + i * 3.6); g.stroke(); } eye(g, 4.6, -17.5, 1.8);
} };
const manta: Kind = { size: 1.25, pace: 20, line: [205, 240], draw(g, t, m) { // glides by, wings slowly beating
  const b = Math.sin(t * 1.5), up = b * 17; g.strokeStyle = m("#2c4168"); g.lineWidth = 1.7; g.lineCap = "round"; g.beginPath(); g.moveTo(-20, 1); g.quadraticCurveTo(-36, 3 - b * 3, -54, -2 + b * 5); g.stroke();
  g.fillStyle = m("#263a61"); shape(g, `M10-2Q-2 ${(-5 - up * 0.55).toFixed(1)}-15 ${(-9 - up).toFixed(1)}Q-13-2-19 1z`);
  const v = g.createLinearGradient(0, -8, 0, 9); v.addColorStop(0, m("#40598a")); v.addColorStop(1, m("#c9d8ea")); g.fillStyle = v; shape(g, "M25-1Q14-9-4-6Q-14-4-23 1Q-10 7 6 7Q19 7 25 1z");
  g.fillStyle = m("#37507f"); shape(g, `M13 1Q3 ${(6 + up * 0.35).toFixed(1)}-11 ${(20 + up * 0.7).toFixed(1)}Q-13 9-18 2z`); g.fillStyle = m("#40598a"); shape(g, "M22-3Q31-4 33 0Q28 0 23 1zM22 2Q30 3 31 6Q26 6 20 4z"); eye(g, 18.500, -1.6, 1.3);
} };
export const KINDS: Record<string, Kind> = { angel, puffer, tang, parrot, lion, horse, manta };

type Guest = { kind: string; x: number; y: number; dir: number; age: number; puff: number; rush: number; stay: number; seed: number };
export function guests() {
  let here: Guest[] = [], bag: string[] = [], wait = 1.5;
  const room = (c: Ctx) => { const top = c.wide ? 205 : Math.max(205, c.low + 20); return (y: number) => clamp(y, top + 14, 318); };
  const invite = (c: Ctx) => { // everyone gets a turn before anyone comes back
    if (!bag.length) bag = Object.keys(KINDS).sort(() => Math.random() - 0.5);
    const kind = bag.pop()!, k = KINDS[kind], dir = Math.random() < 0.5 ? 1 : -1, y = k.line[0] + Math.random() * (k.line[1] - k.line[0]);
    here.push({ kind, dir, y, x: dir > 0 ? c.L - 70 : c.R + 70, age: 0, puff: 0, rush: 0, stay: 0.25 + Math.random() * 0.5, seed: Math.random() * 9 });
  };
  return {
    list: () => here.map((q) => q.kind),
    scare(x: number, y: number) { for (const q of here) if (Math.hypot(q.x - x, q.y - y) < (q.kind === "puffer" ? 60 : 130)) { q.kind === "puffer" ? (q.puff = 1.6) : (q.rush = 1); } },
    draw(c: Ctx, dim: number) {
      const { g, t, dt } = c, fit = room(c), m: M = (v) => mix(v, "#0c2658", dim);
      if (c.still) { // a still picture has its visitors too
        ["angel", "horse", "puffer"].forEach((n, i) => { g.save(); g.translate(c.L + c.w * [0.66, 0.9, 0.46][i], fit([238, 282, 292][i])); g.scale(KINDS[n].size, KINDS[n].size); KINDS[n].draw(g, 1, m, 0); g.restore(); });
        return;
      }
      wait -= dt;
      if (wait <= 0 && here.length < (c.wide ? 3 : 2)) { invite(c); wait = 5 + Math.random() * 6; }
      for (const q of here) {
        const k = KINDS[q.kind], mid = c.L + c.w * (q.dir > 0 ? q.stay : 1 - q.stay), look = Math.exp(-(((q.x - mid) / 60) ** 2)); // it slows down to look around on the way
        q.age += dt; q.rush *= Math.exp(-dt * 0.9); q.puff = Math.max(0, q.puff - dt * 0.55);
        q.x += q.dir * k.pace * (1 - look * 0.72) * (1 + q.rush * 6) * (1 - clamp(q.puff) * 0.7) * dt;
        const n = k.group ?? 1, beat = q.age * (1 + q.rush * 2) + q.seed;
        for (let i = n - 1; i >= 0; i--) {
          const x = q.x - q.dir * (i ? 16 + i * 17 + Math.sin(i * 7.1) * 7 : 0), y = fit(q.y + Math.sin(q.age * 0.6 + q.seed) * 9 + (i ? Math.sin(i * 4.7) * 20 : 0) + Math.sin(q.age * 1.1 + i * 2) * 2);
          g.save(); g.translate(x, y); g.scale(q.dir * k.size, k.size); g.rotate(Math.cos(q.age * 0.6 + q.seed) * (q.kind === "horse" ? 0 : 0.07)); k.draw(g, beat + i * 1.3, m, clamp(q.puff)); g.restore();
        }
      }
      here = here.filter((q) => (q.dir > 0 ? q.x < c.R + 170 : q.x > c.L - 170));
    },
  };
}
