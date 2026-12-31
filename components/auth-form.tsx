"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";

export default function AuthForm({ mode, open = true, forgot }: { mode: "signin" | "signup"; open?: boolean; forgot?: boolean }) {
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const up = mode === "signup";
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
      if (r.ok) return location.assign("/today");
      setError((await r.json().catch(() => null))?.error ?? "Something went wrong on our side. Try again");
    } catch {
      setError("No connection. Check your internet and try again");
    }
    setBusy(false);
  };
  if (up && !open) return <><h1>Sign-ups are off</h1><p className="soft">New accounts are switched off for this planner. <Link href="/signin">Sign in</Link></p></>;
  return (
    <form onSubmit={submit}>
      <h1>{up ? "Start your 2027" : "Welcome back"}</h1>
      {up && <label>Name<input name="name" maxLength={60} autoComplete="given-name" required /></label>}
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" autoComplete={up ? "new-password" : "current-password"} minLength={up ? 10 : undefined} maxLength={200} required />{up && <small className="soft">At least 10 characters</small>}</label>
      {error && <p className="late" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? "One moment…" : up ? "Create account" : "Sign in"}</button>
      {forgot && <p className="soft"><Link href="/forgot">Forgot your password?</Link></p>}
      <p className="soft">{up ? <>Already have an account? <Link href="/signin">Sign in</Link></> : open && <>New here? <Link href="/signup">Create an account</Link></>}</p>
    </form>
  );
}
