"use client";
import { useSyncExternalStore } from "react";
import { COLS, merge, NAMED, type Col, type Doc, type Op, type Snapshot } from "./collections";
import { today } from "./dates";
import { toast } from "./ui";

/**
 * Everything the planner knows, kept in memory and saved in the background.
 * Changes show at once, wait in a queue, and are sent to Postgres in order.
 * The queue is also kept in this browser, so closing the page mid-save loses nothing.
 */
type Data = Record<Col, Map<string, Doc>>;
const empty = () => Object.fromEntries(COLS.map((c) => [c, new Map()])) as Data;

let base = empty(); // what the server has
export let S = empty(); // base plus changes still on their way
export let now = "2027-01-01"; // the current day, set for real in start()
let ready = false;
let status: "saved" | "saving" | "offline" = "saved";
let version = 0;
let queue: Op[] = [];
let sending: Op[] = [];
let acked = 0;
let uid = "";
let box = "";
let retry: ReturnType<typeof setTimeout> | undefined;
const subs = new Set<() => void>();

const emit = () => {
  version++;
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => void subs.delete(f);
};
/** Redraws the component whenever anything changes. */
export const useStore = () => (useSyncExternalStore(subscribe, () => version, () => 0), { ready, status, now });
export const getVersion = () => version;

function apply(d: Data, o: Op) {
  const m = new Map(d[o.c]);
  if (o.kind === "del") m.delete(o.id);
  else if (o.kind === "set") m.set(o.id, o.data!);
  else if (m.has(o.id) || NAMED.includes(o.c)) m.set(o.id, merge(m.get(o.id) ?? {}, o.data!));
  d[o.c] = m;
}
function rebuild() {
  S = { ...base };
  [...sending, ...queue].forEach((o) => apply(S, o));
}
function backup() {
  if (!box) return;
  const ops = [...sending, ...queue];
  try {
    ops.length ? localStorage.setItem(box, JSON.stringify(ops)) : localStorage.removeItem(box);
  } catch {}
}

export function put(o: Op) {
  const last = queue.findLastIndex((q) => q.c === o.c && q.id === o.id);
  if (last >= 0 && o.kind === "merge" && queue[last].kind !== "del") queue[last] = { ...queue[last], data: merge(queue[last].data!, o.data!) };
  else {
    if (last >= 0 && o.kind !== "merge") queue.splice(last, 1);
    queue.push(o);
  }
  S = { ...S };
  apply(S, o);
  backup();
  status = "saving";
  emit();
  void flush();
}
export const save = (c: Col, id: string, data: Doc) => put({ c, id, kind: "merge", data });
export const set = (c: Col, id: string, data: Doc) => put({ c, id, kind: "set", data });
export const make = (c: Col, data: Doc) => {
  const id = crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
  set(c, id, { ...data, at: Date.now() });
  return id;
};
export function drop(c: Col, id: string, label: string) {
  const was = S[c].get(id);
  if (!was) return;
  put({ c, id, kind: "del" });
  toast(`${label} deleted`, () => set(c, id, was));
}

export const signInAgain = () => location.assign("/signin");

let batch = 0;
async function flush() {
  if (sending.length || !queue.length || !uid) return;
  clearTimeout(retry);
  await Promise.resolve(); // lets one action's changes travel together
  if (sending.length || !queue.length) return;
  let bytes = 0;
  const n = queue.findIndex((o) => (bytes += JSON.stringify(o).length) > 1_000_000);
  sending = queue.splice(0, Math.max(1, Math.min(150, n < 0 ? queue.length : n)));
  try {
    const r = await fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ops: sending }) });
    if (r.status === 401) {
      queue = [...sending, ...queue];
      sending = [];
      backup();
      return signInAgain();
    }
    if (r.status >= 500 || r.status === 429) throw new Error(`Server said ${r.status}`);
    if (r.ok) {
      base = { ...base };
      sending.forEach((o) => apply(base, o));
      acked++;
    } else toast("That could not be saved, so it was undone");
    sending = [];
    batch = 0;
    status = queue.length ? "saving" : "saved";
    if (!r.ok) rebuild();
  } catch {
    queue = [...sending, ...queue];
    sending = [];
    status = "offline";
    retry = setTimeout(flush, Math.min(30_000, 1500 * 2 ** batch++));
    backup();
    return emit();
  }
  backup();
  emit();
  void flush();
}

/** Reads everything again. If something was saved meanwhile the answer is already old, so it asks once more. */
let loading: Promise<boolean> | null = null;
export const reload = () => (loading ??= load().finally(() => (loading = null)));
async function load(): Promise<boolean> {
  for (let i = 0; i < 4; i++) {
    const at = acked;
    const busy = sending.length > 0;
    try {
      const r = await fetch("/api/data", { cache: "no-store" });
      if (r.status === 401) return signInAgain(), false;
      if (!r.ok) return false;
      const snap = (await r.json()) as Snapshot;
      if (ready && (busy || at !== acked || sending.length)) {
        await new Promise((f) => setTimeout(f, 400));
        continue;
      }
      base = Object.fromEntries(COLS.map((c) => [c, new Map(Object.entries(snap[c] ?? {}))])) as Data;
      rebuild();
      ready = true;
      emit();
      return true;
    } catch {
      return false;
    }
  }
  return true;
}

export function start(user: string) {
  now = today();
  if (!uid) {
    uid = user;
    const pre = `planner:${uid}:`;
    box = pre + Math.random().toString(36).slice(2);
    void (async () => {
      while (!(await reload()) && !ready) await new Promise((f) => setTimeout(f, 3000));
      // Changes an earlier visit could not send
      for (const k of Object.keys(localStorage)) if (k.startsWith(pre) && k !== box) {
        try {
          (JSON.parse(localStorage.getItem(k)!) as Op[]).forEach(put);
        } catch {}
        localStorage.removeItem(k);
      }
    })();
  }
  const tick = () => {
    now = today();
    emit();
  };
  const seen = () => {
    if (document.hidden) return;
    tick();
    void flush();
    void reload();
  };
  const leave = () => {
    const ops = [...sending, ...queue];
    if (ops.length) fetch("/api/data", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ops: ops.slice(0, 150) }) }).catch(() => {});
  };
  const timer = setInterval(tick, 20_000);
  document.addEventListener("visibilitychange", seen);
  window.addEventListener("online", seen);
  window.addEventListener("pagehide", leave);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", seen);
    window.removeEventListener("online", seen);
    window.removeEventListener("pagehide", leave);
  };
}
export const unsent = () => queue.length + sending.length;
