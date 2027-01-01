import { expect, test } from "@playwright/test";
import type { Ctx } from "../lib/scenes/kit";
import { onShore } from "../lib/scenes/shore";
import * as visits from "../lib/scenes/visits";

/** A pretend canvas: it counts what is drawn and notes any position that is not a number. */
function paper() {
  const log = { drawn: 0, open: 0, bad: [] as string[] }, store: Record<string, unknown> = { globalAlpha: 1 };
  const g: unknown = new Proxy(store, {
    get: (o, k: string) => k in o ? o[k] : (...a: unknown[]) => {
      if (a.some((x) => typeof x === "number" && !Number.isFinite(x))) log.bad.push(`${k}(${a})`);
      if (k === "save") log.open++; if (k === "restore") log.open--;
      if (/^(fill|stroke|fillRect|drawImage)$/.test(k)) log.drawn++;
      if (k === "getTransform") return { a: 2 };
      if (/^create/.test(k)) return { addColorStop: (at: number, c: string) => { if (!(at >= 0 && at <= 1) || /NaN|undefined/.test(c)) log.bad.push(`stop ${at} ${c}`); } };
    },
    set: (o, k: string, v) => { if (typeof v === "number" ? !Number.isFinite(v) : /NaN|undefined/.test(String(v))) log.bad.push(`${k}=${v}`); o[k] = v; return true; },
  });
  return { g: g as CanvasRenderingContext2D, log };
}
const flat = () => 330, same = (x: string) => x;
type Play = (c: Ctx) => void;
const ALL: Record<string, () => Play> = {
  meadow: () => { const l = visits.inMeadow(flat); return (c) => { l.behind(c); l.among(c); l.front(c); }; },
  reef: () => { const l = visits.inReef(); return (c) => { l.back(c); l.front(c); }; },
  koi: () => { const l = visits.inKoi(); return (c) => { l.back(c); l.mid(c); l.front(c); }; },
  village: () => { const l = visits.inVillage(); return (c) => { l.back(c); l.sky(c); l.among(c); l.front(c); }; },
  peaks: () => { const l = visits.inPeaks(); return (c) => { l.back(c, { x: 600, y: 40, w: 300, h: 250 }, same); l.mid(c); }; },
  fuji: () => { const l = visits.inFuji(); return (c) => { l.lake(c, same); l.front(c); }; },
  desert: () => { const l = visits.inDesert(flat); return (c) => { l.far(c, same); l.mid(c); l.front(c); }; },
  festival: () => { const l = visits.inFestival(() => {}); return (c) => { l.steps(c, same, () => {}); l.front(c); }; },
  trees: () => { const l = visits.inTrees(flat); return (c) => { l.back(c, same); l.mid(c, () => [400, 250]); l.front(c); }; },
  savanna: () => { const l = visits.inSavanna(flat); return (c) => { l.far(c, same); l.mid(c); l.front(c); }; },
  jungle: () => { const l = visits.inJungle(flat); return (c) => { l.back(c, same, { x: 600, w: 60 }); l.mid(c); l.front(c); }; },
};
test.beforeAll(() => { (globalThis as Record<string, unknown>).Path2D ??= class { constructor() { return new Proxy(this, { get: () => () => {} }); } }; (globalThis as Record<string, unknown>).document = { createElement: () => ({ width: 0, height: 0, getContext: () => paper().g }) }; });

for (const [name, make] of Object.entries(ALL)) for (const part of ["day", "night"] as const) for (const w of [1000, 340]) test(`${name}: something happens now and then, ${part}, ${w} wide`, () => {
  const run = (still: boolean) => {
    const { g, log } = paper(), play = make(); let t = 60, busy = 0, first = -1, n = 0;
    for (; t < 360; t += 0.05, n++) {
      const was = log.drawn;
      play({ g, t, dt: 0.05, still, part, items: [], L: 0, R: w, T: 0, w, low: w > 600 ? 100 : 150, wide: w > 600, mouse: { x: -999, y: -999, push: 0 }, spots: [0.1, 0.4, 0.7].map((u) => ({ x: u * w, y: 330 })), pop: [], hover: -1, burst() {} } as unknown as Ctx);
      if (log.drawn > was) { busy++; if (first < 0) first = t - 60; }
    }
    return { ...log, first, share: busy / n };
  };
  const live = run(false);
  expect(live.bad.slice(0, 3), "every position is a real number").toEqual([]);
  expect(live.open, "the canvas is left as it was found").toBe(0);
  expect(live.first, "the first one comes within a few seconds").toBeGreaterThan(5); expect(live.first).toBeLessThan(15);
  expect(live.share, "busy, and quiet in between").toBeGreaterThan(0.2);
  expect(run(true).drawn, "nothing in calm mode").toBe(0);
});

test("meadow: the deer walks behind the flowers, and calm mode keeps it away", async ({ page }) => {
  test.setTimeout(120_000); // it waits its turn when a story is on
  await page.addInitScript(() => { Math.random = () => 0.02; }); // the shortest waits
  await page.request.post("/api/auth/signup", { data: { name: "Test", email: `v${Date.now()}@example.test`, password: crypto.randomUUID() } });
  await page.goto("/today");
  const inked = () => page.locator(".hero canvas.behind").evaluate((c) => { const k = c as HTMLCanvasElement, d = k.getContext("2d")!.getImageData(0, 0, k.width, k.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return n; });
  expect(await inked()).toBe(0);
  await expect.poll(inked, { timeout: 80_000, intervals: [500] }).toBeGreaterThan(150);
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.reload(); await page.waitForTimeout(1500);
  expect(await inked()).toBe(0);
});

for (const w of [1000, 340]) test(`night beach: the animals are drawn well at every moment, ${w} wide`, () => {
  const { g, log } = paper(), draw = onShore(() => 340);
  for (let t = 0; t < 300; t += 0.1) draw({ g, t, dt: 0.1, still: false, part: "night", L: 0, R: w, T: 0, w, wide: w > 600 } as unknown as Ctx);
  expect(log.bad.slice(0, 3)).toEqual([]);
  expect(log.open).toBe(0);
  expect(log.drawn).toBeGreaterThan(1000);
});
