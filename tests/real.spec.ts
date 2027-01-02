import { expect, test, type Page } from "@playwright/test";
import { data as stored, local, post, signUp } from "./helpers";

const set = (c: string, id: string, data: object) => ({ c, id, kind: "set", data }) as any;
const ago = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return local(d); };
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

for (const w of [1360, 390]) {
  test(`a clicked book opens, and can be used at once, ${w} wide`, async ({ page }) => {
    await signUp(page); await page.setViewportSize({ width: w, height: 850 });
    await post(page, [set("books", "a", { title: "Big Trust", author: "S Z", status: "reading", pages: 300, page: 120, color: "#2f6096", at: 1 })]);
    await page.goto("/library"); await page.getByRole("button", { name: /Big Trust, page/ }).click();
    await expect(page.locator(".obook")).toHaveAttribute("data-opening", "");
    await expect(page.locator(".obook[data-opening]")).toHaveCount(0);
    await expect(page.locator(".ocover")).toBeHidden();
    await page.getByRole("button", { name: "Add 5 pages" }).click();
    await expect.poll(async () => (await stored(page)).books.a.page).toBe(125);
    // the page with the buttons is really on top, not behind the cover
    expect(await page.locator(".oright h2").evaluate((e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + 8, r.top + 12)); })).toBe(true);
  });
  test(`the journal page turns, both ways, ${w} wide`, async ({ page }) => {
    await signUp(page); await page.setViewportSize({ width: w, height: 850 });
    await post(page, [set("days", ago(-1), { journal: "Older words" }), set("days", ago(0), { journal: "Newer words" })]);
    await page.goto("/journal"); await expect(page.locator("#entry")).toHaveValue("Newer words");
    for (const [name, text] of [["Previous day", "Older words"], ["Next day", "Newer words"]]) {
      await page.getByRole("button", { name }).click();
      await expect(page.locator(".turning")).toHaveCount(1);
      await expect(page.locator("#entry")).toHaveValue(text);
      expect(await fits(page)).toBe(true);
      await expect(page.locator(".turning")).toHaveCount(0);
    }
    for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Previous day" }).click(); // in a hurry
    await expect(page.locator(".turning")).toHaveCount(0);
    await expect(page.locator("#entry")).toHaveCount(1);
  });
  test(`a habit is crossed off and back on any past day, ${w} wide`, async ({ page }) => {
    await signUp(page); await page.setViewportSize({ width: w, height: 850 });
    await post(page, [set("habits", "h0", { name: "Gym", at: 1, per: 7 }), set("habits", "h1", { name: "Water", at: 2, per: 7 })]);
    await page.goto("/today"); const cal = page.locator(".tally"), today = cal.locator("button.now");
    await cal.getByRole("button", { name: "Water" }).click();
    await today.click(); await expect(today).toHaveAttribute("aria-checked", "true");
    await expect.poll(async () => (await stored(page)).days?.[ago(0)]?.habits?.h1).toBe(true);
    await cal.getByRole("button", { name: "Month before" }).click();
    const first = cal.getByRole("checkbox").first(); await first.click(); await expect(first).toHaveAttribute("aria-checked", "true");
    const d = new Date(), k = local(new Date(d.getFullYear(), d.getMonth() - 1, 1));
    await expect.poll(async () => (await stored(page)).days?.[k]?.habits?.h1).toBe(true);
    await first.click(); await expect.poll(async () => (await stored(page)).days?.[k]?.habits?.h1).toBe(false);
    await cal.getByRole("button", { name: "Month after" }).click(); await cal.getByRole("button", { name: "Month after" }).click();
    await expect(cal.getByRole("checkbox").first()).toBeDisabled();
    expect(await fits(page)).toBe(true);
  });
  test(`an expense prints a receipt that tears off, ${w} wide`, async ({ page }) => {
    await signUp(page); await page.setViewportSize({ width: w, height: 850 });
    await page.goto("/money"); await page.getByLabel("Amount in ₹").fill("349"); await page.locator(".cats").getByRole("button", { name: "Food", exact: true }).click();
    await page.locator(".logger").getByRole("button", { name: /^Add / }).click();
    const slip = page.locator(".slip"); await expect(slip).toContainText("₹349"); await expect(slip).toContainText("Food");
    await expect(slip).toBeInViewport(); expect(await fits(page)).toBe(true);
    await expect(slip).toHaveCount(0, { timeout: 9000 });
    await expect(page.locator(".log .tot")).toContainText("₹349");
  });
  test(`goal notes keep inside the page, ${w} wide`, async ({ page }) => {
    await signUp(page); await page.setViewportSize({ width: w, height: 850 });
    await post(page, ["Career", "YouTube", "Health", "Money"].map((cat, i) => set("goals", `g${i}`, { title: `Goal ${i}`, cat, progress: 20, at: i })));
    await page.goto("/goals"); await expect(page.locator(".npaper")).toHaveCount(4); await expect(page.locator(".ncurl")).toHaveCount(4);
    expect(await fits(page)).toBe(true);
  });
}
test("letters appear, get rubbed out, and the text is always right", async ({ page }) => {
  await signUp(page); await page.goto("/journal"); const e = page.locator("#entry"); await e.click({ position: { x: 90, y: 12 } });
  await page.evaluate(() => { const w = window as any; w.seen = { ink: 0, ghost: 0, crumb: 0 }; new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => { const c = (n as HTMLElement).className; if (typeof c === "string" && c.startsWith("wet")) w.seen[c.includes("ghost") ? "ghost" : c.includes("crumb") ? "crumb" : "ink"]++; }))).observe(document.querySelector(".jot")!, { childList: true }); });
  await page.keyboard.type("Quick words typed in a hurry", { delay: 15 }); await expect(e).toHaveValue("Quick words typed in a hurry");
  for (let i = 0; i < 6; i++) await page.keyboard.press("Backspace");
  await expect(page.locator(".scribe")).toHaveClass(/rubbing/); await expect(e).toHaveValue("Quick words typed in a");
  const seen = await page.evaluate(() => (window as any).seen); expect(seen.ink).toBeGreaterThan(15); expect(seen.ghost).toBeGreaterThan(4); expect(seen.crumb).toBeGreaterThan(5);
  await page.keyboard.type(" day"); await expect(page.locator(".scribe")).not.toHaveClass(/rubbing/);
  await expect(page.locator(".wet")).toHaveCount(0); // nothing is left lying on the page
  await expect.poll(async () => (await stored(page)).days?.[ago(0)]?.journal).toBe("Quick words typed in a day");
});
test("the pencil is silent until you switch its sound on, and it remembers", async ({ page }) => {
  await page.addInitScript(() => { const w = window as any, P = AudioBufferSourceNode.prototype, s = P.start; w.played = 0; P.start = function (...a: any) { w.played++; return s.apply(this, a); }; });
  const played = () => page.evaluate(() => (window as any).played);
  await signUp(page); await page.goto("/journal"); const b = page.getByRole("button", { name: "Pencil sound" }); await expect(b).toHaveAttribute("aria-pressed", "false");
  await page.locator("#entry").click(); await page.keyboard.type("quiet"); expect(await played()).toBe(0);
  await b.click(); await expect(b).toHaveAttribute("aria-pressed", "true");
  await page.locator("#entry").click(); await page.keyboard.type("loud"); expect(await played()).toBeGreaterThanOrEqual(4);
  await expect.poll(async () => (await stored(page)).settings?.settings?.scratch).toBe(true);
  await page.reload(); await expect(b).toHaveAttribute("aria-pressed", "true");
});
test("with less movement asked for, nothing turns, prints or opens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await signUp(page);
  await post(page, [set("books", "a", { title: "Big Trust", author: "S Z", status: "reading", pages: 300, page: 120, color: "#2f6096", at: 1 })]);
  await page.goto("/library"); await page.getByRole("button", { name: /Big Trust, page/ }).click(); await expect(page.locator(".oright h2")).toBeVisible(); await expect(page.locator(".obook[data-opening]")).toHaveCount(0);
  await page.goto("/journal"); await page.locator("#entry").click(); await page.keyboard.type("calm"); await expect(page.locator(".wet")).toHaveCount(0);
  await page.getByRole("button", { name: "Previous day" }).click(); await expect(page.locator(".turning")).toHaveCount(0);
});
