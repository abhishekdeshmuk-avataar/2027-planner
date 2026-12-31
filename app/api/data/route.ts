import type { Snapshot, Col } from "@/lib/collections";
import { pool, tx } from "@/lib/db";
import { fail, readJson, withUser } from "@/lib/http";
import { applyOp, validOp } from "@/lib/items";

export const GET = withUser(async (_req, user) => {
  const r = await pool.query<{ collection: Col; id: string; data: any }>("select collection, id, data from items where user_id = $1", [user.id]);
  const out: Snapshot = {};
  for (const x of r.rows) (out[x.collection] ??= {})[x.id] = x.data;
  return Response.json(out, { headers: { "Cache-Control": "no-store" } });
});

export const POST = withUser(async (req, user) => {
  const ops = (await readJson(req, 8_000_000))?.ops;
  if (!Array.isArray(ops) || ops.length > 200 || !ops.every(validOp)) return fail(400, "That change could not be read");
  await tx(async (c) => {
    for (const o of ops) await applyOp(c, user.id, o);
  });
  return Response.json({ ok: true });
});
