import { createHash, randomBytes } from "node:crypto";
import { after } from "next/server";
import { pool } from "@/lib/db";
import { fail, readJson, sameSite } from "@/lib/http";
import { canMail, mail, mailable } from "@/lib/mail";
import { site } from "@/lib/site";

const EACH = 3, ALL = 60; // emails an hour

export async function POST(req: Request) {
  if (!sameSite(req)) return fail(403, "That request came from another site");
  if (!canMail()) return fail(503, "Password emails are not set up yet");
  const email = String((await readJson(req, 10_000))?.email ?? "").trim().toLowerCase();
  if (!mailable(email)) return fail(400, "Enter a full email address");
  const from = site(req);
  // The answer is the same, and as quick, whether or not there is such an account
  after(async () => {
    try {
      await pool.query("delete from password_resets where created_at < now() - interval '1 hour'");
      const u = (await pool.query("select u.id, (select count(*)::int from password_resets where user_id = u.id) as mine, (select count(*)::int from password_resets) as n from users u where lower(u.email) = $1", [email])).rows[0];
      if (!u || u.mine >= EACH || u.n >= ALL) return;
      const token = randomBytes(32).toString("base64url"), link = `${from}/new-password#${token}`; // after the #, so it never reaches a server log
      await pool.query("insert into password_resets (token_hash, user_id) values ($1, $2)", [createHash("sha256").update(token).digest("hex"), u.id]);
      await mail(email, "Choose a new password for your planner",
        `Someone asked for a new password for your 2027 planner.\n\nChoose one here. The link works once, for an hour:\n${link}\n\nIf this was not you, ignore this email. Your password stays as it is.\n`,
        `<div style="font:16px/1.55 -apple-system,Segoe UI,sans-serif;color:#2f2546;max-width:460px;margin:24px auto;padding:28px;background:#f6f0fd;border-radius:20px"><h1 style="font:600 25px Georgia,serif;margin:0 0 12px">Choose a new password</h1><p>Someone asked for a new password for your 2027 planner. The link works once, for an hour.</p><p style="margin:24px 0"><a href="${link}" style="background:#5f4390;color:#fff;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:14px;display:inline-block">Choose a new password</a></p><p style="font-size:14px;color:#685d80;margin-bottom:0">If this was not you, ignore this email. Your password stays as it is.</p></div>`);
    } catch (e) { console.error("A password email did not go out:", (e as Error).message); }
  });
  return Response.json({ ok: true });
}
