// Puts the saved Supabase address on the clipboard, ready to paste as DATABASE_URL in Vercel. It is never shown.
import { spawnSync } from "node:child_process";
try { process.loadEnvFile(".env"); } catch {}
const v = process.env.SUPABASE_URL;
if (!v) { console.error("Run npm run db:connect first"); process.exit(1); }
if (spawnSync("pbcopy", { input: v }).status !== 0) { console.error("Could not reach the clipboard"); process.exit(1); }
console.log("Copied. Paste it as DATABASE_URL in Vercel. It holds your password, so copy something else afterwards");
