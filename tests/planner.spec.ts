import { expect, test, type Page } from "@playwright/test";
import { data, local, post, saved, signUp } from "./helpers";

let errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await signUp(page);
});
test.afterEach(() => expect(errors).toEqual([]));
const today = local();
const quick = async (page: Page, text: string) => {
  await page.getByRole("button", { name: "Quick add" }).click();
  await page.getByLabel(/Type it the way/).fill(text);
  await page.getByRole("dialog").getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
};

test("water, habits, to-dos and journal survive a reload", async ({ page }) => {
  await page.getByRole("button", { name: "Add a habit" }).click();
  await page.getByLabel("Habit", { exact: true }).fill("Call family");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await page.getByRole("checkbox", { name: /Call family/ }).click();
  await expect(page.getByRole("checkbox", { name: /Call family/ })).toBeChecked();
  for (let i = 1; i <= 3; i++) await page.getByRole("button", { name: "Pour a glass", exact: true }).click();
  await page.getByLabel("New to-do").fill("<img src=x onerror=alert(1)>");
  await page.keyboard.press("Enter");
  await page.getByLabel("Journal", { exact: true }).fill("A good day");
  await page.reload(); // straight away, before the pause that normally saves
  await expect(page.getByLabel("Journal", { exact: true })).toHaveValue("A good day");
  await expect(page.locator(".wcard")).toContainText("3 of 8");
  await expect(page.locator(".todo .t").first()).toHaveText("<img src=x onerror=alert(1)>");
  await saved(page);
  const d = await data(page);
  expect(d.days[today].water).toBe(3);
  expect(d.days[today].journal).toBe("A good day");
});

test("eight glasses tick the water habit, seven untick it", async ({ page }) => {
  await post(page, [{ c: "habits", id: "w", kind: "set", data: { name: "Water", link: "water", at: 1 } }]);
  await page.reload();
  for (let i = 0; i < 8; i++) await page.getByRole("button", { name: "Pour a glass", exact: true }).click();
  await expect(page.getByRole("button", { name: /^Water, 8 \/ 8 glasses, done/ })).toBeVisible();
  await page.getByRole("button", { name: "Take one glass back" }).click();
  await expect(page.getByRole("button", { name: "Water, 7 / 8 glasses", exact: true })).toBeVisible();
});

test("each habit is measured in its own way", async ({ page }) => {
  const add = (id: string, data: object, at: number) => ({ c: "habits", id, kind: "set", data: { ...data, at } });
  await post(page, [add("steps", { name: "Steps", kind: "count", target: 8000, unit: "steps", by: 4000 }, 1), add("gym", { name: "Gym", target: 45 }, 2), add("med", { name: "Meditation" }, 3), add("sleep", { name: "Sleep", target: 8 }, 4),
    add("read", { name: "Read", target: 20 }, 5), add("jour", { name: "Journaling" }, 6), { c: "books", id: "b", kind: "set", data: { title: "Book", status: "reading", pages: 300, page: 10, color: "#2f6096", at: 1 } }]);
  await page.reload();
  const card = (n: string) => page.locator(".hc").filter({ hasText: n });
  await card("Steps").getByRole("button", { name: "Add 4,000 to Steps" }).click();
  await expect(card("Steps")).toContainText("4,000 / 8,000 steps");
  await expect(card("Steps")).not.toHaveClass(/ on/);
  await card("Steps").getByRole("button", { name: "Add 4,000 to Steps" }).click();
  await expect(card("Steps")).toHaveClass(/ on/);

  await quick(page, "gym 20 min");
  await expect(card("Gym")).toContainText("20m / 45m");
  await card("Gym").getByRole("button", { name: /^Gym,/ }).click();
  await page.getByLabel("Minutes today").fill("50");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(card("Gym")).toContainText("50m");
  await expect(card("Gym")).toHaveClass(/ on/);

  await quick(page, "slept 6 hours");
  await expect(card("Sleep")).toContainText("6h / 8h");
  await quick(page, "read 20 pages");
  await expect(card("Read")).toContainText("20 / 20 pages");
  await expect(card("Read")).toHaveClass(/ on/);
  await page.getByLabel("Journal", { exact: true }).fill("Hello");
  await expect(card("Journaling")).toHaveClass(/ on/);
});

