import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { pool } from "./db";

const COOKIE = "planner_session";
const DAYS = 60;
const derive = promisify(scrypt) as (p: string, s: Buffer, n: number, o: object) => Promise<Buffer>;
const COST = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const sha = (v: string) => createHash("sha256").update(v).digest("hex");

export type User = { id: string; email: string };

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt, 64, COST)).toString("hex")}`;
}

export async function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":").map((x) => Buffer.from(x, "hex"));
  return timingSafeEqual(await derive(password, salt, 64, COST), hash);
}

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await pool.query("delete from sessions where expires_at < now()");
  await pool.query("insert into sessions (token_hash, user_id, expires_at) values ($1, $2, now() + $3 * interval '1 day')", [sha(token), userId, DAYS]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.COOKIE_SECURE === "true" || !!process.env.VERCEL, path: "/", maxAge: DAYS * 86400 });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await pool.query("delete from sessions where token_hash = $1", [sha(token)]);
  jar.delete(COOKIE);
}

export async function getUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const r = await pool.query<User>("select u.id, u.email from sessions s join users u on u.id = s.user_id where s.token_hash = $1 and s.expires_at > now()", [sha(token)]);
  return r.rows[0] ?? null;
}
