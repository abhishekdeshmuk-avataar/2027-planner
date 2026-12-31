import { pool } from "@/lib/db";
import { fail, readJson, withUser } from "@/lib/http";
import { goodEndpoint, goodKeys, publicKey } from "@/lib/push";

const DEVICES = 10;
export const GET = withUser(async () => Response.json({ key: await publicKey() }, { headers: { "Cache-Control": "no-store" } }));

/** Turns reminders on for one device. Sent again on each visit, so a moved time zone is noticed. */
export const POST = withUser(async (req, user) => {
  const b = await readJson(req, 10_000), zone = String(b?.zone ?? "");
  if (!goodEndpoint(b?.endpoint) || !goodKeys(b?.keys?.p256dh, b?.keys?.auth)) return fail(400, "This browser gave an address we cannot use");
  if (!(await pool.query("select 1 from pg_timezone_names where name = $1", [zone])).rowCount) return fail(400, "Your time zone could not be read");
  await pool.query(
    `insert into push_devices (user_id, endpoint, p256dh, auth, zone) values ($1, $2, $3, $4, $5)
     on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, zone = excluded.zone,
       created_at = case when push_devices.user_id = excluded.user_id then push_devices.created_at else now() end, user_id = excluded.user_id`,
    [user.id, b.endpoint, b.keys.p256dh, b.keys.auth, zone]);
  await pool.query("delete from push_devices where user_id = $1 and id not in (select id from push_devices where user_id = $1 order by created_at desc limit $2)", [user.id, DEVICES]);
  return Response.json({ ok: true });
});

export const DELETE = withUser(async (req, user) => {
  const b = await readJson(req, 10_000);
  await pool.query("delete from push_devices where user_id = $1 and endpoint = $2", [user.id, String(b?.endpoint ?? "")]);
  return Response.json({ ok: true });
});
