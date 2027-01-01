"use client";
import { useEffect, useState } from "react";
import { lightAt, placeOf } from "./almanac";
import { cfg } from "./logic";
import { world } from "./weather";

const FRESH = 15 * 60_000;
let asked = { key: "", at: 0 };
async function look(key: string) {
  if (asked.key === key && Date.now() - asked.at < FRESH) return;
  if (asked.key !== key) world.now = null;
  asked = { key, at: Date.now() };
  const r = await fetch(`/api/weather?${key}`).catch(() => null), now = r?.ok ? await r.json().catch(() => null) : null;
  if (asked.key === key) world.now = now; // no answer: showers come by chance again
}
/** The light outside right now, in your city if you chose one. Also keeps the weather up to date while the page is open. */
export function useSky() {
  const place = placeOf(cfg().city), key = place ? `lat=${place.lat}&lon=${place.lon}` : "", [, tick] = useState(0);
  world.place = place;
  useEffect(() => {
    const go = () => { if (document.hidden) return; if (key) void look(key); tick((n) => n + 1); };
    if (!key) { world.now = null; asked = { key: "", at: 0 }; }
    go();
    const t = setInterval(go, 60_000); document.addEventListener("visibilitychange", go);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", go); };
  }, [key]);
  return lightAt(new Date(), place);
}