test("habit timer keeps running through a reload and logs the minutes", async ({ page }) => {
  await post(page, [{ c: "habits", id: "gym", kind: "set", data: { name: "Gym", at: 1 } }]);
  await page.reload();
  await page.getByRole("button", { name: "Time Gym" }).click();
  await saved(page);
  await post(page, [{ c: "settings", id: "settings", kind: "merge", data: { timer: { habit: "gym", start: Date.now() - 32 * 60000 } } }]);
  await page.reload();
  await expect(page.locator(".hc small")).toContainText("32:");
  await page.getByRole("button", { name: "Stop timing Gym" }).click();
  await expect(page.locator(".hc small")).toHaveText("32m");
  await expect(page.locator(".hc")).toHaveClass(/ on/);
  // Left on overnight: ask rather than log nine hours
  await post(page, [{ c: "settings", id: "settings", kind: "merge", data: { timer: { habit: "gym", start: Date.now() - 540 * 60000 } } }]);
  await page.reload();
  await page.getByRole("button", { name: "Stop timing Gym" }).click();
  await expect(page.getByLabel("Minutes today")).toHaveValue("540");
  await page.getByRole("dialog").getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator(".hc small")).toHaveText("32m");
});

test("changing how a habit is measured", async ({ page }) => {
  await page.getByRole("button", { name: "Add a habit" }).click();
  await page.getByLabel("Habit", { exact: true }).fill("Evening walk");
  await expect(page.getByLabel("How is it measured?")).toHaveValue("time");
  await page.getByLabel("How is it measured?").selectOption("check");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("checkbox", { name: /Evening walk/ })).toBeVisible();
  await page.getByRole("button", { name: "Edit Evening walk" }).click();
  await page.getByLabel("How is it measured?").selectOption("count");
  await page.getByLabel(/Daily target/).fill("5");
  await page.getByLabel("Of what?").fill("km");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(page.locator(".hc")).toContainText("0 / 5 km");
});

test("quick add reads plain sentences", async ({ page }) => {
  await quick(page, "groceries ₹450");
  await quick(page, "lunch rs 150");
  await quick(page, "salary 1,20,000 rs");
  await quick(page, "2 glasses of water");
  await quick(page, "slept 7.5 hours");
  await quick(page, "dentist tomorrow 3pm");
  await quick(page, "renew passport");
  await saved(page);
  const d = await data(page), money = Object.values<any>(d.money), t = new Date();
  t.setDate(t.getDate() + 1);
  expect(money.filter((m) => m.name === "Food").map((m) => [m.amount, m.note, m.date]).sort()).toEqual([[150, "Lunch", today], [450, "Groceries", today]]);
  expect(money.find((m) => m.name === "Salary").amount).toBe(120000);
  expect(d.days[today]).toMatchObject({ water: 2, sleep: 7.5 });
  expect(Object.values<any>(d.plans)[0]).toMatchObject({ text: "Dentist", time: "15:00", date: local(t) });
  expect(Object.values<any>(d.todos)[0].text).toBe("Renew passport");
});

test("goals: milestones, weight from 70 to 75, and to-do sync", async ({ page }) => {
  await page.goto("/goals");
  await page.getByRole("button", { name: "Add a goal" }).click();
  await page.getByLabel("Goal", { exact: true }).fill("Reach 75 kg");
  await page.getByLabel("How progress is measured").selectOption("count");
  await page.getByLabel("Starting from").fill("70");
  await page.getByLabel("Target").fill("75");
  await page.getByLabel("Of what?").fill("kg");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(page.locator(".gr")).toHaveText("0%");
  await page.getByRole("button", { name: "More on Reach 75 kg" }).click();
  await expect(page.locator(".gr")).toHaveText("20%");
  await page.getByRole("button", { name: "Add a milestone" }).click();
  await page.getByRole("textbox", { name: "Milestone" }).fill("First 2 kg");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await page.getByRole("button", { name: "Do today" }).click();
  await page.getByRole("link", { name: "Today" }).click();
  await page.getByRole("checkbox", { name: /First 2 kg/ }).click();
  await page.getByRole("link", { name: "Goals" }).click();
  await expect(page.getByRole("checkbox", { name: /First 2 kg/ })).toBeChecked();
});

