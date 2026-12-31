import { expect, test, type Page } from "@playwright/test";
import { createDecipheriv, createECDH, createPublicKey, hkdfSync, randomBytes, verify } from "node:crypto";
import { createServer, type Server } from "node:http";
import pg from "pg";
import { data, local, post, signUp } from "./helpers";

// A stand-in for Apple's and Google's notification services, which opens each message the way a phone does.
test.describe.configure({ mode: "serial" });
type Got = { path: string; body: Buffer; head: Record<string, any> };
let got: Got[] = [], answer = 201, server: Server;
const db = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL ?? "postgres://localhost:5432/planner_test" });
test.beforeAll(async () => { server = createServer((q, r) => { const c: Buffer[] = []; q.on("data", (d) => c.push(d)); q.on("end", () => { got.push({ path: q.url!, body: Buffer.concat(c), head: q.headers }); r.writeHead(answer).end(); }); }); await new Promise<void>((f) => server.listen(3197, f)); });
test.afterAll(async () => { server.close(); await db.end(); });
test.beforeEach(() => { got = []; answer = 201; });

const phone = () => { const e = createECDH("prime256v1"); e.generateKeys(); const auth = randomBytes(16), path = `/${randomBytes(8).toString("hex")}`; return { e, auth, path, sub: { endpoint: `http://localhost:3197${path}`, keys: { p256dh: e.getPublicKey().toString("base64url"), auth: auth.toString("base64url") } } }; };
type Phone = ReturnType<typeof phone>;
const mix = (salt: Buffer, key: Buffer, info: Buffer, n: number) => Buffer.from(hkdfSync("sha256", key, salt, info, n));
function open(p: Phone, b: Buffer) {
  const salt = b.subarray(0, 16), theirs = b.subarray(21, 86), text = b.subarray(86);
  const key = mix(p.auth, p.e.computeSecret(theirs), Buffer.concat([Buffer.from("WebPush: info\0"), p.e.getPublicKey(), theirs]), 32);
  const d = createDecipheriv("aes-128-gcm", mix(salt, key, Buffer.from("Content-Encoding: aes128gcm\0"), 16), mix(salt, key, Buffer.from("Content-Encoding: nonce\0"), 12));
  d.setAuthTag(text.subarray(-16));
  const out = Buffer.concat([d.update(text.subarray(0, -16)), d.final()]);
  expect(out.at(-1)).toBe(2);
  return JSON.parse(out.subarray(0, -1).toString());
}
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const on = (page: Page, p: Phone, z = zone) => page.request.post("/api/push", { data: { ...p.sub, zone: z } });
const clock = async (page: Page, key?: string) => page.request.post("/api/push/run", { headers: { Authorization: `Bearer ${key ?? (await db.query("select value from app_keys where name = 'clock'")).rows[0]?.value}` } });
const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
const reminder = (id: string, at: Date, d: object = {}) => ({ c: "reminders", id, kind: "set", data: { text: `Do ${id}`, date: local(at), time: hhmm(at), repeat: "none", done: false, at: 1, ...d } });
const ago = (min: number) => new Date(Date.now() - min * 60_000);
const old = (p: Phone) => db.query("update push_devices set created_at = now() - interval '1 day' where endpoint = $1", [p.sub.endpoint]);

test("a due reminder reaches the phone once, locked and signed; others stay quiet", async ({ page }) => {
  await signUp(page);
  const p = phone();
  expect((await on(page, p)).ok()).toBe(true);
  await old(p);
  await clock(page, "x"); // makes the key the first time
  await post(page, [reminder("now", ago(2)), reminder("done", ago(2), { done: true }), reminder("later", ago(-60)), reminder("ancient", ago(60 * 24 * 3)), reminder("waiting", ago(2), { later: Date.now() + 3_600_000 }), reminder("odd", ago(2), { date: "2027-02-31", time: "99:99" })]);
  await clock(page);
  await clock(page);
  const mine = got.filter((x) => x.path === p.path);
  expect(mine.map((x) => open(p, x.body))).toEqual([{ title: "Do now", body: "From your planner", tag: "now" }]);
  // the signature is checked by the real services, so check it here too
  const [, t, k] = mine[0].head.authorization.match(/^vapid t=(.+), k=(.+)$/), [h, c, s] = t.split("."), pub = Buffer.from(k, "base64url");
  const key = createPublicKey({ format: "jwk", key: { kty: "EC", crv: "P-256", x: pub.subarray(1, 33).toString("base64url"), y: pub.subarray(33).toString("base64url") } });
  expect(verify("sha256", Buffer.from(`${h}.${c}`), { key, dsaEncoding: "ieee-p1363" }, Buffer.from(s, "base64url"))).toBe(true);
  expect(JSON.parse(Buffer.from(c, "base64url").toString()).aud).toBe("http://localhost:3197");
  expect(k).toBe((await (await page.request.get("/api/push")).json()).key);
});

