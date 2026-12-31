"use client";
import { day, fmt, longDay, pad, plural } from "@/lib/dates";
import { dayOf } from "@/lib/logic";
import { now, useStore } from "@/lib/store";
import { openDay } from "./dialogs";
import { moodOf, MOODS } from "./moods";

export default function Year() {
  useStore();
  const left = Math.round((+new Date(2027, 0, 1) - +day(now)) / 864e5), count: Record<string, number> = {};
  const months = Array.from({ length: 12 }, (_, m) => {
    const lead = (new Date(2027, m, 1).getDay() + 6) % 7, n = new Date(2027, m + 1, 0).getDate();
    return (
      <div key={m} style={{ "--i": m } as React.CSSProperties}><h3>{fmt(`2027-${pad(m + 1)}-01`, { month: "long" })}</h3><div className="dots">
        {Array.from({ length: n }, (_, i) => {
          const k = `2027-${pad(m + 1)}-${pad(i + 1)}`, mood = moodOf(dayOf(k).mood);
          if (mood) count[mood[0]] = (count[mood[0]] || 0) + 1;
          return <button key={k} className={k === now ? "now" : ""} style={i ? undefined : { gridColumn: lead + 1 }} aria-label={`${longDay(k)}: ${mood ? mood[1] : "no mood"}`} onClick={() => openDay(k)}><i style={mood && { background: mood[2] }} /></button>;
        })}
      </div></div>
    );
  });
  return (
    <>
      <div className="head"><div><h1>2027 in dots</h1><p className="soft" style={{ marginTop: 8 }}>{left > 0 ? `The first dot opens in ${plural(left, "day")}. Moods you pick before then are saved with that day.` : "Tap a dot to see or change that day."}</p></div></div>
      <div className="card key">{MOODS.map((m) => <span key={m[0]}><i style={{ background: m[2] }} />{m[1]} {count[m[0]] || 0}</span>)}</div>
      <div className="card months">{months}</div>
    </>
  );
}