test("library: reading pages finishes a book; delete can be undone", async ({ page }) => {
  await page.goto("/library");
  await page.getByRole("button", { name: "Add a book" }).click();
  await page.getByLabel("Title").fill("Short book");
  await page.getByLabel("Total pages").fill("15");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await page.getByRole("button", { name: /Read 10 pages/ }).click();
  await expect(page.locator(".cf")).toHaveCount(45);
  await page.getByRole("button", { name: /Read 5 pages/ }).click();
  await expect(page.locator(".frame text")).toHaveText("1");
  await page.locator(".bk").click();
  await expect(page.locator(".obook")).toContainText("Finished on");
  await page.getByRole("button", { name: "Delete book" }).click();
  await expect(page.locator(".bk")).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator(".bk")).toHaveCount(1);
});

test("library: a book waiting on the second shelf can be started", async ({ page }) => {
  await post(page, [{ c: "books", id: "w", kind: "set", data: { title: "Waiting", status: "want", color: "#2f6096", at: 1 } }]);
  await page.goto("/library");
  await expect(page.locator(".rowb").nth(1)).toContainText("Waiting");
  await page.getByRole("button", { name: /Waiting/ }).click();
  await page.getByRole("button", { name: "Start reading" }).click(); // no page count yet, so it asks for one
  await page.getByLabel("Shelf").selectOption("reading");
  await page.getByLabel("Total pages").fill("200");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(page.locator(".rowb").first()).toContainText("Page 0 of 200");
  await expect(page.locator(".obook .owhere")).toContainText("of 200 pages"); // and comes back to the open book
});

for (const [width, height] of [[1360, 860], [390, 844], [320, 640]]) test(`library: an open book takes pages and notes, ${width} wide`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await post(page, [{ c: "books", id: "b", kind: "set", data: { title: "Big Trust", author: "Shade Zahrai", status: "reading", pages: 300, page: 40, color: "#2f6096", at: 1 } }]);
  await page.goto("/library");
  await page.getByRole("button", { name: /Big Trust, page 40/ }).click();
  const book = page.locator(".obook"), at = book.locator(".owhere .num");
  await expect(book.getByRole("button", { name: "Close the book" })).toBeFocused(); // no keyboard jumps up on a phone
  await expect(page.locator(".obook[data-opening]")).toHaveCount(0); // it has finished opening
  const left = (await book.locator(".oleft").boundingBox())!, right = (await book.locator(".oright").boundingBox())!;
  width > 760 ? expect(left.x).toBeLessThan(right.x) : expect(right.y).toBeLessThan(left.y);
  expect(await book.evaluate((e) => [e, ...e.querySelectorAll("button,h2,h3,p,input,label")].filter((x) => x.scrollWidth > x.clientWidth + 1 && x.clientWidth).map((x) => x.className || x.tagName))).toEqual([]);
  await book.getByRole("button", { name: "Add 5 pages" }).click();
  await expect(at).toHaveText("45");
  await book.getByRole("button", { name: "Add 10 pages" }).click();
  await book.getByRole("button", { name: "Add 25 pages" }).click();
  await expect(at).toHaveText("80");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(at).toHaveText("55");
  await book.getByLabel("I’m on page").fill("60");
  await book.getByRole("button", { name: "Set" }).click();
  await expect(at).toHaveText("60");
  await book.getByLabel("What stayed with you?").fill("Trust starts with small kept promises.");
  await book.getByRole("button", { name: "Close the book" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await saved(page);
  await page.reload();
  await page.getByRole("button", { name: /Big Trust, page 60/ }).click();
  await expect(book.getByLabel("What stayed with you?")).toHaveValue("Trust starts with small kept promises.");
  const k = local(), read = async () => (await data(page)).days[k].read.b;
  expect(await read()).toBe(20);
  await book.getByRole("button", { name: "Edit book" }).click();
  await page.getByLabel("Title").fill("Big Trust, again");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(book.getByRole("heading", { level: 2 })).toHaveText("Big Trust, again");
  await book.getByRole("button", { name: "Mark as finished" }).click();
  await expect(book).toContainText("Finished on");
  await book.getByRole("button", { name: "Close the book" }).click();
  await saved(page);
  const d = await data(page);
  expect(d.books.b).toMatchObject({ status: "done", page: 300, notes: "Trust starts with small kept promises." });
  expect(await read()).toBe(20); // marking it finished does not claim 240 pages were read today
});

const spend = async (page: Page, amount: string, cat: string, note = "") => {
  await page.getByLabel("Amount in ₹").fill(amount);
  await page.locator(".cats").getByRole("button", { name: cat, exact: true }).click();
  if (note) await page.getByLabel("Note", { exact: true }).fill(note);
  await page.locator(".logger").getByRole("button", { name: /^Add / }).click();
};
const DAY = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return local(d); };

