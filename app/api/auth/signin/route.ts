import { checkPassword, hashPassword, startSession } from "@/lib/auth";
import { pool } from "@/lib/db";
import { fail, readJson, sameSite } from "@/lib/http";

let decoy: Promise<string> | undefined;

export async function POST(req: Request) {
  if (!sameSite(req)) return fail(403, "That request came from another site");
  const b = await readJson(req, 10_000);
  const email = String(b?.email ?? "").trim().toLowerCase().slice(0, 254).replaceAll("\0", "");
  const password = String(b?.password ?? "").slice(0, 200);
  await pool.query("delete from failed_signins where at < now() - interval '15 minutes'");
  const tries = await pool.query("select count(*)::int as n from failed_signins where email = $1", [email]);
  if (tries.rows[0].n >= 10) return fail(429, "Too many tries. Wait 15 minutes, then try again");
  const r = await pool.query("select id, password_hash from users where lower(email) = $1", [email]);
  // An unknown email takes as long as a wrong password, so it gives nothing away.
  const ok = await checkPassword(password, r.rows[0]?.password_hash ?? (await (decoy ??= hashPassword("decoy"))));
  if (!ok || !r.rows[0]) {
    await pool.query("insert into failed_signins (email) values ($1)", [email]);
    return fail(401, "That email and password do not match");
  }
  await pool.query("delete from failed_signins where email = $1", [email]);
  await startSession(r.rows[0].id);
  return Response.json({ ok: true });
}
