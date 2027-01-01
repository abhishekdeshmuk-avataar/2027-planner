import { moonOn, seasonOf, type Place } from "./almanac";

/** When rain last fell in the picture, so the pet can take out its umbrella. */
export const wet = { at: -1e9 };
export const raining = () => performance.now() - wet.at < 1500;

/** Rain and snow from 0 to 1, wind in km/h. */
export type Now = { rain: number; snow: number; wind: number };
/** Your city and what the weather service last said about it. Both are empty until you choose a city. */
export const world: { place: Place | null; now: Now | null } = { place: null, now: null };
export const season = () => seasonOf(new Date(), world.place);
export const tonight = () => moonOn(Date.now());

const chance = (n: number, k: number) => { const v = Math.sin(n * 12.9898 * k + k * 4.1) * 43758.5453; return v - Math.floor(v); };
/** A gust that rolls over the land from left to right, 0 to about 1. Some are strong, some weak, and some never come. */
export function gust(x: number, t: number) {
  const u = (t - x / 290) / 8.5, j = Math.floor(u), f = (u - j) / 0.62, force = chance(j, 1);
  if (f >= 1 || force < 0.3) return 0;
  const power = world.now ? Math.min(1.25, 0.3 + world.now.wind / 32) : 0.8, rise = f < 0.35 ? f / 0.35 : (1 - f) / 0.65;
  return power * (0.35 + 0.65 * force) * rise * rise * (3 - 2 * rise) * (1 + 0.12 * Math.sin(t * 7 + x * 0.05));
}
/** How the air moves at `x`: a steady breeze, a ripple, and the gusts. Everything that bends, hangs or drifts uses this. */
export const wind = (x: number, t: number) => 0.24 * Math.sin(t * 1.1 - x * 0.009) + 0.12 * Math.sin(t * 2.7 - x * 0.031 + 1.3) + 0.85 * gust(x, t);