test("money: log expenses day by day, edit, undo and delete", async ({ page }) => {
  await page.goto("/money");
  await page.locator(".logger").getByRole("button", { name: "Add expense" }).click();
  await expect(page.locator(".logger")).toContainText("Type an amount first.");
  await page.getByLabel("Amount in ₹").fill("50");
  await page.locator(".logger").getByRole("button", { name: "Add expense" }).click();
  await expect(page.locator(".logger")).toContainText("Pick a category.");
  await spend(page, "250.50", "Food", "Lunch with the team");
  await expect(page.locator(".log")).toContainText("Lunch with the team");
  await expect(page.getByLabel("Amount in ₹")).toHaveValue("");
  await spend(page, "90", "Travel");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator(".log .line")).toHaveCount(1);
  await page.locator(".cats").getByRole("button", { name: "New", exact: true }).click();
  await page.getByLabel("New category name").fill("Pet food");
  await page.getByLabel("Amount in ₹").fill("100");
  await page.locator(".logger").getByRole("button", { name: "Add expense" }).click();
  await expect(page.locator(".cats").getByRole("button", { name: "Pet food" })).toBeVisible();
  await expect(page.locator(".where")).toContainText("Pet food");
  await expect(page.locator(".stats")).toContainText("₹350.5");
  await expect(page.locator(".stats")).toContainText("average₹351"); // counted from the first logged day, not from the 1st
  await page.locator(".log .line", { hasText: "Lunch with the team" }).click();
  await page.getByRole("dialog").getByLabel("Amount in ₹").fill("300");
  await page.getByRole("dialog").getByLabel("Category").fill("health");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(page.locator(".where")).toContainText("Health");
  await expect(page.locator(".where")).toContainText("75%");
  await saved(page);
  expect(Object.values<any>((await data(page)).money).map((m) => [m.name, m.amount, m.date, m.month]).sort()).toEqual([["Health", 300, today, today.slice(0, 7)], ["Pet food", 100, today, today.slice(0, 7)]]);
  await page.locator(".log .line", { hasText: "Pet food" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.locator(".log .line")).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".log")).toContainText("Lunch with the team");
});

test("money: an expense can go on yesterday, and the page follows it to that month", async ({ page }) => {
  await page.goto("/money");
  await page.getByRole("button", { name: "Yesterday", exact: true }).click();
  await spend(page, "75", "Travel", "Auto");
  await expect(page.locator(".log")).toContainText("Yesterday");
  await saved(page);
  expect(Object.values<any>((await data(page)).money)[0]).toMatchObject({ date: DAY(-1), month: DAY(-1).slice(0, 7), name: "Travel", kind: "expense" });
});

