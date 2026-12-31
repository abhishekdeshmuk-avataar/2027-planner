"use client";
import { useSyncExternalStore } from "react";

/** Reminders as notifications, for this device only. */
export type Push = "looking" | "home" | "none" | "blocked" | "off" | "on";
let state: Push = "looking", begun = false;
const subs = new Set<() => void>();
const now = (s: Push) => { state = s; subs.forEach((f) => f()); };
export const usePush = () => useSyncExternalStore((f) => (subs.add(f), () => void subs.delete(f)), () => state, () => "looking" as Push);

const apple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const call = (method: string, body?: unknown, path = "") => fetch(`/api/push${path}`, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
const mine = async () => (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();
const tell = (s: PushSubscription) => call("POST", { ...s.toJSON(), zone: Intl.DateTimeFormat().resolvedOptions().timeZone });

export async function startPush() {
  if (begun) return;
  begun = true;
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return now(apple() ? "home" : "none");
  if (Notification.permission === "denied") return now("blocked");
  try {
    const s = await mine();
    now(s && (await tell(s)).ok ? "on" : "off"); // told again each time, so a new time zone or a new account on this device is known
  } catch { now("off"); }
}
/** Gives back what went wrong, in words, or nothing. */
export async function pushOn(): Promise<string | void> {
  try {
    if ((await Notification.requestPermission()) !== "granted") return now(Notification.permission === "denied" ? "blocked" : "off");
    const { key } = await (await call("GET")).json(), options = { userVisibleOnly: true, applicationServerKey: key };
    await navigator.serviceWorker.register("/sw.js");
    const reg = await navigator.serviceWorker.ready;
    const s = await reg.pushManager.subscribe(options).catch(async () => { await (await reg.pushManager.getSubscription())?.unsubscribe(); return reg.pushManager.subscribe(options); }); // an old key is replaced
    const r = await tell(s);
    if (!r.ok) { await s.unsubscribe(); return (await r.json().catch(() => null))?.error ?? "That did not work. Try again"; }
    now("on");
  } catch { return "This browser could not turn notifications on. Check your connection and try again"; }
}
export async function pushOff() {
  const s = await mine().catch(() => null);
  if (s) { await call("DELETE", { endpoint: s.endpoint }).catch(() => {}); await s.unsubscribe().catch(() => {}); }
  if (state === "on") now("off");
}
export async function pushTest(): Promise<string> {
  const s = await mine().catch(() => null), r = s && (await call("POST", { endpoint: s.endpoint }, "/test").catch(() => null));
  return r?.ok ? "Sent. It should appear in a few seconds" : (await r?.json().catch(() => null))?.error ?? "That did not work. Check your connection";
}
