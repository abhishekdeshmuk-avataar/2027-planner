import { hashPassword, startSession } from "@/lib/auth";
import { pool, tx } from "@/lib/db";
import { fail, readJson, sameSite } from "@/lib/http";

export async function POST(req: Request) {
  if (!sameSite(req)) return fail(403, "That request came from another site");
  if (process.env.ALLOW_SIGNUPS === "false") return fail(403, "New accounts are switched off");
  const b = await readJson(req, 10_000);
  const email = String(b?.email ?? "").trim().toLowerCase();
  const name = String(b?.name ?? "").trim().slice(0, 60);
  const password = String(b?.password ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return fail(400, "Enter a full email address");
  if (password.length < 10) return fail(400, "Use at least 10 characters for the password");
  if (password.length > 200) return fail(400, "That password is too long");
  const recent = await pool.query("select count(*)::int as n from users where created_at > now() - interval '1 hour'"); // slows down anyone making accounts in bulk
  if (recent.rows[0].n >= Number(process.env.SIGNUPS_PER_HOUR || 30)) return fail(429, "Many people are joining right now. Try again in an hour");
  const hash = await hashPassword(password);
  try {
    const id = await tx(async (c) => {
      const r = await c.query("insert into users (email, password_hash) values ($1, $2) returning id", [email, hash]);
      await c.query("insert into items (user_id, collection, id, data) values ($1, 'settings', 'settings', $2)", [r.rows[0].id, JSON.stringify({ name: name.replaceAll("\0", "") })]);
      return r.rows[0].id as string;
    });
    await startSession(id);
    return Response.json({ ok: true });
  } catch (e: any) {
    if (e.code === "23505") return fail(409, "There is already an account with that email. Sign in instead");
    throw e;
  }
}
