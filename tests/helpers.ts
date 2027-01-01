import { expect, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";

export const account = () => ({ name: "Test", email: `t${randomBytes(6).toString("hex")}@example.test`, password: randomBytes(12).toString("hex") });
/** As if you had already been here today, so the pet has nothing special to say when it arrives. */
const beenHere = () => { const d = new Date(), p = (n: number) => String(n).padStart(2, "0"), k = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; for (const x of ["planner-seen", "planner-paper"]) if (!localStorage.getItem(x)) localStorage.setItem(x, k); };
export async function signUp(page: Page, a = account(), fresh = false) {
  if (!fresh) await page.addInitScript(beenHere);
  await page.goto("/signup");
  await page.getByLabel("Name").fill(a.name);
  await page.getByLabel("Email").fill(a.email);
  await page.getByLabel("Password").fill(a.password);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("**/today");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Test");
  return a;
}
export const saved = (page: Page) => expect(page.locator("#state")).toHaveText("All saved");
export const post = (page: Page, ops: unknown[]) => page.request.post("/api/data", { data: { ops } });
export const data = async (page: Page) => (await page.request.get("/api/data")).json();
export const local = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
