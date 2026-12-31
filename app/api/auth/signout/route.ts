import { endSession } from "@/lib/auth";
import { fail, sameSite } from "@/lib/http";

export async function POST(req: Request) {
  if (!sameSite(req)) return fail(403, "That request came from another site");
  await endSession();
  return Response.json({ ok: true });
}
