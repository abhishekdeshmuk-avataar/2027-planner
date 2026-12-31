import "server-only";
import { createCipheriv, createECDH, createPrivateKey, hkdfSync, randomBytes, sign, timingSafeEqual } from "node:crypto";
import { pool } from "./db";
import { site } from "./site";

const b64 = (b: Buffer | string) => Buffer.from(b as string).toString("base64url");
const raw = (s: string) => Buffer.from(s, "base64url");
const mix = (salt: Buffer, key: Buffer, info: Buffer | string, n: number) => Buffer.from(hkdfSync("sha256", key, salt, info, n));

/** Made once by whoever asks first, then kept in the database. */
async function keyNamed(name: string, make: () => string): Promise<string> {
  const find = async () => (await pool.query("select value from app_keys where name = $1", [name])).rows[0]?.value as string | undefined;
  const had = await find();
  if (had) return had;
  await pool.query("insert into app_keys (name, value) values ($1, $2) on conflict do nothing", [name, make()]);
  return (await find())!;
}
const pair = async () => {
  const [pub, priv] = (await keyNamed("push", () => { const e = createECDH("prime256v1"); return `${b64(e.generateKeys())}.${b64(e.getPrivateKey())}`; })).split(".");
  return { pub, priv };
};
export const publicKey = async () => (await pair()).pub;
export async function fromClock(req: Request) {
  const want = Buffer.from(`Bearer ${await keyNamed("clock", () => b64(randomBytes(32)))}`), got = Buffer.from(req.headers.get("authorization") ?? "");
  return got.length === want.length && timingSafeEqual(got, want);
}

/** The app only ever calls the browsers' own notification services, whatever address it is given. */
export function goodEndpoint(v: unknown): v is string {
  if (typeof v !== "string" || v.length > 1000) return false;
  try {
    const u = new URL(v), h = u.hostname;
    if (process.env.PUSH_TEST_HOST && u.host === process.env.PUSH_TEST_HOST) return true;
    return u.protocol === "https:" && !u.port && !u.username && (h === "fcm.googleapis.com" || [".push.apple.com", ".push.services.mozilla.com", ".notify.windows.com"].some((x) => h.endsWith(x)));
  } catch { return false; }
}
export const goodKeys = (p: unknown, a: unknown) => typeof p === "string" && typeof a === "string" && raw(p).length === 65 && raw(p)[0] === 4 && raw(a).length === 16;

/** Locks a message so only that browser can read it (RFC 8291). The last two are only given by the test. */
export function lock(text: string, p256dh: string, auth: string, salt = randomBytes(16), own?: Buffer) {
  const e = createECDH("prime256v1");
  own ? e.setPrivateKey(own) : e.generateKeys();
  const mine = e.getPublicKey(), theirs = raw(p256dh);
  const key = mix(raw(auth), e.computeSecret(theirs), Buffer.concat([Buffer.from("WebPush: info\0"), theirs, mine]), 32);
  const c = createCipheriv("aes-128-gcm", mix(salt, key, "Content-Encoding: aes128gcm\0", 16), mix(salt, key, "Content-Encoding: nonce\0", 12));
  const size = Buffer.alloc(4);
  size.writeUInt32BE(4096);
  return Buffer.concat([salt, size, Buffer.from([65]), mine, c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]);
}

export type Device = { endpoint: string; p256dh: string; auth: string };
export type Note = { title: string; body: string; tag: string };
/** "gone" means the person removed the app or took the permission back. */
export async function send(d: Device, note: Note): Promise<"ok" | "gone" | "failed"> {
  try {
    const { pub, priv } = await pair(), at = raw(pub);
    const jwt = [{ typ: "JWT", alg: "ES256" }, { aud: new URL(d.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 6 * 3600, sub: site().startsWith("https") ? site() : "https://example.com" }].map((x) => b64(JSON.stringify(x))).join(".");
    const key = createPrivateKey({ format: "jwk", key: { kty: "EC", crv: "P-256", d: priv, x: b64(at.subarray(1, 33)), y: b64(at.subarray(33)) } });
    const r = await fetch(d.endpoint, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { Authorization: `vapid t=${jwt}.${b64(sign("sha256", Buffer.from(jwt), { key, dsaEncoding: "ieee-p1363" }))}, k=${pub}`, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "7200", Urgency: "high" },
      body: new Uint8Array(lock(JSON.stringify(note), d.p256dh, d.auth)),
    });
    if (r.ok) return "ok";
    if (r.status === 404 || r.status === 410) return "gone";
    console.error("A notification was refused:", r.status, new URL(d.endpoint).hostname);
  } catch (e) {
    console.error("A notification did not go out:", (e as Error).message);
  }
  return "failed";
}
