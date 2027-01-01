"use client";
import type { Doc } from "./collections";
import { monday, period, plural, shift, type Scope } from "./dates";
import { getVersion, make, now, S, save } from "./store";
import { confetti, toast } from "./ui";

export const CUPS = 8;
export const SLEEP_MAX = 12;
export type Item = Doc & { id: string };

export const list = (c: keyof typeof S): Item[] => [...S[c]].map(([id, d]) => ({ id, ...d }) as Item).sort((a, b) => (a.pos ?? a.at ?? 0) - (b.pos ?? b.at ?? 0)); // `pos` is a place you chose yourself, `at` when it was added
export const cfg = () => S.settings.get("settings") ?? {};
export const dayOf = (k = now): Doc => S.days.get(k) ?? {};

const memo = <T>(f: () => T) => {
  let v = -1, t = "", r: T;
  return () => {
    if (v !== getVersion() || t !== now) [v, t, r] = [getVersion(), now, f()];
    return r;
  };
};

/* ---------- to-dos ---------- */
export function visible(s: Scope, k = now) {
  const p = period(s, k);
  return list("todos").filter((t) => t.scope === s && (t.done ? t.period === p || (t.doneOn && period(s, t.doneOn) === p) : t.period <= p));
}
export const addTodo = (text: string, scope: Scope = "daily", more: Doc = {}) => {
  make("todos", { text, scope, period: period(scope, now), done: false, ...more });
  tasksLink();
};
export function toggleTodo(id: string) {
  const t = S.todos.get(id);
  if (!t) return;
  save("todos", id, { done: !t.done, doneOn: t.done ? null : now });
  if (t.goal && t.step) markStep(t.goal, t.step, !t.done);
  tasksLink();
  const l = visible("daily");
  if (!t.done && t.scope === "daily" && l.length && l.every((x) => x.done)) confetti();
}

/* ---------- habits ---------- */
export const did = (id: string, k: string) => !!dayOf(k).habits?.[id];
/** How a habit is measured. Chosen in its form, or guessed from its name. */
export type Kind = "check" | "count" | "time" | "water" | "sleep" | "breathe" | "read" | "tasks" | "journal";
export const guessKind = (name: string): Kind =>
  /water|hydrat/i.test(name) ? "water" : /sleep/i.test(name) ? "sleep" : /medit|breath/i.test(name) ? "breathe" : /^read|reading|book/i.test(name) ? "read" : /journal|diary/i.test(name) ? "journal"
    : /\bsteps?\b|push-?ups/i.test(name) ? "count" : /gym|work ?out|\brun|jog|walk|yoga|train|exercise|deep work|study|swim|cycl|practi/i.test(name) ? "time" : "check";
export const kindOf = (h: Doc): Kind => h.kind || h.link || guessKind(h.name);
export const unitFor = (h: Doc): string => h.unit || (/steps?/i.test(h.name) ? "steps" : /push-?up/i.test(h.name) ? "push-ups" : "times");
export const measured = (h: Doc) => !["check", "tasks", "journal"].includes(kindOf(h));
/** Water, sleep, reading and so on read the day's own numbers. The rest keep an amount of their own. */
const keyOf = (h: Item) => (["count", "time"].includes(kindOf(h)) ? h.id : kindOf(h));
export function valueOf(h: Item, k = now): number {
  const d = dayOf(k);
  switch (kindOf(h)) {
    case "water": return d.water || 0;
    case "sleep": return d.sleep || 0;
    case "breathe": return d.breathe || 0;
    case "read": return pagesOn(k);
    case "journal": return d.journal?.trim() ? 1 : 0;
    case "tasks": return visible("daily", k).filter((t) => t.done).length;
    case "check": return 0;
    default: return d.amounts?.[h.id] || 0;
  }
}
/** The amount that makes a day count, or null when any amount does. */
export const goalOf = (h: Item): number | null => (kindOf(h) === "water" ? CUPS : kindOf(h) === "tasks" ? visible("daily").length || null : h.target || null);

