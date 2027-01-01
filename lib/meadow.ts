import { rnd } from "./art";
import { covered, mix as blend, nameTag, type Ctx, type Part } from "./scenes/kit";
import { meadowGraces } from "./scenes/graces-a";
import { meadowTales } from "./scenes/tales-a";
import { air as airOf } from "./scenes/air";
import { dimples, gloom, inMeadow, rain } from "./scenes/visits";
import { season, wind } from "./weather";
import { calm } from "./ui";

/** Everything in the landscape that lives: grass in the wind, birds, butterflies, chimney smoke, light on the water.
    One canvas over the drawing, in the drawing's own 1000 by 380 units. */
const TAU = Math.PI * 2, W = 1000, H = 380;
const bez = (a: number, b: number, c: number, d: number, t: number) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
/** Height of the front hill at x: the same curve as .l4 in lib/art.ts. */
function hill(x: number) {
  const [xs, ys] = x < 480 ? [[0, 160, 320, 480], [306, 272, 306, 310]] : [[480, 670, 810, 1000], [310, 314, 266, 284]];
  let lo = 0, hi = 1;
  for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; bez(xs[0], xs[1], xs[2], xs[3], m) < x ? (lo = m) : (hi = m); }
  return bez(ys[0], ys[1], ys[2], ys[3], lo);
}
const mix = (c: number[], to: number, k: number) => `rgb(${c.map((v) => Math.round(v + (to - v) * k)).join(",")})`;

type Blade = { x: number; y: number; h: number; w: number; lean: number; soft: number; bud: string | null };
type Fly = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; rest: number; until: number; host: Element | null; color: string; edge: string; size: number; beat: number };

function plant() {
  const r = rnd(27), layers: Blade[][] = [[], [], [], []];
  const tuft = (l: Blade[], x: number, y: number, h: number, n: number, bud = false) => {
    for (let i = 0; i < n; i++) l.push({ x: x + (i - (n - 1) / 2) * h * 0.16, y, h: h * (0.65 + r() * 0.5), w: Math.max(0.7, h * 0.075), lean: (i - (n - 1) / 2) * 0.2 + (r() - 0.5) * 0.2, soft: 0.8 + r() * 0.5, bud: bud && i === 1 ? ["#fff6e6", "#ffd66e", "#f7a8b8"][Math.floor(r() * 3)] : null });
  };
  for (let x = -5; x < W + 5; x += 3.4) tuft(layers[0], x + r() * 3, hill(Math.max(0, Math.min(W, x))) + 2, 6 + r() * 6, 1); // along the top of the hill
  for (let i = 0; i < 120; i++) {
    const x = r() * W, top = hill(x) + 10, k = Math.sqrt(r()), y = top + (H - 14 - top) * k;
    tuft(layers[1 + (i % 2)], x, y, 8 + k * 12, 3 + Math.floor(r() * 3), i % 7 === 0);
  }
  for (let x = -5; x < W + 5; x += 7) tuft(layers[3], x + r() * 6, H + 3, 17 + r() * 15, 2 + Math.floor(r() * 2)); // closest to you
  layers.forEach((l) => l.sort((a, b) => a.y - b.y));
  return layers;
}

