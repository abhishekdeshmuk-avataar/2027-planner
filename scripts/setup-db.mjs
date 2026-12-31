// Creates the database if it is missing, then applies db/schema.sql.
import { readFile } from "node:fs/promises";
import pg from "pg";
import { options } from "../db/options.mjs";

try { process.loadEnvFile(".env"); } catch {}
const url = process.env.DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL in .env first");

let client = new pg.Client(options(url));
try {
  await client.connect();
} catch (e) {
  if (e.code !== "3D000") throw e;
  const admin = new URL(url);
  const name = decodeURIComponent(admin.pathname.slice(1));
  admin.pathname = "/postgres";
  const a = new pg.Client(options(admin.href));
  await a.connect();
  await a.query(`create database ${pg.escapeIdentifier(name)}`);
  await a.end();
  console.log(`Created database ${name}`);
  client = new pg.Client(options(url));
  await client.connect();
}
await client.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
await client.end();
console.log("Database is ready");
