import { defineConfig } from "@playwright/test";

// Tests use their own database and port, so they never touch your real planner.
const DATABASE_URL = process.env.TEST_DATABASE_URL ?? "postgres://localhost:5432/planner_test";
const env = { DATABASE_URL, ALLOW_SIGNUPS: "true", SIGNUPS_PER_HOUR: "100000", NEXT_DIST: ".next-test", PUSH_TEST_HOST: "localhost:3197", WEATHER_TEST_HOST: "localhost:3195", MAIL_HOST: "localhost", MAIL_PORT: "3196", MAIL_USER: "planner@example.test", MAIL_PASSWORD: "not-a-real-one" };

export default defineConfig({
  testDir: "tests",
  timeout: 60_000,
  fullyParallel: true,
  workers: 4,
  use: { baseURL: "http://localhost:3199", channel: "chrome", viewport: { width: 1360, height: 900 }, trace: "retain-on-failure" },
  webServer: { command: "node scripts/setup-db.mjs && npx next build && npx next start -p 3199", url: "http://localhost:3199/signin", env, timeout: 180_000, reuseExistingServer: false },
});
