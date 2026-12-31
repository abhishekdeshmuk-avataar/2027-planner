import { pool } from "@/lib/db";
import { fail } from "@/lib/http";
import { fromClock, send } from "@/lib/push";

/** Called by the clock in the database whenever something is due. */
export async function POST(req: Request) {
  if (!(await fromClock(req))) return fail(401, "Not for you");
  // claimed first, so two calls at the same moment cannot both send it
  const { rows } = await pool.query(
    `with w as (select * from push_waiting order by due limit 200), c as (insert into push_sent (device_id, item_id, due) select device_id, item_id, due from w on conflict do nothing returning device_id, item_id, due)
     select w.* from w join c using (device_id, item_id, due)`);
  let sent = 0;
  for (let i = 0; i < rows.length; i += 20) await Promise.all(rows.slice(i, i + 20).map(async (r) => {
    const how = await send(r, { title: String(r.text ?? "").slice(0, 200) || "Reminder", body: "From your planner", tag: r.item_id });
    if (how === "ok") sent++;
    else if (how === "gone") await pool.query("delete from push_devices where id = $1", [r.device_id]);
    else await pool.query("delete from push_sent where device_id = $1 and item_id = $2 and due = $3", [r.device_id, r.item_id, r.due]); // the next minute tries again
  }));
  await pool.query("delete from push_sent where due < now() - interval '7 days'");
  return Response.json({ sent });
}
