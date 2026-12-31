import { checkPassword, hashPassword, startSession } from "@/lib/auth";
import { pool } from "@/lib/db";
import { fail, readJson, withUser } from "@/lib/http";

export const POST = withUser(async (req, user) => {
  const b = await readJson(req, 10_000);
  const next = String(b?.next ?? "");
  if (next.length < 10 || next.length > 200) return fail(400, "Use 10 to 200 characters for the new password");
  const r = await pool.query("select password_hash from users where id = $1", [user.id]);
  if (!(await checkPassword(String(b?.current ?? "").slice(0, 200), r.rows[0].password_hash))) return fail(400, "Your current password is not right");
  await pool.query("update users set password_hash = $1 where id = $2", [await hashPassword(next), user.id]);
  await pool.query("delete from sessions where user_id = $1", [user.id]); // signs out every other device
  await startSession(user.id);
  return Response.json({ ok: true });
});
