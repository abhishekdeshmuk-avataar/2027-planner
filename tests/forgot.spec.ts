import { expect, test, type Page } from "@playwright/test";
import { createServer, type Server } from "node:net";
import pg from "pg";
import { account, signUp } from "./helpers";

// A small mail server that keeps what it is given.
test.describe.configure({ mode: "serial" });
let box: { to: string[]; raw: string; login: string }[] = [], server: Server;
const db = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL ?? "postgres://localhost:5432/planner_test" });
test.beforeAll(async () => {
  server = createServer((s) => {
    let buf = "", body = false, m = { to: [] as string[], raw: "", login: "" };
    s.write("220 hello\r\n"); s.on("error", () => {});
    s.on("data", (d) => {
      buf += d;
      for (;;) {
        if (body) { const i = buf.indexOf("\r\n.\r\n"); if (i < 0) return; m.raw = buf.slice(0, i); buf = buf.slice(i + 5); body = false; box.push(m); s.write("250 kept\r\n"); continue; }
        const i = buf.indexOf("\r\n"); if (i < 0) return;
        const l = buf.slice(0, i); buf = buf.slice(i + 2);
        if (l.startsWith("EHLO")) s.write("250-hello\r\n250-SIZE 1000000\r\n250 AUTH PLAIN\r\n");
        else if (l.startsWith("AUTH PLAIN ")) { m.login = Buffer.from(l.slice(11), "base64").toString(); s.write("235 in\r\n"); }
        else if (l.startsWith("RCPT TO:")) { m.to.push(l.slice(8)); s.write("250 ok\r\n"); }
        else if (l === "DATA") { body = true; s.write("354 go\r\n"); }
        else if (l === "QUIT") s.end("221 bye\r\n"); else s.write("250 ok\r\n");
      }
    });
  });
  await new Promise<void>((f) => server.listen(3196, f));
});
test.afterAll(async () => { server.close(); await db.end(); });
test.beforeEach(async () => { box = []; await db.query("delete from password_resets"); });

const parts = (raw: string) => [...raw.matchAll(/Content-Type: text\/(plain|html)[^]*?\r\n\r\n([^]*?)\r\n--/g)].map((m) => Buffer.from(m[2], "base64").toString());
const ask = (page: Page, email: string) => page.request.post("/api/auth/forgot", { data: { email } });
const mailTo = async (email: string) => { await expect.poll(() => box.filter((m) => m.to.includes(`<${email}>`)).length).toBeGreaterThan(0); return box.filter((m) => m.to.includes(`<${email}>`)).at(-1)!; };
const linkIn = (raw: string) => parts(raw)[0].match(/http\S+/)![0];

test("forget the password, get the email, choose a new one, and everyone else is signed out", async ({ page, browser }) => {
  const a = await signUp(page), fresh = "a-brand-new-password", other = await (await browser.newContext({ baseURL: "http://localhost:3199" })).newPage();
  await other.goto("/signin");
  await other.getByRole("link", { name: "Forgot your password?" }).click();
  await expect(other.getByRole("heading", { name: "Forgot your password?" })).toBeVisible(); // the sign-in page has an Email box too
  await other.getByLabel("Email").fill(a.email.toUpperCase());
  await other.getByRole("button", { name: "Email me a link" }).click();
  await expect(other.getByRole("heading", { name: "Check your email" })).toBeVisible();
  const m = await mailTo(a.email), [text, html] = parts(m.raw), link = linkIn(m.raw);
  expect(m.login).toBe("\0planner@example.test\0not-a-real-one");
  expect(html).toContain(link); expect(text).toContain("works once"); expect(m.raw).not.toContain(link);
  expect(link).toMatch(/^http:\/\/localhost:3199\/new-password#[\w-]{43}$/);
  expect((await db.query("select token_hash from password_resets")).rows.every((r) => !link.includes(r.token_hash))).toBe(true);
  await other.goto(link);
  await expect.poll(() => other.url()).toBe("http://localhost:3199/new-password"); // the secret leaves the address bar
  await other.getByLabel("New password").fill(fresh);
  await other.getByRole("button", { name: "Save and sign in" }).click();
  await other.waitForURL("**/today");
  await page.goto("/today"); await page.waitForURL("**/signin");
  expect((await page.request.post("/api/auth/signin", { data: { email: a.email, password: a.password } })).status()).toBe(401);
  expect((await page.request.post("/api/auth/signin", { data: { email: a.email, password: fresh } })).ok()).toBe(true);
  // the same link again
  await page.goto("/today"); await page.goto(link); await page.getByLabel("New password").fill("yet-another-password"); await page.getByRole("button", { name: "Save and sign in" }).click();
  await expect(page.locator(".late")).toContainText("used or is more than an hour old");
  await expect(page.getByRole("link", { name: "Get a new link" })).toBeVisible();
});

test("an unknown address gets the same answer and no email, and links are limited and run out", async ({ page }) => {
  const a = await signUp(page), nobody = account().email;
  expect(await (await ask(page, nobody)).json()).toEqual(await (await ask(page, a.email)).json());
  const link = linkIn((await mailTo(a.email)).raw);
  for (let i = 0; i < 5; i++) { await ask(page, a.email); await page.waitForTimeout(150); }
  expect(box.filter((m) => m.to.includes(`<${a.email}>`))).toHaveLength(3);
  expect(box.some((m) => m.to.includes(`<${nobody}>`))).toBe(false);
  const reset = (token: string, password = "long-enough-password") => page.request.post("/api/auth/reset", { data: { token, password } });
  expect((await reset(link.split("#")[1], "short")).status()).toBe(400); // and the link still works after that
  expect((await reset("x".repeat(43))).status()).toBe(400);
  await db.query("update password_resets set created_at = now() - interval '61 minutes'");
  expect((await reset(link.split("#")[1])).status()).toBe(400);
  expect((await page.request.post("/api/auth/signin", { data: { email: a.email, password: a.password } })).ok()).toBe(true);
});

test("addresses that try to add someone are refused, and so is another website", async ({ page }) => {
  for (const e of ["a@b.test\r\nRCPT TO:<x@y.test>", "a@b.test,x@y.test", "<a@b.test>", "nope", ""]) expect((await ask(page, e)).status(), JSON.stringify(e)).toBe(400);
  for (const u of ["forgot", "reset"]) expect((await page.request.post(`/api/auth/${u}`, { headers: { Origin: "https://evil.example" }, data: { email: "a@b.test" } })).status()).toBe(403);
  // an address planted in the request does not end up in the email's link
  expect(box).toHaveLength(0);
});
