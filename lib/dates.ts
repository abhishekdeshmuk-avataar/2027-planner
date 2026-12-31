/** Days are plain "2027-01-31" text in your own time zone, never UTC. */
export const pad = (n: number) => String(n).padStart(2, "0");
export const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const day = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const today = () => key(new Date());
export const fmt = (k: string, o: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) => day(k).toLocaleDateString("en-GB", o);
export const short = (k: string) => fmt(k, { day: "numeric", month: "short" });
export const longDay = (k: string) => fmt(k, { weekday: "long", day: "numeric", month: "long" });
export const shift = (k: string, n: number) => {
  const d = day(k);
  d.setDate(d.getDate() + n);
  return key(d);
};
export const monday = (k: string) => shift(k, -((day(k).getDay() + 6) % 7));
export const week = (k: string) => {
  const d = day(k);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const y = d.getFullYear();
  const a = new Date(y, 0, 4);
  return `${y}-W${pad(1 + Math.round(((+d - +a) / 864e5 - 3 + ((a.getDay() + 6) % 7)) / 7))}`;
};
export type Scope = "daily" | "weekly" | "monthly";
export const period = (s: Scope, k: string) => (s === "weekly" ? week(k) : s === "monthly" ? k.slice(0, 7) : k);
export const mins = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
export const clock = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
export const say = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? ":" + pad(m) : ""}${h < 12 ? " am" : " pm"}`;
};
export const monthName = (m: string) => fmt(`${m}-01`, { month: "long", year: "numeric" });
export const monthShift = (m: string, n: number) => {
  const d = day(`${m}-01`);
  d.setMonth(d.getMonth() + n);
  return key(d).slice(0, 7);
};
export const plural = (n: number, w: string, many = w + "s") => `${n} ${n === 1 ? w : many}`;
export const money = (n: number) => (n < 0 ? "-" : "") + "₹" + (Math.round(Math.abs(n) * 100) / 100).toLocaleString("en-IN");
