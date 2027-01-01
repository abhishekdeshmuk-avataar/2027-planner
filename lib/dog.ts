"use client";
import { did, kindOf, list, type Item } from "./logic";
import { now, S } from "./store";

/** What it does when you have done something: it drinks when you drink, lifts when you train, and so on. */
export type Act = "drink" | "lift" | "breathe" | "read" | "write" | "sleep" | "coin" | "spin";
export type Trick = "pet" | "ball" | "party" | "biscuit" | "own" | "stretch" | "friend" | "gift" | "point" | Act;
/** Asks the pet to do something, from anywhere. */
export const dogDo = (what: Trick) => dispatchEvent(new CustomEvent("dog", { detail: what }));

const FOR: Record<string, Act> = { water: "drink", breathe: "breathe", read: "read", journal: "write", sleep: "sleep" };
const actFor = (h: Item): Act => FOR[kindOf(h)] ?? (/gym|work-?out|exercise|lift|weights|strength|train|push-?up|fitness|muscle/i.test(h.name) ? "lift" : "spin");

/** The day as the pet sees it. */
export const glance = () => ({ day: now, all: list("habits").length, done: list("habits").filter((h) => did(h.id, now)).map((h) => h.id), water: (S.days.get(now)?.water as number) || 0, income: list("money").filter((m) => m.kind === "income").reduce((a, m) => a + (m.amount || 0), 0) });
/** What changed between two looks, as something to do. Nothing when you take something back. */
export function answer(was: ReturnType<typeof glance>, is: ReturnType<typeof glance>): Trick | null {
  if (was.day !== is.day) return null;
  const fresh = is.done.filter((id) => !was.done.includes(id));
  if (was.all === is.all && fresh.length === 1 && is.done.length === is.all) return "party";
  if (was.all === is.all && fresh.length === 1) return actFor(list("habits").find((h) => h.id === fresh[0])!);
  return is.water > was.water ? "drink" : is.income > was.income ? "coin" : null;
}
