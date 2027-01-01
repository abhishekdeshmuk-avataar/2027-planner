import { expect, test, type Page } from "@playwright/test";
import { account, data, local, post, saved, signUp } from "./helpers";
import { answer, glance } from "../lib/dog";
import { about } from "../lib/pet-mind";
import { S } from "../lib/store";

let errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
});
test.afterEach(() => expect(errors).toEqual([]));

const pet = (page: Page) => page.locator("#dog");
const at = (time: string, day = local()) => new Date(`${day}T${time}:00`);
const ago = (n: number, from = new Date()) => { const d = new Date(from); d.setDate(d.getDate() - n); return local(d); };
const say = (page: Page, what: string) => page.evaluate((w) => { dispatchEvent(new CustomEvent("dog", { detail: w })); }, what);
const settings = (d: object) => ({ c: "settings", id: "settings", kind: "merge", data: d });
const habit = (name: string, n = 1) => ({ c: "habits", id: name.toLowerCase(), kind: "set", data: { name, at: n, per: 7 } });
const due = (text: string, d: object = {}) => ({ c: "reminders", id: text.replace(/\W/g, "-"), kind: "set", data: { text, date: local(), time: "", repeat: "none", done: false, at: 1, ...d } });
const streak = (id: string, days: number, skip = 0) => Array.from({ length: days }, (_, i) => ({ c: "days", id: ago(i + skip), kind: "merge", data: { habits: { [id]: true } } }));
/** A new planner at midday (or when you say) with these things in it. */
async function planner(page: Page, ops: object[] = [], time = "12:00", day = local()) {
  await page.clock.setSystemTime(at(time, day));
  await signUp(page);
  if (ops.length) { await post(page, ops); await page.reload(); }
  await expect(pet(page)).toBeVisible();
}
/** Chance always falls the same way, so the pet does what it may do. */
const sure = (page: Page) => page.addInitScript(() => { Math.random = () => 0.01; });
const x = async (page: Page) => { const b = (await pet(page).locator(".dogart").boundingBox())!; return b.x + b.width / 2; };

test("it knows what to do for each thing you do, and what to carry for each reminder", () => {
  const names = ["Drink water", "Gym", "Meditation", "Read", "Journal", "Sleep by 11", "Sketch"];
  names.forEach((name, i) => S.habits.set(name, { id: name, name, at: i, per: 7 }));
  const was = { ...glance(), all: 7, done: [] as string[] };
  const does = (name: string) => answer(was, { ...was, done: [name] });
  expect(does("Gym")).toBe("lift"); expect(does("Meditation")).toBe("breathe"); expect(does("Read")).toBe("read");
  expect(does("Journal")).toBe("write"); expect(does("Sketch")).toBe("spin");
  expect(answer(was, { ...was, water: was.water + 1 })).toBe("drink");
  expect(answer(was, { ...was, income: was.income + 5 })).toBe("coin");
  expect(answer({ ...was, done: names.slice(1) }, { ...was, done: names })).toBe("party");
  expect(answer({ ...was, done: names }, was)).toBeNull(); // taking something back
  expect(answer({ ...was, day: "2020-01-01" }, { ...was, done: ["Gym"] })).toBeNull(); // a new day
  for (const [text, thing] of [["Call mum", "phone"], ["Buy milk", "bag"], ["Asha's birthday", "cake"], ["Take vitamin D", "pill"], ["Pay rent", "pay"], ["Flight to Goa", "plane"], ["Dentist", "doctor"], ["Record the video", "camera"], ["Gym bag", "weight"], ["Drink water", "drop"], ["Do the laundry", "broom"], ["Read ten pages", "book"], ["Something else", "letter"], ["Recall the meeting", "letter"]]) expect(about(text), text).toBe(thing);
});

test("it drinks when you drink, spins for a habit, and has a party when all are done", async ({ page }) => {
  await planner(page, [habit("Sketch"), habit("Sing", 2)]);
  await page.getByRole("button", { name: "Pour a glass", exact: true }).click();
  await expect(pet(page)).toHaveAttribute("data-act", "drink");
  await page.getByRole("checkbox", { name: /^Sketch,/ }).click();
  await expect(pet(page)).toHaveAttribute("data-act", "spin");
  await page.getByRole("checkbox", { name: /^Sing,/ }).click();
  await expect(pet(page)).toContainText("All habits done!");
  await expect(pet(page)).toHaveClass(/pleased/);
});

