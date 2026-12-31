import { pool } from "@/lib/db";
import { fail, readJson, withUser } from "@/lib/http";
import { send } from "@/lib/push";

export const POST = withUser(async (req, user) => {
  const b = await readJson(req, 10_000);
  const r = await pool.query("select id, endpoint, p256dh, auth from push_devices where user_id = $1 and endpoint = $2", [user.id, String(b?.endpoint ?? "")]);
  if (!r.rowCount) return fail(404, "Turn notifications on for this device first");
  const how = await send(r.rows[0], { title: "It works", body: "Your reminders will arrive like this.", tag: "test" });
  if (how === "gone") await pool.query("delete from push_devices where id = $1", [r.rows[0].id]);
  return how === "ok" ? Response.json({ ok: true }) : fail(502, how === "gone" ? "This device stopped taking notifications. Turn them off and on again" : "The notification could not be sent. Try again in a minute");
});
