import { expect, test, type Page } from "@playwright/test";
import { data, local, post, signUp } from "./helpers";
import { SCENES } from "../lib/scene-list";

let errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await signUp(page);
});
test.afterEach(() => expect(errors).toEqual([]));
/** How many of the canvas's pixels are painted, and a small fingerprint of the picture. */
const look = (page: Page) => page.locator(".hero canvas").evaluate((c: HTMLCanvasElement) => {
  const s = document.createElement("canvas"); s.width = 200; s.height = 80;
  const g = s.getContext("2d")!; g.drawImage(c, 0, 0, 200, 80);
  const d = g.getImageData(0, 0, 200, 80).data; let full = 0, h = 7; const tones = new Set<number>();
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 250) full++; h = (Math.imul(h, 31) + d[i] * 3 + d[i + 1] * 5 + d[i + 2]) | 0; tones.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4)); }
  return { full: full / 16000, h, tones: tones.size };
});

test("every view can be picked from the button, moves, and is saved", async ({ page }) => {
  for (const s of [...SCENES].reverse()) {
    await page.getByRole("button", { name: /^Change the view/ }).click();
    await page.getByRole("dialog", { name: "Your view" }).getByRole("button", { name: new RegExp(`^${s.name}`) }).click();
    await expect(page.locator(".hero")).toHaveAttribute("data-scene", s.id);
    await expect(page.locator("#views")).toBeHidden();
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); // the test tool scrolls to reach a card, and a scene rests while it is off the screen
    await page.waitForTimeout(650);
    const a = await look(page);
    if (s.id !== "meadow") { expect(a.full, s.id).toBe(1); expect(a.tones, s.id).toBeGreaterThan(40); }
    await page.waitForTimeout(250);
    expect((await look(page)).h, `${s.id} moves`).not.toBe(a.h);
  }
  await page.getByRole("button", { name: /^Change the view/ }).click();
  await page.getByRole("dialog", { name: "Your view" }).getByRole("button", { name: /^Koi pond/ }).click();
  await expect.poll(async () => (await data(page)).settings.settings.scene).toBe("koi");
  for (const p of ["today", "vision"]) { await page.goto(`/${p}`); await expect(page.locator(".hero")).toHaveAttribute("data-scene", "koi"); }
  await page.goto("/settings");
  await expect(page.getByRole("button", { name: /^Koi pond/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /^Night sky/ }).click();
  await expect(page.getByRole("button", { name: /^Night sky/ })).toHaveAttribute("aria-pressed", "true");
});

for (const s of SCENES.filter((x) => x.id !== "meadow")) test(`${s.name}: a finished habit shows, the hour changes the light, and calm mode stands still`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await post(page, [{ c: "habits", id: "h", kind: "set", data: { name: "Vitamins", at: 1, per: 7 } }, { c: "settings", id: "settings", kind: "merge", data: { scene: s.id } }]);
  await page.goto("/today");
  await page.locator(".hero canvas").waitFor();
  await page.waitForTimeout(600);
  const a = await look(page);
  await page.waitForTimeout(250);
  expect((await look(page)).h, "stands still").toBe(a.h);
  await page.getByRole("checkbox", { name: /^Vitamins/ }).click();
  await expect.poll(async () => (await look(page)).h, "habit").not.toBe(a.h);
  const done = await look(page), other = (await page.locator(".hero").getAttribute("data-t")) === "night" ? "Midday" : "Night";
  await page.getByRole("button", { name: other, exact: true }).click();
  await expect.poll(async () => (await look(page)).h, "light").not.toBe(done.h);
});

test("a made-up view falls back to the meadow", async ({ page }) => {
  await post(page, [{ c: "settings", id: "settings", kind: "merge", data: { scene: "<b>nowhere" } }]);
  await page.goto("/today");
  await expect(page.locator(".hero")).toHaveAttribute("data-scene", "meadow");
});

