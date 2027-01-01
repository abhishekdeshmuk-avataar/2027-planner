import { expect, test, type Page } from "@playwright/test";
import { data, local, post, saved, signUp } from "./helpers";
import { guests, KINDS } from "../lib/scenes/guests";

let errors: string[] = [];
test.beforeEach(async ({ page }) => { errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => m.type() === "error" && errors.push(m.text())); });
test.afterEach(() => expect(errors).toEqual([]));
const dog = (page: Page) => page.locator("#dog"), hello = (page: Page) => page.locator(".hello").evaluate((e) => +getComputedStyle(e).opacity);

test("the dog: petting it, the ball it brings back, and no accidental popup", async ({ page }) => {
  await signUp(page);
  const b = (await page.locator("#dog .dogart").boundingBox())!;
  await page.mouse.move(b.x + 10, b.y + 25);
  for (let i = 0; i < 6; i++) { const q = (await page.locator("#dog .dogart").boundingBox())!; await page.mouse.move(q.x + 8, q.y + 25, { steps: 4 }); await page.mouse.move(q.x + q.width - 8, q.y + 25, { steps: 4 }); }
  await expect(dog(page)).toHaveClass(/pleased/);
  expect(await page.locator(".heart").count()).toBeGreaterThan(0);
  await page.mouse.move(5, 5);
  await expect(dog(page)).not.toHaveClass(/pleased/, { timeout: 6000 });
  await dog(page).click({ force: true });
  await page.getByRole("button", { name: "Throw a ball" }).click();
  await expect(page.locator("#ball")).toBeVisible();
  await expect(dog(page)).toHaveAttribute("data-pose", "run", { timeout: 4000 });
  await expect(dog(page)).toHaveAttribute("data-ball", "1", { timeout: 12_000 });
  await expect(dog(page)).not.toHaveAttribute("data-ball", "1", { timeout: 15_000 });
  await expect(dog(page)).toHaveClass(/pleased/);
  await expect(page.locator("#ball")).toBeHidden({ timeout: 6000 });
  await expect(dog(page)).toHaveAttribute("data-pose", "walk", { timeout: 15_000 }); // and life goes on
});

test("on a phone, holding the dog pets it and does not open the popup", async ({ browser }) => {
  const c = await browser.newContext({ baseURL: "http://localhost:3199", viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true }), page = await c.newPage();
  await signUp(page);
  const cdp = await c.newCDPSession(page), b = (await page.locator("#dog .dogart").boundingBox())!, at = [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at }); await page.waitForTimeout(700); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(dog(page)).toHaveClass(/pleased/);
  await page.waitForTimeout(400);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.waitForTimeout(2500);
  await dog(page).tap({ force: true });
  await expect(page.getByRole("heading", { name: "Reminders" })).toBeVisible();
});

test("the last habit of the day makes the dog celebrate, an earlier one does not", async ({ page }) => {
  await signUp(page);
  await post(page, ["Stretch", "Vitamins"].map((name, i) => ({ c: "habits", id: `h${i}`, kind: "set", data: { name, at: i, per: 7, kind: "check" } })));
  await page.reload();
  await page.getByRole("checkbox", { name: /^Stretch/ }).click();
  await page.waitForTimeout(600);
  await expect(dog(page)).not.toContainText("All habits done!");
  await page.getByRole("checkbox", { name: /^Vitamins/ }).click();
  await expect(dog(page)).toContainText("All habits done!");
  await expect(dog(page)).not.toContainText("All habits done!", { timeout: 9000 });
  await page.reload();
  await page.waitForTimeout(1200);
  await expect(dog(page)).not.toContainText("All habits done!"); // only once
});

test("sounds are off at first, play when switched on, are remembered, and stop elsewhere", async ({ page }) => {
  await page.addInitScript(() => { // listens in just before the speakers
    const w = window as any, join = AudioNode.prototype.connect as any; w.made = 0;
    const Real = AudioContext; w.AudioContext = class extends Real { constructor(o: any) { super(o); w.made++; w.ctx = this; } };
    AudioNode.prototype.connect = function (this: AudioNode, to: any, ...r: any[]) { if (to instanceof AudioDestinationNode && this.context === w.ctx) { w.ear = this.context.createAnalyser(); w.ear.fftSize = 32768; join.call(this, w.ear); } return join.call(this, to, ...r); } as any;
    w.level = () => { if (!w.ear || w.ctx.state !== "running") return [0, 0]; const d = new Float32Array(32768); w.ear.getFloatTimeDomainData(d); let s = 0, p = 0; for (const v of d) { s += v * v; p = Math.max(p, Math.abs(v)); } return [Math.sqrt(s / d.length), p]; };
  });
  await signUp(page);
  const button = page.getByRole("button", { name: "Scene sounds" }), level = () => page.evaluate(() => (window as any).level() as [number, number]);
  await page.mouse.click(400, 300);
  expect(await page.evaluate(() => (window as any).made)).toBe(0);
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => (await level())[0], { timeout: 8000 }).toBeGreaterThan(0.002);
  expect((await level())[1]).toBeLessThan(1);
  await saved(page);
  expect((await data(page)).settings.settings.sound).toBe(true);
  await page.getByRole("link", { name: "Goals" }).first().click();
  await expect.poll(async () => (await level())[0], { timeout: 8000 }).toBeLessThan(0.0002);
  await page.getByRole("link", { name: "Today" }).first().click();
  await expect.poll(async () => (await level())[0], { timeout: 8000 }).toBeGreaterThan(0.002);
  await button.click();
  await expect.poll(async () => (await level())[0], { timeout: 8000 }).toBeLessThan(0.0002);
  await page.goto("/settings");
  await page.getByLabel(/Play the sounds/).check();
  await page.getByLabel("Volume").fill("20");
  await expect.poll(async () => (await data(page)).settings.settings.loud).toBe(20);
});

