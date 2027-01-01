"use client";
import type { Doc } from "./collections";
import { day, key, longDay, mins, say, shift } from "./dates";
import { list, type Item } from "./logic";
import { now, S, save } from "./store";
import { toast } from "./ui";

export type Repeat = "none" | "daily" | "weekdays" | "weekly" | "monthly";
export const REPEATS: [Repeat, string][] = [["none", "Just once"], ["daily", "Every day"], ["weekdays", "Monday to Friday"], ["weekly", "Every week"], ["monthly", "Every month"]];
const clockNow = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

/** Its moment has come and it is not done. Without a time it counts from the start of the day. `later` holds it back for a while. */
export const isDue = (r: Item) => !r.done && (r.date < now || (r.date === now && (!r.time || mins(r.time) <= clockNow()))) && !(r.later > Date.now());
const order = (a: Item, b: Item) => `${a.date} ${a.time || ""}`.localeCompare(`${b.date} ${b.time || ""}`);
export const due = () => list("reminders").filter(isDue).sort(order);
export const ahead = () => list("reminders").filter((r) => !r.done && !isDue(r)).sort(order);
export const past = () => list("reminders").filter((r) => r.done).sort((a, b) => (b.doneOn || "").localeCompare(a.doneOn || ""));

/** The next day a repeating reminder falls on, after the one just done and not in the past. */
export function nextDate(r: Doc, today = now, at = clockNow()): string {
  const open = (k: string) => k > r.date && (k > today || (k === today && !!r.time && mins(r.time) > at));
  if (r.repeat === "monthly") { // the 31st becomes the last day of a shorter month, and goes back to the 31st after it
    const first = day(r.start || r.date);
    for (let n = 1; ; n++) {
      const last = new Date(first.getFullYear(), first.getMonth() + n + 1, 0).getDate(), k = key(new Date(first.getFullYear(), first.getMonth() + n, Math.min(first.getDate(), last)));
      if (open(k)) return k;
    }
  }
  let k = r.date;
  do k = shift(k, r.repeat === "weekly" ? 7 : 1); while (!open(k) || (r.repeat === "weekdays" && [0, 6].includes(day(k).getDay())));
  return k;
}
export function finish(r: Item) {
  const was = { date: r.date, done: !!r.done, doneOn: r.doneOn ?? null, later: r.later ?? null }, again = !r.done && r.repeat && r.repeat !== "none";
  if (r.done) return save("reminders", r.id, { done: false, doneOn: null });
  const date = again ? nextDate(r) : r.date;
  save("reminders", r.id, again ? { date, later: null } : { done: true, doneOn: now, later: null });
  toast(again ? `Done. Next: ${dayName(date).toLowerCase()}` : "Done", () => S.reminders.has(r.id) && save("reminders", r.id, was));
}
export const wait = (r: Item) => { save("reminders", r.id, { later: Date.now() + 3_600_000 }); toast("I’ll ask again in an hour", () => save("reminders", r.id, { later: null })); };
/** A biscuit for the pet: everything that is due waits ten minutes. */
export const treat = (l = due()) => { const ids = l.map((r) => r.id); ids.forEach((id) => save("reminders", id, { later: Date.now() + 600_000 })); toast("Back in 10 minutes", () => ids.forEach((id) => S.reminders.has(id) && save("reminders", id, { later: null }))); };

const dayName = (k: string) => (k === now ? "Today" : k === shift(now, 1) ? "Tomorrow" : k === shift(now, -1) ? "Yesterday" : longDay(k));
export const when = (r: Item) => {
  const every = r.repeat && r.repeat !== "none" ? `, ${REPEATS.find(([v]) => v === r.repeat)?.[1].toLowerCase()}` : "";
  return `${dayName(r.date)}${r.time ? `, ${say(r.time)}` : ""}${every}${!r.done && r.later > Date.now() ? ". Held back for now" : ""}`;
};
/** What the dog says. */
export function words(): { text: string; n: number } {
  const d = due(), next = ahead()[0];
  if (d.length) return { text: d.length === 1 ? d[0].text : `${d.length} reminders for you`, n: d.length };
  if (next?.date === now && next.time && !(next.later > Date.now())) return { text: `${say(next.time)}: ${next.text}`, n: 0 };
  return { text: next ? "Nothing right now" : "Need a reminder?", n: 0 };
}