test("money: the graphs add up, and a day or a category can be picked", async ({ page }) => {
  const t = new Date(), p = local(new Date(t.getFullYear(), t.getMonth() - 1, 1)).slice(0, 7), add = (id: string, d: string, name: string, amount: number) => ({ c: "money", id, kind: "set", data: { kind: "expense", month: p, date: `${p}-${d}`, name, amount, note: "", at: 1 } });
  await post(page, [add("a", "03", "Food", 300), add("b", "03", "Travel", 100), add("c", "10", "Food", 500), add("d", "20", "Shopping", 100), { c: "money", id: "old", kind: "set", data: { kind: "expense", month: p, name: "Rent and bills", amount: 1000, at: 1 } }]);
  await page.goto("/money");
  await page.getByRole("button", { name: "Previous month" }).click();
  await expect(page.locator(".where button").first()).toContainText("Rent and bills");
  await expect(page.locator(".where button").first()).toContainText("50%");
  await expect(page.locator(".where button").nth(1)).toContainText("₹800");
  await expect(page.locator(".stats")).toContainText("₹500");
  const bars = page.locator(".days button");
  expect(await bars.count()).toBe(new Date(t.getFullYear(), t.getMonth(), 0).getDate());
  await bars.nth(2).click();
  await expect(page.locator(".readout").first()).toContainText("₹400 (Food ₹300, Travel ₹100)");
  await expect(page.locator(".log .line")).toHaveCount(2);
  await page.getByRole("button", { name: "Show everything" }).click();
  await expect(page.locator(".log .line")).toHaveCount(5);
  await expect(page.locator(".log")).toContainText("Whole month");
  await page.locator(".where button", { hasText: "Food" }).click();
  await expect(page.getByRole("heading", { name: "Food, day by day" })).toBeVisible();
  await expect(bars.nth(2)).toHaveAttribute("aria-label", /₹300$/);
  await expect(page.locator(".log .line")).toHaveCount(2);
});

test("money: totals, monthly chart, old monthly totals and the jar", async ({ page }) => {
  const m = today.slice(0, 7), old = (id: string, kind: string, name: string, amount: number) => ({ c: "money", id, kind: "set", data: { month: m, kind, name, amount, at: 1 } });
  await post(page, [old(`${m}-income-salary`, "income", "Salary", 1000), old(`${m}-expense-food`, "expense", "Food", 400)]);
  await page.goto("/money");
  await expect(page.locator(".flow")).toContainText("you kept 60%");
  await page.getByRole("button", { name: "Next month" }).click();
  await page.getByRole("button", { name: "Copy last month’s totals" }).click();
  await expect(page.locator(".flow")).toContainText("you kept 60%");
  await page.getByRole("button", { name: "Previous month" }).click();
  await page.locator(".logger").getByRole("button", { name: "Income", exact: true }).click();
  await spend(page, "1000", "YouTube");
  await expect(page.locator(".flow")).toContainText("you kept 80%");
  await page.getByRole("button", { name: "Set a goal" }).click();
  await page.getByLabel("Goal in ₹").fill("200");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await page.getByRole("button", { name: "Put money in" }).click();
  await page.getByRole("dialog").getByLabel("Amount in ₹").fill("50");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(page.locator(".jar")).toContainText("25% of ₹200");
});

test("calendar: drag a plan to another day and time, then undo", async ({ page }) => {
  await post(page, [{ c: "plans", id: "p", kind: "set", data: { text: "Gym", date: today, time: "09:00", dur: 60 } }]);
  await page.goto("/calendar");
  await page.getByRole("button", { name: "Week" }).click();
  const ev = page.locator(".ev"), box = (await ev.boundingBox())!, col = (await page.locator(".col").first().boundingBox())!;
  const dir = new Date().getDay() === 0 ? -1 : 1;
  await page.mouse.move(box.x + 20, box.y + 15);
  await page.mouse.down();
  await page.mouse.move(box.x + 20 + dir * col.width, box.y + 15 + 88, { steps: 8 });
  await page.mouse.up();
  const t = new Date();
  t.setDate(t.getDate() + dir);
  await saved(page);
  expect((await data(page)).plans.p).toMatchObject({ date: local(t), time: "11:00" });
  await page.getByRole("button", { name: "Undo" }).click();
  await saved(page);
  expect((await data(page)).plans.p).toMatchObject({ date: today, time: "09:00" });
});

