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
const at = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return local(d); };
const note = (page: Page) => page.locator("#entry");

test("an entry, gratitude, mood and energy are saved for the right day", async ({ page }) => {
  await post(page, [{ c: "habits", id: "j", kind: "set", data: { name: "Journaling", at: 1 } }]);
  await page.goto("/journal");
  await note(page).fill("Learned about light");
  await page.getByLabel("First thing").fill("Hot coffee");
  await page.getByLabel("Third thing").fill("A walk");
  await page.getByRole("button", { name: "Great" }).click();
  await page.getByLabel("Energy").fill("8");
  await page.getByRole("button", { name: "Save entry" }).click();
  await expect(page.locator("#toast")).toContainText("Entry saved");
  // Leaving straight after typing must not put yesterday's words on today
  await page.getByRole("button", { name: "Previous day" }).click();
  await expect(note(page)).toHaveValue("");
  await note(page).fill("Written for yesterday");
  await page.getByRole("button", { name: "Next day" }).click();
  await expect(note(page)).toHaveValue("Learned about light");
  await expect(page.getByRole("button", { name: "Next day" })).toBeDisabled();
  await saved(page);
  const d = (await data(page)).days;
  expect(d[at(0)]).toMatchObject({ journal: "Learned about light", glad: { a: "Hot coffee", c: "A walk" }, mood: "great", energy: 8, habits: { j: true } });
  expect(d[at(-1)].journal).toBe("Written for yesterday");
  await page.reload();
  await expect(page.getByLabel("Energy")).toHaveValue("8");
  await page.goto("/today");
  await expect(page.getByLabel("Journal", { exact: true })).toHaveValue("Learned about light");
});

test("questions can be changed and past entries searched and opened", async ({ page }) => {
  await post(page, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ c: "days", id: at(-n), kind: "set", data: n === 4 ? { glad: { a: "Pineapple cake" } } : { journal: `Note ${n}` } })));
  await page.goto("/journal");
  await expect(page.locator(".past")).toHaveCount(8);
  await expect(page.locator(".refl .on")).toHaveCount(10);
  await page.getByRole("button", { name: "Show older entries" }).click();
  await expect(page.locator(".past")).toHaveCount(10);
  await page.getByLabel("Search your journal").fill("pineapple");
  await expect(page.locator(".past")).toHaveCount(1);
  await page.locator(".past").click();
  await expect(page.getByLabel("First thing")).toHaveValue("Pineapple cake");
  await page.getByRole("button", { name: "Today", exact: true }).click();
  const q = page.locator(".leafs > .entry .ask label"), before = await q.innerText();
  await page.getByRole("button", { name: "Ask me something else" }).click();
  await expect(q).not.toHaveText(before);
  const after = await q.innerText();
  await saved(page);
  await page.reload();
  await expect(q).toHaveText(after);
});

test("a photo can be added to a day, captioned and removed", async ({ page }) => {
  await page.goto("/journal");
  const png = Buffer.from(await page.evaluate(() => { const c = document.createElement("canvas"); c.width = 400; c.height = 300; c.getContext("2d")!.fillRect(0, 0, 400, 300); return c.toDataURL("image/png").split(",")[1]; }), "base64");
  await page.locator("input[type=file]").setInputFiles({ name: "a.png", mimeType: "image/png", buffer: png });
  await expect(page.locator(".snap")).toHaveCount(1);
  await expect(page.locator(".past")).toContainText("Photo memory");
  await page.locator(".snap").click();
  await page.getByLabel("Caption").fill("Golden hour");
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await saved(page);
  await page.reload();
  await expect(page.locator(".snap")).toContainText("Golden hour");
  const asset = Object.values<any>((await data(page)).moments)[0].asset;
  await page.goto("/vision"); // the vision board keeps its own photos
  await expect(page.locator(".ph")).toHaveCount(0);
  await page.goto("/journal");
  await page.locator(".snap").click();
  await page.getByRole("dialog").getByRole("button", { name: "Remove" }).click();
  await page.getByRole("heading", { name: "Remove this photo?" }).waitFor();
  await page.getByRole("dialog").getByRole("button", { name: "Remove" }).click();
  await expect(page.locator(".snap")).toHaveCount(0);
  await expect.poll(async () => (await page.request.get(`/api/photos/${asset}`)).status()).toBe(404);
});

for (const width of [1360, 390]) test(`write on any line of the page, with the pencil at your words, ${width} wide`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/journal");
  const e = note(page), pen = page.locator(".scribe"), on = (n: number) => e.click({ position: { x: 120, y: 34 * (n - 1) + 15 } });
  await expect(pen).toHaveAttribute("data-at", "rest");
  await on(3);
  await page.keyboard.type("Third line");
  await expect(pen).toHaveAttribute("data-at", "page");
  const tip = async () => { const h = (await pen.boundingBox())!, b = (await e.boundingBox())!; return [h.x - b.x, h.y - b.y]; };
  await expect.poll(async () => Math.floor((await tip())[1] / 34)).toBe(2); // the pencil is on the third line
  const x = (await tip())[0];
  await page.keyboard.type(" and on");
  await expect.poll(async () => (await tip())[0]).toBeGreaterThan(x + 20);
  await on(6);
  await page.keyboard.type("Sixth");
  await expect(e).toHaveValue("\n\nThird line and on\n\n\nSixth");
  await on(1);
  await page.keyboard.type("First");
  await expect(e).toHaveValue("First\n\nThird line and on\n\n\nSixth"); // a line above is used as it is
  await expect(pen).toHaveAttribute("data-at", "away"); // not in front of the words below
  await on(9); // opened but left empty
  await page.getByLabel("First thing").fill("Tea");
  await saved(page);
  expect((await data(page)).days[at(0)].journal).toBe("First\n\nThird line and on\n\n\nSixth");
  // the page grows with the writing, and never scrolls inside itself
  await e.fill("Line\n".repeat(30) + "End");
  await expect.poll(() => e.evaluate((t) => t.clientHeight >= 33 * 34 && t.scrollHeight <= t.clientHeight)).toBe(true);
});

test("opening lines without writing saves nothing", async ({ page }) => {
  await page.goto("/journal");
  await note(page).click({ position: { x: 120, y: 34 * 5 + 15 } });
  await page.waitForTimeout(800);
  await page.getByLabel("First thing").focus();
  await page.waitForTimeout(800);
  expect((await data(page)).days?.[at(0)]?.journal).toBeFalsy();
});
