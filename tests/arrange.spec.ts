import { expect, test, type Page } from "@playwright/test";
import { data, post, saved, signUp } from "./helpers";
import { moved } from "../lib/arrange";

let errors: string[] = [];
test.beforeEach(async ({ page }) => { errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => m.type() === "error" && errors.push(m.text())); });
test.afterEach(() => expect(errors).toEqual([]));
const NAMES = ["Stretch", "Vitamins", "Skincare", "Call home", "Sketch"];
const fill = (page: Page) => post(page, NAMES.map((name, i) => ({ c: "habits", id: name.replace(" ", "-"), kind: "set", data: { name, at: i + 1, per: 7, kind: "check" } })));
const order = (page: Page) => page.locator(".hc").evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.id));
const tones = (page: Page) => page.locator(".hc").evaluateAll((l) => Object.fromEntries(l.map((e) => [(e as HTMLElement).dataset.id, (e as HTMLElement).style.getPropertyValue("--d")])));
const mid = async (page: Page, id: string) => { const b = (await page.locator(`.hc[data-id="${id}"]`).boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2]; };

test("drag a habit with the mouse: it moves, keeps its colour, is not ticked, and stays after a reload", async ({ page }) => {
  await signUp(page); await fill(page); await page.reload();
  await page.locator("#habits").scrollIntoViewIfNeeded();
  const colours = await tones(page), [x, y] = await mid(page, "Sketch"), [X, Y] = await mid(page, "Vitamins");
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(X, Y, { steps: 10 });
  await expect(page.locator(".hc.held")).toHaveCount(1);
  await page.mouse.up();
  const want = ["Stretch", "Sketch", "Vitamins", "Skincare", "Call-home"];
  expect(await order(page)).toEqual(want);
  await expect(page.locator(".hc.held")).toHaveCount(0);
  expect(await tones(page)).toEqual(colours);
  await expect(page.getByRole("checkbox", { name: /^Sketch/ })).toHaveAttribute("aria-checked", "false");
  await page.waitForTimeout(300);
  await page.getByRole("checkbox", { name: /^Sketch/ }).click(); // and a plain click still works
  await expect(page.getByRole("checkbox", { name: /^Sketch/ })).toHaveAttribute("aria-checked", "true");
  await saved(page); await page.reload();
  await expect.poll(() => order(page)).toEqual(want); // the cards are drawn a moment after the page
  // a new habit goes last
  await page.getByRole("button", { name: "Add a habit" }).click();
  await page.getByLabel("Habit", { exact: true }).fill("Tidy up");
  await page.locator("dialog").getByRole("button", { name: "Save" }).click();
  await expect(page.locator(".hc").last()).toContainText("Tidy up");
});

test("Escape puts a dragged habit back", async ({ page }) => {
  await signUp(page); await fill(page); await page.reload();
  await page.locator("#habits").scrollIntoViewIfNeeded();
  const [x, y] = await mid(page, "Stretch"), [X, Y] = await mid(page, "Skincare");
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(X, Y, { steps: 8 });
  await page.keyboard.press("Escape"); await page.mouse.up();
  expect((await order(page))[0]).toBe("Stretch");
  expect(await page.locator(".hc").evaluateAll((l) => l.every((e) => !(e as HTMLElement).style.translate))).toBe(true);
});

