import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * How to reach a database. One on this computer needs nothing special. Anywhere else the connection is encrypted and
 * the server has to prove who it is. Supabase signs its own certificates, so save the one from its dashboard as
 * db/supabase-ca.crt, or put its text in DATABASE_CA when the app runs somewhere without that file.
 * @param {string | undefined} address
 */
export function options(address) {
  if (!address) throw new Error("The database address is missing in .env");
  let u;
  try { u = new URL(address); } catch { throw new Error("The database address in .env is not valid. If the password has symbols such as @ # / ?, reset it to letters and numbers only"); }
  const near = ["localhost", "127.0.0.1", "[::1]", ""].includes(u.hostname) && !u.searchParams.has("sslmode");
  for (const k of ["sslmode", "sslrootcert", "sslcert", "sslkey"]) u.searchParams.delete(k); // decided here, not in the address
  if (near) return { connectionString: u.href };
  // many short-lived copies of the app run on Vercel, so they share connections through the transaction pooler
  if (process.env.VERCEL && u.hostname.endsWith(".pooler.supabase.com")) u.port = "6543";
  const file = join(process.cwd(), "db", "supabase-ca.crt"), ca = process.env.DATABASE_CA || (existsSync(file) ? readFileSync(file, "utf8") : undefined);
  return { connectionString: u.href, ssl: { rejectUnauthorized: true, ...(ca ? { ca } : {}) }, connectionTimeoutMillis: 15000 };
}