test("on the mountain the pointer turns into a hand over a habit", async ({ page }) => {
  await post(page, [{ c: "settings", id: "settings", kind: "merge", data: { scene: "peaks" } }, ...["Water", "Gym", "Vitamins", "Reading"].map((name, i) => ({ c: "habits", id: `t${i}`, kind: "set", data: { name, at: i, per: 7 } })), { c: "days", id: local(), kind: "merge", data: { habits: { t0: true } } }]);
  await page.goto("/today");
  const hero = page.locator(".hero"), box = (await hero.boundingBox())!;
  let found = false;
  for (let v = 0.6; v < 0.95 && !found; v += 0.05) for (let u = 0.03; u < 0.7 && !found; u += 0.03) { await page.mouse.move(box.x + box.width * u, box.y + box.height * v); found = (await hero.evaluate((e) => (e as HTMLElement).style.cursor)) === "pointer"; }
  expect(found).toBe(true);
  await page.getByRole("button", { name: "Midday", exact: true }).click(); // the buttons on top still work
  await expect(hero).toHaveAttribute("data-t", "day");
});

test("the picker shows names only", async ({ page }) => {
  await page.goto("/today");
  await page.getByRole("button", { name: /^Change the view/ }).click();
  await expect(page.getByText("Koi pond").first()).toBeVisible();
  await expect(page.getByText(/^Habits (bloom|grow|light|open|glow)/)).toHaveCount(0);
});

test("finishing a habit opens its lotus and grows its tree", async ({ page }) => {
  for (const scene of ["koi", "peaks", "fuji"]) {
    await post(page, [{ c: "settings", id: "settings", kind: "merge", data: { scene } }, { c: "habits", id: "v1", kind: "set", data: { name: "Vitamins", at: 0, per: 7 } }, { c: "days", id: local(), kind: "set", data: {} }]);
    await page.emulateMedia({ reducedMotion: "reduce" }); // a still picture, so only the habit can change it
    await page.goto("/today");
    await page.getByRole("button", { name: "Midday", exact: true }).click();
    await page.waitForTimeout(500);
    const pic = () => page.locator(".hero canvas").evaluate((el) => { const s = document.createElement("canvas"); s.width = 200; s.height = 80; const g = s.getContext("2d")!; g.drawImage(el as HTMLCanvasElement, 0, 0, 200, 80); return [...g.getImageData(0, 0, 200, 80).data]; });
    const a = await pic();
    await page.getByRole("checkbox", { name: /Vitamins/ }).first().click();
    await expect.poll(async () => { const b = await pic(); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n; }, scene).toBeGreaterThan({ koi: 40, fuji: 60, peaks: 120 }[scene]!);
  }
});

for (const [width, height] of [[1360, 850], [390, 760]]) test(`the picker stays on the screen and every view can be reached, ${width} wide`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await page.goto("/today");
  await page.getByRole("button", { name: /^Change the view/ }).click();
  const box = (await page.locator("#views").boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(height); expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(width);
  await page.locator("#views .vtile").last().scrollIntoViewIfNeeded();
  await expect(page.locator("#views .vtile").last()).toBeInViewport({ ratio: 0.95 });
});

test("every scene card is the same size", async ({ page }) => {
  const same = async (where: string) => { await expect(page.locator(`${where} .vtile`)).toHaveCount(SCENES.length); const w = await page.locator(`${where} .vtile`).evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().width))); expect(w).toHaveLength(SCENES.length); expect(Math.max(...w) - Math.min(...w)).toBeLessThan(2); };
  await page.goto("/today");
  await page.getByRole("button", { name: /^Change the view/ }).click();
  await same("#views");
  await page.goto("/settings");
  await same(".card");
});

