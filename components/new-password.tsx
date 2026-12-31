"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";

/** Sends the form and keeps what to show. */
function useSend(url: string, extra: () => object, then: () => void) {
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...Object.fromEntries(new FormData(e.currentTarget)), ...extra() }) });
      if (r.ok) return then();
      setError((await r.json().catch(() => null))?.error ?? "Something went wrong on our side. Try again");
    } catch { setError("No connection. Check your internet and try again"); }
    setBusy(false);
  };
  return { error, busy, submit };
}

export function Forgot({ ready }: { ready: boolean }) {
  const [sent, setSent] = useState(false), { error, busy, submit } = useSend("/api/auth/forgot", () => ({}), () => setSent(true));
  const back = <p className="soft"><Link href="/signin">Back to sign in</Link></p>;
  if (!ready) return <><h1>Not set up yet</h1><p className="soft">This planner cannot send password emails yet.</p>{back}</>;
  if (sent) return <div role="status"><h1>Check your email</h1><p>If there is a planner with that address, a link is on its way. It works once, for an hour.</p><p className="soft">Nothing after a few minutes? Look in your spam folder.</p>{back}</div>;
  return (
    <form onSubmit={submit}>
      <h1>Forgot your password?</h1>
      <p className="soft">We’ll email you a link to choose a new one.</p>
      <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      {error && <p className="late" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? "One moment…" : "Email me a link"}</button>
      {back}
    </form>
  );
}

export function NewPassword() {
  const token = useRef("");
  useEffect(() => { // read once, then taken out of the address so it does not stay in the history
    if (location.hash.length > 1) { token.current = location.hash.slice(1); history.replaceState(null, "", location.pathname); }
  }, []);
  const { error, busy, submit } = useSend("/api/auth/reset", () => ({ token: token.current }), () => location.assign("/today"));
  return (
    <form onSubmit={submit}>
      <h1>Choose a new password</h1>
      <label>New password<input name="password" type="password" autoComplete="new-password" minLength={10} maxLength={200} required /><small className="soft">At least 10 characters</small></label>
      {error && <p className="late" role="alert">{error} {/new one$/.test(error) && <Link href="/forgot">Get a new link</Link>}</p>}
      <button className="btn" disabled={busy}>{busy ? "One moment…" : "Save and sign in"}</button>
      <p className="soft">This signs out every other device.</p>
    </form>
  );
}