test("sleep: dragging the moon", async ({ page }) => {
  const arc = page.locator("#sleepArc");
  await arc.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  const b = (await arc.boundingBox())!;
  await page.mouse.move(b.x + (30 * b.width) / 260, b.y + (130 * b.width) / 260);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + (30 * b.width) / 260, { steps: 10 });
  await page.mouse.up();
  await expect(arc).toHaveAttribute("aria-valuenow", "6");
});

test("vision board: upload, caption, resize, tilt, move, reload, remove", async ({ page }) => {
  await page.goto("/vision");
  const png = Buffer.from(await page.evaluate(() => { const c = document.createElement("canvas"); c.width = 400; c.height = 300; c.getContext("2d")!.fillRect(0, 0, 400, 300); return c.toDataURL("image/png").split(",")[1]; }), "base64");
  await page.locator("input[type=file]").setInputFiles({ name: "a.png", mimeType: "image/png", buffer: png });
  const ph = page.locator(".ph"), card = async () => Object.values<any>((await data(page)).photos)[0];
  await expect(ph).toHaveCount(1);
  await ph.click();
  await page.getByRole("button", { name: "Add words" }).click();
  await page.getByLabel("Caption").fill("Dream home");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await saved(page);
  const pull = async (what: string, dx: number, dy: number) => {
    await page.waitForTimeout(350);
    const b = (await page.locator(what).boundingBox())!, x = b.x + b.width / 2, y = b.y + b.height / 2;
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y + dy / 2); await page.mouse.move(x + dx, y + dy); await page.mouse.up();
    await saved(page);
  };
  const first = await card();
  await pull(".grip.size", 70, 70);
  await expect.poll(async () => (await card()).w).toBeGreaterThan(first.w + 3);
  await pull(".grip.tilt", 12, 60);
  await expect.poll(async () => (await card()).tilt).toBeGreaterThan(5);
  await pull(".face-up", first.x > 0.5 ? -200 : 200, 90);
  const last = await card();
  expect(Math.abs(last.x - first.x)).toBeGreaterThan(0.15);
  expect(last.y).toBeGreaterThan(first.y);
  await page.getByRole("button", { name: "Tilt left" }).click();
  await expect.poll(async () => (await card()).tilt).toBeLessThan(last.tilt);
  await page.reload();
  await expect(ph).toContainText("Dream home");
  expect(await ph.locator("img").evaluate((i: HTMLImageElement) => i.decode().then(() => i.naturalWidth))).toBe(400);
  await ph.click();
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Remove", exact: true }).click();
  await expect(ph).toHaveCount(0);
});

test("vision board: word cards can be written, edited, removed, undone and restored from a backup", async ({ page }) => {
  await page.goto("/vision");
  await page.getByRole("button", { name: "Words", exact: true }).click();
  await page.getByLabel("Words", { exact: true }).fill("softer\nand stronger");
  await page.getByRole("button", { name: "Add to board" }).click();
  await expect(page.locator(".ph")).toHaveCount(1);
  await page.getByRole("button", { name: "Edit words" }).click();
  await page.getByRole("dialog").getByRole("textbox").fill("slow mornings");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await saved(page);
  await page.reload();
  await expect(page.locator(".ph")).toHaveText("slow mornings");
  const backup = { app: "planner", collections: await data(page) };
  await page.locator(".ph").click();
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(page.locator(".ph")).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator(".ph")).toHaveCount(1);
  await page.locator(".ph").click();
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await saved(page);
  await page.request.post("/api/import", { data: backup });
  await page.reload();
  await expect(page.locator(".ph")).toHaveText("slow mornings");
});