/** Ticks habits whose amount is reached and unticks them if it drops. Ticking by hand always wins. */
export function settle(key: string) {
  for (const h of list("habits")) {
    if (keyOf(h) !== key || key === "check") continue;
    const v = valueOf(h), goal = goalOf(h), reached = goal ? v >= goal : v > 0, d = dayOf(), on = !!d.habits?.[h.id];
    if (reached && !on) save("days", now, { habits: { [h.id]: true }, auto: { [key]: true } });
    else if (!reached && on && d.auto?.[key]) save("days", now, { habits: { [h.id]: false }, auto: { [key]: false } });
  }
}
export const tasksLink = () => settle("tasks");
export const tick = (h: Item, on: boolean) => save("days", now, { habits: { [h.id]: on }, auto: { [keyOf(h)]: false } });
export const toggleHabit = (h: Item) => tick(h, !did(h.id, now));
export const setSleep = (n: number | null) => (save("days", now, { sleep: n || null }), settle("sleep"));
export const addBreathe = (n: number) => (save("days", now, { breathe: (dayOf().breathe || 0) + n }), settle("breathe"));
export function setValue(h: Item, n: number) {
  n = Math.max(0, Math.round(n * 100) / 100);
  const kind = kindOf(h);
  if (kind === "water") return setWater(Math.round(n));
  if (kind === "sleep") return setSleep(Math.min(SLEEP_MAX, n));
  save("days", now, kind === "breathe" ? { breathe: n } : { amounts: { [h.id]: n } });
  settle(keyOf(h));
}

