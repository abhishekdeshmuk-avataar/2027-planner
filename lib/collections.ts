export const COLS = ["settings", "todos", "habits", "goals", "plans", "days", "savings", "photos", "moments", "books", "money", "resets", "reminders"] as const;
export type Col = (typeof COLS)[number];
export type Doc = Record<string, any>;
export type Op = { c: Col; id: string; kind: "merge" | "set" | "del"; data?: Doc };
export type Snapshot = Partial<Record<Col, Record<string, Doc>>>;

/** These are named after a date, month or week, so a change to one that does not exist yet creates it. */
export const NAMED: readonly Col[] = ["settings", "days", "money", "resets"];

const isObj = (v: unknown): v is Doc => !!v && typeof v === "object" && !Array.isArray(v);
export function merge(a: Doc, b: Doc): Doc {
  const out: Doc = { ...a };
  for (const k of Object.keys(b)) if (k !== "__proto__") out[k] = isObj(b[k]) && isObj(out[k]) ? merge(out[k], b[k]) : b[k];
  return out;
}
export const isDoc = isObj;
