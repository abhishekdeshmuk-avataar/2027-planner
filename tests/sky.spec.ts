import { expect, test } from "@playwright/test";
import { createServer, type Server } from "node:http";
import { lightAt, moonOn, seasonOf, sunTimes } from "../lib/almanac";
import { gust, wind, world } from "../lib/weather";
import { data, post, saved, signUp } from "./helpers";

const DELHI = { name: "Delhi", lat: 28.61, lon: 77.21 }, LONDON = { name: "London", lat: 51.51, lon: -0.13 }, AUCKLAND = { name: "Auckland", lat: -36.85, lon: 174.76 };
const utc = (s: string) => Date.parse(s + "Z"), close = (a: number | null, b: number) => expect(Math.abs(a! - b) / 60_000).toBeLessThan(4);

test("the sun rises and sets when the almanac says", () => {
  const d = sunTimes(utc("2026-06-21T07:00"), DELHI), l = sunTimes(utc("2026-12-21T12:00"), LONDON);
  close(d.rise, utc("2026-06-20T23:54")); close(d.set, utc("2026-06-21T13:52"));
  close(l.rise, utc("2026-12-21T08:04")); close(l.set, utc("2026-12-21T15:53"));
  expect(sunTimes(utc("2026-06-21T12:00"), { name: "Tromso", lat: 69.65, lon: 18.96 })).toMatchObject({ rise: null, up: true });
  expect(sunTimes(utc("2026-12-21T12:00"), { name: "Tromso", lat: 69.65, lon: 18.96 })).toMatchObject({ rise: null, up: false });
});
test("the light follows the sun over the city, and the clock without one", () => {
  const at = (s: string) => lightAt(new Date(utc(s)), LONDON);
  expect([at("2026-12-21T07:00"), at("2026-12-21T08:30"), at("2026-12-21T12:00"), at("2026-12-21T15:30"), at("2026-12-21T17:00")]).toEqual(["night", "morning", "day", "evening", "night"]);
  expect(at("2026-06-21T20:00")).toBe("evening"); // a long summer day
  expect([4, 9, 13, 18, 21].map((h) => lightAt(new Date(2027, 0, 5, h)))).toEqual(["night", "morning", "day", "evening", "night"]);
});
test("the moon has its true shape", () => {
  for (const s of ["2024-04-08T18:21", "2026-08-12T17:37"]) expect(moonOn(utc(s)).lit).toBeLessThan(0.01);
  for (const s of ["2025-03-14T06:55", "2026-03-03T11:38"]) expect(moonOn(utc(s)).lit).toBeGreaterThan(0.99);
  expect(moonOn(utc("2026-08-17T12:00")).grows).toBe(true); expect(moonOn(utc("2026-03-09T12:00")).grows).toBe(false);
});
test("the seasons turn with the month, and turn round in the south", () => {
  expect([0, 3, 6, 9].map((m) => seasonOf(new Date(2027, m, 15)))).toEqual(["winter", "spring", "rains", "autumn"]);
  expect(seasonOf(new Date(2027, 9, 15), AUCKLAND)).toBe("spring");
});
test("gusts come and go, roll from left to right, and are stronger on a windy day", () => {
  const all = (x = 500) => Array.from({ length: 3000 }, (_, i) => gust(x, i / 10)), calmShare = all().filter((v) => v < 0.02).length / 3000;
  expect(calmShare).toBeGreaterThan(0.35); expect(calmShare).toBeLessThan(0.9); expect(Math.max(...all())).toBeGreaterThan(0.5);
  for (const t of [70, 123, 260]) expect(gust(790, t + 1)).toBeCloseTo(gust(500, t), 0);
  for (let i = 1; i < 3000; i++) expect(Math.abs(wind(500, i / 60) - wind(500, (i - 1) / 60))).toBeLessThan(0.08); // never a jump
  world.now = { rain: 0, snow: 0, wind: 45 }; const strong = Math.max(...all()); world.now = { rain: 0, snow: 0, wind: 0 }; expect(strong).toBeGreaterThan(Math.max(...all()) * 2); world.now = null;
});

