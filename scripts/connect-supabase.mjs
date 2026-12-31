// Asks for your Supabase address and password, tries them, and saves them in .env on this computer. Nothing is shown or copied.
//   npm run db:connect
import { X509Certificate } from "node:crypto";
import { chmodSync, copyFileSync, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import pg from "pg";
import { options } from "../db/options.mjs";

const fail = (m) => { console.error(`\n${m}`); process.exit(1); };
const ask = (text, show) => new Promise((done) => {
  const i = process.stdin; let v = "";
  const read = (s) => {
    for (const k of s.replace(/\x1b\[20[01]~/g, "")) {
      if (k === "\x03") { i.setRawMode(false); fail("Stopped. Nothing was saved"); }
      if (k === "\r" || k === "\n") { i.off("data", read); i.pause(); i.setRawMode(false); process.stdout.write("\n"); return done(v); }
      if (k === "\x7f" || k === "\b") { if (v && show) process.stdout.write("\b \b"); v = v.slice(0, -1); } else { v += k; if (show) process.stdout.write(k); }
    }
  };
  i.setEncoding("utf8"); i.setRawMode(true); i.on("data", read); i.resume(); // listening first, so a fast paste is not lost
  process.stdout.write(text);
});

if (!process.stdin.isTTY) fail("Run this in a terminal, so it can ask you");
if (!existsSync(".env")) fail("Run this inside the planner-app folder");

// the certificate that proves the server is really Supabase
const cert = join("db", "supabase-ca.crt"), downloads = process.env.PLANNER_DOWNLOADS || join(homedir(), "Downloads");
if (!existsSync(cert)) {
  const found = readdirSync(downloads).filter((f) => /^prod-ca.*\.(crt|cer|pem)$/i.test(f)).map((f) => join(downloads, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
  if (!found) fail("Download the SSL certificate from your Supabase project's database settings first. Leave it in Downloads and run this again");
  try { if (!new X509Certificate(readFileSync(found)).ca) throw 0; } catch { fail(`${found} is not a certificate this can use`); }
  copyFileSync(found, cert);
  console.log("Found the certificate in Downloads");
}

try { process.loadEnvFile(".env"); } catch {}
const known = process.env.SUPABASE_ADDRESS; // the address without its password, if it is already in .env
if (known) console.log(`Connecting to ${known.replace(/^.*@/, "")}`);
const pasted = (known || (await ask("Paste the Session pooler address, then press Enter: ", true))).trim().replace(/^["']|["']$/g, "");
// the part between the user name and the last @ is the password, or Supabase's [YOUR-PASSWORD] in its place
const m = pasted.match(/^(postgres(?:ql)?):\/\/([^:@/]+)(?::(.*))?@([^@/]+)(\/[^?]*)?(\?.*)?$/);
if (!m) fail("That does not look like a database address. It starts with postgresql://");
const [, scheme, user, inside, host, name = "/postgres", rest = ""] = m;
if (/^db\..*\.supabase\.co/.test(host)) fail("That is the Direct connection. Choose Session pooler instead, which works on every network");
if (/:6543$/.test(host)) fail("That is the Transaction pooler. Choose Session pooler instead");
const password = inside && !/^\[.*\]$/.test(inside) ? inside : await ask("Database password (it stays hidden while you type): ", false);
if (!password) fail("No password was typed. Nothing was saved");
let plain = password;
if (password === inside) try { plain = decodeURIComponent(password); } catch {}
const url = `${scheme}://${user}:${encodeURIComponent(plain)}@${host}${name}${rest}`;

const db = new pg.Client(options(url));
try { await db.connect(); await db.query("select 1"); } catch (e) {
  fail(`Could not connect: ${/password|SASL/i.test(e.message) ? "the password is wrong" : e.message || e.code}. Nothing was saved`);
}
await db.end();
const env = readFileSync(".env", "utf8").split("\n").filter((l) => !l.startsWith("SUPABASE_URL=")).join("\n").trimEnd();
writeFileSync(".env", `${env}\nSUPABASE_URL=${url}\n`);
chmodSync(".env", 0o600); // only you can read it
console.log("Connected and saved. Go back to the chat and say it is ready");
