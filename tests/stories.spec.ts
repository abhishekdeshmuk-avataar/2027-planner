import { expect, test } from "@playwright/test";
import { air as airOf } from "../lib/scenes/air";
import { dimples, gloom, rain } from "../lib/scenes/visits";
import { wind, world } from "../lib/weather";
import { desert } from "../lib/scenes/desert";
import { festival } from "../lib/scenes/festival";
import { fuji } from "../lib/scenes/fuji";
import { jungle } from "../lib/scenes/jungle";
import type { Ctx } from "../lib/scenes/kit";
import { koi } from "../lib/scenes/koi";
import { peaks } from "../lib/scenes/peaks";
import { reef } from "../lib/scenes/reef";
import { savanna } from "../lib/scenes/savanna";
import { sky } from "../lib/scenes/sky";
import { cue, stage, teller } from "../lib/scenes/story";
import { meadowGraces } from "../lib/scenes/graces-a";
import { meadowTales } from "../lib/scenes/tales-a";
import { trees } from "../lib/scenes/trees";
import { village } from "../lib/scenes/village";

/** A pretend canvas that notes every position that is not a number, and whether it is left as it was found. */
function paper() {
  const log = { drawn: 0, open: 0, bad: [] as string[] }, store: Record<string, unknown> = { globalAlpha: 1 };
  const g: unknown = new Proxy(store, {
    get: (o, k: string) => k in o ? o[k] : (...a: unknown[]) => {
      if (a.some((x) => typeof x === "number" && !Number.isFinite(x))) log.bad.push(`${k}(${a})`);
      if (/^(arc|ellipse)$/.test(k) && ((a[2] as number) < 0 || (k === "ellipse" && (a[3] as number) < 0))) log.bad.push(`${k} with a size below zero (${a})`);
      if (k === "save") log.open++; if (k === "restore") log.open--;
      if (/^(fill|stroke|fillRect|drawImage)$/.test(k)) log.drawn++;
      if (k === "getTransform") return { a: 2, b: 0, c: 0, d: 2, e: 0, f: 0 };
      if (k === "createImageData") return { data: new Uint8ClampedArray((a[0] as number) * (a[1] as number) * 4) };
      if (k === "measureText") return { width: 10 };
      if (/^create/.test(k)) return { addColorStop: (at: number, c: string) => { if (!(at >= 0 && at <= 1) || /NaN|undefined/.test(c)) log.bad.push(`stop ${at} ${c}`); } };
    },
    set: (o, k: string, v) => { if (typeof v === "number" ? !Number.isFinite(v) : /NaN|undefined/.test(String(v))) log.bad.push(`${k}=${v}`); o[k] = v; return true; },
  });
  return { g: g as CanvasRenderingContext2D, log };
}
type Made = { back?: (c: Ctx) => void; live: (c: Ctx) => void };
const ALL: Record<string, () => Made> = { meadow: () => { const t = meadowTales(() => 330), r = meadowGraces(() => 330); return { live: (c) => { t.tell(c, "among", (x) => x); r.tell(c, "among", (x) => x); r.tell(c, "front", (x) => x); } }; }, koi, reef, village, peaks, sky, fuji, desert, festival, trees, savanna, jungle };
const ctx = (g: CanvasRenderingContext2D, w: number, part: string, still: boolean) => ({ g, t: 60, dt: 0.05, still, part, L: 0, R: w, T: 0, w, low: w > 600 ? 100 : 150, wide: w > 600, mouse: { x: -999, y: -999, push: 0 }, spots: [0.1, 0.3, 0.5, 0.7, 0.9].map((u) => ({ x: u * w, y: 330, r: 30 })), pop: [0, 0, 0, 0, 0], hover: -1, burst() {}, items: [0, 1, 2, 3, 4].map((i) => ({ c: "#ee6a78", d: "#b9475c", l: "#ffb3bd", on: i % 2 === 0, a: i % 2 === 0 ? 1 : 0, name: "x" })) }) as unknown as Ctx;
test.beforeAll(() => { const G = globalThis as Record<string, unknown>; G.Path2D ??= class { constructor() { return new Proxy(this, { get: () => () => {} }); } }; G.document = { createElement: () => ({ width: 0, height: 0, getContext: () => paper().g }) }; });
test.afterEach(() => { cue.tale = cue.end = cue.grace = -1; Object.assign(stage, { visit: -99, story: -99, tale: -99, grace: -99, sky: -99 }); });

for (const [name, make] of Object.entries(ALL)) for (const w of [1000, 340]) test(`${name}: its eight stories play to the end, both ways, ${w} wide`, () => {
  for (let tale = 0; tale < 8; tale++) for (const end of [0, 1]) for (const part of ["day", "night"]) {
    if (w < 600 && name === "fuji" && tale === 0) continue; // no tea house on a phone
    if (w < 600 && name === "savanna" && tale === 2) continue; // the pond is behind a tree on a phone
    if (w < 600 && name === "village" && tale === 7) continue; // no chapel on a phone
    if (name === "festival" && tale === 2 && part === "day") continue; // no fireworks by day
    cue.tale = tale; cue.end = end; Object.assign(stage, { visit: -99, story: -99, tale: -99, grace: -99, sky: -99 });
    const { g, log } = paper(), scene = make(), c = ctx(g, w, part, false); scene.back?.(c);
    let on = false, began = 0, long = 0;
    for (let n = 0; n < 2600 && !long; n++) { c.t += c.dt; scene.live(c); const now = stage.story === c.t; if (now && !on) began = c.t; if (!now && on) long = c.t - began; on = now; }
    const which = `story ${tale + 1}, ending ${end + 1}, ${part}`;
    expect(log.bad.slice(0, 3), `${which}: every position is a real number`).toEqual([]);
    expect(log.open, `${which}: the canvas is left as it was found`).toBe(0);
    expect(long, `${which}: it ends`).toBeGreaterThan(8); expect(long, which).toBeLessThan(70);
  }
});

