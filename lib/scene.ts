import { dot, glow, TAU, type Bit, type Ctx, type Item, type Part, type Scene } from "./scenes/kit";
import { reef } from "./scenes/reef";
import { sky } from "./scenes/sky";
import { koi } from "./scenes/koi";
import { village } from "./scenes/village";
import { peaks } from "./scenes/peaks";
import { calm } from "./ui";

const MAKE: Record<string, () => Scene> = { reef, sky, koi, village, peaks };
const W = 1000, H = 380;
export type Habit = { name: string; c: string; d: string; l: string; on: boolean };

/** Runs one painted scene on a canvas that fills `hero`. The time of day comes from hero.dataset.t. */
export function startScene(canvas: HTMLCanvasElement, hero: HTMLElement, id: string) {
  const g = canvas.getContext("2d")!, still = calm(), scene = MAKE[id](), bg = document.createElement("canvas"), old = document.createElement("canvas");
  const c: Ctx = { g, t: 60, dt: 0, still, part: "day", items: [], L: 0, R: W, T: 0, w: W, low: 150, wide: true, mouse: { x: -999, y: -999, push: 0 }, spots: [], pop: [], hover: -1, burst: () => {} };
  let bits: Bit[] = [], tag = { i: -1, a: 0, until: 0 };
  c.burst = (x, y, colors, n, kind, speed = 70) => {
    for (let i = 0; i < n && bits.length < 420; i++) { const a = Math.random() * TAU, v = speed * (0.35 + Math.random() * 0.75); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (kind === "snow" ? speed * 0.5 : 0), age: 0, life: (kind === "bubble" ? 2.4 : kind === "petal" ? 2.6 : 1.1) * (0.6 + Math.random() * 0.6), r: 1 + Math.random() * (kind === "bubble" ? 3.4 : 1.8), color: colors[i % colors.length], kind, p: Math.random() * TAU }); }
  };
  const flecks = () => {
    const { dt, t } = c;
    bits = bits.filter((b) => (b.age += dt) < b.life);
    for (const b of bits) {
      const f = 1 - b.age / b.life, drag = Math.exp(-dt * (b.kind === "bubble" ? 2.6 : 1.9));
      b.vx *= drag; b.vy = b.vy * drag + (b.kind === "bubble" ? -70 : b.kind === "petal" ? 16 : b.kind === "snow" ? 150 : 46) * dt;
      b.x += (b.vx + (b.kind === "petal" || b.kind === "bubble" ? Math.sin(t * 4 + b.p) * 12 : 0)) * dt; b.y += b.vy * dt;
      g.globalAlpha = Math.min(1, f * 1.8);
      if (b.kind === "bubble") { g.strokeStyle = "#fff"; g.lineWidth = 0.9; g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.stroke(); g.fillStyle = "rgba(255,255,255,.75)"; dot(g, b.x - b.r * 0.3, b.y - b.r * 0.35, b.r * 0.28); }
      else if (b.kind === "petal") { g.save(); g.translate(b.x, b.y); g.rotate(b.p + t * 2); g.fillStyle = b.color; g.beginPath(); g.ellipse(0, 0, b.r * 2, b.r * 1.1, 0, 0, TAU); g.fill(); g.restore(); }
      else { if (b.kind === "spark") glow(g, b.x, b.y, b.r * 5, b.color, 0.9); g.fillStyle = b.kind === "snow" ? "#fff" : b.color; dot(g, b.x, b.y, b.r * (0.5 + f * 0.6)); }
    }
    g.globalAlpha = 1;
  };
  const label = () => { // the habit's name, over the one you point at
    const i = c.hover >= 0 ? c.hover : c.t < tag.until ? tag.i : -1;
    if (i >= 0) tag.i = i;
    tag.a += ((i >= 0 ? 1 : 0) - tag.a) * (still ? 1 : 1 - Math.exp(-c.dt * 14));
    const s = c.spots[tag.i], h = c.items[tag.i];
    if (tag.a < 0.02 || !s || !h) return;
    const px = (hero.clientWidth * Math.min(2, devicePixelRatio || 1)) / c.w / Math.min(2, devicePixelRatio || 1), z = 13 / px, full = h.name ?? "", name = full.length > 26 ? full.slice(0, 25) + "…" : full;
    g.save(); g.globalAlpha = tag.a; g.font = `700 ${z}px ${font}`; g.textBaseline = "middle"; g.textAlign = "center";
    const w = g.measureText(name).width + z * (h.on ? 3 : 1.7), H2 = z * 1.95, x = Math.max(c.L + w / 2 + 6, Math.min(c.R - w / 2 - 6, s.x)), y = Math.max(c.T + H2, s.y - s.r - H2 * 0.75) + (1 - tag.a) * 5;
    g.shadowColor = "rgba(15,20,50,.3)"; g.shadowBlur = 14; g.fillStyle = "#fff"; g.beginPath(); g.roundRect(x - w / 2, y - H2 / 2, w, H2, H2 / 2); g.fill(); g.shadowBlur = 0; g.shadowColor = "transparent";
    g.fillStyle = "#2b2440"; g.fillText(name, x + (h.on ? z * 0.62 : 0), y + z * 0.05);
    if (h.on) { const X = x - w / 2 + z * 1.12; g.fillStyle = h.d; dot(g, X, y, z * 0.56); g.strokeStyle = "#fff"; g.lineWidth = z * 0.15; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(X - z * 0.24, y); g.lineTo(X - z * 0.05, y + z * 0.2); g.lineTo(X + z * 0.27, y - z * 0.2); g.stroke(); }
    g.restore();
  };
  const font = getComputedStyle(document.body).fontFamily;
  let k = 1, ox = 0, oy = 0, raf = 0, last = 0, seen = true, swap = 0;

  const paint = () => {
    const q = bg.getContext("2d")!;
    bg.width = canvas.width; bg.height = canvas.height;
    q.setTransform(k, 0, 0, k, ox, oy);
    c.g = q; scene.back(c); c.g = g;
  };
  const draw = () => {
    const part = (hero.dataset.t ?? "day") as Part;
    if (part !== c.part) { // the light changes slowly, as it would outside
      old.width = bg.width; old.height = bg.height;
      if (bg.width) old.getContext("2d")!.drawImage(bg, 0, 0);
      c.part = part; swap = still ? 0 : 1; paint();
    }
    for (const i of c.items) i.a = still ? +i.on : i.a + (+i.on - i.a) * (1 - Math.exp(-c.dt * (scene.pace ?? 2.6)));
    c.mouse.push *= Math.exp(-c.dt * 1.2);
    c.pop = c.items.map((_, i) => Math.max(0, (c.pop[i] ?? 0) - c.dt / 0.9));
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.drawImage(bg, 0, 0);
    if (swap > 0) { g.globalAlpha = swap; g.drawImage(old, 0, 0); g.globalAlpha = 1; swap -= c.dt / 1.1; }
    g.setTransform(k, 0, 0, k, ox, oy);
    scene.live(c);
    flecks(); label();
  };
  const size = () => {
    const w = hero.clientWidth, h = hero.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (!w || !h) return;
    canvas.width = w * d; canvas.height = h * d;
    const s = Math.max(w / W, h / H);
    k = s * d; ox = (w / 2 - 500 * s) * d; oy = (h - H * s) * d;
    c.L = -ox / k; c.w = (w * d) / k; c.R = c.L + c.w; c.T = Math.max(0, -oy / k); c.wide = c.w > 600;
    const text = hero.querySelector<HTMLElement>(".hello");
    c.low = text ? ((text.offsetTop + text.offsetHeight) * d - oy) / k : c.T + 40;
    swap = 0; paint(); draw();
  };
  const loop = (now: number) => {
    c.dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now; c.t += c.dt;
    draw();
    raf = requestAnimationFrame(loop);
  };
  const run = () => { cancelAnimationFrame(raf); if (!still && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const where = (e: MouseEvent) => { const b = hero.getBoundingClientRect(), d = canvas.width / b.width; return [((e.clientX - b.left) * d - ox) / k, ((e.clientY - b.top) * d - oy) / k]; };
  const free = (e: Event) => !(e.target as Element).closest("button,a,input");
  const under = (x: number, y: number) => c.spots.findIndex((s, i) => i < c.items.length && Math.hypot(s.x - x, s.y - y) < s.r);
  const move = (e: PointerEvent) => {
    const [x, y] = where(e), open = free(e);
    c.mouse = { x, y, push: 1 };
    c.hover = e.pointerType === "mouse" && open ? under(x, y) : -1;
    hero.style.cursor = open && (c.hover >= 0 || scene.hot?.(c, x, y)) ? "pointer" : "";
    if (still) draw();
  };
  const leave = () => { c.hover = -1; if (still) draw(); };
  const tap = (e: MouseEvent) => {
    if (!free(e)) return;
    const [x, y] = where(e), i = under(x, y);
    c.mouse = { x, y, push: 1 };
    if (i >= 0) { c.pop[i] = 1; tag = { ...tag, i, until: c.t + 2 }; }
    if (!still) scene.tap?.(c, x, y);
  };
  const sizes = new ResizeObserver(size), view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }), light = new MutationObserver(() => still && draw());
  size();
  sizes.observe(hero); view.observe(hero); light.observe(hero, { attributes: true, attributeFilter: ["data-t"] });
  hero.addEventListener("pointermove", move, { passive: true }); hero.addEventListener("pointerleave", leave); hero.addEventListener("click", tap);
  document.addEventListener("visibilitychange", run);
  run();
  return {
    set(h: Habit[]) { c.items = h.map((x, i): Item => ({ ...x, a: c.items[i]?.a ?? 0 })); if (!h.length) c.spots = []; if (still) draw(); },
    stop() { cancelAnimationFrame(raf); sizes.disconnect(); view.disconnect(); light.disconnect(); hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); hero.removeEventListener("click", tap); hero.style.cursor = ""; document.removeEventListener("visibilitychange", run); },
  };
}
