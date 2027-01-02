"use client";
import { day, key, pad, shift } from "./dates";
import { kindOf, list, SLEEP_MAX, type Item } from "./logic";
import { now } from "./store";

/** Reads a plain sentence and works out where it belongs. */
export type Parsed =
  | { to: "plan"; text: string; date: string; time: string }
  | { to: "todo"; text: string }
  | { to: "money"; kind: "income" | "expense"; name: string; amount: number; date: string; note: string }
  | { to: "water"; n: number }
  | { to: "read"; n: number; book: Item }
  | { to: "sleep"; n: number }
  | { to: "habit"; habit: Item; minutes?: number };

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const MONTHS = "jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec";
const NUMBER: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };
const CATEGORY: [string, RegExp][] = [
  ["Food", /grocer|food|lunch|dinner|breakfast|coffee|snack|swiggy|zomato|restaurant|chai|\btea\b/],
  ["Rent and bills", /\brent\b|\bbills?\b|electric|wifi|internet|phone|recharge|\bgas\b/],
  ["Travel", /uber|\bola\b|\bcab\b|taxi|fuel|petrol|flight|train|metro|\bbus\b|\bauto\b|hotel/],
  ["Health", /\bgym\b|doctor|medicine|pharma|protein|dentist/],
  ["Subscriptions", /netflix|spotify|subscription|prime|claude|youtube/],
  ["Entertainment", /movie|cinema|\bgame|concert|party/],
  ["Shopping", /cloth|shoe|shopping|amazon|flipkart|shirt/],
  ["Education", /course|\bbook|class/],
  ["Family", /family|\bmom\b|\bdad\b|gift/],
];

export function parse(input: string): Parsed | null {
  const t = input.trim(), l = t.toLowerCase();
  if (!t) return null;
  let m: RegExpMatchArray | null;

  m = l.match(/(?:₹|\brs\.?|\binr)\s*([\d,]+(?:\.\d+)?)\s*(k\b)?/) ?? l.match(/([\d,]+(?:\.\d+)?)\s*(k)?\s*(?:₹|rs\b|rupees|inr\b)/) ?? l.match(/\b(?:spent|paid|earned|got paid|received)\s+([\d,]+(?:\.\d+)?)\s*(k\b)?/);
  if (m) {
    const amount = +m[1].replace(/,/g, "") * (m[2] ? 1000 : 1);
    if (amount > 0) {
      const income = /salary|earned|received|got paid|income|freelance|refund/.test(l);
      const name = income ? (/youtube/.test(l) ? "YouTube" : /salary|got paid/.test(l) ? "Salary" : "Other income") : (CATEGORY.find((c) => c[1].test(l))?.[0] ?? "Other");
      const rest = (l.length === t.length ? t.slice(0, m.index) + " " + t.slice(m.index! + m[0].length) : "").replace(/\b(spent|paid|earned|received|got|rs|inr|rupees|on|for|from|today|yesterday)\b|₹/gi, " ").replace(/\s+/g, " ").trim();
      const note = rest && rest.toLowerCase() !== name.toLowerCase() ? rest[0].toUpperCase() + rest.slice(1) : "";
      return { to: "money", kind: income ? "income" : "expense", name, amount, date: /\byesterday\b/.test(l) ? shift(now, -1) : now, note };
    }
  }
  if ((m = l.match(/\b(\d+|an?|one|two|three|four|five|six|seven|eight)\s+glass(?:es)?\b/))) return { to: "water", n: +m[1] || NUMBER[m[1]] };
  if ((m = l.match(/\bread\s+(\d+)\s*(?:pages?|pgs?)?\b/) ?? l.match(/\b(\d+)\s*pages?\b/))) {
    const book = list("books").filter((b) => b.status === "reading" && b.pages).at(-1);
    if (book) return { to: "read", n: +m[1], book };
  }
  if ((m = l.match(/\bslept\s+(\d+(?:\.\d+)?)/))) return { to: "sleep", n: Math.min(SLEEP_MAX, +m[1]) };
  if ((m = l.match(/\b(\d+(?:\.\d+)?)\s*(m|mins?|minutes?|h|hrs?|hours?)\b/))) {
    const rest = l.replace(m[0], " ").replace(/\b(did|done|finished|went to|for|of|the|today)\b/g, " ").replace(/\s+/g, " ").trim();
    const habit = list("habits").find((h) => ["time", "breathe"].includes(kindOf(h)) && h.name.toLowerCase() === rest);
    if (habit) return { to: "habit", habit, minutes: Math.round(+m[1] * (m[2][0] === "h" ? 60 : 1)) };
  }
  if (/\b(did|done|finished|completed|went to)\b/.test(l)) {
    const habit = list("habits").find((h) => kindOf(h) !== "tasks" && l.includes(h.name.toLowerCase()));
    if (habit) return { to: "habit", habit };
  }

  let date = "", time = "", x = t;
  const strip = (s: string) => (x = x.replace(s, " "));
  if ((m = x.match(/\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i)) && +m[1] >= 1 && +m[1] <= 12 && +(m[2] || 0) < 60) {
    time = `${pad((+m[1] % 12) + (/pm/i.test(m[3]) ? 12 : 0))}:${m[2] || "00"}`;
    strip(m[0]);
  } else if ((m = x.match(/\b(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)\b/i))) {
    time = `${pad(+m[1])}:${m[2]}`;
    strip(m[0]);
  }
  if ((m = x.match(/\b(?:on\s+)?(today|tonight)\b/i))) (date = now), strip(m[0]);
  else if ((m = x.match(/\btomorrow\b/i))) (date = shift(now, 1)), strip(m[0]);
  else if ((m = x.match(/\bin\s+(\d{1,3})\s+days?\b/i))) (date = shift(now, +m[1])), strip(m[0]);
  else if ((m = x.match(new RegExp(`\\b(?:on\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MONTHS})[a-z]*\\b`, "i")) ?? x.match(new RegExp(`\\b(?:on\\s+)?(${MONTHS})[a-z]*\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b`, "i")))) {
    const dayFirst = /^\d/.test(m[1]), dd = +(dayFirst ? m[1] : m[2]);
    const mo = MONTHS.split("|").indexOf((dayFirst ? m[2] : m[1]).toLowerCase().slice(0, 3)), y = +now.slice(0, 4);
    let d = new Date(y, mo, dd);
    if (key(d) < now) d = new Date(y + 1, mo, dd);
    if (d.getMonth() === mo) (date = key(d)), strip(m[0]);
  } else if ((m = x.match(/\b(?:on\s+|next\s+|this\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tues?|wed|thur?s?|fri|sat)\b/i))) {
    const w = DAYS.findIndex((d) => d.startsWith(m![1].toLowerCase().slice(0, 3)));
    date = shift(now, (w - day(now).getDay() + 7) % 7 || 7);
    strip(m[0]);
  }
  x = x.replace(/\s+/g, " ").replace(/\s+(on|at|by)$/i, "").trim() || t;
  x = x[0].toUpperCase() + x.slice(1);
  return date || time ? { to: "plan", text: x, date: date || now, time } : { to: "todo", text: x };
}
