// Asks for the Gmail address and app password that send "forgot password" emails, tries them, and saves them in .env.
//   npm run mail:connect
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { connect } from "node:tls";

const fail = (m) => { console.error(`\n${m}`); process.exit(1); };
const ask = (text, show) => new Promise((done) => {
  const i = process.stdin; let v = "";
  const read = (s) => {
    for (const k of s.replace(/\x1b\[20[01]~/g, "")) {
      if (k === "\x03") { i.setRawMode(false); fail("Stopped. Nothing was saved"); }
      if (k === "\r" || k === "\n") { i.off("data", read); i.pause(); i.setRawMode(false); process.stdout.write("\n"); return done(v.trim()); }
      if (k === "\x7f" || k === "\b") { if (v && show) process.stdout.write("\b \b"); v = v.slice(0, -1); } else { v += k; if (show) process.stdout.write(k); }
    }
  };
  i.setEncoding("utf8"); i.setRawMode(true); i.on("data", read); i.resume();
  process.stdout.write(text);
});
if (!process.stdin.isTTY) fail("Run this in a terminal, so it can ask you");
if (!existsSync(".env")) fail("Run this inside the planner-app folder");

const user = await ask("Gmail address that sends the emails: ", true);
if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(user)) fail("That is not a full email address. Nothing was saved");
const pass = (await ask("App password, 16 letters (it stays hidden): ", false)).replace(/\s/g, "");
if (!/^[a-z]{16}$/i.test(pass)) fail("An app password is 16 letters. Your normal Gmail password will not work. Nothing was saved");

const said = await new Promise((done) => {
  const s = connect({ host: "smtp.gmail.com", port: 465, servername: "smtp.gmail.com" }), steps = ["EHLO planner", `AUTH PLAIN ${Buffer.from(`\0${user}\0${pass}`).toString("base64")}`];
  let got = "";
  s.setTimeout(15000, () => (s.destroy(), done("no answer")));
  s.on("error", (e) => done(e.message));
  s.on("data", (d) => {
    got += d;
    if (!/^\d{3} .*\r\n$/m.test(got)) return;
    const code = got.match(/^(\d{3}) /m)[1]; got = "";
    if (code === "235" || code[0] !== "2") { s.end("QUIT\r\n"); return done(code); }
    s.write(steps.shift() + "\r\n");
  });
});
if (said !== "235") fail(said === "535" ? "Gmail did not accept that address and app password. Nothing was saved" : `Could not reach Gmail (${said}). Nothing was saved`);
const mine = `MAIL_USER=${user}\nMAIL_PASSWORD=${pass}\n`;
writeFileSync(".env", `${readFileSync(".env", "utf8").split("\n").filter((l) => !/^MAIL_(USER|PASSWORD)=/.test(l)).join("\n").trimEnd()}\n${mine}`);
chmodSync(".env", 0o600);
const copied = spawnSync("pbcopy", { input: mine }).status === 0;
console.log(`Gmail accepted it, and it is saved on this computer.${copied ? "\nBoth lines are also on your clipboard: paste them into Vercel, Settings, Environment Variables. Copy something else afterwards" : ""}`);
