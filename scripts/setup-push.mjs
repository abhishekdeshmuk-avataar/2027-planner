// Starts the clock that sends reminders: every minute the database looks for due ones and, only if there are any, calls the app.
// Safe to run again. `npm run push:setup https://your-site` sets it up, `npm run push:setup off` stops it.
import { randomBytes } from "node:crypto";
import pg from "pg";
import { options } from "../db/options.mjs";

try { process.loadEnvFile(".env"); } catch {}
const to = process.argv[2];
if (to !== "off" && !/^https:\/\/[a-z0-9.-]+$/.test(to ?? "")) { console.error("Give the address of your site, like https://your-planner.vercel.app"); process.exit(1); }
const c = new pg.Client(options(process.env.SUPABASE_URL));
await c.connect();
await c.query("create extension if not exists pg_cron");
await c.query("create extension if not exists pg_net");
if (to === "off") await c.query("select cron.unschedule(jobid) from cron.job where jobname = 'planner-reminders'");
else {
  await c.query("insert into app_keys (name, value) values ('clock', $1) on conflict do nothing", [randomBytes(32).toString("base64url")]);
  await c.query("select cron.schedule('planner-reminders', '* * * * *', $1)", [
    `select net.http_post(url := '${to}/api/push/run', headers := jsonb_build_object('Authorization', 'Bearer ' || (select value from public.app_keys where name = 'clock')), timeout_milliseconds := 30000) where exists (select 1 from public.push_waiting)`]);
  // cron keeps a line for every run, so old ones are cleared once a day
  await c.query("select cron.schedule('planner-reminders-tidy', '17 3 * * *', $$delete from cron.job_run_details where end_time < now() - interval '3 days'$$)");
}
console.log((await c.query("select jobname, schedule, active from cron.job where jobname like 'planner-%'")).rows);
await c.end();