test("weekly reset, year dots and breathing", async ({ page }) => {
  await page.goto("/reset");
  await page.getByLabel("What went well?").fill("Shipped it");
  await page.getByRole("button", { name: "Close the week" }).click();
  await expect(page.getByRole("button", { name: "Reopen this week" })).toBeVisible();
  await saved(page);
  expect(Object.values<any>((await data(page)).resets)[0]).toMatchObject({ well: "Shipped it", closed: today });
  await page.goto("/year");
  await expect(page.locator(".dots button")).toHaveCount(365);
  await page.goto("/today");
  await page.getByRole("button", { name: "Begin" }).click();
  await expect(page.locator(".br")).toContainText("left");
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.locator(".br")).toContainText("Ready");
});

test("works offline, then catches up", async ({ page, context }) => {
  await context.setOffline(true);
  await page.getByLabel("New to-do").fill("Written offline");
  await page.keyboard.press("Enter");
  await expect(page.locator("#note")).toContainText("offline");
  await context.setOffline(false);
  await saved(page);
  expect(Object.values<any>((await data(page)).todos)[0].text).toBe("Written offline");
  errors = errors.filter((e) => !/ERR_INTERNET_DISCONNECTED/.test(e));
});

test("two devices edit the same day without losing either change", async ({ page, context }) => {
  const other = await context.newPage();
  await other.goto("/today");
  await page.getByRole("button", { name: "Pour a glass", exact: true }).click();
  await other.getByRole("button", { name: "Great" }).click();
  await saved(page);
  await saved(other);
  expect((await data(page)).days[today]).toMatchObject({ water: 1, mood: "great" });
});

test("backup and import", async ({ page, browser }) => {
  await quick(page, "renew passport");
  await saved(page);
  await page.goto("/settings");
  const [d] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download a backup" }).click()]);
  const other = await browser.newPage();
  await signUp(other);
  await other.goto("/settings");
  await other.locator("input[type=file]").setInputFiles(await d.path());
  await other.getByRole("dialog").getByRole("button", { name: "Import" }).click();
  await expect(other.locator("#toast")).toContainText("Imported 2 entries");
  await other.goto("/today");
  await expect(other.locator(".todo")).toContainText("Renew passport");
});

test("today's schedule: every plan is readable, and can be ticked off", async ({ page }) => {
  const plan = (id: string, text: string, time: string, i: number) => ({ c: "plans", id, kind: "set", data: { text, time, date: today, dur: 60, at: i } });
  await post(page, [["a", "Coffee", "05:15"], ["b", "Design review", "10:00"], ["c", "Stand-up", "10:00"], ["d", "Call bank", "10:15"], ["e", "Lunch", "10:30"], ["f", "Late film", "23:30"], ["g", "Buy milk", ""]].map(([id, text, time], i) => plan(id, text, time, i)));
  await page.reload();
  const cards = page.locator(".pc");
  await expect(cards).toHaveCount(6);
  await expect(page.locator(".loose")).toContainText("Buy milk");
  await page.waitForTimeout(1200);
  const boxes = await cards.evaluateAll((l) => l.map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1]).toBe(true)));
  await page.getByRole("checkbox", { name: "Done: Design review" }).click();
  await expect(page.locator(".pc.done")).toHaveCount(1);
  await page.getByRole("checkbox", { name: "Done: Buy milk" }).click();
  await saved(page);
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Done: Design review" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Done: Buy milk" })).toBeChecked();
  await page.getByRole("button", { name: /^Coffee/ }).click();
  await page.getByLabel("Plan", { exact: true }).fill("Coffee and notes");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(cards.first()).toContainText("Coffee and notes");
  await page.goto("/calendar");
  await expect(page.locator(".p.done, .day .done").first()).toHaveText(/Design review|Buy milk/);
});

