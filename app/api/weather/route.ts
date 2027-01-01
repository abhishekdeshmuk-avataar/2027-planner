import { fail, withUser } from "@/lib/http";

/** Asks Open-Meteo, a free weather service. It only ever gets a city name or a rounded position, never who is asking. */
const HOST = process.env.WEATHER_TEST_HOST, GEO = HOST ? `http://${HOST}` : "https://geocoding-api.open-meteo.com", SKY = HOST ? `http://${HOST}` : "https://api.open-meteo.com";
const ask = async (url: string, keep: number) => {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(6000), next: { revalidate: keep } });
    return r.ok ? await r.json() : null;
  } catch { return null; }
};
const near = (v: string | null, max: number) => { const n = v === null || v === "" ? NaN : Number(v); return Number.isFinite(n) && Math.abs(n) <= max ? Math.round(n * 100) / 100 : null; };

/** `?q=` finds a city, `?lat=&lon=` says what is falling there now. */
export const GET = withUser(async (req) => {
  const p = new URL(req.url).searchParams, q = p.get("q")?.trim();
  if (q) {
    if (q.length < 2 || q.length > 60) return fail(400, "Type the name of a city");
    const r = await ask(`${GEO}/v1/search?count=6&name=${encodeURIComponent(q)}`, 86_400);
    if (!r) return fail(502, "The city search did not answer. Try again in a minute");
    const cities = (Array.isArray(r.results) ? r.results : []).map((c: any) => ({ name: String(c.name).slice(0, 60), area: [c.admin1, c.country].filter(Boolean).join(", ").slice(0, 100), lat: Math.round(c.latitude * 100) / 100, lon: Math.round(c.longitude * 100) / 100 }));
    return Response.json({ cities }, { headers: { "Cache-Control": "no-store" } });
  }
  const lat = near(p.get("lat"), 90), lon = near(p.get("lon"), 180);
  if (lat === null || lon === null) return fail(400, "That place could not be read");
  const n = (await ask(`${SKY}/v1/forecast?latitude=${lat}&longitude=${lon}&current=precipitation,snowfall,weather_code,wind_speed_10m`, 600))?.current;
  if (!n) return fail(502, "The weather service did not answer");
  const code = Number(n.weather_code) || 0, mm = Number(n.precipitation) || 0, snows = (code >= 71 && code <= 77) || code === 85 || code === 86 || Number(n.snowfall) > 0;
  const rains = !snows && ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95 || mm > 0), much = Math.min(1, 0.45 + mm / 2);
  return Response.json({ rain: rains ? much : 0, snow: snows ? much : 0, wind: Math.max(0, Number(n.wind_speed_10m) || 0) }, { headers: { "Cache-Control": "no-store" } });
});
