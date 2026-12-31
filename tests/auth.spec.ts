import { expect, test } from "@playwright/test";
import { account, data, post, signUp } from "./helpers";

test("sign up, sign out, sign in, wrong password", async ({ page }) => {
  await page.goto("/today");
  await expect(page).toHaveURL(/signin/);
  const a = await signUp(page);
  await page.goto("/settings");
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/signin");
  expect((await page.request.get("/api/data")).status()).toBe(401);
  await page.getByLabel("Email").fill(a.email);
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator(".late")).toContainText("do not match");
  await page.getByLabel("Password").fill(a.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/today");
  await page.goto("/signin");
  await expect(page).toHaveURL(/today/);
});

test("one person can never see or change another's planner", async ({ browser }) => {
  const A = await browser.newPage(), B = await browser.newPage();
  await signUp(A);
  await signUp(B);
  await post(A, [{ c: "todos", id: "same", kind: "set", data: { text: "private to A", scope: "daily" } }]);
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
  const { id } = await (await A.request.post("/api/photos", { data: jpg })).json();
  expect((await A.request.get(`/api/photos/${id}`)).status()).toBe(200);
  expect((await B.request.get(`/api/photos/${id}`)).status()).toBe(404);
  await B.request.delete(`/api/photos/${id}`);
  expect((await A.request.get(`/api/photos/${id}`)).status()).toBe(200);
  expect(JSON.stringify(await data(B))).not.toContain("private to A");
  await post(B, [{ c: "todos", id: "same", kind: "del" }]);
  await post(B, [{ c: "todos", id: "same", kind: "set", data: { text: "B's own" } }]);
  expect((await data(A)).todos.same.text).toBe("private to A");
});

test("bad requests are refused", async ({ page }) => {
  await signUp(page);
  const bad = async (op: unknown) => expect((await post(page, [op])).status()).toBe(400);
  await bad({ c: "users", id: "x", kind: "set", data: {} });
  await bad({ c: "todos", id: "a/b", kind: "set", data: {} });
  await bad({ c: "todos", id: "x", kind: "set", data: "text" });
  await bad({ c: "todos", id: "x", kind: "set", data: { t: "x".repeat(300_000) } });
  const cross = await page.request.post("/api/data", { data: { ops: [] }, headers: { Origin: "https://evil.example" } });
  expect(cross.status()).toBe(403);
  expect((await page.request.post("/api/photos", { data: Buffer.from("<svg onload=alert(1)>") })).status()).toBe(400);
  expect((await post(page, [{ c: "todos", id: "nul", kind: "set", data: { text: "a\0b\ud800" } }])).status()).toBe(200);
  await post(page, [{ c: "todos", id: "ghost", kind: "merge", data: { done: true } }]);
  expect((await data(page)).todos.ghost).toBeUndefined();
});

test("too many wrong passwords locks the email for a while", async ({ page }) => {
  const a = account();
  await signUp(page, a);
  const go = (password: string) => page.request.post("/api/auth/signin", { data: { email: a.email, password } });
  for (let i = 0; i < 10; i++) expect((await go("wrong")).status()).toBe(401);
  expect((await go(a.password)).status()).toBe(429);
});

test("changing the password signs out other devices", async ({ page, browser }) => {
  const a = await signUp(page), other = await browser.newPage();
  await other.request.post("/api/auth/signin", { data: a });
  expect((await other.request.get("/api/data")).status()).toBe(200);
  await page.goto("/settings");
  await page.getByLabel("Current password").fill(a.password);
  await page.getByLabel("New password").fill(a.password + "2");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.locator("#toast")).toContainText("Password changed");
  expect((await other.request.get("/api/data")).status()).toBe(401);
  expect((await page.request.get("/api/data")).status()).toBe(200);
});

test("photo space has a limit, and removing one makes room", async ({ page }) => {
  await signUp(page);
  const big = Buffer.alloc(4 * 1024 * 1024); big.set([0xff, 0xd8, 0xff, 0xe0]);
  const add = () => page.request.post("/api/photos", { data: big });
  let id = "";
  for (let i = 0; i < 10; i++) { const r = await add(); expect(r.status()).toBe(200); id = (await r.json()).id; }
  expect((await add()).status()).toBe(413);
  await page.request.delete(`/api/photos/${id}`);
  expect((await add()).status()).toBe(200);
});