test("a biscuit asks again in ten minutes, and can be taken back", async ({ page }) => {
  await planner(page, [due("Pay rent")]);
  await expect(pet(page)).toHaveClass(/\bdue\b/);
  await pet(page).click();
  await page.getByRole("button", { name: "Give a biscuit, ask again in 10 minutes" }).click();
  await expect(pet(page)).not.toHaveClass(/due/);
  await saved(page);
  const wait = (await data(page)).reminders["Pay-rent"].later - at("12:00").getTime();
  expect(wait).toBeGreaterThan(9.9 * 60_000); expect(wait).toBeLessThan(12 * 60_000);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(pet(page)).toHaveClass(/\bdue\b/);
});

for (const kind of ["dog", "cat", "cow", "goat", "rabbit", "panda", "pig"]) test(`the ${kind} does its own thing, then goes on`, async ({ page }) => {
  await planner(page, [settings({ pet: kind })]);
  await expect(pet(page)).toHaveAttribute("data-pet", kind);
  await say(page, "own");
  await expect(pet(page)).toHaveAttribute("data-act", "own");
  await expect(pet(page)).not.toHaveAttribute("data-act", /./, { timeout: 15_000 });
  await expect(page.locator("#ball")).toBeHidden();
});

for (const [late, act, hours] of [["just late it waves", "wave", "11:45"], ["very late it knocks", "knock", "11:00"]]) test(`a reminder that is ${late}`, async ({ page }) => {
  await sure(page);
  await planner(page, [due("Stretch", { time: hours })]);
  await expect(pet(page)).toHaveAttribute("data-act", act, { timeout: 25_000 });
});

test("in quiet hours it does not knock", async ({ page }) => {
  await sure(page);
  await planner(page, [settings({ petQuiet: "20" }), due("Stretch", { time: "11:00" })], "20:30");
  await expect(pet(page)).toHaveAttribute("data-quiet", "1", { timeout: 20_000 });
  for (let i = 0; i < 16; i++) { await expect(pet(page)).not.toHaveAttribute("data-act", /wave|knock/); await page.waitForTimeout(500); }
});

test("drag the letter away to finish the reminder", async ({ page }) => {
  await planner(page, [due("Something else")]);
  await expect(pet(page)).toHaveAttribute("data-pose", "sit", { timeout: 15_000 }); // it has brought it
  const held = pet(page).locator(".dhold:visible").first(), r = (await held.boundingBox())!;
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  const now = (await held.boundingBox())!, [a, b] = [now.x + now.width / 2, now.y + now.height / 2];
  await page.mouse.move(a, b); await page.mouse.down(); await page.mouse.move(a - 40, b - 30, { steps: 4 });
  await expect(page.locator("#letter")).toBeVisible();
  await page.mouse.move(a - 120, b - 160, { steps: 6 }); await page.mouse.up();
  await expect(pet(page)).not.toHaveClass(/due/);
  await expect(pet(page)).toHaveAttribute("data-act", "bow");
  await expect(page.locator("#letter")).toBeHidden();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect.poll(async () => (await data(page)).reminders["Something-else"].done).toBe(true);
});

