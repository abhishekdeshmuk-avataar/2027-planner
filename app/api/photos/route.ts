import { pool } from "@/lib/db";
import { fail, withUser } from "@/lib/http";

const MAX = 5 * 1024 * 1024;
const TYPES: Record<string, number[]> = { "image/jpeg": [0xff, 0xd8, 0xff], "image/png": [0x89, 0x50, 0x4e, 0x47] };

export const POST = withUser(async (req, user) => {
  if (Number(req.headers.get("content-length") ?? 0) > MAX) return fail(413, "That photo is too big");
  const bytes = Buffer.from(await req.arrayBuffer());
  if (bytes.length > MAX) return fail(413, "That photo is too big");
  const mime = Object.keys(TYPES).find((t) => TYPES[t].every((b, i) => bytes[i] === b));
  if (!mime) return fail(400, "That file is not a photo");
  const r = await pool.query("insert into photos (user_id, mime, bytes) values ($1, $2, $3) returning id", [user.id, mime, bytes]);
  return Response.json({ id: r.rows[0].id });
});
