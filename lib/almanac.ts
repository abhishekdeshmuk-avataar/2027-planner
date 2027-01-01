/** What the real sky is doing: the sun, the moon and the time of year, worked out from the date and a place. Nothing here asks the internet. */
export type Place = { name: string; lat: number; lon: number };
const DAY = 86_400_000, RAD = Math.PI / 180, sin = (d: number) => Math.sin(d * RAD), cos = (d: number) => Math.cos(d * RAD);
const days = (ms: number) => ms / DAY + 2440587.5 - 2451545; // since noon on 1 January 2000

/** Sunrise, noon and sunset nearest to this moment, in milliseconds. `rise` is null where the sun stays up or down all day. */
export function sunTimes(ms: number, p: Place) {
  const n = Math.round(days(ms) - 0.0009 + p.lon / 360), j = n + 0.0009 - p.lon / 360;
  const M = 357.5291 + 0.98560028 * j, L = M + 1.9148 * sin(M) + 0.02 * sin(2 * M) + 0.0003 * sin(3 * M) + 282.9372;
  const noon = j + 0.0053 * sin(M) - 0.0069 * sin(2 * L), tilt = Math.asin(sin(L) * sin(23.44)) / RAD;
  const h = (sin(-0.833) - sin(p.lat) * sin(tilt)) / (cos(p.lat) * cos(tilt)), at = (d: number) => (d + 2451545 - 2440587.5) * DAY;
  if (Math.abs(h) > 1) return { rise: null, set: null, noon: at(noon), up: h < -1 };
  const half = Math.acos(h) / RAD / 360;
  return { rise: at(noon - half), set: at(noon + half), noon: at(noon), up: true };
}

export type Light = "morning" | "day" | "evening" | "night";
const MIN = 60_000;
/** The light outside. With a place it follows the real sunrise and sunset, without one it goes by the clock. */
export function lightAt(d: Date, p?: Place | null): Light {
  const h = d.getHours();
  if (!p) return h < 5 || h >= 20 ? "night" : h < 11 ? "morning" : h < 17 ? "day" : "evening";
  const t = d.getTime(), s = sunTimes(t, p);
  if (s.rise === null) return s.up ? "day" : "night";
  if (t < s.rise - 25 * MIN || t > s.set + 30 * MIN) return "night";
  if (t > s.set - 75 * MIN) return "evening";
  return t < s.rise + Math.min(210 * MIN, (s.noon - s.rise) * 0.75) ? "morning" : "day";
}

/** How much of the moon is lit, from 0 to 1, and whether it is growing. */
export function moonOn(ms: number) {
  const d = days(ms), D = 297.8502 + 12.19074912 * d, M = 357.5291 + 0.98560028 * d, m = 134.9634 + 13.06499295 * d;
  const e = D + 6.289 * sin(m) - 2.1 * sin(M) + 1.274 * sin(2 * D - m) + 0.658 * sin(2 * D) + 0.214 * sin(2 * m) + 0.11 * sin(D), a = ((e % 360) + 360) % 360;
  return { lit: (1 - cos(a)) / 2, grows: a < 180 };
}

export type Season = "spring" | "rains" | "autumn" | "winter";
/** March to May, June to September, October and November, December to February. Half a year later south of the equator. */
export function seasonOf(d: Date, p?: Place | null): Season {
  const m = (d.getMonth() + (p && p.lat < 0 ? 6 : 0)) % 12;
  return m < 2 || m === 11 ? "winter" : m < 5 ? "spring" : m < 9 ? "rains" : "autumn";
}
export const placeOf = (c: unknown): Place | null => {
  const p = c as Place | null;
  return p && typeof p.name === "string" && Number.isFinite(p.lat) && Number.isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 ? p : null;
};
