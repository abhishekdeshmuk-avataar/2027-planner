import { expect, test, type Page } from "@playwright/test";
import { data, local, post, saved, signUp } from "./helpers";
import { nextDate } from "../lib/reminders";

let errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
});
test.afterEach(() => expect(errors).toEqual([]));
const dog = (page: Page) => page.locator("#dog");
const plus = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return local(d); };
const reminder = (text: string, d: object) => ({ c: "reminders", id: text.replace(" ", "-"), kind: "set", data: { text, date: local(), time: "", repeat: "none", done: false, at: 1, ...d } });
const open = async (page: Page) => { await dog(page).click(); await expect(page.getByRole("heading", { name: "Reminders" })).toBeVisible(); };
const row = (page: Page, text: string) => page.getByRole("dialog").locator("li", { hasText: text });

test("click the dog: add, edit, finish and delete a reminder, all saved", async ({ page }) => {
  await signUp(page);
  await expect(dog(page)).toContainText("Need a reminder?");
  await open(page);
  await page.getByLabel("Remind me to").fill("Call the bank");
  await page.getByLabel("Day", { exact: true }).fill(plus(3));
  await page.getByLabel("Time (optional)").fill("10:30");
  await page.getByRole("button", { name: "Remind me", exact: true }).click();
  await expect(row(page, "Call the bank")).toContainText("10:30 am");
  await page.getByRole("button", { name: "Edit Call the bank" }).click();
  await page.getByLabel("Remind me to").fill("Call the insurance");
  await page.getByLabel("Day", { exact: true }).fill(plus(1));
  await page.getByRole("button", { name: "Save" }).click();
  await expect(row(page, "Call the insurance")).toContainText("Tomorrow, 10:30 am");
  await saved(page);
  expect(Object.values((await data(page)).reminders)).toMatchObject([{ text: "Call the insurance", date: plus(1), time: "10:30", done: false }]);
  await page.reload();
  await open(page);
  await row(page, "Call the insurance").getByRole("checkbox").click();
  await page.getByText("Done (1)").click();
  await expect(row(page, "Call the insurance").getByRole("checkbox")).toHaveAttribute("aria-checked", "true");
  await page.getByRole("button", { name: "Delete Call the insurance" }).click();
  await expect(row(page, "Call the insurance")).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await page.getByText("Done (1)").click();
  await page.getByRole("button", { name: "Delete Call the insurance" }).click();
  await expect.poll(async () => Object.keys((await data(page)).reminders ?? {}).length).toBe(0);
});

test("the dog says what is due; an hour more, or done, quiets it; repeats move on", async ({ page }) => {
  await signUp(page);
  await post(page, [reminder("Pay rent", { repeat: "daily" }), reminder("Next week", { date: plus(7) })]);
  await page.reload();
  await expect(dog(page)).toContainText("Pay rent");
  await expect(dog(page)).toHaveClass(/\bdue\b/);
  await open(page);
  await page.getByRole("button", { name: "Ask again in an hour: Pay rent" }).click();
  await expect(dog(page)).toContainText("Nothing right now");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(dog(page)).toContainText("Pay rent");
  await row(page, "Pay rent").getByRole("checkbox").click();
  await expect(row(page, "Pay rent")).toContainText("Tomorrow, every day");
  await expect.poll(async () => (await data(page)).reminders["Pay-rent"].date).toBe(plus(1));
});

test("a reminder comes due while the page is open", async ({ page }) => {
  await page.clock.install({ time: new Date(`${local()}T09:58:00`) });
  await signUp(page);
  await post(page, [reminder("Stretch", { time: "10:00" })]);
  await page.reload();
  await expect(dog(page)).toContainText("In 2 min: Stretch");
  await expect(dog(page)).not.toHaveClass(/\bdue\b/);
  await page.clock.runFor(150_000);
  await expect(dog(page)).toHaveClass(/\bdue\b/);
});

for (const width of [1360, 390]) test(`the dog walks, stays on screen and above the bar, and walks on after a click, ${width} wide`, async ({ page }) => {
  await page.clock.setSystemTime(new Date(`${local()}T12:00:00`)); // at night it would sleep
  await page.setViewportSize({ width, height: 800 });
  await signUp(page);
  const look = async (n: number) => {
    const xs = new Set<number>();
    for (let i = 0; i < n; i++) {
      const b = (await dog(page).boundingBox())!;
      xs.add(Math.round(b.x));
      for (const part of [".bub", ".dogart"]) { const q = (await dog(page).locator(part).boundingBox())!; expect(q.x, part).toBeGreaterThanOrEqual(0); expect(q.x + q.width, part).toBeLessThanOrEqual(width); }
      if (width < 800) expect(b.y + b.height).toBeLessThanOrEqual((await page.locator("nav").boundingBox())!.y + 2);
      await page.waitForTimeout(250);
    }
    return xs.size;
  };
  expect(await look(48)).toBeGreaterThan(5);
  await open(page);
  await page.keyboard.press("Escape");
  await page.mouse.move(5, 5);
  expect(await look(56)).toBeGreaterThan(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("let the dog rest: it lies still, is remembered, and still opens", async ({ page }) => {
  await signUp(page);
  await open(page);
  await page.getByRole("button", { name: "Let the dog rest" }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await saved(page);
  await page.reload();
  await expect(dog(page)).toHaveAttribute("data-pose", "nap");
  const x = (await dog(page).boundingBox())!.x;
  await page.waitForTimeout(4000);
  expect((await dog(page).boundingBox())!.x).toBe(x);
  await open(page);
  await page.getByRole("button", { name: "Let the dog walk" }).click();
  await expect(dog(page)).not.toHaveAttribute("data-pose", "nap");
});

test("with less movement asked for, the dog stands still and opens from the keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signUp(page);
  const x = (await dog(page).boundingBox())!.x;
  await page.waitForTimeout(4000);
  expect((await dog(page).boundingBox())!.x).toBe(x);
  await dog(page).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Remind me to")).toBeFocused();
});

test("the next day of a repeating reminder", () => {
  const next = (date: string, repeat: string, today: string, more = {}) => nextDate({ date, repeat, time: "", ...more }, today, 600);
  expect(next("2027-01-01", "daily", "2027-01-01")).toBe("2027-01-02");
  expect(next("2027-01-01", "daily", "2027-01-10")).toBe("2027-01-11");
  expect(next("2027-01-01", "daily", "2027-01-10", { time: "18:00" })).toBe("2027-01-10"); // tonight's has not come yet
  expect(next("2027-01-01", "weekdays", "2027-01-01")).toBe("2027-01-04"); // Friday to Monday
  expect(next("2027-01-06", "weekly", "2027-01-20")).toBe("2027-01-27");
  expect(next("2027-01-31", "monthly", "2027-01-31")).toBe("2027-02-28");
  expect(next("2027-02-28", "monthly", "2027-02-28", { start: "2027-01-31" })).toBe("2027-03-31");
  expect(next("2026-12-31", "monthly", "2027-03-05", { start: "2026-12-31" })).toBe("2027-03-31");
});