test.describe("your city", () => {
  test.describe.configure({ mode: "serial" });
  let server: Server, asked: string[] = [], sky: Record<string, number> = {};
  test.beforeAll(() => new Promise<void>((done) => {
    server = createServer((q, r) => {
      asked.push(q.url! + " " + JSON.stringify(q.headers)); r.setHeader("content-type", "application/json");
      if (q.url!.includes("Nowhere")) return r.end("{}");
      r.end(JSON.stringify(q.url!.startsWith("/v1/search") ? { results: [{ name: "Testville", admin1: "North", country: "Testland", latitude: 51.50853, longitude: -0.12574 }] } : { current: sky }));
    }).listen(3195, done);
  }));
  test.afterAll(() => { server.close(); });

  test("search, choose and remove a city", async ({ page }) => {
    const a = await signUp(page); asked = [];
    await page.goto("/settings");
    const box = page.getByLabel("Your city");
    await box.fill("Nowhere"); await expect(page.getByText("No city with that name")).toBeVisible();
    await box.fill("Testv"); await page.getByRole("button", { name: "Testville" }).click();
    await expect(page.getByText(/over Testville\. Today the sun rises at .+ and sets at/)).toBeVisible();
    await saved(page); expect((await data(page)).settings.settings.city).toEqual({ name: "Testville", lat: 51.51, lon: -0.13 });
    expect(asked.join("\n")).not.toContain(a.email); expect(asked.join("\n")).not.toContain("planner_");
    await page.setViewportSize({ width: 390, height: 844 }); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.getByRole("button", { name: "Remove Testville" }).click(); await expect(page.getByLabel("Your city")).toBeVisible();
    await saved(page); await page.reload(); await expect(page.getByLabel("Your city")).toBeVisible();
  });
  test("the weather is read as rain, snow or dry", async ({ page }) => {
    await signUp(page); const get = async (lat: number) => (await page.request.get(`/api/weather?lat=${lat}&lon=10.123`)).json();
    sky = { precipitation: 1.4, snowfall: 0, weather_code: 63, wind_speed_10m: 22 }; expect(await get(11)).toEqual({ rain: 1, snow: 0, wind: 22 });
    sky = { precipitation: 0.2, snowfall: 0.1, weather_code: 73, wind_speed_10m: 5 }; expect(await get(12)).toMatchObject({ rain: 0, snow: 0.55 });
    sky = { precipitation: 0, snowfall: 0, weather_code: 3, wind_speed_10m: 5 }; expect(await get(13)).toMatchObject({ rain: 0, snow: 0 });
    for (const bad of ["", "?lat=95&lon=1", "?lat=abc&lon=1", "?q=a", `?q=${"x".repeat(80)}`]) expect((await page.request.get(`/api/weather${bad}`)).status()).toBe(400);
  });
  test("only for people who are signed in", async ({ request }) => { expect((await request.get("/api/weather?q=Paris")).status()).toBe(401); });
  test("when it rains there, it rains in the scene, and the light is theirs", async ({ page }) => {
    sky = { precipitation: 2, snowfall: 0, weather_code: 65, wind_speed_10m: 30 };
    await page.clock.install({ time: new Date("2026-12-21T16:50:00Z") }); // dark in London, still light by a clock that says ten to five
    await signUp(page); await post(page, [{ c: "settings", id: "settings", kind: "merge", data: { scene: "peaks", city: { name: "London", lat: 51.51, lon: -0.14 } } }]);
    const errors: string[] = []; page.on("pageerror", (e) => errors.push(e.message));
    const got = page.waitForResponse((r) => r.url().includes("/api/weather?lat=51.51")); await page.goto("/today"); expect(await (await got).json()).toMatchObject({ rain: 1 });
    await expect(page.locator(".hero")).toHaveAttribute("data-t", "night");
    await page.getByRole("button", { name: "Midday" }).click(); await expect(page.locator(".hero")).toHaveAttribute("data-t", "day"); // you can still look at another time
    await page.clock.runFor(8000); expect(errors).toEqual([]);
  });
});