test("a letter that is let go close by stays undone", async ({ page }) => {
  await planner(page, [due("Something else")]);
  await expect(pet(page)).toHaveAttribute("data-pose", "sit", { timeout: 15_000 });
  const held = pet(page).locator(".dhold:visible").first();
  await held.hover({ force: true });
  const r = (await held.boundingBox())!, [a, b] = [r.x + r.width / 2, r.y + r.height / 2];
  await page.mouse.move(a, b); await page.mouse.down(); await page.mouse.move(a - 20, b - 10, { steps: 4 }); await page.mouse.up();
  await expect(pet(page)).toHaveClass(/\bdue\b/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("pick it up, carry it and let go", async ({ page }) => {
  await planner(page);
  const r = (await pet(page).locator(".dogart").boundingBox())!, [a, b] = [r.x + r.width / 2, r.y + r.height * 0.7];
  await page.mouse.move(a, b); await page.mouse.down(); await page.mouse.move(a - 200, b - 200, { steps: 8 });
  await expect(pet(page)).toHaveAttribute("data-pose", "held");
  const up = (await pet(page).locator(".dogart").boundingBox())!;
  expect(up.y).toBeLessThan(r.y - 100);
  expect(Math.abs((await x(page)) - (a - 200))).toBeLessThan(40);
  await page.mouse.up();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(pet(page)).not.toHaveAttribute("data-pose", "held");
  await expect.poll(async () => Math.abs((await pet(page).locator(".dogart").boundingBox())!.y - r.y)).toBeLessThan(4);
  await pet(page).click();
  await expect(page.getByRole("heading", { name: "Reminders" })).toBeVisible();
});

test("focus for 25 minutes: start, stop, and a break at the end", async ({ page }) => {
  await planner(page);
  await pet(page).click();
  await page.getByRole("button", { name: "Focus for 25 minutes" }).click();
  await page.mouse.move(5, 5);
  await expect(pet(page)).toContainText("25 min left");
  await expect(pet(page)).toHaveAttribute("data-act", "focus", { timeout: 10_000 });
  await pet(page).click({ force: true });
  await page.getByRole("button", { name: /^Stop focusing/ }).click();
  await page.keyboard.press("Escape");
  await expect(pet(page)).toContainText("Need a reminder?");
  await saved(page);
  await post(page, [settings({ focus: { end: at("12:00").getTime() + 4000 } })]);
  await page.clock.setSystemTime(at("12:00"));
  await page.reload();
  await expect(pet(page)).toContainText("25 minutes done. Take a break!", { timeout: 15_000 });
  await expect.poll(async () => (await data(page)).settings.settings.focus).toBeNull();
});

test("in the morning it brings today on one page, once", async ({ page }) => {
  await page.clock.setSystemTime(at("08:00"));
  await signUp(page, account(), true);
  await post(page, [settings({ birthday: "" }), habit("Sketch"), { c: "todos", id: "t", kind: "set", data: { text: "Edit the video", scope: "daily", period: local(), done: false } }]);
  await page.evaluate((k) => { localStorage.setItem("planner-seen", k); localStorage.removeItem("planner-paper"); }, local());
  await page.reload();
  await expect(pet(page)).toContainText("Your day, in one page");
  await pet(page).click({ force: true });
  await expect(page.getByRole("dialog")).toContainText("Edit the video");
  await expect(page.getByRole("dialog")).toContainText("Sketch");
  await page.getByRole("button", { name: "Close" }).click();
  await page.reload();
  await expect(pet(page)).toContainText("Need a reminder?");
});

test("on Sunday evening it offers your week, and the week is right", async ({ page }) => {
  const sunday = new Date(); sunday.setDate(sunday.getDate() + ((7 - sunday.getDay()) % 7));
  const day = local(sunday), saturday = ago(1, sunday);
  await planner(page, [habit("Sketch"), habit("Sing", 2), { c: "days", id: day, kind: "merge", data: { habits: { sketch: true, sing: true }, water: 3 } }, { c: "days", id: saturday, kind: "merge", data: { habits: { sketch: true } } }], "17:00", day);
  await expect(pet(page)).toContainText("Want to see your week?");
  await pet(page).click({ force: true });
  const box = page.getByRole("dialog");
  await expect(box).toContainText("3 habits done since Monday. Also 3 glasses of water.");
  await expect(box.getByRole("img", { name: "Sunday: 2" })).toBeVisible();
  await expect(box.getByRole("img", { name: "Saturday: 1" })).toBeVisible();
  await expect(box.getByRole("img", { name: "Friday: 0" })).toBeVisible();
});

test("its name, your birthday and the quiet hours are kept, and the birthday gets a hat", async ({ page }) => {
  await planner(page);
  await page.goto("/settings");
  await page.getByLabel("What is it called?").fill("Bruno");
  await page.getByLabel("Your birthday").fill(`1995-${local().slice(5)}`);
  await page.getByLabel("Whispers at night").selectOption("22");
  await page.getByRole("button", { name: "Save pet" }).click();
  await saved(page);
  await page.reload();
  await expect(pet(page)).toContainText("Bruno");
  await expect(pet(page)).toHaveAttribute("data-wear", /hat/);
  await expect(page.getByLabel("Whispers at night")).toHaveValue("22");
  expect((await data(page)).settings.settings).toMatchObject({ petName: "Bruno", petQuiet: "22" });
  await pet(page).click({ force: true });
  await expect(page.getByRole("button", { name: "Pet Bruno" })).toBeVisible();
});

for (const [days, wears] of [[6, ""], [7, "star"], [30, "star cape"], [100, "star cape crown"]] as const) test(`a streak of ${days} days: ${wears || "nothing yet"}`, async ({ page }) => {
  await planner(page, [habit("Sketch"), ...streak("sketch", days)]);
  const on = ((await pet(page).getAttribute("data-wear")) ?? "").split(" ").filter((w) => ["star", "cape", "crown", ...(local().endsWith("-01-01") ? ["hat"] : [])].includes(w)).map((w) => (w === "hat" && days >= 100 ? "crown" : w)).filter((w) => w !== "hat");
  expect(on.join(" ")).toBe(wears);
});

test("a scarf in the village, sunglasses in the desert by day only", async ({ page }) => {
  await planner(page, [settings({ scene: "village" })]);
  await expect(pet(page)).toHaveAttribute("data-wear", /scarf/);
  await post(page, [settings({ scene: "desert" })]); await page.reload();
  await expect(pet(page)).toHaveAttribute("data-wear", /shades/);
  await page.clock.setSystemTime(at("21:00")); await page.reload();
  await expect(pet(page)).not.toHaveAttribute("data-wear", /shades/);
});

test("a gift is brought once a day and kept on the shelf", async ({ page }) => {
  await planner(page, [habit("Sketch")]);
  await say(page, "gift");
  await expect(pet(page)).toContainText(/I found you an? /, { timeout: 25_000 });
  await saved(page);
  const got = (await data(page)).settings.settings.gifts;
  expect(Object.keys(got)).toEqual([local()]);
  await page.goto("/settings");
  await expect(page.locator(".shelfgifts li")).toHaveCount(1);
  await say(page, "gift"); await page.waitForTimeout(1500);
  expect((await data(page)).settings.settings.gifts).toEqual(got);
});

test("a friend visits and leaves", async ({ page }) => {
  await planner(page);
  await say(page, "friend");
  await expect(page.locator("#pal")).toBeVisible();
  expect(await page.locator("#pal").getAttribute("data-pet")).not.toBe("dog");
  await expect(page.locator("#pal")).toBeHidden({ timeout: 40_000 });
});

test("it points at the next habit that is open", async ({ page }) => {
  await planner(page, [habit("Sketch"), habit("Sing", 2), ...streak("sketch", 1)]);
  await say(page, "point");
  await expect(pet(page)).toContainText("Next: Sing", { timeout: 20_000 });
  const card = (await page.locator('.hc[data-id="sing"]').boundingBox())!;
  expect(Math.abs((await x(page)) - (card.x + card.width / 2))).toBeLessThan(12);
  await expect(page.locator(".hc.hint")).toHaveCount(1);
  await expect(page.locator(".hc.hint")).toHaveCount(0, { timeout: 8000 });
});

test("in the evening it says what is left", async ({ page }) => {
  await sure(page);
  await planner(page, [habit("Sketch"), habit("Sing", 2), ...streak("sketch", 1)], "19:30");
  await page.clock.setSystemTime(at("19:40"));
  await expect(pet(page)).toContainText("1 left: Sing", { timeout: 20_000 });
});

test("late at night it yawns and sleeps", async ({ page }) => {
  await sure(page);
  await planner(page, [], "23:00");
  await expect(pet(page)).toHaveAttribute("data-act", "yawn", { timeout: 15_000 });
  await expect(pet(page)).toHaveAttribute("data-zz", "1", { timeout: 15_000 });
  await expect(pet(page)).toHaveAttribute("data-pose", "nap");
});

test("after an hour on the page it asks you to stretch", async ({ page }) => {
  await page.clock.install({ time: at("12:00") });
  await signUp(page);
  await expect(pet(page)).toBeVisible();
  for (let i = 0; i < 14; i++) await page.clock.fastForward(4 * 60_000);
  await expect(pet(page)).not.toContainText("An hour already");
  await page.clock.fastForward(4 * 60_000); await page.clock.runFor(2000);
  await expect(pet(page)).toContainText("An hour already. Stretch with me?");
});

test("welcome back after days away", async ({ page }) => {
  await page.clock.setSystemTime(at("12:00", "2027-03-10"));
  await signUp(page, account(), true);
  await page.evaluate(() => localStorage.setItem("planner-seen", "2027-03-01"));
  await page.reload();
  await expect(pet(page)).toContainText("Welcome back!");
  await page.reload();
  await expect(pet(page)).toContainText("Need a reminder?");
});

test("resting or with less movement it stays where it is, whatever happens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await planner(page, [habit("Sketch")]);
  const before = await x(page);
  for (const what of ["own", "friend", "ball", "letter", "point", "pet"]) await say(page, what);
  await page.waitForTimeout(2000);
  expect(Math.abs((await x(page)) - before)).toBeLessThan(1);
  await expect(page.locator("#pal")).toBeHidden();
});
