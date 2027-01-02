"use client";
import { monthShift, pad, shift, monday } from "./dates";
import { entries, list, type Item } from "./logic";
import { make, now } from "./store";

/** Each category has a small picture and a colour of its own. The name is always written beside it, so the colour is never the only clue. */
export const CATS: Record<string, [string, string]> = {
  Food: ["bowl", "#d4602f"], "Rent and bills": ["house", "#7556bd"], Shopping: ["bag", "#c44a80"], Travel: ["car", "#2b7fb0"], Health: ["pulse", "#35905f"],
  Entertainment: ["ticket", "#a87818"], Subscriptions: ["again", "#4b5fc2"], Education: ["library", "#1b8a8a"], Family: ["people", "#a2553b"], Other: ["tag", "#776d84"],
};
export const INCOME: Record<string, [string, string]> = { Salary: ["wallet", "#6b4aa8"], YouTube: ["play", "#6b4aa8"], "Side income": ["laptop", "#6b4aa8"], "Other income": ["tag", "#6b4aa8"] };
export const look = (kind: string, name: string) => (kind === "income" ? INCOME[name] ?? INCOME["Other income"] : CATS[name] ?? CATS.Other);

/** The ready-made categories, then any you have typed yourself. */
export function names(kind: string): string[] {
  const own = Object.keys(kind === "income" ? INCOME : CATS), seen = new Set(own.map((x) => x.toLowerCase()));
  for (const x of list("money")) if (x.kind === kind && x.name && !seen.has(x.name.toLowerCase())) seen.add(x.name.toLowerCase()), own.push(x.name);
  return own;
}
/** "food" and "Food" are the same category. */
export const named = (kind: string, typed: string) => names(kind).find((x) => x.toLowerCase() === typed.trim().toLowerCase()) ?? typed.trim();
export const round = (n: number) => Math.round(n * 100) / 100;
export const total = (l: Item[]) => round(l.reduce((a, x) => a + x.amount, 0));
export const addFlow = (kind: string, name: string, amount: number, date = now, note = "") => make("money", { month: date.slice(0, 7), date, kind, name: named(kind, name), amount: round(amount), note });

export const daysIn = (m: string) => +shift(`${monthShift(m, 1)}-01`, -1).slice(8);
/** What was spent on each day of a month. Totals typed in for a whole month have no day, so they are left out. */
export function byDay(m: string, cat?: string) {
  const out = Array.from({ length: daysIn(m) }, () => 0);
  for (const x of entries(m, "expense")) if (x.date && (!cat || x.name === cat)) out[+x.date.slice(8) - 1] += x.amount;
  return out.map(round);
}
export function byCategory(l: Item[]): [string, number][] {
  const sum = new Map<string, number>();
  for (const x of l) sum.set(x.name, (sum.get(x.name) || 0) + x.amount);
  return [...sum].map(([k, v]) => [k, round(v)] as [string, number]).sort((a, b) => b[1] - a[1]);
}
/** The first day you ever logged an expense. */
export const firstDay = (): string => list("money").reduce((a, x) => (x.kind === "expense" && x.date && (!a || x.date < a) ? x.date : a), "");
/** Days an average is shared over: days still to come, and days before you began logging, do not count. */
export const daysCounted = (m: string) => { const f = firstDay(); return Math.max(0, daysSoFar(m) - (f.slice(0, 7) === m ? +f.slice(8) - 1 : 0)); };
/** How many days of this month have happened: all of them for a past month, none for a coming one. */
export const daysSoFar = (m: string) => (m < now.slice(0, 7) ? daysIn(m) : m > now.slice(0, 7) ? 0 : +now.slice(8));
export const thisWeek = () => { const from = monday(now); return total(list("money").filter((x) => x.kind === "expense" && x.date >= from && x.date <= now)); };
/** Spent by the same day of the month before, or null when you were not logging for that whole stretch. */
export function paceBefore(m: string): number | null {
  const was = monthShift(m, -1), v = byDay(was), f = firstDay(); return v.some(Boolean) && f <= `${was}-03` ? round(v.slice(0, daysSoFar(m)).reduce((a, b) => a + b, 0)) : null;
}
/** The first round number that is at least this big, for the top of a graph. */
export function ceiling(n: number) { const top = Math.max(n, 1), mag = 10 ** Math.floor(Math.log10(top)); return [1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10].map((x) => x * mag).find((x) => x >= top)!; }
export const dayId = (m: string, i: number) => `${m}-${pad(i + 1)}`;
