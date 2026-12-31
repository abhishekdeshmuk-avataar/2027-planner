import { COLS, isDoc, type Op } from "@/lib/collections";
import { tx } from "@/lib/db";
import { fail, readJson, withUser } from "@/lib/http";
import { applyOp, validOp } from "@/lib/items";

/** Takes a backup file. Entries with the same id are replaced, everything else stays. */
export const POST = withUser(async (req, user) => {
  const cols = (await readJson(req, 30_000_000))?.collections;
  if (!isDoc(cols)) return fail(400, "That is not a planner backup file");
  const ops: Op[] = [];
  for (const c of COLS) if (isDoc(cols[c])) for (const [id, data] of Object.entries(cols[c])) ops.push({ c, id, kind: "set", data: data as any });
  if (!ops.length || !ops.every(validOp)) return fail(400, "That is not a planner backup file");
  const n = await tx(async (c) => {
    const mine = new Set((await c.query("select id from photos where user_id = $1", [user.id])).rows.map((r) => r.id));
    const keep = ops.filter((o) => !["photos", "moments"].includes(o.c) || mine.has(o.data!.asset) || (!o.data!.asset && !!o.data!.text));
    for (const o of keep) await applyOp(c, user.id, o);
    return keep.length;
  });
  return Response.json({ imported: n, skippedPhotos: ops.length - n });
});
