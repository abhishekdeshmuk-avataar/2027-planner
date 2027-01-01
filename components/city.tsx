"use client";
import { useEffect, useRef, useState } from "react";
import { placeOf, sunTimes } from "@/lib/almanac";
import { cfg } from "@/lib/logic";
import { save } from "@/lib/store";

type City = { name: string; area: string; lat: number; lon: number };
const time = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/** Chooses the city whose sky the scenes follow. */
export function CitySettings() {
  const mine = placeOf(cfg().city), [q, setQ] = useState(""), [found, setFound] = useState<City[] | null>(null), [note, setNote] = useState(""), turn = useRef(0);
  useEffect(() => {
    const text = q.trim(), n = ++turn.current;
    setNote("");
    if (text.length < 2) return setFound(null);
    const t = setTimeout(async () => {
      const r = await fetch(`/api/weather?q=${encodeURIComponent(text)}`).catch(() => null), b = await r?.json().catch(() => null);
      if (n !== turn.current) return;
      setFound(r?.ok ? b.cities : null);
      setNote(!r?.ok ? b?.error ?? "The city search did not answer. Check your connection" : b.cities.length ? "" : "No city with that name");
    }, 350);
    return () => clearTimeout(t);
  }, [q]);
  const pick = (c: City) => { save("settings", "settings", { city: { name: c.name, lat: c.lat, lon: c.lon } }); setQ(""); };
  const s = mine && sunTimes(Date.now(), mine);
  return (
    <div className="city">
      <h3 id="city">Real sky</h3>
      <p className="soft">{mine ? `The scenes follow the sky over ${mine.name}.${s && s.rise !== null ? ` Today the sun rises at ${time(s.rise)} and sets at ${time(s.set)}, on this device’s clock.` : ""}` : "Choose your city, and the scenes follow its sunrise, sunset, rain and snow."}</p>
      <div className="cityrow">
        <label>{mine ? "Change city" : "Your city"}<input type="search" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" maxLength={60} placeholder="Type a city name" /></label>
        {mine && <button type="button" className="btn alt" onClick={() => save("settings", "settings", { city: null })}>Remove {mine.name}</button>}
      </div>
      <p className="soft" role="status">{note}</p>
      {!!found?.length && <ul className="cities" aria-label="Cities found">{found.map((c) => <li key={`${c.lat},${c.lon}`}><button type="button" onClick={() => pick(c)}><b>{c.name}</b><small>{c.area}</small></button></li>)}</ul>}
      <p className="soft">Only the city is sent to the weather service, Open-Meteo. Your name and email are not.</p>
    </div>
  );
}
