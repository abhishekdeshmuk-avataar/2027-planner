"use client";
import { useRef, useState, type CSSProperties } from "react";
import { HUES } from "@/lib/art";
import { day, fmt, longDay, monthName, monthShift, pad, plural } from "@/lib/dates";
import { did, hash, hues, list, streak, toggleHabit } from "@/lib/logic";
import { now, save, useStore } from "@/lib/store";
import { calm } from "@/lib/ui";
import { Icon, IconButton } from "./ui";

/** Two strokes of a pen, never the same twice: [from, bend, to] in a box of 40 by 40. */
function strokes(k: string) {
  const h = hash(k), r = (n: number) => ((h >> n) % 7) - 3;
  return [[[7 + r(0), 8 + r(2), 19 + r(4), 18 + r(3), 33 + r(5), 33 + r(1)], [33 + r(6), 6 + r(7), 22 + r(8), 20 + r(9), 7 + r(10), 34 + r(11)]]][0];
}
const line = (s: number[]) => `M${s[0]} ${s[1]}Q${s[2]} ${s[3]} ${s[4]} ${s[5]}`;

const Pen = () => (
  <svg viewBox="0 0 120 92" aria-hidden="true">
    <defs><linearGradient id="barrel" gradientUnits="userSpaceOnUse" x1="0" y1="-6" x2="0" y2="6"><stop stopColor="#f07a70" /><stop offset=".35" stopColor="#d2372f" /><stop offset="1" stopColor="#8d1a17" /></linearGradient><linearGradient id="steel" gradientUnits="userSpaceOnUse" x1="0" y1="-5" x2="0" y2="5"><stop stopColor="#fafbfc" /><stop offset=".5" stopColor="#b4bbc3" /><stop offset="1" stopColor="#6b737c" /></linearGradient></defs>
    <path d="M6 7L100 78 92 86 14 20z" fill="#2c1a0c" opacity=".2" />
    <g transform="translate(4 4) rotate(36)"><path d="M0 0l12-3.500v7z" fill="url(#steel)" /><path d="M12-3.500L26-5.500v11L12 3.500z" fill="url(#steel)" /><path d="M26-6h74q5 0 5 6t-5 6H26z" fill="url(#barrel)" /><path d="M70-8h34v2.600H70z" fill="url(#steel)" /><path d="M30-3.400h64" stroke="#fff" strokeWidth="1.200" opacity=".5" /><path d="M105-3h6v6h-6z" fill="url(#steel)" /></g>
  </svg>
);

/** A paper calendar for one habit at a time. Tap a day and a red pen crosses it off. */
export default function CrossOff() {
  const [pick, setPick] = useState(""), [month, setMonth] = useState(now.slice(0, 7)), [fresh, setFresh] = useState(""), pen = useRef<HTMLSpanElement>(null), sheet = useRef<HTMLDivElement>(null);
  const l = list("habits"), h = l.find((x) => x.id === pick) ?? l[0];
  if (!h) return null;
  const tone = hues(l), first = `${month}-01`, d = day(first), n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), lead = (d.getDay() + 6) % 7;
  const days = Array.from({ length: n }, (_, i) => `${month}-${pad(i + 1)}`), count = days.filter((k) => did(h.id, k)).length, run = streak(h);
  const cross = (k: string, cell: HTMLElement) => {
    const on = !did(h.id, k);
    k === now ? toggleHabit(h) : save("days", k, { habits: { [h.id]: on } });
    setFresh(on ? k : "");
    if (!on || calm()) return;
    const p = pen.current!, a = sheet.current!.getBoundingClientRect(), r = cell.getBoundingClientRect(), side = Math.min(r.width, r.height) * 0.86, x0 = r.left - a.left + (r.width - side) / 2, y0 = r.top - a.top + (r.height - side) / 2, [s, t] = strokes(h.id + k);
    const at = (x: number, y: number) => `translate(${x0 + (x / 40) * side}px,${y0 + (y / 40) * side}px)`;
    p.getAnimations().forEach((q) => q.cancel());
    p.animate([
      { transform: `${at(s[0] + 14, s[1] - 14)}`, opacity: 0 }, { transform: at(s[0], s[1]), opacity: 1, offset: 0.2 }, { transform: at(s[2], s[3]), opacity: 1, offset: 0.29 }, { transform: at(s[4], s[5]), opacity: 1, offset: 0.38 },
      { transform: at((s[4] + t[0]) / 2 + 3, 10), opacity: 1, offset: 0.48 }, { transform: at(t[0], t[1]), opacity: 1, offset: 0.55 }, { transform: at(t[2], t[3]), opacity: 1, offset: 0.64 }, { transform: at(t[4], t[5]), opacity: 1, offset: 0.73 }, { transform: at(t[4] + 16, t[5] - 8), opacity: 0 },
    ], { duration: 900 });
  };
  return (
    <div className="card c12 tally">
      <div className="picks"><h2>Cross it off</h2>
        <div role="group" aria-label="Calendar to cross off">{l.map((x, i) => <button key={x.id} type="button" aria-pressed={x === h} style={{ "--k": HUES[tone[i]][0] } as CSSProperties} onClick={() => (setPick(x.id), setFresh(""))}><i />{x.name}</button>)}</div>
        <p className="soft small">{plural(count, "day")} crossed off in {fmt(first, { month: "long" })}{run && `. Streak: ${run}`}</p>
      </div>
      <div className="wallcal" ref={sheet}>
        <div className="row wtop"><IconButton name="left" label="Month before" onClick={() => setMonth(monthShift(month, -1))} /><h3>{monthName(month)}</h3><IconButton name="right" label="Month after" onClick={() => setMonth(monthShift(month, 1))} /></div>
        <div className="wgrid" role="group" aria-label={`${h.name}, ${monthName(month)}`}>
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((x, i) => <b key={x} className={i > 5 ? "sun" : ""}>{x}</b>)}
          {days.map((k, i) => {
            const on = did(h.id, k), [s, t] = strokes(h.id + k);
            return (
              <button key={k} type="button" role="checkbox" aria-checked={on} aria-label={longDay(k)} disabled={k > now} className={`${k === now ? "now" : ""}${(lead + i) % 7 === 6 ? " sun" : ""}`} style={i ? undefined : { gridColumn: lead + 1 }} onClick={(e) => cross(k, e.currentTarget)}>
                {i + 1}{on && <svg viewBox="0 0 40 40" className={fresh === k ? "new" : ""} aria-hidden="true"><path pathLength="1" d={line(s)} /><path pathLength="1" d={line(t)} /></svg>}
              </button>
            );
          })}
        </div>
        <span className="redpen" ref={pen}><Pen /></span>
      </div>
    </div>
  );
}