/* One timer at a time, saved with your settings so it keeps running if you close the page or change device. */
export const timerOf = (h: Doc & { id: string }): number | null => (cfg().timer?.habit === h.id ? cfg().timer.start : null);
/** Stops the timer. Gives back the habit and minutes when that is too long to be logged without asking. */
export function stopTimer(): { habit: Item; minutes: number } | null {
  const t = cfg().timer, habit = list("habits").find((h) => h.id === t?.habit);
  if (!t) return null;
  save("settings", "settings", { timer: null });
  const minutes = Math.round((Date.now() - t.start) / 60000);
  if (!habit) return null;
  if (minutes < 1) return toast("Under a minute, so nothing was added"), null;
  if (minutes > 240) return { habit, minutes };
  setValue(habit, valueOf(habit) + minutes);
  toast(`${minutes} min added to ${habit.name}`);
  return null;
}
export const startTimer = (h: Item) => save("settings", "settings", { timer: { habit: h.id, start: Date.now() } });
export const span = (m: number) => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h${m % 60 ? ` ${Math.round(m % 60)}m` : ""}`);

/** Each kind of habit has its own colour and flower, and no two share one until all eight are used. */
const SLOT: Partial<Record<Kind, number>> = { water: 5, time: 3, sleep: 1, breathe: 2, read: 6, tasks: 0, count: 4, journal: 7 };
export function hues(l: Item[]): number[] { // given out in the order habits were added, so moving one never changes its colour
  const used = new Set<number>(), out: number[] = [], old = l.map((_, i) => i).sort((a, b) => (l[a].at || 0) - (l[b].at || 0));
  old.forEach((i) => { const s = SLOT[kindOf(l[i])]; if (s !== undefined && !used.has(s)) used.add(s), (out[i] = s); });
  old.forEach((i, n) => { if (out[i] === undefined) { const free = [0, 1, 2, 3, 4, 5, 6, 7].find((k) => !used.has(k)) ?? n % 8; used.add(free); out[i] = free; } });
  return out;
}
/** Saves the order of your habits. Only the ones that moved are written. */
export const arrangeHabits = (ids: string[]) => ids.forEach((id, pos) => { const h = S.habits.get(id); if (h && h.pos !== pos) save("habits", id, { pos }); });
export const area = (h: Doc): string => h.area || (/water|gym|work ?out|walk|run|sleep|yoga|step|food|diet|train/i.test(h.name) ? "Body" : /medit|journal|read|breath|pray|book|learn/i.test(h.name) ? "Mind" : "Life");
export const setWater = (n: number) => {
  const w = Math.max(0, Math.min(CUPS, n));
  save("days", now, { water: w });
  settle("water");
};

/** Daily habits count days. Habits done fewer days a week count weeks, so rest days are safe. */
export function streak(h: Doc & { id: string }): string {
  const per = h.per || 7;
  let n = 0, k = now;
  if (per >= 7) {
    if (!did(h.id, k)) k = shift(k, -1);
    while (did(h.id, k)) n++, (k = shift(k, -1));
    return n ? String(n) : "";
  }
  const count = (m: string) => [0, 1, 2, 3, 4, 5, 6].filter((i) => did(h.id, shift(m, i))).length;
  let m = monday(now);
  if (count(m) < per) m = shift(m, -7);
  while (count(m) >= per) n++, (m = shift(m, -7));
  return n ? `${n}w` : "";
}
const anyDone = (k: string) => Object.values(dayOf(k).habits ?? {}).some(Boolean);
export const activeDays = () => [...S.days.keys()].filter((k) => k <= now && anyDone(k)).sort();
/** Every 7 days you show up earns a rest day, which covers one missed day. */
export const overall = memo(() => {
  const ks = activeDays();
  let n = 0, rest = 0, run = 0;
  if (ks.length) for (let k = ks[0]; k <= now; k = shift(k, 1)) {
    if (anyDone(k)) n++, ++run % 7 === 0 && rest++;
    else if (k !== now) rest ? rest-- : ((n = 0), (run = 0));
  }
  return { n, rest };
});

/* ---------- books ---------- */
export const pagesOn = (k: string) => Object.values(dayOf(k).read ?? {}).reduce<number>((a, b) => a + (Number(b) || 0), 0);
export const bookYear = () => now.slice(0, 4);
export const finished = (y = now.slice(0, 4)) => list("books").filter((b) => b.status === "done" && (b.doneOn || "").startsWith(y));
export const stepPages = () => cfg().readStep || 10;
export function setPage(id: string, to: number) {
  const b = S.books.get(id);
  if (!b?.pages) return;
  to = Math.max(0, Math.min(b.pages, Math.round(to)));
  const by = to - (b.page || 0), end = to >= b.pages && b.status !== "done";
  if (!by && !end) return;
  save("books", id, { page: to, ...(end ? { status: "done", doneOn: now } : {}) });
  if (by) {
    save("days", now, { read: { [id]: Math.max(0, (dayOf().read?.[id] || 0) + by) } });
    settle("read");
  }
  // Every reading session gets a small shower, the last page a big one
  if (end) confetti(160), toast(`You finished ${b.title}`);
  else if (by > 0) confetti(45);
}

/* ---------- goals ---------- */
export const unitOf = (g: Doc) => (g.how === "books" ? "books" : g.how === "pages" ? "pages" : g.how === "saved" ? "rupees saved" : g.how?.startsWith("habit:") ? "days" : g.unit || "");
export const howOf = (g: Doc): string => g.how || (g.steps?.length ? "steps" : "percent");
export function goalNow(g: Doc): number {
  const due = (g.due || "2027").slice(0, 4), y = due < "2027" ? now.slice(0, 4) : due;
  const days = [...S.days].filter(([k]) => k.startsWith(y));
  if (g.how === "books") return finished(y).length;
  if (g.how === "pages") return days.reduce((a, [k]) => a + pagesOn(k), 0);
  if (g.how === "saved") return list("savings").reduce((a, x) => a + x.amount, 0);
  if (g.how?.startsWith("habit:")) return days.filter(([, d]) => d.habits?.[g.how.slice(6)]).length;
  return g.count || 0;
}
export function pct(g: Doc): number {
  const h = howOf(g);
  if (h === "percent") return g.progress || 0;
  if (h === "steps") return g.steps?.length ? Math.round((g.steps.filter((s: Doc) => s.done).length / g.steps.length) * 100) : 0;
  // From the starting point to the target, so 70 kg to 75 kg begins at 0%, and going down works too
  const from = h === "count" ? g.from || 0 : 0, span = g.target - from;
  return g.target != null && span ? Math.max(0, Math.min(100, Math.round(((goalNow(g) - from) / span) * 100))) : 0;
}
export const setSteps = (gid: string, f: (l: Doc[]) => Doc[]) => save("goals", gid, { steps: f([...(S.goals.get(gid)?.steps ?? [])]) });
export function markStep(gid: string, sid: string, on: boolean) {
  const g = S.goals.get(gid);
  if (!g?.steps?.some((s: Doc) => s.id === sid && !!s.done !== on)) return;
  const was = pct(g);
  setSteps(gid, (l) => l.map((s) => (s.id === sid ? { ...s, done: on, doneOn: on ? now : null } : s)));
  if (on && was < 100 && pct(S.goals.get(gid)!) >= 100) confetti(), toast(`${g.title}: you did it`);
}
export function toggleStep(gid: string, sid: string) {
  const on = !S.goals.get(gid)?.steps.find((s: Doc) => s.id === sid)?.done;
  markStep(gid, sid, on);
  list("todos").filter((t) => t.goal === gid && t.step === sid && !!t.done !== on).forEach((t) => save("todos", t.id, { done: on, doneOn: on ? now : null }));
  tasksLink();
}
export const duesOn = (k: string) => {
  const out: { goal: string; text: string }[] = [];
  for (const g of list("goals")) {
    if (g.due === k) out.push({ goal: g.id, text: `${g.title} is due` });
    for (const s of g.steps ?? []) if (s.due === k && !s.done) out.push({ goal: g.id, text: s.text });
  }
  return out;
};

/* ---------- calendar and money ---------- */
export const plansOn = (k: string) => list("plans").filter((p) => p.date === k).sort((a, b) => ((a.time || "~") < (b.time || "~") ? -1 : (a.time || "~") > (b.time || "~") ? 1 : 0));
export const entries = (m: string, kind?: string) => list("money").filter((x) => x.month === m && (!kind || x.kind === kind));
export const sumOf = (m: string, kind: string) => entries(m, kind).reduce((a, x) => a + x.amount, 0);
export const hash = (s: string) => {
  let h = 7;
  for (const c of String(s)) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0;
  return h >>> 0;
};
/** One total per category per month: the same name always lands on the same entry. */
export const moneyId = (m: string, kind: string, name: string) => {
  const s = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${m}-${kind}-${s || "x"}${/[^\x20-\x7e]/.test(name) || !s ? hash(name).toString(36) : ""}`.slice(0, 150);
};
export function addFlow(kind: string, name: string, amount: number, m = now.slice(0, 7), note = "") {
  const id = moneyId(m, kind, name), o = S.money.get(id);
  const total = Math.round(((o?.amount || 0) + amount) * 100) / 100;
  save("money", id, { month: m, kind, name: o?.name || name, amount: total, note: note || o?.note || "", at: o?.at || Date.now() });
  return o ? total : null;
}