test("none of the last three stories comes back", () => {
  const heard: number[] = [], life = () => 9, tales = [0, 1, 2, 3, 4, 5].map((i) => ({ on: "x", life, play: (_: Ctx, s: { age: number }) => { if (s.age < 0.06) heard.push(i); } })), t = teller(tales), c = ctx(paper().g, 1000, "day", false);
  for (let n = 0; n < 60000; n++) { c.t += c.dt; t.tell(c, "x", (v) => v); }
  expect(heard.length).toBeGreaterThan(40); expect(new Set(heard).size).toBe(6); heard.forEach((h, i) => expect(heard.slice(Math.max(0, i - 3), i)).not.toContain(h));
});

for (const [name, make] of Object.entries(ALL)) test(`${name}: no stories in calm mode`, () => {
  stage.story = -99; const { g, log } = paper(), scene = make(), c = ctx(g, 1000, "day", true); scene.back?.(c);
  for (let n = 0; n < 1200; n++) { c.t += c.dt; scene.live(c); }
  expect(stage.story).toBe(-99); expect(stage.grace).toBe(-99); expect(log.bad.slice(0, 3)).toEqual([]);
});

for (const [name, make] of Object.entries(ALL)) for (const w of [1000, 340]) test(`${name}: its two rare moments play to the end, ${w} wide`, () => {
  for (let grace = 0; grace < 2; grace++) for (const part of ["morning", "day", "evening", "night"]) {
    cue.grace = grace; Object.assign(stage, { visit: -99, story: -99, tale: -99, grace: -99, sky: -99 });
    const { g, log } = paper(), scene = make(), c = ctx(g, w, part, false); scene.back?.(c);
    let on = false, began = 0, long = 0;
    for (let n = 0; n < 3600 && !long; n++) { c.t += c.dt; scene.live(c); const now = stage.grace === c.t; if (now && !on) began = c.t; if (!now && on) long = c.t - began; on = now; }
    const which = `moment ${grace + 1}, ${part}`;
    expect(log.bad.slice(0, 3), `${which}: every position is a real number`).toEqual([]);
    expect(log.open, `${which}: the canvas is left as it was found`).toBe(0);
    expect(began - 60, `${which}: it is rare`).toBeGreaterThan(40);
    expect(long, `${which}: it ends`).toBeGreaterThan(15); expect(long, which).toBeLessThan(75);
  }
});

for (const [name, make] of Object.entries(ALL)) test(`${name}: a rare moment never shares the stage with a little story, and both get their turn`, () => {
  Object.assign(stage, { visit: -99, story: -99, tale: -99, grace: -99, sky: -99 });
  const { g, log } = paper(), scene = make(), c = ctx(g, 1000, "evening", false); scene.back?.(c); let tales = 0, graces = 0, both = 0, was = "";
  for (let n = 0; n < 18000; n++) { c.t += c.dt; scene.live(c); const a = stage.tale === c.t, b = stage.grace === c.t, now = a ? "tale" : b ? "grace" : ""; if (a && b) both++; if (now && now !== was) { if (a) tales++; else graces++; } was = now; }
  expect(both).toBeLessThanOrEqual(1); expect(tales).toBeGreaterThan(3); expect(graces).toBeGreaterThan(1); expect(graces).toBeLessThan(tales); expect(log.bad.slice(0, 3)).toEqual([]);
});

const MONTHS = { spring: 3, rains: 6, autumn: 9, winter: 0 };
for (const [name, make] of Object.entries(ALL)) test(`${name}: every season and every weather is drawn well, and calm mode keeps the weather away`, () => {
  const real = Date, at = (m: number) => { const now = new real(2027, m, 12, 12).getTime(); globalThis.Date = class extends real { constructor(...a: [] | [number]) { super(...((a.length ? a : [now]) as [number])); } static now() { return now; } } as DateConstructor; };
  try {
    for (const m of Object.values(MONTHS)) for (const now of [null, { rain: 1, snow: 0, wind: 60 }, { rain: 0, snow: 1, wind: 5 }]) for (const w of [1000, 340]) for (const part of ["day", "night"]) for (const still of [false, true]) {
      at(m); world.now = now; Object.assign(stage, { visit: -99, story: -99, tale: -99, grace: -99, sky: -99 });
      const { g, log } = paper(), scene = make(), c = ctx(g, w, part, still), air = airOf(name, rain, gloom, dimples, wind); let over = 0;
      scene.back?.(c);
      for (let n = 0; n < (still ? 1 : 200); n++) { c.t += c.dt; air.step(c); scene.live(c); const before = log.drawn; air.front(c); over += log.drawn - before; }
      const which = `month ${m + 1}, ${JSON.stringify(now)}, ${part}, ${w} wide${still ? ", calm" : ""}`;
      expect(log.bad.slice(0, 3), which).toEqual([]); expect(log.open, which).toBe(0);
      if (still) expect(over, which).toBe(0);
      else if (now?.rain && !["meadow", "koi", "jungle", "sky", "village"].includes(name)) expect(over, which).toBeGreaterThan(0);
    }
  } finally { globalThis.Date = real; world.now = null; }
});