for (const width of [1360, 390]) test(`the scene fills the screen, ${width} wide: everything steps aside when you are still, and comes back`, async ({ page }) => {
  await page.setViewportSize({ width, height: 850 });
  await signUp(page);
  await post(page, [{ c: "habits", id: "h", kind: "set", data: { name: "Stretch", at: 1, per: 7 } }]);
  await page.reload();
  await page.mouse.move(200, 500);
  expect(await hello(page)).toBe(1);
  await expect.poll(() => hello(page), { timeout: 9000 }).toBe(0);
  await expect(page.getByRole("button", { name: "Full screen" })).toBeVisible();
  await page.mouse.wheel(0, 40);
  await expect.poll(() => hello(page)).toBe(1);
  await page.getByRole("button", { name: "Full screen" }).click();
  const hero = page.locator(".hero");
  await expect.poll(async () => { const b = (await hero.boundingBox())!; return [b.x, b.y, b.width].map(Math.round); }).toEqual([0, 0, await page.evaluate(() => innerWidth)]);
  // nothing of the page shows through, or can be clicked
  expect(await page.evaluate(() => { const bad: string[] = []; for (let x = 8; x < innerWidth; x += 24) for (let y = 8; y < innerHeight; y += 24) { const e = document.elementFromPoint(x, y); if (e && !e.closest(".hero,#dog,#toast")) bad.push(e.tagName + "." + e.className); } return [...new Set(bad)]; })).toEqual([]);
  await page.mouse.move(width / 2, 600);
  await expect.poll(() => page.locator(".pills").evaluate((e) => +getComputedStyle(e).opacity), { timeout: 9000 }).toBe(0);
  await page.mouse.move(width / 2 + 20, 610);
  await expect.poll(() => page.locator(".pills").evaluate((e) => +getComputedStyle(e).opacity)).toBe(1);
  await page.keyboard.press("Escape");
  await page.evaluate(() => document.fullscreenElement && document.exitFullscreen()); // a real Escape is handled by the browser itself
  await expect(page.getByRole("button", { name: "Full screen" })).toBeVisible();
  await expect(page.locator("html")).not.toHaveClass(/full/);
  expect((await hero.boundingBox())!.height).toBeLessThan(500);
});

test("the menu hides, stays hidden, and comes back; the scene button shows its word only as a tip", async ({ page }) => {
  await signUp(page);
  const wide = async () => (await page.locator("main").boundingBox())!.width, before = await wide();
  await page.getByRole("button", { name: "Hide the menu" }).click();
  await expect(page.locator("nav")).toBeHidden();
  expect(await wide()).toBeGreaterThan(before + 150);
  await saved(page).catch(() => {}); // its text lives in the menu
  await expect.poll(async () => (await data(page)).settings.settings.bare).toBe(true);
  await page.reload();
  await expect(page.locator("nav")).toBeHidden();
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(page.locator("nav")).toBeVisible(); // a phone always keeps its bar
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.getByRole("button", { name: "Show the menu" }).click();
  await expect(page.locator("nav")).toBeVisible();
  expect(await page.locator("nav").evaluate((n) => getComputedStyle(n).scrollbarWidth)).toBe("none");
  const b = page.getByRole("button", { name: /^Change the view/ });
  expect((await b.innerText()).trim()).toBe("");
  await b.hover();
  expect(await b.evaluate((e) => getComputedStyle(e, "::after").content)).toBe('"Scene"');
  await expect(page.getByRole("button", { name: /name and word/ })).toHaveCount(0);
});

test("every kind of fish visits the reef, a few at a time, and leaves again", () => {
  (globalThis as any).Path2D ??= class { constructor() { return new Proxy(this, { get: () => () => {} }); } };
  const g = new Proxy({}, { get: (_, k) => (k === "createLinearGradient" ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  const c: any = { g, t: 0, dt: 0.05, still: false, L: 0, R: 1000, w: 1000, T: 0, low: 150, wide: true }, v = guests(), met = new Set<string>();
  let most = 0, fewest = 9;
  for (; c.t < 900; c.t += c.dt) { v.draw(c, 0); const l = v.list(); l.forEach((k) => met.add(k)); most = Math.max(most, l.length); if (c.t > 60) fewest = Math.min(fewest, l.length); if (Math.random() < 0.002) v.scare(500, 260); }
  expect([...met].sort()).toEqual(Object.keys(KINDS).sort());
  expect(most).toBe(3); expect(fewest).toBeLessThan(3);
  expect(local()).toMatch(/^\d{4}/);
});
