import { rnd } from "../art";
import { at, clamp, dot, down, fade, glow, H, mix, oval, pine, ridge, snowcap, TAU, type Ctx, type Scene } from "./kit";

const SKY = { morning: ["#1b2a5c", "#40508f", "#8a76a8", "#e2a59a"], day: ["#0d1a45", "#1c3470", "#2f5890", "#5f8fae"], evening: ["#1c1748", "#3e2d72", "#7d4a86", "#d0776f"], night: ["#070d28", "#101d4c", "#1c3568", "#2b5a78"] };
const HILL = { morning: ["#6a6a9c", "#454f86", "#28345f", "#1a2446"], day: ["#3b628e", "#27487a", "#173056", "#0f2141"], evening: ["#6d4a84", "#49396f", "#2b2750", "#1b1a38"], night: ["#244a72", "#18325a", "#0f2142", "#0a1530"] };
const LAKE = 316;

/** Where the moon stands: beside your name when there is room, below it when there is not. */
const moon = (c: Ctx) => (c.wide ? [at(c, 0.63), c.T + (H - c.T) * 0.2] : [at(c, 0.84), Math.max(c.low + 22, c.T + 60)]);
/** One star per habit, strung out over the hills. */
const place = (c: Ctx, i: number, n: number) => {
  const a = c.wide ? 0.44 : 0.1, b = c.wide ? 0.86 : 0.9, y = c.wide ? Math.max(176, c.T + 60) : Math.max(c.low + 66, 190);
  return [at(c, n < 2 ? 0.7 : a + ((b - a) * i) / (n - 1)), y + [16, -16, 8, -24, 20, -6, 12, -18][i % 8]];
};

type Shot = { x: number; y: number; vx: number; vy: number; age: number; life: number; tail: number };

