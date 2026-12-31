import "server-only";
import { connect as plain, type Socket } from "node:net";
import { connect as secure } from "node:tls";

const env = () => ({ user: process.env.MAIL_USER ?? "", pass: (process.env.MAIL_PASSWORD ?? "").replaceAll(" ", ""), host: process.env.MAIL_HOST || "smtp.gmail.com", port: Number(process.env.MAIL_PORT || 465) });
export const canMail = () => !!env().user && !!env().pass;
/** Plain addresses only: nothing that could add a second person or a header. */
export const mailable = (a: string) => /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(a);
const b64 = (s: string) => Buffer.from(s).toString("base64");
const lines = (s: string) => b64(s).replace(/.{76}/g, "$&\r\n");

/** Sends one email through your own mailbox. */
export async function mail(to: string, subject: string, text: string, html: string) {
  const { user, pass, host, port } = env();
  if (!mailable(to) || !mailable(user)) throw new Error("That address cannot be mailed");
  const s: Socket = host === "localhost" ? plain(port, host) : secure({ host, port, servername: host });
  s.setTimeout(15_000, () => s.destroy(new Error("The mail server did not answer")));
  let got = "", wake = () => {}, broke: Error | null = null;
  s.on("data", (d) => { got += d; wake(); });
  s.on("error", (e) => { broke = e; wake(); });
  s.on("close", () => { broke ??= new Error("The mail server hung up"); wake(); });
  const answer = async (want: string) => {
    for (;;) {
      const m = got.match(/^(?:\d{3}-.*\r?\n)*(\d{3}) .*\r?\n/);
      if (m) { got = got.slice(m[0].length); if (m[1][0] !== want) throw new Error(`The mail server said ${m[1]}`); return; }
      if (broke) throw broke;
      await new Promise<void>((f) => (wake = f));
    }
  };
  const say = async (line: string, want = "2") => { s.write(line + "\r\n"); await answer(want); };
  try {
    await answer("2");
    await say("EHLO planner");
    await say(`AUTH PLAIN ${b64(`\0${user}\0${pass}`)}`);
    await say(`MAIL FROM:<${user}>`);
    await say(`RCPT TO:<${to}>`);
    await say("DATA", "3");
    const cut = `cut${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
    const part = (type: string, body: string) => `--${cut}\r\nContent-Type: text/${type}; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${lines(body)}\r\n`;
    await say([`From: "2027 planner" <${user}>`, `To: <${to}>`, `Subject: =?utf-8?B?${b64(subject)}?=`, `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`, `Message-ID: <${cut}@${user.split("@")[1]}>`, "MIME-Version: 1.0", `Content-Type: multipart/alternative; boundary="${cut}"`, "", part("plain", text) + part("html", html) + `--${cut}--`, "."].join("\r\n"));
    s.write("QUIT\r\n");
  } finally { s.end(); }
}
