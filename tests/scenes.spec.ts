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
  for (const scene of ["koi", "peaks"]) {
    await post(page, [{ c: "settings", id: "settings", kind: "merge", data: { scene } }, { c: "habits", id: "v1", kind: "set", data: { name: "Vitamins", at: 0, per: 7 } }, { c: "days", id: local(), kind: "set", data: {} }]);
    await page.emulateMedia({ reducedMotion: "reduce" }); // a still picture, so only the habit can change it
    await page.goto("/today");
    await page.getByRole("button", { name: "Midday", exact: true }).click();
    await page.waitForTimeout(500);
    const pic = () => page.locator(".hero canvas").evaluate((el) => { const s = document.createElement("canvas"); s.width = 200; s.height = 80; const g = s.getContext("2d")!; g.drawImage(el as HTMLCanvasElement, 0, 0, 200, 80); return [...g.getImageData(0, 0, 200, 80).data]; });
    const a = await pic();
    await page.getByRole("checkbox", { name: /Vitamins/ }).first().click();
    await expect.poll(async () => { const b = await pic(); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n; }, scene).toBeGreaterThan(scene === "koi" ? 40 : 120);
  }
});

test("every scene card is the same size", async ({ page }) => {
  const same = async (where: string) => { await expect(page.locator(`${where} .vtile`)).toHaveCount(SCENES.length); const w = await page.locator(`${where} .vtile`).evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().width))); expect(w).toHaveLength(SCENES.length); expect(Math.max(...w) - Math.min(...w)).toBeLessThan(2); };
  await page.goto("/today");
  await page.getByRole("button", { name: /^Change the view/ }).click();
  await same("#views");
  await page.goto("/settings");
  await same(".card");
});
