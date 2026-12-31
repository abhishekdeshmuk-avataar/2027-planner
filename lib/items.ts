import "server-only";
import type pg from "pg";
import { COLS, isDoc, merge, NAMED, type Col, type Op } from "./collections";

const MAX_DOC = 256 * 1024;
const ID = /^[\w.-]{1,160}$/;

/** Postgres cannot store NUL or half emoji in JSON, so they are cleaned out here. */
const encode = (d: unknown) => JSON.stringify(d, (_k, v) => (typeof v === "string" ? v.replaceAll("\0", "").toWellFormed() : v));

export function validOp(o: any): o is Op {
  return isDoc(o) && COLS.includes(o.c as Col) && typeof o.id === "string" && ID.test(o.id) && ["merge", "set", "del"].includes(o.kind)
    && (o.kind === "del" || (isDoc(o.data) && encode(o.data).length <= MAX_DOC));
}

export async function applyOp(c: pg.PoolClient, user: string, o: Op) {
  const key = [user, o.c, o.id];
  if (o.kind === "del") return c.query("delete from items where user_id = $1 and collection = $2 and id = $3", key);
  let data = o.data!;
  if (o.kind === "merge") {
    if (NAMED.includes(o.c)) await c.query("insert into items (user_id, collection, id, data) values ($1, $2, $3, '{}') on conflict do nothing", key);
    const r = await c.query("select data from items where user_id = $1 and collection = $2 and id = $3 for update", key);
    if (!r.rowCount) return; // deleted on another device: do not bring half of it back
    data = merge(r.rows[0].data, data);
  }
  return c.query("insert into items (user_id, collection, id, data) values ($1, $2, $3, $4) on conflict (user_id, collection, id) do update set data = excluded.data, updated_at = now()", [...key, encode(data)]);
}