test("a failed send is tried again, a moved reminder rings again, and a phone that left is forgotten", async ({ page }) => {
  await signUp(page);
  const p = phone(), mine = () => got.filter((x) => x.path === p.path).length, there = async () => (await db.query("select 1 from push_devices where endpoint = $1", [p.sub.endpoint])).rowCount;
  await on(page, p); await old(p);
  await post(page, [reminder("a", ago(3))]);
  answer = 500; await clock(page); expect(mine()).toBe(1);
  answer = 201; await clock(page); await clock(page); expect(mine()).toBe(2);
  await post(page, [reminder("a", ago(1))]); await clock(page); expect(mine()).toBe(3);
  await post(page, [reminder("b", ago(1))]); answer = 410; await clock(page); expect(await there()).toBe(0);
});

test("the time is the one where the phone is", async ({ page }) => {
  await signUp(page);
  const p = phone(), tokyo = new Date(new Date(Date.now() - 120_000).toLocaleString("en-US", { timeZone: "Asia/Tokyo" }));
  await on(page, p, "Asia/Tokyo"); await old(p);
  await post(page, [reminder("t", tokyo)]);
  await clock(page);
  expect(got.filter((x) => x.path === p.path)).toHaveLength(1);
});

test("strangers cannot run the clock, other addresses are refused, and nobody can touch your devices", async ({ page, browser }) => {
  expect((await clock(page, "wrong")).status()).toBe(401);
  expect((await page.request.post("/api/push/run")).status()).toBe(401);
  expect((await page.request.get("/api/push")).status()).toBe(401);
  await signUp(page);
  const p = phone();
  for (const endpoint of ["http://169.254.169.254/x", "https://example.com/x", "https://fcm.googleapis.com.example.com/x", "https://fcm.googleapis.com:8443/x", "file:///etc/passwd", ""]) expect((await page.request.post("/api/push", { data: { ...p.sub, endpoint, zone } })).status(), endpoint).toBe(400);
  expect((await on(page, p, "Mars/Base")).status()).toBe(400);
  expect((await page.request.post("/api/push", { data: { ...p.sub, keys: { p256dh: "x", auth: "y" }, zone } })).status()).toBe(400);
  await on(page, p);
  const other = await (await browser.newContext({ baseURL: "http://localhost:3199" })).newPage();
  await signUp(other);
  expect((await other.request.post("/api/push/test", { data: { endpoint: p.sub.endpoint } })).status()).toBe(404);
  await other.request.delete("/api/push", { data: { endpoint: p.sub.endpoint } });
  expect((await page.request.post("/api/push/test", { data: { endpoint: p.sub.endpoint } })).ok()).toBe(true);
  expect(open(p, got.at(-1)!.body).title).toBe("It works");
});

test("the switch: on, a test, off, and signing out turns it off", async ({ page, context }) => {
  await context.grantPermissions(["notifications"], { origin: "http://localhost:3199" });
  const p = phone();
  await page.addInitScript(({ endpoint, keys }) => { // this browser has no notification service behind it, so the address is ours
    let s: any = null; // forgotten on reload, like a browser that lost it
    const sub = { endpoint, toJSON: () => ({ endpoint, keys }), unsubscribe: async () => { s = null; return true; } };
    Object.defineProperty(ServiceWorkerRegistration.prototype, "pushManager", { get: () => ({ getSubscription: async () => s, subscribe: async () => (s = sub) }) });
    Object.defineProperty(Notification, "permission", { get: () => "default" }); Notification.requestPermission = async () => "granted";
  }, p.sub);
  await signUp(page);
  await page.getByRole("link", { name: "Settings" }).first().click();
  const box = page.getByRole("group", { name: "Notifications" }), there = async () => (await db.query("select 1 from push_devices where endpoint = $1", [p.sub.endpoint])).rowCount;
  await box.getByRole("button", { name: "Turn on notifications" }).click();
  await box.getByRole("button", { name: "Send a test" }).click();
  await expect(page.locator("#toast")).toContainText("Sent");
  expect(open(p, got.at(-1)!.body).title).toBe("It works");
  await box.getByRole("button", { name: "Turn off" }).click();
  await expect(box.getByRole("button", { name: "Turn on notifications" })).toBeVisible();
  expect(await there()).toBe(0);
  await box.getByRole("button", { name: "Turn on notifications" }).click();
  await expect(box.getByRole("button", { name: "Turn off" })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/signin");
  expect(await there()).toBe(0);
});

test("an iPhone is told to use the Home Screen, a tap on a notification opens the reminders, and the app can be installed", async ({ browser }) => {
  const c = await browser.newContext({ baseURL: "http://localhost:3199", userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0 Mobile/15E148 Safari/604.1", viewport: { width: 390, height: 800 } }), page = await c.newPage();
  await page.addInitScript(() => { delete (window as any).PushManager; });
  await signUp(page);
  await page.goto("/settings");
  await expect(page.getByRole("group", { name: "Notifications" })).toContainText("Add to Home Screen");
  await page.goto("/today#reminders");
  await expect(page.getByRole("heading", { name: "Reminders" })).toBeVisible();
  expect(new URL(page.url()).hash).toBe("");
  const m = await (await page.request.get("/manifest.webmanifest")).json();
  expect(m.display).toBe("standalone");
  for (const f of [...m.icons.map((i: any) => i.src), "/apple-icon.png", "/badge.png", "/sw.js"]) expect((await page.request.get(f)).ok(), f).toBe(true);
  expect(Object.keys(await data(page))).not.toContain("push");
});
