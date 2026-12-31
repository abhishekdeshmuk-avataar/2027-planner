import { pool } from "@/lib/db";
import { fail, withUser } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };
const UUID = /^[0-9a-f-]{36}$/;

export const GET = withUser<Ctx>(async (_req, user, { params }) => {
  const { id } = await params;
  const r = UUID.test(id) ? await pool.query("select mime, bytes from photos where id = $1 and user_id = $2", [id, user.id]) : null;
  if (!r?.rowCount) return fail(404, "No such photo");
  return new Response(new Uint8Array(r.rows[0].bytes), { headers: { "Content-Type": r.rows[0].mime, "Cache-Control": "private, max-age=31536000, immutable", Vary: "Cookie" } });
});

export const DELETE = withUser<Ctx>(async (_req, user, { params }) => {
  const { id } = await params;
  if (UUID.test(id)) await pool.query("delete from photos where id = $1 and user_id = $2", [id, user.id]);
  return Response.json({ ok: true });
});
