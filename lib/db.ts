import "server-only";
import pg from "pg";
import { options } from "../db/options.mjs";

// Kept on globalThis so hot reload in development does not open a new pool each time.
const g = globalThis as unknown as { pool?: pg.Pool };

export const pool = (g.pool ??= new pg.Pool({ ...options(process.env.DATABASE_URL), max: 5 }));

export async function tx<T>(run: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query("begin");
    const out = await run(c);
    await c.query("commit");
    return out;
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}