test("the glass pours, fills to the right mark, and its level can be dragged", async ({ page }) => {
  // Reads down the middle-left of the glass and returns where the water starts, as a share of the canvas
  const top = () => page.locator("#glass canvas").evaluate((c: HTMLCanvasElement) => {
    const s = c.width / c.clientWidth, d = c.getContext("2d")!.getImageData(Math.round(c.width / 2 - 49 * s), 0, 1, c.height).data;
    for (let y = Math.round(104 * s); y < c.height; y++) if (d[y * 4 + 3] > 235 && d[y * 4 + 2] - d[y * 4] > 40) return y / s;
    return 300;
  });
  expect(await top()).toBeGreaterThan(250);
  const pour = page.getByRole("button", { name: "Pour a glass", exact: true });
  await pour.click(); await pour.click(); await pour.click(); await pour.click();
  await page.locator("#glass").scrollIntoViewIfNeeded(); // it rests while it is off the screen
  await expect.poll(top, { timeout: 8000 }).toBeLessThan(212);
  const knob = page.getByRole("slider", { name: "Water level" });
  await expect(knob).toHaveAttribute("aria-valuenow", "4");
  await page.waitForTimeout(700);
  const b = (await knob.boundingBox())!;
  await page.mouse.move(b.x + 22, b.y + 22);
  await page.mouse.down();
  await page.mouse.move(b.x + 22, b.y + 22 - 57, { steps: 6 }); // 150 px is eight glasses, so 57 px is three
  await expect(page.locator(".wcard")).toContainText("7 of 8");
  await page.mouse.up();
  await expect(knob).toHaveAttribute("aria-valuenow", "7");
  await knob.press("ArrowDown");
  await expect(page.locator(".wcard")).toContainText("6 of 8");
  await saved(page);
  expect((await data(page)).days[today].water).toBe(6);
});

test("finished to-dos leave Today the next day and are kept by date", async ({ page }) => {
  const ago = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return local(d); }, y = ago(1), old = ago(40), at = Date.now();
  const todo = (id: string, text: string, more: object) => ({ c: "todos", id, kind: "set", data: { text, scope: "daily", period: today, done: false, at, ...more } });
  await post(page, [
    todo("a", "Ticked yesterday", { period: ago(3), done: true, doneOn: y }), todo("b", "Still open", { period: y }), todo("c", "Ticked today", { done: true, doneOn: today }),
    todo("d", "Weekly one from yesterday", { scope: "weekly", period: "2020-W01", done: true, doneOn: y }), todo("e", "Long ago", { period: old, done: true, doneOn: old }),
  ]);
  await page.reload();
  await expect(page.getByRole("checkbox", { name: /Ticked today/ })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: /Still open/ })).not.toBeChecked();
  await expect(page.getByText("Ticked yesterday")).toHaveCount(0);
  await page.getByRole("button", { name: "Weekly", exact: true }).click();
  await expect(page.getByText("Weekly one from yesterday")).toHaveCount(0);
  await page.getByRole("link", { name: "Finished to-dos" }).click();
  await expect(page.locator("main .card", { hasText: "Ticked today" }).getByRole("heading")).toHaveText("Today");
  const back = async (d: string) => { for (let i = (+today.slice(0, 4) - +d.slice(0, 4)) * 12 + +today.slice(5, 7) - +d.slice(5, 7); i > 0; i--) await page.getByRole("button", { name: "Previous month" }).click(); };
  await back(y);
  const card = page.locator("main .card", { hasText: "Ticked yesterday" });
  await expect(card.getByRole("heading")).toHaveText("Yesterday");
  await expect(card).toContainText("Planned for"); await expect(card).toContainText("Weekly one from yesterday"); await expect(card).toContainText("2 done");
  await expect(page.getByText("Still open")).toHaveCount(0);
  await card.getByRole("checkbox", { name: /Ticked yesterday/ }).click(); // put it back on the list, then change your mind
  await expect(page.getByText("Ticked yesterday")).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(card.getByRole("heading")).toHaveText("Yesterday");
  await saved(page);
  expect((await data(page)).todos.a).toMatchObject({ done: true, doneOn: y });
  await page.getByRole("link", { name: "Today", exact: true }).last().click();
  await page.getByRole("link", { name: "Finished to-dos" }).click();
  await back(old);
  await expect(page.getByText("Long ago")).toBeVisible();
});
