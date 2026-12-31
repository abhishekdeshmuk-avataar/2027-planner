// Copies your planner from DATABASE_URL to SUPABASE_URL, then compares every row. Your own database is only read.
//   npm run db:move            copy, then compare
//   npm run db:move -- --check compare only, change nothing
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import pg from "pg";
import { options } from "../db/options.mjs";

try { process.loadEnvFile(".env"); } catch {}
const TABLES = { // sign-ins are left out on purpose: you sign in once more
  users: ["id", "email", "password_hash", "created_at"],
  items: ["user_id", "collection", "id", "data", "updated_at"],
  photos: ["id", "user_id", "mime", "bytes", "created_at"],
};
const check = process.argv.includes("--check"), { DATABASE_URL: from, SUPABASE_URL: to } = process.env;
const rows = async (db, t) => (await db.query(`select ${TABLES[t].map((c) => (c === "bytes" ? c : `${c}::text as ${c}`)).join(",")} from public.${t} order by ${t === "items" ? 'user_id, collection collate "C", id collate "C"' : "id"}`)).rows;
const why = (e) => e.message || e.code || "no answer";
const print = (list) => { const h = createHash("sha256"); for (const r of list) for (const v of Object.values(r)) { h.update(v); h.update("\0"); } return h.digest("hex"); };

let a, b, open = false;
try {
  if (!from || !to) throw new Error("Put both DATABASE_URL and SUPABASE_URL in .env first");
  if (from === to) throw new Error("DATABASE_URL and SUPABASE_URL are the same database, so there is nothing to copy");
  a = new pg.Client(options(from)); b = new pg.Client(options(to));
  await a.connect().catch((e) => { throw new Error(`Could not reach the database on this computer: ${why(e)}`); });
  await b.connect().catch((e) => { throw /certificate/i.test(e.message) ? new Error("Could not check the Supabase certificate. Download it from the project's database settings and save it as db/supabase-ca.crt") : new Error(`Could not reach Supabase: ${why(e)}`); });
  open = true;
  for (const db of [a, b]) await db.query("set time zone 'UTC'");
  await a.query("begin isolation level repeatable read read only"); // one steady picture, even if you use the app meanwhile
  const mine = {};
  for (const t of Object.keys(TABLES)) mine[t] = await rows(a, t);
  if (!check) {
    await b.query("begin");
    await b.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
    for (const t of Object.keys(TABLES)) if ((await b.query(`select 1 from public.${t} limit 1`)).rowCount) throw new Error("Supabase already has planner data, so nothing was copied. Use --check to compare the two");
    for (const [t, cols] of Object.entries(TABLES)) for (const r of mine[t]) await b.query(`insert into public.${t} (${cols.join(",")}) values (${cols.map((_, i) => `$${i + 1}`).join(",")})`, cols.map((c) => r[c]));
  }
  let same = true;
  for (const t of Object.keys(TABLES)) {
    const theirs = await rows(b, t), ok = theirs.length === mine[t].length && print(theirs) === print(mine[t]);
    same &&= ok;
    console.log(`${t}: ${mine[t].length} here, ${theirs.length} on Supabase, ${ok ? "identical" : "DIFFERENT"}`);
  }
  if (!same) throw new Error(check ? "The two are not the same" : "The copy did not match, so it was undone");
  if (!check) await b.query("commit"); // kept only once every row matches
  console.log(check ? "Both hold the same planner" : "Copied. The app still uses the database on this computer until you change DATABASE_URL");
} catch (e) {
  if (open) await b.query("rollback").catch(() => {});
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await Promise.allSettled([a?.end(), b?.end()]);
}
