import { createHash } from "node:crypto";
import { hashPassword, startSession } from "@/lib/auth";
import { tx } from "@/lib/db";
import { fail, readJson, sameSite } from "@/lib/http";

export async function POST(req: Request) {
  if (!sameSite(req)) return fail(403, "That request came from another site");
  const b = await readJson(req, 10_000), token = String(b?.token ?? ""), next = String(b?.password ?? "");
  if (next.length < 10 || next.length > 200) return fail(400, "Use 10 to 200 characters for the new password");
  const old = "That link has been used or is more than an hour old. Ask for a new one";
  if (!/^[\w-]{43}$/.test(token)) return fail(400, old);
  const hash = await hashPassword(next);
  const id = await tx(async (c) => {
    const r = await c.query("delete from password_resets where token_hash = $1 and created_at > now() - interval '1 hour' returning user_id", [createHash("sha256").update(token).digest("hex")]);
    const user = r.rows[0]?.user_id as string | undefined;
    if (!user) return null;
    const u = await c.query("update users set password_hash = $1 where id = $2 returning lower(email) as email", [hash, user]);
    await c.query("delete from password_resets where user_id = $1", [user]);
    await c.query("delete from sessions where user_id = $1", [user]); // signs out everyone who was in
    await c.query("delete from failed_signins where email = $1", [u.rows[0].email]);
    return user;
  });
  if (!id) return fail(400, old);
  await startSession(id);
  return Response.json({ ok: true });
}
