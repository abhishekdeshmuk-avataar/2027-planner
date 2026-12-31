import "server-only";
/** Where this planner lives. On Vercel it comes from the project, never from the request, so nobody can plant their own address in an email. */
export function site(req?: Request) {
  const own = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  return (own || (req ? `http://${new URL(req.url).host}` : "http://localhost:3100")).replace(/\/$/, "");
}
