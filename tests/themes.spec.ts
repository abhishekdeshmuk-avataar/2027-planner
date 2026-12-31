import { expect, test, type Page } from "@playwright/test";
import { data, signUp } from "./helpers";
import { THEMES } from "../lib/theme-list";

let errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await signUp(page);
});
test.afterEach(() => expect(errors).toEqual([]));
const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme);
const running = (page: Page) => page.evaluate(() => document.getAnimations().length);

test("every theme can be picked, is saved, and follows you to every page and device", async ({ page, browser }) => {
  await page.goto("/settings");
  const looks = new Set<string>();
  for (const t of [...THEMES].reverse()) {
    const tile = page.getByRole("button", { name: new RegExp(`^${t.name}`) });
    await tile.click();
    await expect(tile).toHaveAttribute("aria-pressed", "true");
    expect(await theme(page)).toBe(t.id);
    expect(await page.locator('meta[name="theme-color"]').getAttribute("content")).toBe(t.bar);
    looks.add(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--plum")));
    await page.waitForTimeout(550);
  }
  expect(looks.size).toBe(THEMES.length);
  await page.getByRole("button", { name: /^Midnight/ }).click();
  await expect.poll(async () => (await data(page)).settings.settings.theme).toBe("midnight");
  // The server already sends the right colours, so there is no flash of the old ones
  expect(await (await page.request.get("/today")).text()).toContain('data-theme="midnight"');
  for (const p of ["today", "calendar", "goals", "journal", "library", "money", "vision", "year", "reset"]) {
    await page.goto(`/${p}`);
    await page.locator("section h1").waitFor();
    expect(await theme(page), p).toBe("midnight");
  }
  // A second device has no cookie yet and learns the theme from the account
  const cookies = (await page.context().cookies()).filter((c) => c.name !== "planner_theme"), other = await browser.newContext({ baseURL: new URL(page.url()).origin });
  await other.addCookies(cookies);
  const second = await other.newPage();
  await second.goto("/today");
  await expect.poll(() => theme(second)).toBe("midnight");
  await other.close();
});

test("a made-up theme name falls back to the first theme", async ({ page, context }) => {
  await context.addCookies([{ name: "planner_theme", value: "%22%3E%3Cscript%3E", url: page.url() }]);
  expect(await (await page.request.get("/today")).text()).toContain('data-theme="lavender"');
});

test("things move: tabs slide, rows arrive, dialogs leave", async ({ page }) => {
  const names = () => page.evaluate(() => document.getAnimations().map((a) => `${(a.effect as KeyframeEffect).target?.className ?? ""}|${(a.effect as KeyframeEffect).pseudoElement ?? ""}`));
  await page.waitForTimeout(900);
  await page.locator(".tabs").first().getByRole("button", { name: "Weekly" }).click();
  expect((await names()).some((n) => n.endsWith("::before"))).toBe(true);
  await page.getByLabel("New to-do").fill("Something new");
  await page.keyboard.press("Enter");
  await expect(page.locator(".todo")).toHaveCount(1);
  await page.getByRole("button", { name: "Quick add" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.waitForTimeout(400);
  expect(await page.locator("dialog").innerText()).toBe("");
});

test("nothing moves when the device asks for less movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const p of ["today", "goals", "money", "year"]) {
    await page.goto(`/${p}`);
    await page.locator("section h1").waitFor();
    expect(await running(page), p).toBe(0);
  }
  await page.goto("/settings");
  await page.getByRole("button", { name: /^Sage/ }).click();
  expect(await theme(page)).toBe("sage");
  await expect(page.locator("section h1")).toBeVisible();
});