/* ---------- XP: always worked out from what is saved, so undoing something takes it back ---------- */
export const xp = memo(() => {
  const by: Record<string, number> = {};
  const add = (k: string | null, n: number) => { if (k) by[k] = (by[k] || 0) + n; };
  for (const [k, d] of S.days)
    add(k, Object.values(d.habits ?? {}).filter(Boolean).length * 10 + (d.mood ? 2 : 0) + (d.journal?.trim() ? 5 : 0) + (d.sleep ? 3 : 0) + (d.breathe ? 5 : 0) + (pagesOn(k) > 0 ? 5 : 0));
  const perDay: Record<string, number> = {};
  for (const t of S.todos.values()) if (t.done && t.doneOn && (perDay[t.doneOn] = (perDay[t.doneOn] || 0) + 1) <= 10) add(t.doneOn, 5);
  for (const g of S.goals.values()) for (const s of g.steps ?? []) if (s.done) add(s.doneOn, 20);
  for (const b of S.books.values()) if (b.status === "done") add(b.doneOn, 50);
  for (const r of S.resets.values()) if (r.closed) add(r.closed, 30);
  const total = Object.values(by).reduce((a, b) => a + b, 0);
  let level = 1, floor = 0, need = 100;
  while (total >= floor + need) (floor += need), level++, (need = 100 + (level - 1) * 50);
  return { by, total, level, into: total - floor, need };
});
export const stage = (l: number) => (l < 2 ? "seedling" : l < 3 ? "sprout" : l < 5 ? "sapling" : l < 7 ? "young tree" : l < 9 ? "in bud" : l < 12 ? "in bloom" : l < 16 ? "orchard" : "forest");
export const pagesText = (n: number) => plural(n, "page");