export function sky(): Scene {
  const r = rnd(41), stars = Array.from({ length: 90 }, () => ({ u: r(), v: r() ** 1.3, r: 0.5 + r() * 1.1, p: r() * TAU, s: 0.6 + r() * 2 })), mist = [0, 1, 2, 3, 4].map((i) => ({ u: r(), y: 292 + i * 7, w: 130 + r() * 150 }));
  let ribbon: HTMLCanvasElement | null = null, next = 62, meteor: Shot = { x: 0, y: 0, vx: 0, vy: 0, age: 9, life: 1.1, tail: 0.3 }, shots: Shot[] = [];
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
      const g = c.g, p = c.part, q = rnd(9), [f1, f2, f3, f4] = HILL[p];
      g.fillStyle = down(g, c.T, LAKE, SKY[p]); g.fillRect(c.L, 0, c.w, H);
      g.save(); g.translate(at(c, 0.62), c.T + (H - c.T) * 0.3); g.rotate(-0.42); // the Milky Way
      for (let i = 0; i < 34; i++) glow(g, (q() - 0.5) * 900, (q() + q() - 1) * 34, 34 + q() * 52, ["#8fa4f0", "#c79be0", "#f0b7c0", "#7fc4e8"][i % 4], p === "night" ? 0.13 : 0.08);
      for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + q() * 0.6})`; dot(g, (q() - 0.5) * 900, (q() + q() + q() - 1.5) * 46, 0.25 + q() * 0.5); }
      g.restore();
      for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + q() * 0.55})`; dot(g, at(c, q()), c.T + (LAKE - 60 - c.T) * q(), 0.35 + q() * 0.6); }
      const [mx, my] = moon(c), R = 19;
      glow(g, mx, my, 120, "#cfdcff", 0.4); glow(g, mx, my, 52, "#fff6de", 0.7);
      const v = g.createRadialGradient(mx - 6, my - 7, 2, mx, my, R * 1.15); v.addColorStop(0, "#fffdf3"); v.addColorStop(0.7, "#f3ead2"); v.addColorStop(1, "#cfc6bd");
      g.fillStyle = v; dot(g, mx, my, R);
      g.fillStyle = "rgba(170,160,160,.28)"; [[-6, -3, 4], [5, 5, 5], [6, -8, 2.6], [-3, 9, 2.4]].forEach(([x, y, k]) => dot(g, mx + x, my + y, k));
      g.fillStyle = f1; const far = ridge(c, 14, 262, 34, 82, 0.95);
      snowcap(c, far, 247, "rgba(255,255,255,.26)");
      g.fillStyle = f2; ridge(c, 23, 286, 24, 58, 0.6);
      g.fillStyle = mix(f2, f3, 0.6); const shore = ridge(c, 31, 306, 9, 60, 0.1);
      for (let x = c.L; x < c.R; x += 5 + q() * 7) { const h = 9 + q() * 15; g.beginPath(); g.moveTo(x, shore(x) - h); g.lineTo(x + h * 0.24, shore(x) + 3); g.lineTo(x - h * 0.24, shore(x) + 3); g.fill(); }
      // the lake mirrors the sky above it
      g.fillStyle = down(g, LAKE, 366, [mix(SKY[p][3], f2, 0.35), mix(SKY[p][1], f3, 0.25)]); g.fillRect(c.L, LAKE, c.w, H - LAKE);
      g.fillStyle = fade(f2, 0.5); g.beginPath(); g.moveTo(c.L, LAKE); for (let x = c.L; x <= c.R + 8; x += 8) g.lineTo(x, LAKE + 5 + (LAKE - shore(x)) * 0.7 + q() * 2); g.lineTo(c.R, LAKE); g.fill();
      g.fillStyle = f4; g.beginPath(); g.moveTo(c.L, H); g.lineTo(c.L, 346); g.bezierCurveTo(at(c, 0.2), 336, at(c, 0.34), 366, at(c, 0.55), 363); g.bezierCurveTo(at(c, 0.75), 360, at(c, 0.85), 334, c.R, 340); g.lineTo(c.R, H); g.fill();
      for (const [u, s] of [[0.012, 96], [0.05, 74], [0.09, 88], [0.135, 56], [0.965, 92], [0.925, 70], [0.995, 78], [0.885, 50]]) pine(g, at(c, u), 356 + (s % 7), s, mix(f4, "#1f4a48", 0.35));
    },
    live(c) {
      const { g, t, dt } = c, night = c.part === "night" ? 1 : c.part === "evening" ? 0.65 : 0.42;
      if (!ribbon) strip();
      g.save(); g.beginPath(); g.rect(c.L, 0, c.w, 300); g.clip(); g.globalCompositeOperation = "lighter";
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
      for (let i = 0; i < 22; i++) { const y = LAKE + 3 + i * 1.9, w = (5 + i * 1.1) * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 1.9) ** 2); g.fillStyle = `rgba(255,246,222,${0.34 - i * 0.011})`; oval(g, mx + Math.sin(t * 1.1 + i * 1.3) * (1.5 + i * 0.35), y, w, 0.6); }
      for (const m of mist) glow2(c, at(c, ((m.u + t * 0.0035) % 1.3) - 0.15), m.y + 8, m.w, 9);
      // a tent with a lamp in it, and a small fire
      const x = at(c, c.wide ? 0.79 : 0.7), y = 353, f = 0.8 + 0.14 * Math.sin(t * 7.3) + 0.08 * Math.sin(t * 12.7);
      glow(g, x, y - 10, 58, "#ffb560", 0.42); 
      g.fillStyle = down(g, y - 27, y, ["#ffd58a", "#f2913f"]); g.beginPath(); g.moveTo(x, y - 27); g.lineTo(x + 24, y + 2); g.lineTo(x - 24, y + 2); g.fill();
      g.fillStyle = "#b9572c"; g.beginPath(); g.moveTo(x, y - 27); g.lineTo(x + 38, y - 5); g.lineTo(x + 24, y + 2); g.fill();
      g.fillStyle = "#7a3422"; g.beginPath(); g.moveTo(x - 1, y - 20); g.lineTo(x + 7, y + 2); g.lineTo(x - 8, y + 2); g.fill();
      const fx = x - 48; glow(g, fx, y - 2, 40 * f, "#ff9440", 0.75);
      g.strokeStyle = "#5a3a2e"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(fx - 7, y + 3); g.lineTo(fx + 7, y); g.moveTo(fx + 7, y + 3); g.lineTo(fx - 7, y); g.stroke();
      for (const [w, h, col, o] of [[6, 17, "#ff7a35", 0], [4, 12, "#ffb347", 1], [2.2, 7, "#fff0b0", 2]] as [number, number, string, number][]) { const b = Math.sin(t * 9 + o * 2) * 1.6; g.fillStyle = col; g.beginPath(); g.moveTo(fx - w, y); g.quadraticCurveTo(fx - w * 0.9, y - h * 0.5, fx + b, y - h * f * 1.1); g.quadraticCurveTo(fx + w * 0.9, y - h * 0.5, fx + w, y); g.fill(); }
      for (let i = 0; i < 6; i++) { const a = (t * 0.45 + i / 6) % 1; g.fillStyle = `rgba(255,190,110,${1 - a})`; dot(g, fx + Math.sin(t * 2 + i * 3) * 6 * a, y - 14 - a * 46, 0.9); }
    },
  };
}
const glow2 = (c: Ctx, x: number, y: number, w: number, h: number) => { const g = c.g; g.save(); g.translate(x, y); g.scale(w / h, 1); glow(g, 0, 0, h, "#cfe0f5", 0.3); g.restore(); };
