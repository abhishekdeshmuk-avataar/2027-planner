import "server-only";
import { getUser, type User } from "./auth";

export const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Refuses writes sent from another website. */
export function sameSite(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function readJson(req: Request, max: number): Promise<any | null> {
  if (Number(req.headers.get("content-length") ?? 0) > max) return null;
  const text = await req.text();
  if (text.length > max) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

type Handler<C> = (req: Request, user: User, ctx: C) => Promise<Response>;

/** Wraps a route that needs a signed-in user. */
export const withUser = <C = unknown>(run: Handler<C>) => async (req: Request, ctx: C) => {
  if (req.method !== "GET" && !sameSite(req)) return fail(403, "That request came from another site");
  const user = await getUser();
  if (!user) return fail(401, "Please sign in again");
  return run(req, user, ctx);
};
