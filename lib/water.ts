import { calm } from "./ui";

/** A glass of iced water that behaves like one. The surface is a row of springs, so whatever touches it
    (the stream, a falling drop, a finger) sends real ripples to the sides and back. One unit is one pixel. */
export const TALL = 300, RIM = 98, FLOOR = 274, FULL = 124, BASE = 286;
const HALF = 84, FOOT = 63, N = 44, STEP = 1 / 120, TAU = Math.PI * 2, SPOUT = { x: 26, y: 60 }, TILT = -0.72;
export const half = (y: number) => HALF - ((y - RIM) / (BASE - RIM)) * (HALF - FOOT);
const inner = (y: number) => half(y) - 5;
const ell = (w: number) => w * 0.13; // how open an ellipse looks at this width

type Drop = { x: number; y: number; vx: number; vy: number; r: number };
type Bubble = Drop & { life: number; sway: number };
type Cube = { x: number; y: number; vx: number; vy: number; a: number; va: number; s: number; home: number; lean: number };
export type Glass = { set: (share: number, how: "pour" | "flow") => void; stir: (x: number, y: number, vx: number, vy: number) => void; stop: () => void };

export function startWater(canvas: HTMLCanvasElement, first: number): Glass {
  const g = canvas.getContext("2d")!, still = calm(), R = Math.random;
  const h = new Float32Array(N), v = new Float32Array(N);
  const yOf = (s: number) => FLOOR - s * (FLOOR - FULL);
  let shown = first, goal = first, pouring = false, jug = 0, tip = 0, head = 0, tail = 0, hold = 0;
  let raf = 0, last = 0, t = 0, seen = true, wide = 300, px = 1, ink: Record<string, string> = {};
  let drops: Drop[] = [], bubbles: Bubble[] = [];
  const cubes: Cube[] = [[-37, 32, -0.16], [1, 37, 0.1], [38, 31, 0.36]].map(([x, s, lean]) => ({ x, y: yOf(first) + 2, vx: 0, vy: 0, a: lean, va: 0, s, home: x, lean }));

  const col = (x: number, w: number) => Math.max(0, Math.min(N - 1, ((x + w) / (2 * w)) * (N - 1)));
  const wave = (x: number, w: number) => { const c = col(x, w), i = Math.floor(c), f = c - i; return h[i] * (1 - f) + h[Math.min(N - 1, i + 1)] * f; };
  const push = (x: number, power: number, spread = 1.6) => { const c = col(x, inner(yOf(shown))); for (let i = 0; i < N; i++) v[i] += power * Math.exp(-(((i - c) / spread) ** 2)); };

  function step(d: number) {
    t += d;
    // the pitcher comes in, tips, and keeps pouring for as long as there is more to pour
    if (pouring && shown >= goal - 0.002) pouring = false;
    hold = pouring ? 0.16 : Math.max(0, hold - d);
    const here = pouring || hold > 0 || tail < head;
    jug += ((here ? 1 : 0) - jug) * (1 - Math.exp(-d * (here ? 13 : 8)));
    tip += ((pouring ? 1 : 0) - tip) * (1 - Math.exp(-d * (pouring ? 11 : 9)));
    const top = yOf(shown), w = inner(top), drop = top - SPOUT.y, flows = pouring && tip > 0.72 && jug > 0.8;
    if (flows) { if (!head) tail = 0; head = Math.min(drop, head + (240 + head * 9) * d); }
    else if (head) { tail += (200 + tail * 9) * d; if (tail >= Math.min(head, drop)) head = tail = 0; else head = Math.min(drop, head + (240 + head * 9) * d); }
    const lands = head >= drop - 1 && head > 0;
    // level
    if (pouring) { if (lands && !tail) shown = Math.min(goal, shown + Math.max(0.17, (goal - shown) * 1.5) * d); }
    else { const m = (goal - shown) * (1 - Math.exp(-d * 9)); shown += m; for (let i = 0; i < N; i++) v[i] += m * 160 * Math.sin((i / (N - 1)) * Math.PI * 2 + t * 3); }
    if (lands) {
      push(SPOUT.x, (1100 + R() * 1500) * d, 1.5);
      if (R() < d * 58 && shown > 0.04) bubbles.push({ x: SPOUT.x + (R() - 0.5) * 9, y: top + 5, vx: (R() - 0.5) * 120, vy: 110 + R() * 330, r: 0.9 + R() * R() * 3.4, life: 2.6, sway: R() * 6 });
      if (R() < d * 46) drops.push({ x: SPOUT.x + (R() - 0.5) * 6, y: top - 3, vx: (R() - 0.5) * 120, vy: -60 - R() * 105, r: 0.8 + R() * 1.7 });
    }
    // springs
    for (let i = 0; i < N; i++) v[i] += ((h[Math.max(0, i - 1)] + h[Math.min(N - 1, i + 1)] - 2 * h[i]) * 3600 - h[i] * 46) * d;
    let mean = 0; const damp = Math.exp(-d * 2.1);
    for (let i = 0; i < N; i++) { v[i] *= damp; h[i] = Math.max(-9, Math.min(9, h[i] + v[i] * d)); mean += h[i] / N; }
    for (let i = 0; i < N; i++) h[i] -= mean; // water is moved about, never made
    // ice floats, leans with the slope, and nudges its neighbours
    for (const c of cubes) {
      const lie = FLOOR - c.s * 0.42, want = Math.min(lie, top + wave(c.x, w) + 4), afloat = want < lie - 0.5;
      c.vy += ((want - c.y) * 130 - c.vy * 9) * d;
      const slope = afloat ? (wave(c.x + 9, w) - wave(c.x - 9, w)) / 18 : 0;
      c.va += ((c.lean + slope * 1.3 + (afloat ? 0.05 * Math.sin(t * 0.9 + c.home) : 0) - c.a) * 60 - c.va * 5) * d;
      c.vx += ((c.home - c.x) * 5 + slope * 190 - c.vx * 2.6 + (lands && afloat ? Math.sign(c.x - SPOUT.x) * 60 * Math.exp(-(((c.x - SPOUT.x) / 26) ** 2)) : 0)) * d;
      c.x += c.vx * d; c.y += c.vy * d; c.a += c.va * d;
      const side = inner(Math.min(FLOOR, c.y)) - c.s * 0.56;
      if (Math.abs(c.x) > side) { c.x = Math.sign(c.x) * side; c.vx *= -0.3; }
    }
    for (let i = 0; i < 2; i++) { const a = cubes[i], b = cubes[i + 1], over = (a.s + b.s) * 0.49 - (b.x - a.x); if (over > 0) { a.x -= over / 2; b.x += over / 2; const m = (a.vx + b.vx) / 2; a.vx = a.vx * 0.5 + m * 0.5; b.vx = b.vx * 0.5 + m * 0.5; } }
    // bubbles sink with the stream, slow down, then rise and pop
    if (shown > 0.1 && R() < d * 1.3) bubbles.push({ x: (R() - 0.5) * 84, y: FLOOR - 6, vx: 0, vy: -8, r: 0.7 + R() * 1.4, life: 9, sway: R() * 6 });
    bubbles = bubbles.filter((b) => {
      b.vy += (-(26 + b.r * 15) - b.vy) * d * 3.4; b.vx *= Math.exp(-d * 3);
      b.x += (b.vx + Math.sin(t * 5 + b.sway) * 5) * d; b.y = Math.min(FLOOR - 4, b.y + b.vy * d); b.life -= d;
      const lid = inner(b.y) - 4; b.x = Math.max(-lid, Math.min(lid, b.x));
      if (b.y > top + 2 + b.r) return b.life > 0;
      push(b.x, -b.r * 2.4, 1); return false;
    });
    drops = drops.filter((p) => {
      p.vy += 620 * d; p.x += p.vx * d; p.y += p.vy * d;
      const lid = inner(p.y) - 2; if (Math.abs(p.x) > lid) { p.x = Math.sign(p.x) * lid; p.vx *= -0.3; }
      if (p.vy < 0 || p.y < top) return true;
      push(p.x, p.r * 13, 1.1); return false;
    });
  }

  const line = (color: string, w: number, a = 1) => { g.strokeStyle = color; g.lineWidth = w; g.globalAlpha = a; g.stroke(); g.globalAlpha = 1; };
  const fill = (color: string | CanvasGradient, a = 1) => { g.fillStyle = color; g.globalAlpha = a; g.fill(); g.globalAlpha = 1; };
  const fade = (x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) => { const l = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
  /** The near edge of the surface dips, the far edge lifts. Both carry the same ripples. */
  const edge = (top: number, w: number, near: boolean, back = false) => {
    for (let i = 0; i < N; i++) {
      const k = back ? N - 1 - i : i, u = (k / (N - 1)) * 2 - 1, y = top + h[k] * (near ? 1 : 0.6) + (near ? 1 : -1) * ell(w) * 0.8 * Math.sqrt(1 - u * u);
      i || back ? g.lineTo(u * w, y) : g.moveTo(u * w, y);
    }
  };
  const vessel = (inset: number, foot: number, round: number) => { // the outline from rim to rim, by way of the foot
    const a = half(RIM) - inset, b = half(foot) - inset;
    g.moveTo(-a, RIM); g.lineTo(-b - 0.8, foot - round); g.quadraticCurveTo(-b, foot, -b + round, foot + 3); g.quadraticCurveTo(0, foot + 9, b - round, foot + 3); g.quadraticCurveTo(b, foot, b + 0.8, foot - round); g.lineTo(a, RIM);
  };

  function pitcher() {
    if (jug < 0.01) return;
    g.save();
    g.globalAlpha = 1; g.translate(SPOUT.x + (1 - jug) * 34, SPOUT.y - (1 - jug) * 16 - (1 - tip) * 5); g.rotate(TILT * tip);
    const body = new Path2D("M-3-3Q4 1 7 7L15 47Q17 55 25 55H52Q60 55 61 47L66-6Q34-1 6-6Q0-7-3-3Z"), grip = new Path2D("M63 3C88-4 92 42 61 38");
    const show = Math.min(1, jug * 1.15);
    g.globalAlpha = show; g.lineCap = "round"; g.strokeStyle = ink.line; g.lineWidth = 6.5; g.stroke(grip); g.strokeStyle = ink.sheen; g.lineWidth = 3; g.stroke(grip);
    g.fillStyle = ink.body; g.fill(body);
    g.save(); g.clip(body); g.rotate(-TILT * tip); // the water inside stays level however the pitcher leans
    const full = 14 - tip * 12; g.fillStyle = fade(0, full, 0, 70, [[0, ink.top], [1, ink.mid]]); g.fillRect(-70, full, 190, 140);
    g.fillStyle = ink.sheen; g.globalAlpha = show * 0.7; g.fillRect(-70, full, 190, 2); g.restore();
    g.globalAlpha = show; g.strokeStyle = ink.line; g.lineWidth = 2; g.stroke(body);
    g.globalAlpha = show * 0.75; g.strokeStyle = "#fff"; g.lineWidth = 3.5; g.beginPath(); g.moveTo(19, 16); g.lineTo(24, 43); g.stroke();
    g.restore();
  }

  function draw() {
    const top = yOf(shown), w = inner(top), wet = shown > 0.004;
    g.setTransform(px, 0, 0, px, (wide / 2) * px, 0); g.clearRect(-wide / 2, 0, wide, TALL); g.lineJoin = g.lineCap = "round";
    // light through the glass onto the table
    g.save(); g.translate(0, BASE + 3); g.scale(1, 0.13); const s = g.createRadialGradient(0, 0, 20, 0, 0, 112); s.addColorStop(0, ink.cast); s.addColorStop(1, ink.gone); g.fillStyle = s; g.fillRect(-120, -120, 240, 240); g.restore();
    g.beginPath(); vessel(0, BASE, 13); fill(ink.body, 0.5);
    g.beginPath(); g.ellipse(0, RIM, HALF, ell(HALF), 0, Math.PI, TAU); line(ink.line, 1.6, 0.75);

    if (wet) {
      const body = () => { g.beginPath(); edge(top, w, true); const b = inner(FLOOR); g.lineTo(b + 0.6, FLOOR - 14); g.quadraticCurveTo(b - 1, FLOOR, b - 15, FLOOR + 2); g.quadraticCurveTo(0, FLOOR + 6, -b + 15, FLOOR + 2); g.quadraticCurveTo(-b + 1, FLOOR, -b - 0.6, FLOOR - 14); g.closePath(); };
      g.save();
      g.beginPath(); vessel(4, FLOOR + 2, 13); g.lineTo(HALF, 0); g.lineTo(-HALF, 0); g.closePath(); g.clip();
      body(); fill(fade(0, top, 0, FLOOR + 4, [[0, ink.top], [0.5, ink.mid], [1, ink.deep]]));
      fill(fade(-w, 0, w, 0, [[0, ink.shade], [0.16, "rgba(255,255,255,.03)"], [0.3, "rgba(255,255,255,.3)"], [0.42, "rgba(255,255,255,.04)"], [0.72, "rgba(255,255,255,.12)"], [0.9, "rgba(255,255,255,0)"], [1, ink.shade]]));
      g.beginPath(); edge(top, w, false); edge(top, w, true, true); g.closePath(); fill(fade(-w, top, w, top, [[0, ink.lid], [0.5, ink.top], [1, ink.lid]]));
      for (const b of bubbles) { g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); fill("#fff", 0.34 * Math.min(1, b.life * 2)); line("#fff", 0.8, 0.8 * Math.min(1, b.life * 2)); }
      g.restore();
    }
    for (const c of cubes) {
      const q = c.s / 2, r = q * 0.34; g.save(); g.translate(c.x, c.y); g.rotate(c.a);
      g.beginPath(); g.roundRect(-q, -q, c.s, c.s, r); fill(fade(-q, -q, q, q, [[0, "rgba(255,255,255,.72)"], [0.45, "rgba(255,255,255,.24)"], [1, "rgba(255,255,255,.44)"]])); line("#fff", 1.5, 0.92); if (!wet) line(ink.line, 1, 0.5);
      g.beginPath(); g.moveTo(-q * 0.58, -q * 0.1); g.quadraticCurveTo(-q * 0.6, -q * 0.6, -q * 0.05, -q * 0.62); line("#fff", 2.4, 0.95);
      g.beginPath(); g.moveTo(q * 0.5, q * 0.05); g.lineTo(q * 0.42, q * 0.5); g.lineTo(0, q * 0.6); line("#fff", 1.1, 0.45);
      g.restore();
    }
    if (wet) { // what is under water is seen through it
      g.save(); g.beginPath(); edge(top, w, true); g.lineTo(w, FLOOR); g.lineTo(-w, FLOOR); g.closePath(); g.clip(); g.beginPath(); for (const c of cubes) { g.moveTo(c.x + c.s * 0.7, c.y); g.arc(c.x, c.y, c.s * 0.7, 0, TAU); } fill(ink.top, 0.32); g.restore();
      g.beginPath(); edge(top, w, true); line("#fff", 1.7, 0.85); g.beginPath(); edge(top, w, false); line("#fff", 1, 0.55);
    }
    if (head > tail) {
      const a = SPOUT.y + tail, b = SPOUT.y + head, sway = (y: number) => Math.sin(y * 0.09 - t * 21) * 0.5, thin = (y: number) => 4.4 - Math.min(1.7, (y - SPOUT.y) * 0.02) + sway(y + 40);
      g.beginPath(); g.moveTo(SPOUT.x - thin(a) + 1, a);
      for (let y = a; y <= b; y += 6) g.lineTo(SPOUT.x - thin(y) + sway(y), y);
      g.quadraticCurveTo(SPOUT.x, b + 5, SPOUT.x + thin(b) + sway(b), b); for (let y = b; y >= a; y -= 6) g.lineTo(SPOUT.x + thin(y) + sway(y), y);
      g.closePath(); fill(fade(SPOUT.x - 5, 0, SPOUT.x + 5, 0, [[0, ink.top], [0.35, "#fff"], [0.6, ink.top], [1, ink.mid]]), 0.86);
      if (head >= top - SPOUT.y - 1) { g.beginPath(); for (let i = 0; i < 7; i++) { const u = (i - 3) * 4.2, l = 2.4 + 2.2 * Math.abs(Math.sin(t * 23 + i * 1.9)); g.moveTo(SPOUT.x + u + l, top); g.arc(SPOUT.x + u, top + wave(SPOUT.x, w) - 1, l, 0, TAU); } fill("#fff", 0.5); g.beginPath(); g.ellipse(SPOUT.x, top + 1, 12 + 9 * ((t * 2.4) % 1), 3 + 2 * ((t * 2.4) % 1), 0, 0, TAU); line("#fff", 1.2, 0.7 * (1 - ((t * 2.4) % 1))); }
    }
    for (const p of drops) { g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * (1 + Math.min(0.7, Math.abs(p.vy) / 260)), Math.atan2(-p.vx, p.vy), 0, TAU); fill(ink.top); g.beginPath(); g.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.45, 0, TAU); fill("#fff", 0.9); }
    // one mark a glass
    for (let i = 1; i <= 8; i++) { const y = yOf(i / 8), r = half(y) - 11, l = i % 2 ? 11 : 18; g.beginPath(); g.moveTo(r - l, y + l * 0.2); g.lineTo(r, y); line(y > top - 2 ? "#fff" : ink.line, 1.8, y > top - 2 ? 0.85 : 0.8); }
    // the glass itself: thick foot, long glints, rim
    g.beginPath(); vessel(0, BASE, 13); line(ink.line, 2);
    g.beginPath(); g.ellipse(0, FLOOR + 9, FOOT - 15, 4, 0, 0, Math.PI); line("#fff", 1.4, 0.7);
    const glint = (y0: number, y1: number, w0: number, a: number) => { g.beginPath(); g.moveTo(-half(y0) + 14, y0); g.lineTo(-half(y1) + 14, y1); line("#fff", w0, a); };
    glint(118, 214, 5, 0.6); glint(228, 238, 5, 0.6); glint(112, 262, 1.2, 0.25);
    g.beginPath(); g.ellipse(0, RIM, HALF, ell(HALF), 0, 0, Math.PI); line(ink.line, 1.6, 0.9); g.beginPath(); g.ellipse(0, RIM, HALF - 2.4, ell(HALF) - 1.8, 0, 0.5, 1.5); line("#fff", 1.4, 0.4);
    pitcher();
  }

  const paint = () => { const c = getComputedStyle(canvas); for (const k of ["top", "mid", "deep", "lid", "line", "body", "cast", "shade", "sheen"]) ink[k] = c.getPropertyValue(`--w-${k}`).trim() || "#7fb0ea"; g.fillStyle = ink.cast; ink.gone = String(g.fillStyle).replace(/[\d.]+\)$/, "0)"); }; // the canvas spells any colour out as rgba
  const size = () => { wide = canvas.clientWidth || 300; px = Math.min(3, devicePixelRatio || 1); canvas.width = wide * px; canvas.height = TALL * px; draw(); };
  let owed = 0;
  const loop = (now: number) => {
    owed += Math.min(0.05, (now - (last || now)) / 1000); last = now;
    while (owed >= STEP) step(STEP), (owed -= STEP);
    draw();
    raf = seen ? requestAnimationFrame(loop) : 0;
  };
  paint(); size();
  const sized = new ResizeObserver(size), themed = new MutationObserver(() => { paint(); draw(); });
  sized.observe(canvas); themed.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf && !still) { last = 0; raf = requestAnimationFrame(loop); } });
  view.observe(canvas);

  return {
    set(share, how) {
      goal = share;
      if (still) { shown = share; for (const c of cubes) c.y = Math.min(FLOOR - c.s * 0.42, yOf(shown) + 1.5); return draw(); }
      pouring = how === "pour" && goal > shown + 0.002;
    },
    stir(x, y, vx, vy) {
      const top = yOf(shown);
      if (still || shown < 0.04 || y < top - 16) return;
      const near = Math.exp(-Math.max(0, y - top) / 40), k = Math.max(-1, Math.min(1, vx / 900)) * near;
      push(x + Math.sign(vx) * 8, -Math.abs(k) * 46, 2.4); push(x - Math.sign(vx) * 8, Math.abs(k) * 46, 2.4);
      if (Math.abs(vy) > 250) push(x, Math.sign(vy) * 20 * near, 2);
      for (const c of cubes) if (Math.hypot(c.x - x, c.y - y) < c.s) c.vx += k * 34;
    },
    stop() { cancelAnimationFrame(raf); raf = 0; seen = false; sized.disconnect(); themed.disconnect(); view.disconnect(); },
  };
}
