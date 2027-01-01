"use client";
import { mins, monday, shift, week } from "./dates";
import { cfg, did, list, overall, pagesOn, plansOn, visible, type Item } from "./logic";
import { ahead, due } from "./reminders";
import { now, S, save } from "./store";

/** What the pet carries for a reminder, so you can guess it before you read it. */
export type Thing = "letter" | "phone" | "bag" | "cake" | "pill" | "pay" | "plane" | "doctor" | "book" | "weight" | "drop" | "broom" | "camera" | "paper" | Gift;
const ABOUT: [RegExp, Thing][] = [
  [/birthday|anniversary|party|cake/i, "cake"], [/\b(call|phone|ring)\b/i, "phone"], [/flight|airport|travel|trip|ticket|visa|passport/i, "plane"],
  [/medicine|tablet|\bpills?\b|vitamin|capsule/i, "pill"], [/doctor|dentist|hospital|clinic|check-?up|blood test/i, "doctor"],
  [/\b(pay|rent|bills?|emi|invoice|tax|insurance|recharge|premium)\b/i, "pay"], [/\b(buy|shop|shopping|order|groceries|grocery|milk|market)\b/i, "bag"],
  [/video|youtube|record|film|shoot|photo|upload|\bshorts?\b/i, "camera"], [/gym|workout|exercise|\btrain(ing)?\b/i, "weight"], [/\bwater\b|drink/i, "drop"],
  [/clean|laundry|wash|dishes|tidy/i, "broom"], [/\bread(ing)?\b|study|learn|course|exam|\bbook\b/i, "book"],
];
export const about = (text: string): Thing => ABOUT.find(([r]) => r.test(text))?.[1] ?? "letter";

const minute = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
/** A timed reminder that is ten minutes away or less. */
export const soon = (): { r: Item; left: number } | null => { const r = ahead().find((x) => x.date === now && x.time && !(x.later > Date.now())), left = r ? mins(r.time) - minute() : 99; return r && left <= 10 ? { r, left } : null; };
/** 0: new. 1: it waves. 2: half an hour late, it knocks. Reminders without a time never get past waving. */
export const urgency = (): 0 | 1 | 2 => Math.max(0, ...due().map((r) => { const since = r.time ? Math.max(new Date(`${r.date}T${r.time}`).getTime(), r.later || 0) : 0; return !r.time ? 1 : Date.now() - since > 1_800_000 ? 2 : Date.now() - since > 600_000 ? 1 : 0; })) as 0 | 1 | 2;

/* ---------- the time of day ---------- */
const hour = () => new Date().getHours();
export const late = () => hour() >= 22 || hour() < 5;
export const morning = () => hour() >= 5 && hour() < 11;
export const evening = () => hour() >= 19 && hour() < 22;
/** The pet whispers from the hour you chose until 7 in the morning. */
export const quiet = () => { const q = cfg().petQuiet; return !!q && (hour() >= +q || hour() < 7); };
export const open = () => list("habits").filter((h) => !did(h.id, now));

/* ---------- what it wears ---------- */
export type Wear = { star?: boolean; cape?: boolean; crown?: boolean; hat?: boolean; scarf?: boolean; shades?: boolean; umbrella?: boolean };
export const isBirthday = () => !!cfg().birthday && cfg().birthday.slice(5) === now.slice(5);
export const isNewYear = () => now.endsWith("-01-01");
export function wear(rain: boolean): Wear {
  const n = overall().n, scene = cfg().scene, hat = isBirthday() || isNewYear();
  return { star: n >= 7, cape: n >= 30, crown: n >= 100 && !hat, hat, scarf: scene === "village", shades: scene === "desert" && hour() >= 7 && hour() < 18, umbrella: rain };
}

/* ---------- gifts ---------- */
export const GIFTS = ["flower", "shell", "feather", "acorn", "leaf", "gem", "starfish", "berry"] as const;
export type Gift = (typeof GIFTS)[number];
export const gifts = (): [string, Gift][] => Object.entries((cfg().gifts ?? {}) as Record<string, Gift>).filter(([, g]) => GIFTS.includes(g)).sort(([a], [b]) => a.localeCompare(b));
/** One a day at most. It brings the kind you have fewest of. */
export function giveGift(): Gift | null {
  const have = gifts();
  if (have.some(([d]) => d === now)) return null;
  const few = GIFTS.map((g) => have.filter(([, x]) => x === g).length), least = Math.min(...few), choice = GIFTS.filter((_, i) => few[i] === least), g = choice[Math.floor(Math.random() * choice.length) % choice.length];
  save("settings", "settings", { gifts: { [now]: g } });
  return g;
}

/* ---------- focus ---------- */
export const FOCUS = 25;
export const focus = (): number | null => cfg().focus?.end ?? null;
export const startFocus = () => save("settings", "settings", { focus: { end: Date.now() + FOCUS * 60_000 } });
export const stopFocus = () => save("settings", "settings", { focus: null });
export const leftOf = (end: number) => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); return s >= 60 ? `${Math.ceil(s / 60)} min left` : `${s} sec left`; };

/* ---------- the paper and the week ---------- */
export const plan = () => ({ habits: open(), todos: visible("daily").filter((t) => !t.done), plans: plansOn(now), rems: [...due(), ...ahead().filter((r) => r.date === now)] });
export const hasPlan = () => { const p = plan(); return !!(p.habits.length || p.todos.length || p.plans.length || p.rems.length); };
export function myWeek() {
  const first = monday(now), days = [0, 1, 2, 3, 4, 5, 6].map((i) => shift(first, i)), ids = list("habits").map((h) => h.id);
  return { days: days.map((k) => ({ k, n: ids.filter((id) => did(id, k)).length, ahead: k > now })), all: ids.length, glasses: days.reduce((a, k) => a + ((S.days.get(k)?.water as number) || 0), 0), pages: days.reduce((a, k) => a + pagesOn(k), 0), todos: list("todos").filter((t) => t.done && t.doneOn >= first && t.doneOn <= now).length };
}
export const thisWeek = () => week(now);