test("on a phone: hold and drag moves a habit, a swipe still scrolls", async ({ browser }) => {
  const c = await browser.newContext({ baseURL: "http://localhost:3199", viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true }), page = await c.newPage();
  await signUp(page); await fill(page); await page.reload();
  await page.locator(".hc").first().waitFor();
  const top = () => page.evaluate(() => scrollY), cdp = await c.newCDPSession(page);
  await page.evaluate(() => scrollTo({ top: document.querySelector("#habits")!.getBoundingClientRect().top + scrollY - 120, behavior: "instant" }));
  const touch = (type: string, x = 0, y = 0) => cdp.send("Input.dispatchTouchEvent", { type: type as any, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const drag = async (from: number[], to: number[], hold: number) => { await touch("touchStart", from[0], from[1]); await page.waitForTimeout(hold); for (let i = 1; i <= 10; i++) { await touch("touchMove", from[0] + ((to[0] - from[0]) * i) / 10, from[1] + ((to[1] - from[1]) * i) / 10); await page.waitForTimeout(16); } await touch("touchEnd"); await page.waitForTimeout(400); };
  const before = await top();
  await drag(await mid(page, "Skincare"), await mid(page, "Stretch"), 450);
  expect(await order(page)).toEqual(["Skincare", "Stretch", "Vitamins", "Call-home", "Sketch"]);
  expect(await top()).toBe(before);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  const [x, y] = await mid(page, "Vitamins");
  await drag([x, y], [x, y - 160], 0);
  expect(await top()).toBeGreaterThan(before + 60);
  expect((await order(page))[0]).toBe("Skincare");
});

test("the keyboard does the same: Alt and an arrow moves a habit and keeps the focus", async ({ page }) => {
  await signUp(page); await fill(page); await page.reload();
  await expect(page.getByRole("button", { name: "Reorder habits" })).toHaveCount(0);
  const it = page.getByRole("checkbox", { name: /^Sketch/ });
  await it.press("Alt+ArrowLeft"); await expect(it).toBeFocused();
  await it.press("Alt+ArrowUp"); await expect(it).toBeFocused();
  expect(await order(page)).toEqual(["Stretch", "Vitamins", "Sketch", "Skincare", "Call-home"]);
  await page.getByRole("checkbox", { name: /^Stretch/ }).press("Alt+ArrowLeft"); // already first
  expect((await order(page))[0]).toBe("Stretch");
});

test("choose another animal: it is remembered, and every one can be petted", async ({ page }) => {
  await signUp(page);
  await expect(page.locator("#dog")).toHaveAttribute("data-pet", "dog");
  await page.goto("/settings");
  const pets = page.getByRole("group", { name: "Your pet" });
  await expect(pets.getByRole("button")).toHaveCount(7);
  const seen = new Set<string>();
  for (const name of ["Cat", "Cow", "Goat", "Rabbit", "Panda", "Pig"]) {
    await pets.getByRole("button", { name }).click();
    await expect(pets.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#dog")).toHaveAttribute("data-pet", name.toLowerCase());
    seen.add(await page.locator("#dog .dogart").innerHTML());
  }
  expect(seen.size).toBe(6);
  await saved(page);
  expect((await data(page)).settings.settings.pet).toBe("pig");
  await page.goto("/today");
  await expect(page.locator("#dog")).toHaveAttribute("data-pet", "pig");
  await page.locator("#dog").click({ force: true });
  await page.getByRole("button", { name: "Pet the pig" }).click();
  await expect(page.locator("#dog")).toHaveClass(/pleased/);
});

test("the pet reaches both edges of the window, under the menu too, and its words stay on the screen", async ({ page }) => {
  const noon = new Date(); noon.setHours(12, 0); await page.clock.setSystemTime(noon); // at night it sleeps
  test.setTimeout(120_000); await page.setViewportSize({ width: 1000, height: 850 });
  await page.addInitScript(() => { const n = Math.random; Math.random = () => ((window as any).ends ? (Math.floor(performance.now() / 6000) % 2 ? 0.999 : 0) : n()); }); // walk from end to end; by the clock, as the scene asks for numbers too
  await signUp(page);
  await page.evaluate(() => { (window as any).ends = true; });
  let low = 9999, high = 0;
  const end = Date.now() + 80_000;
  while (Date.now() < end && !(low < 12 && high > 988)) {
    const [a, b] = await page.locator("#dog").evaluate((e) => [".dogart", ".bub"].map((q) => { const r = e.querySelector(q)!.getBoundingClientRect(); return [r.left, r.right]; }));
    expect(b[0]).toBeGreaterThanOrEqual(0); expect(b[1]).toBeLessThanOrEqual(1000);
    low = Math.min(low, a[0]); high = Math.max(high, a[1]);
    await page.waitForTimeout(120);
  }
  expect(low).toBeLessThan(12); expect(high).toBeGreaterThan(988);
});

test("moving one thing in a list", () => {
  expect(moved(["a", "b", "c"], "c", 0)).toEqual(["c", "a", "b"]);
  expect(moved(["a", "b", "c"], "a", 9)).toEqual(["b", "c", "a"]);
  expect(moved(["a", "b", "c"], "b", -3)).toEqual(["b", "a", "c"]);
});
