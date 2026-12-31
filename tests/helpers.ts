import { expect, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";

export const account = () => ({ name: "Test", email: `t${randomBytes(6).toString("hex")}@example.test`, password: randomBytes(12).toString("hex") });
export async function signUp(page: Page, a = account()) {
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