export function startMeadow(canvas: HTMLCanvasElement, hero: HTMLElement) {
  const g = canvas.getContext("2d")!, layers = plant(), still = calm(), r = Math.random;
  let k = 1, ox = 0, oy = 0, left = 0, right = W, raf = 0, last = 0, t = 40, seen = true, tint: string[] = [], frame = 0, low = 165;
  const mouse = { x: -999, y: -999, push: 0 };
  // ---- visitors and weather: the deer and the rainbow are painted behind the flowers, on a canvas of their own
  const far = hero.querySelector<HTMLCanvasElement>("canvas.behind"), life = inMeadow(hill), skies = airOf("meadow", rain, gloom, dimples, wind), fall = { rain: 0, snow: 0 }, tale = meadowTales(hill), grace = meadowGraces(hill); const dusk = (c: Ctx) => (v: string) => (c.part === "night" ? blend(v, "#1f2a5a", 0.5) : c.part === "evening" ? blend(v, "#7a3f6a", 0.22) : v); let used = false;
  const seenBy = (on: CanvasRenderingContext2D, dt: number): Ctx => ({ g: on, t, dt, still, part: (part() ?? "day") as Part, items: [], L: left, R: right, T: Math.max(0, -oy / k), w: right - left, low: low - 16, wide: right - left > 600, mouse, spots: [], pop: [], hover: -1, rain: fall.rain, snow: fall.snow, burst() {} });
  const behind = (dt: number) => {
    const q = far?.getContext("2d"); if (!q) return;
    if (used) { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, far!.width, far!.height); }
    q.setTransform(k, 0, 0, k, ox, oy); used = life.behind(seenBy(q, dt));
  };

  // ---- a click sends a gust over the grass, and dandelion seeds go with it
  let gusts: { x: number; age: number }[] = [], fluff: { x: number; y: number; vx: number; vy: number; age: number; life: number; s: number; p: number }[] = [];
  const gust = (x: number) => { let v = 0; for (const q of gusts) v += Math.exp(-(((x - q.x - 330 * q.age) / 105) ** 2)) * 1.25 * Math.exp(-q.age * 0.75); return Math.min(1.25, v); };
  const seedlings = (dt: number) => {
    gusts = gusts.filter((q) => (q.age += dt) < 4); fluff = fluff.filter((f) => (f.age += dt) < f.life && f.x < right + 20);
    const night = part() === "night"; g.lineCap = "round";
    for (const f of fluff) {
      if (f.age < 0) continue;
      f.vx += (26 - f.vx) * (1 - Math.exp(-dt * 0.7)); f.vy += (-7 + Math.sin(t * 1.7 + f.p) * 9 - f.vy) * (1 - Math.exp(-dt * 1.1));
      f.x += f.vx * dt; f.y += f.vy * dt;
      const a = Math.min(1, f.age * 6, (f.life - f.age) * 0.9), s = f.s;
      g.save(); g.translate(f.x, f.y); g.rotate(0.35 + Math.sin(t * 1.9 + f.p) * 0.3); g.globalAlpha = a * (night ? 0.7 : 0.95); g.strokeStyle = night ? "#d8d2f0" : "#ffffff"; g.lineWidth = 0.55;
      g.beginPath(); g.moveTo(0, s); g.lineTo(0, 0); for (let i = -4; i <= 4; i++) { const q = i * 0.27; g.moveTo(0, 0); g.lineTo(Math.sin(q) * s * 0.8, -Math.cos(q) * s * 0.8); } g.stroke();
      g.fillStyle = night ? "#8d7fa8" : "#8a6a48"; g.beginPath(); g.ellipse(0, s * 1.15, s * 0.1, s * 0.24, 0, 0, TAU); g.fill(); g.restore();
    }
    g.globalAlpha = 1;
  };

  const size = () => {
    const w = hero.clientWidth, h = hero.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    canvas.width = w * d;
    canvas.height = h * d;
    if (far) { far.width = canvas.width; far.height = canvas.height; }
    const s = Math.max(w / W, h / H);
    k = s * d; ox = (w / 2 - 500 * s) * d; oy = (h - H * s) * d;
    left = -ox / k; right = left + (w * d) / k;
    const text = hero.querySelector<HTMLElement>(".hello"); // birds pass below your name, never over it
    low = text ? Math.min(236, ((text.offsetTop + text.offsetHeight) * d - oy) / k + 16) : 165;
    if (still) draw(0);
  };
  const paint = () => {
    const c = (getComputedStyle(hero.querySelector(".l4")!).fill.match(/[\d.]+/g) ?? ["90", "140", "100"]).slice(0, 3).map(Number);
    if (season() === "autumn") { const gold = part() === "night" ? [92, 80, 98] : part() === "evening" ? [170, 104, 78] : [214, 168, 78]; c.forEach((v, i) => (c[i] = v + (gold[i] - v) * 0.5)); } // dry grass
    tint = [mix(c, 0, 0.03), mix(c, 255, 0.2), mix(c, 0, 0.18), mix(c, 0, 0.3)];
  };
  const part = () => hero.dataset.t;

  // ---- a flower's name, over the one you point at
  type Named = { name?: string; d: string; on: boolean }; const font = getComputedStyle(document.body).fontFamily;
  let names: Named[] = [], over = -1, tag = { i: -1, a: 0, until: 0 }, fadeTag: ReturnType<typeof setTimeout> | undefined;
  const spots = () => { const b = hero.getBoundingClientRect(), d = canvas.width / b.width; return [...hero.querySelectorAll(".sway")].slice(0, names.length).map((e) => { const a = e.getBoundingClientRect(), y = ((a.top - b.top) * d - oy) / k, h = (a.height * d) / k; return { x: ((a.left + a.width / 2 - b.left) * d - ox) / k, y: y + h / 2, r: h / 2, w: Math.max(16, (a.width * d) / k / 2) }; }); };
  const under = (x: number, y: number) => (names.length ? spots().findIndex((s) => Math.abs(s.x - x) < s.w && Math.abs(s.y - y) < s.r + 6) : -1);
  const label = (dt: number) => {
    const i = over >= 0 ? over : t < tag.until ? tag.i : -1;
    if (i >= 0) tag.i = i;
    canvas.dataset.tag = (i >= 0 && names[i]?.name) || "";
    tag.a += ((i >= 0 ? 1 : 0) - tag.a) * (still ? 1 : 1 - Math.exp(-dt * 14));
    if (tag.a < 0.02 || !names[tag.i]) return;
    const b = hero.getBoundingClientRect(), d = canvas.width / b.width, s = spots()[tag.i]; if (s) nameTag(g, font, (13 * (right - left)) / hero.clientWidth, { L: left, R: right, T: Math.max(0, -oy / k) }, s, names[tag.i], tag.a, covered(hero, (x, y) => [((x - b.left) * d - ox) / k, ((y - b.top) * d - oy) / k]));
  };

  const grass = (l: Blade[], color: string) => {
    g.fillStyle = color;
    g.beginPath();
    const buds: [number, number, Blade][] = [];
    for (const b of l) {
      if (b.x < left - 20 || b.x > right + 20) continue;
      let bend = b.lean + (wind(b.x, t) + (gusts.length ? gust(b.x) : 0)) * b.soft;
      const dx = b.x - mouse.x;
      if (mouse.push > 0.01 && Math.abs(dx) < 55 && Math.abs(b.y - b.h / 2 - mouse.y) < 45) bend += Math.sign(dx || 1) * (1 - Math.abs(dx) / 55) * 1.1 * mouse.push;
      const a = Math.max(-1.25, Math.min(1.25, bend)), x = b.x + Math.sin(a) * b.h, y = b.y - Math.cos(a) * b.h, mx = b.x + Math.sin(a) * b.h * 0.22, my = b.y - b.h * 0.55;
      g.moveTo(b.x - b.w, b.y);
      g.quadraticCurveTo(mx - b.w * 0.7, my, x, y);
      g.quadraticCurveTo(mx + b.w * 0.7, my, b.x + b.w, b.y);
      if (b.bud) buds.push([x, y, b]);
    }
    g.fill();
    for (const [x, y, b] of buds) {
      g.fillStyle = b.bud!;
      g.globalAlpha = part() === "night" ? 0.45 : 0.95;
      g.beginPath();
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; g.moveTo(x, y); g.arc(x + Math.cos(a) * 1.7, y + Math.sin(a) * 1.7, 1.35, 0, TAU); }
      g.fill();
      g.fillStyle = "#e79a3c";
      g.beginPath();
      g.arc(x, y, 1, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
    }
  };

  // ---- birds: loose flocks that flap a few times, then glide
  const flocks = [{ size: 8.5, n: 6, speed: 34, y: 78, dir: 1, start: 2, seed: 1 }, { size: 4.6, n: 9, speed: 17, y: 122, dir: -1, start: 0, seed: 5 }];
  const birds = () => {
    if (part() === "night" || hero.matches(".banner")) return; // no sky to spare above a banner
    const dark = part() === "evening" ? "#3a2f5c" : "#454a6e";
    for (const f of flocks) {
      const span = right - left + 260, trip = span / f.speed + 7, at = (t + f.start * 9) % trip, turn = Math.floor((t + f.start * 9) / trip), rr = rnd(f.seed + turn * 13), high = Math.min(low, f.y + rr() * 34 - 17), wide = right - left > 600;
      for (let i = 0; i < f.n; i++) {
        const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, ph = rr() * TAU, back = row * f.size * 2.7 + rr() * f.size * 1.6;
        const px = at * f.speed - back - 60 + Math.sin(t * 0.5 + ph) * f.size * 0.6, x = f.dir > 0 ? left + px : right - px;
        const at01 = Math.max(0, Math.min(1, ((x - left) / (right - left) - 0.5) / 0.4)), climb = wide ? at01 * at01 * (3 - 2 * at01) : 0, sky = low + (high - low) * climb;
        const y = sky + (wide ? 0 : 6 + f.n * 1.7) + side * row * f.size * 1.05 + rr() * f.size + Math.sin(t * 0.7 + ph) * f.size * 0.5;
        if (x < left - 30 || x > right + 30) continue;
        const effort = Math.max(0, Math.min(1, Math.sin(t * 0.8 + ph) * 2 + 0.9)), up = Math.sin(t * (8.5 + (i % 3)) + ph) * effort + 0.28 * (1 - effort), s = f.size;
        g.save();
        g.translate(x, y - up * s * 0.12);
        g.scale(f.dir, 1);
        g.fillStyle = dark;
        g.beginPath();
        for (const e of [-1, 1]) { // each wing: shoulder, wrist, tip and back again
          const wx = e * s * 0.5, wy = -up * s * 0.42 - s * 0.1, tx = e * s * (1.02 - Math.abs(up) * 0.16) - s * 0.16, ty = -up * s * 0.86 + s * 0.12;
          g.moveTo(0, -s * 0.07);
          g.quadraticCurveTo(wx * 0.6, wy - s * 0.1, wx, wy);
          g.quadraticCurveTo(wx + (tx - wx) * 0.6, wy + (ty - wy) * 0.3, tx, ty);
          g.quadraticCurveTo(wx, wy + s * 0.26, 0, s * 0.11);
        }
        g.ellipse(s * 0.05, 0, s * 0.34, s * 0.09, 0, 0, TAU);
        g.fill();
        g.restore();
      }
    }
  };

  // ---- butterflies: wander on the breeze, and settle on your flowers
  const flies: Fly[] = [["#f08a4b", "#7a3b1d"], ["#f6cf5b", "#8a6420"], ["#8fb4f2", "#3b558f"], ["#f3a5bd", "#8f4460"]].map(([color, edge], i) => ({ x: 180 + i * 210, y: 270, vx: 0, vy: 0, tx: 200 + i * 200, ty: 260, rest: 0, until: 0, host: null, color, edge, size: 5.6 + (i % 3) * 0.9, beat: i * 2 }));
  const aim = (f: Fly) => {
    const heads = [...hero.querySelectorAll(".sway .on, .sway")], taken = flies.map((o) => o.host);
    f.host = r() < 0.55 ? heads.filter((h) => !taken.includes(h))[Math.floor(r() * heads.length)] ?? null : null;
    f.tx = left + 30 + r() * (right - left - 60);
    f.ty = 205 + r() * 115;
    f.until = t + 5 + r() * 5;
  };
  const headOf = (e: Element) => { const a = e.getBoundingClientRect(), b = hero.getBoundingClientRect(), d = canvas.width / b.width; return [((a.left + a.width / 2 - b.left) * d - ox) / k, ((a.top - b.top) * d - oy) / k + 3]; };
  const butterflies = (dt: number) => {
    const p = part(), n = p === "night" ? 0 : p === "evening" ? 2 : right - left < 500 ? 3 : 4;
    flies.slice(0, n).forEach((f, i) => {
      if (f.x < left - 40 || f.x > right + 40) f.x = left + r() * (right - left);
      if (f.host) { if (!f.host.isConnected) f.host = null; else if (frame % 4 === i) [f.tx, f.ty] = headOf(f.host); }
      const dx = f.tx - f.x, dy = f.ty - f.y, far = Math.hypot(dx, dy);
      if (Math.hypot(f.x - mouse.x, f.y - mouse.y) < 38 && mouse.push > 0.3) { f.rest = 0; f.host = null; f.tx = f.x + (f.x - mouse.x) * 4; f.ty = Math.max(170, f.y - 70); f.until = t + 2.5; }
      if (f.rest > 0) {
        f.rest -= dt; f.x += dx * 0.2; f.y += dy * 0.2; f.beat += dt * 2.4;
        if (f.rest <= 0) { f.host = null; f.vy = -40; aim(f); }
      } else {
        // The up and down of a butterfly comes from each beat of its wings
        f.beat += dt * 17;
        const pull = f.host ? 95 : 60;
        f.vx += ((dx / (far || 1)) * pull + Math.sin(t * 2.3 + i * 2) * 55 + wind(f.x, t) * 22 + gust(f.x) * 150) * dt;
        f.vy += ((dy / (far || 1)) * pull + Math.cos(t * 3.1 + i) * 70) * dt;
        const drag = Math.exp(-dt * (far < 25 && f.host ? 4 : 1.7));
        f.vx *= drag; f.vy *= drag;
        f.x += f.vx * dt; f.y += (f.vy + Math.sin(f.beat) * 24) * dt;
        if (f.host && far < 7) { f.rest = 3 + r() * 4; f.vx = f.vy = 0; } else if (t > f.until + (f.host ? 6 : 0) || (!f.host && far < 14)) aim(f);
      }
      const open = f.rest > 0 ? 0.35 + 0.6 * Math.abs(Math.sin(f.beat)) : 0.18 + 0.82 * Math.abs(Math.sin(f.beat)), s = f.size;
      g.save();
      g.translate(f.x, f.y);
      g.rotate(f.rest > 0 ? 0.25 : Math.max(-0.6, Math.min(0.6, f.vx * 0.012)));
      for (const e of [-1, 1]) {
        g.save();
        g.scale(e * open, 1);
        g.fillStyle = f.color; g.strokeStyle = f.edge; g.lineWidth = s * 0.13;
        g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 0.3, -s * 1.15, s * 1.45, -s * 1.2, s * 1.25, -s * 0.35); g.bezierCurveTo(s * 1.1, s * 0.12, s * 0.4, s * 0.12, 0, 0); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 0.7, s * 0.02, s * 1.15, s * 0.35, s * 0.8, s * 0.85); g.bezierCurveTo(s * 0.5, s * 1.15, s * 0.1, s * 0.6, 0, s * 0.1); g.fill(); g.stroke();
        g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.arc(s * 0.98, -s * 0.62, s * 0.13, 0, TAU); g.arc(s * 0.62, s * 0.55, s * 0.12, 0, TAU); g.fill();
        g.restore();
      }
      g.strokeStyle = "#3c2a3a"; g.lineCap = "round"; g.lineWidth = s * 0.2;
      g.beginPath(); g.moveTo(0, -s * 0.38); g.lineTo(0, s * 0.55); g.stroke();
      g.lineWidth = s * 0.07;
      g.beginPath(); g.moveTo(0, -s * 0.38); g.quadraticCurveTo(-s * 0.1, -s * 0.8, -s * 0.36, -s * 0.95); g.moveTo(0, -s * 0.38); g.quadraticCurveTo(s * 0.1, -s * 0.8, s * 0.36, -s * 0.95); g.stroke();
      g.restore();
    });
  };

  // ---- light on the lake, smoke from the chimney, seeds on the breeze
  const gr = rnd(4), glints = Array.from({ length: 22 }, () => ({ x: 350 + gr() * 270, y: 239 + gr() * 27, w: 8 + gr() * 24, p: gr() * TAU })), seeds = Array.from({ length: 14 }, () => ({ x: gr() * W, y: 190 + gr() * 150, p: gr() * TAU, s: 0.7 + gr() * 0.9 }));
  const air = () => {
    g.fillStyle = part() === "evening" ? "#ffe6b8" : "#fff";
    for (const l of glints) { g.globalAlpha = 0.1 + 0.5 * Math.max(0, Math.sin(t * 1.4 + l.p)); g.beginPath(); g.ellipse(l.x + Math.sin(t * 0.5 + l.p) * 5, l.y, (l.w / 2) * (0.7 + 0.3 * Math.sin(t * 0.9 + l.p)), 0.8, 0, 0, TAU); g.fill(); }
    g.fillStyle = part() === "night" ? "#b9b0dd" : "#fff";
    for (let i = 0; i < 6; i++) { const a = ((t * 0.16 + i / 6) % 1), e = wind(757, t - a * 1.2) * 2.4; g.globalAlpha = 0.5 * Math.min(1, a * 7) * (1 - a); g.beginPath(); g.arc(757 + a * 20 + e * a * 26 + Math.sin(t + i * 2) * 2 * a, 202 - a * 52, 2.4 + a * 7, 0, TAU); g.fill(); }
    if (part() !== "night") for (const s of seeds) { const x = left + ((s.x + t * (9 + s.s * 6)) % (right - left)), y = s.y + Math.sin(t * 0.8 + s.p) * 12; g.globalAlpha = 0.65; g.beginPath(); g.arc(x, y, s.s, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  };

  const lean = () => { if (frame % 2) return; for (const e of hero.querySelectorAll<SVGGElement>(".sway")) { const x = +(e.parentElement?.getAttribute("transform")?.match(/-?[\d.]+/)?.[0] ?? 500), a = (wind(x, t) + gust(x)) * 9; e.style.rotate = `${a.toFixed(1)}deg`; } hero.querySelectorAll<HTMLElement>(".lan").forEach((e, i) => { e.style.rotate = `${(wind(300 + i * 130, t) * 11).toFixed(1)}deg`; }); }; // your flowers and the sky lanterns lean with the grass
  const draw = (dt: number) => {
    if (frame++ % 10 === 0 || still) paint(); // the hill changes colour with the hour and the theme
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(k, 0, 0, k, ox, oy);
    mouse.push *= Math.exp(-dt * 1.2);
    birds();
    air();
    if (!still) { const c = seenBy(g, dt); skies.step(c); fall.rain = c.rain ?? 0; fall.snow = c.snow ?? 0; behind(dt); lean(); }
    layers.forEach((l, i) => { if (i === 2 && !still) { const c = seenBy(g, dt); life.among(c); tale.tell(c, "among", dusk(c)); grace.tell(c, "among", dusk(c)); } grass(l, tint[i]); });
    if (!still) { seedlings(dt); butterflies(dt); const c = seenBy(g, dt); grace.tell(c, "front", dusk(c)); life.front(c); skies.front(c); }
    label(dt);
  };
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    t += dt;
    draw(dt);
    raf = requestAnimationFrame(loop);
  };
  const run = () => { cancelAnimationFrame(raf); if (!still && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const tap = (e: MouseEvent) => {
    if ((e.target as Element).closest("button,a,input")) return;
    const b = hero.getBoundingClientRect(), d = canvas.width / b.width, x = ((e.clientX - b.left) * d - ox) / k, Y = ((e.clientY - b.top) * d - oy) / k, i = under(x, Y);
    if (i >= 0) { tag = { ...tag, i, until: t + 2 }; if (still) { draw(0); clearTimeout(fadeTag); fadeTag = setTimeout(() => { tag.until = 0; draw(0); }, 2000); } }
    if (still) return;
    const y = Math.max(Y, hill(Math.max(0, Math.min(W, x))) - 4);
    gusts = [...gusts, { x: x - 90, age: 0 }].slice(-4);
    for (let i = 0; i < 13 && fluff.length < 60; i++) fluff.push({ x: x + (r() - 0.5) * 34, y: y - r() * 16, vx: 70 + r() * 110, vy: -28 - r() * 42, age: -r() * 0.35, life: 3.6 + r() * 2.4, s: 4 + r() * 2.6, p: r() * TAU });
  };
  const move = (e: PointerEvent) => {
    const b = hero.getBoundingClientRect(), d = canvas.width / b.width;
    mouse.x = ((e.clientX - b.left) * d - ox) / k; mouse.y = ((e.clientY - b.top) * d - oy) / k; mouse.push = 1;
    const was = over; over = e.pointerType === "mouse" && !(e.target as Element).closest("button,a,input") ? under(mouse.x, mouse.y) : -1;
    if (over !== was) { hero.style.cursor = over >= 0 ? "pointer" : ""; if (still) draw(0); }
  };
  const leave = () => { over = -1; hero.style.cursor = ""; if (still) draw(0); };
  const sizes = new ResizeObserver(size), view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); });
  const looks = new MutationObserver(() => still && setTimeout(() => draw(0), 50));
  size();
  sizes.observe(hero); view.observe(hero); looks.observe(hero, { attributes: true, attributeFilter: ["data-t"] }); looks.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  hero.addEventListener("pointermove", move, { passive: true }); hero.addEventListener("click", tap); hero.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", run);
  run(); // nothing is drawn while the landscape is off screen or the tab is hidden
  return {
    set(h: Named[]) { names = h; if (still) draw(0); },
    stop() { cancelAnimationFrame(raf); clearTimeout(fadeTag); hero.style.cursor = ""; hero.removeEventListener("pointerleave", leave); sizes.disconnect(); view.disconnect(); looks.disconnect(); hero.removeEventListener("pointermove", move); hero.removeEventListener("click", tap); document.removeEventListener("visibilitychange", run); },
  };
}