for (const [kind, width] of [["desktop", 1360], ["phone", 390]] as const) test(`koi pond: a click on the water feeds the fish, on a ${kind}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 850 });
  await post(page, [{ c: "settings", id: "settings", kind: "merge", data: { scene: "koi" } }]);
  await page.goto("/today");
  await page.getByRole("button", { name: "Midday", exact: true }).click();
  await page.waitForTimeout(1500);
  const spot = await page.locator(".hero").evaluate((h) => { // open water, clear of the words and buttons
    const b = h.getBoundingClientRect();
    for (let v = 0.72; v < 0.95; v += 0.04) for (let u = 0.6; u > 0.2; u -= 0.05) { const x = b.left + b.width * u, y = b.top + b.height * v, e = document.elementFromPoint(x, y); if (e && h.contains(e) && !e.closest("button,a,input")) return { x, y }; }
    return null;
  });
  expect(spot).not.toBeNull();
  const crumbs = () => page.locator(".hero canvas").evaluate((el) => { // pixels in the colour of the food, near the click
    const c = el as HTMLCanvasElement, d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data; let n = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 185) < 5 && Math.abs(d[i + 1] - 104) < 5 && Math.abs(d[i + 2] - 42) < 5) n++;
    return n;
  });
  const before = await crumbs();
  await page.mouse.click(spot!.x, spot!.y);
  let thrown = 0; for (let i = 0; i < 12; i++) { await page.waitForTimeout(50); thrown = Math.max(thrown, await crumbs()); } // hungry fish are quick
  expect(thrown).toBeGreaterThan(before + 20);
  await expect.poll(crumbs, { timeout: 11_000 }).toBeLessThan(before + (thrown - before) / 3); // eaten, well before leftovers fade at 14 s
});

/** Each scene answers a click. The same few moments are watched twice, without a click and with one. `rgb` counts pixels of one colour near the click; `any` counts every pixel that changed a lot; without either, pixels that turned much brighter. */
const CLICKS: { scene: string; what: string; hour: string; at: [number, number] | "hand"; rgb?: number[]; any?: boolean; wait: number; more: number; reach: number }[] = [
  { scene: "meadow", what: "seeds fly on a gust", hour: "Midday", at: [0.4, 0.86], rgb: [250, 252, 250], wait: 700, more: 40, reach: 170 },
  { scene: "reef", what: "bubbles rise", hour: "Midday", at: [0.55, 0.5], wait: 200, more: 40, reach: 45 },
  { scene: "sky", what: "a shooting star passes", hour: "Night", at: [0.5, 0.45], wait: 300, more: 40, reach: 60 },
  { scene: "village", what: "a house lights its windows", hour: "Midday", at: "hand", rgb: [250, 214, 140], wait: 900, more: 40, reach: 60 },
  { scene: "peaks", what: "birds leave", hour: "Midday", at: [0.45, 0.5], rgb: [74, 74, 128], wait: 300, more: 25, reach: 90 },
  { scene: "fuji", what: "a paper lantern floats on the lake", hour: "Night", at: [0.52, 0.69], wait: 900, more: 40, reach: 40 },
  { scene: "fuji", what: "cranes fly off", hour: "Midday", at: [0.36, 0.42], rgb: [58, 52, 80], wait: 250, more: 12, reach: 90 },
  { scene: "desert", what: "sand flies up and a tumbleweed sets off", hour: "Night", at: [0.5, 0.79], wait: 120, more: 30, reach: 60 },
  { scene: "savanna", what: "birds take off", hour: "Midday", at: [0.42, 0.66], rgb: [74, 50, 72], wait: 300, more: 25, reach: 90 },
  { scene: "lavender", what: "butterflies rise", hour: "Night", at: [0.5, 0.62], wait: 500, more: 40, reach: 70 },
  { scene: "trees", what: "birds leave", hour: "Midday", at: [0.42, 0.56], rgb: [74, 90, 80], wait: 300, more: 25, reach: 90 },
  { scene: "jungle", what: "a monkey swings past", hour: "Midday", at: [0.2, 0.62], rgb: [138, 90, 60], wait: 450, more: 60, reach: 130 },
  { scene: "festival", what: "a firework opens", hour: "Midday", at: [0.8, 0.42], any: true, wait: 800, more: 150, reach: 50 },
  { scene: "cafe", what: "the cat looks up", hour: "Midday", at: "hand", rgb: [255, 143, 168], wait: 150, more: 8, reach: 60 },
  { scene: "koi", what: "a frog comes to the lily pad", hour: "Midday", at: "hand", rgb: [92, 143, 58], wait: 1100, more: 12, reach: 70 },
];
for (const k of CLICKS) for (const width of [1360, 390]) test(`${k.scene}: click and ${k.what}, ${width} wide`, async ({ page }) => {
  await page.setViewportSize({ width, height: 850 });
  await post(page, [{ c: "settings", id: "settings", kind: "merge", data: { scene: k.scene } }]);
  await page.goto("/today");
  await page.getByRole("button", { name: k.hour, exact: true }).click();
  await page.waitForTimeout(1600);
  const hero = page.locator(".hero"), b = (await hero.boundingBox())!; let spot: [number, number] | null = null;
  if (k.at !== "hand") spot = [b.x + b.width * k.at[0], b.y + b.height * k.at[1]];
  else for (let v = 0.95; v > 0.5 && !spot; v -= 0.04) for (let u = 0.04; u < 0.98 && !spot; u += 0.02) { const x = b.x + b.width * u, y = b.y + b.height * v; await page.mouse.move(x, y); if (await hero.evaluate((e) => e.style.cursor === "pointer")) spot = [x, y]; }
  expect(spot).not.toBeNull();
  const watch = (click: boolean) => hero.evaluate(async (h, { x, y, k, click }) => {
    const c = h.querySelector("canvas")!, r = c.getBoundingClientRect(), z = c.width / r.width, X = Math.max(0, Math.round((x - r.left - k.reach) * z)), Y = Math.max(0, Math.round((y - r.top - k.reach) * z)), n = Math.round(k.reach * 2 * z);
    const grab = () => c.getContext("2d")!.getImageData(X, Y, n, n).data, rest = (ms: number) => new Promise((f) => setTimeout(f, ms)), from = grab(); let most = 0;
    if (click) h.dispatchEvent(new MouseEvent("click", { clientX: x, clientY: y, bubbles: true }));
    await rest(k.wait);
    for (let j = 0; j < 16; j++) {
      const d = grab(); let m = 0;
      for (let i = 0; i < d.length; i += 4) if (k.any ? Math.abs(d[i] - from[i]) + Math.abs(d[i + 1] - from[i + 1]) + Math.abs(d[i + 2] - from[i + 2]) > 70 : k.rgb ? d[i + 3] > 200 && k.rgb.every((v, e) => Math.abs(d[i + e] - v) < 14) : d[i] + d[i + 1] + d[i + 2] - from[i] - from[i + 1] - from[i + 2] > 150) m++;
      most = Math.max(most, m); await rest(60);
    }
    return most;
  }, { x: spot![0], y: spot![1], k, click });
  const without = await watch(false);
  expect(await watch(true), `without a click: ${without}`).toBeGreaterThanOrEqual(without + k.more);
});

for (const s of SCENES) for (const touch of [false, true]) test(`${s.name}: every habit shows its name, by ${touch ? "touch, in calm mode" : "mouse"}`, async ({ page }) => {
  if (touch) { await page.setViewportSize({ width: 390, height: 850 }); await page.emulateMedia({ reducedMotion: "reduce" }); }
  const names = ["Water", "Gym", "Reading"];
  await post(page, [{ c: "settings", id: "settings", kind: "merge", data: { scene: s.id } }, ...names.map((name, i) => ({ c: "habits", id: `n${i}`, kind: "set", data: { name, at: i, per: 7 } })), { c: "days", id: local(), kind: "merge", data: { habits: { n1: true } } }]);
  await page.goto("/today");
  await page.waitForTimeout(2500);
  const seen = await page.locator(".hero").evaluate(async (h, touch) => { // look all over the scene, as a hand would
    const b = h.getBoundingClientRect(), c = h.querySelector<HTMLCanvasElement>("canvas.meadow")!, found = new Set<string>(), frame = () => new Promise((f) => requestAnimationFrame(f)); let hand = true;
    for (let v = 0.3; v < 0.97; v += 0.045) for (let u = 0.02; u < 0.99; u += touch ? 0.045 : 0.02) {
      const at = { clientX: b.left + b.width * u, clientY: b.top + b.height * v, bubbles: true };
      if (touch) h.dispatchEvent(new MouseEvent("click", at)); else { h.dispatchEvent(new PointerEvent("pointermove", { ...at, pointerType: "mouse" })); await frame(); }
      if (c.dataset.tag) { found.add(c.dataset.tag); if (!touch) hand &&= h.style.cursor === "pointer"; }
    }
    return { found: [...found].sort(), hand };
  }, touch);
  expect(seen).toEqual({ found: [...names].sort(), hand: true });
  if (touch) await expect(page.locator(".hero canvas.meadow")).toHaveAttribute("data-tag", "", { timeout: 4000 }); // and it goes away again
});

for (const width of [1360, 390]) test(`cafe: a click wipes the mist off the glass, ${width} wide`, async ({ page }) => {
  await page.setViewportSize({ width, height: 850 });
  await post(page, [{ c: "settings", id: "settings", kind: "merge", data: { scene: "cafe" } }]);
  await page.goto("/today");
  await page.getByRole("button", { name: "Midday", exact: true }).click();
  await page.waitForTimeout(1600);
  const hero = page.locator(".hero"), b = (await hero.boundingBox())!, x = b.x + b.width * 0.34, y = b.y + b.height * 0.8;
  const pale = () => hero.evaluate((h, { x, y }) => { const c = h.querySelector("canvas")!, r = c.getBoundingClientRect(), z = c.width / r.width, d = c.getContext("2d")!.getImageData((x - r.left - 20) * z, (y - r.top - 12) * z, 40 * z, 24 * z).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] + d[i + 1] + d[i + 2]; return n / d.length; }, { x, y });
  const mean = async () => { let n = 0; for (let i = 0; i < 5; i++) { n += await pale(); await page.waitForTimeout(40); } return n / 5; };
  const before = await mean();
  await page.mouse.click(x, y);
  await page.waitForTimeout(100);
  expect(await mean()).toBeLessThan(before - 4);
});

for (const width of [1360, 390]) test(`night sky: whales and seals jump, and rain passes, ${width} wide`, async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0.02; }); // the shortest waits, always at the same place
  await page.setViewportSize({ width, height: 850 });
  await post(page, [{ c: "settings", id: "settings", kind: "merge", data: { scene: "sky" } }]);
  await page.goto("/today");
  await page.getByRole("button", { name: "Night", exact: true }).click();
  await page.waitForTimeout(1600); // until the light has settled
  const seen = await page.locator(".hero").evaluate(async (h) => { // dark shapes over the sea, and how grey the sky gets, for 34 seconds
    const c = h.querySelector("canvas")!, s = document.createElement("canvas"); s.width = 250; s.height = 95; const g = s.getContext("2d", { willReadFrequently: true })!, sea: number[] = [], sky: number[] = []; let base: Uint8ClampedArray | null = null;
    for (const end = performance.now() + 34_000; performance.now() < end; await new Promise((f) => setTimeout(f, 150))) {
      g.drawImage(c, 0, 0, 250, 95); const d = g.getImageData(0, 62, 250, 14).data; base ??= d; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - base[i]) + Math.abs(d[i + 1] - base[i + 1]) + Math.abs(d[i + 2] - base[i + 2]) > 70) n++; sea.push(n);
      const k = g.getImageData(60, 2, 120, 8).data; let m = 0; for (let i = 0; i < k.length; i += 4) m += k[i] + k[i + 1] + k[i + 2]; sky.push(m / (k.length / 4));
    }
    return { jump: Math.max(...sea), calm: [...sea].sort((a, b) => a - b)[Math.floor(sea.length / 2)], grey: Math.max(...sky) - Math.min(...sky) };
  });
  expect(seen.jump).toBeGreaterThan(seen.calm + 40);
  expect(seen.grey).toBeGreaterThan(20);
});

test("on a phone, nothing can push the scene sideways", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto("/today");
  const hero = page.locator(".hero");
  await hero.evaluate((h) => { h.scrollLeft = 200; h.querySelectorAll(".sky button").forEach((b) => b.scrollIntoView({ inline: "center" })); });
  expect(await hero.evaluate((h) => h.scrollLeft)).toBe(0);
});
