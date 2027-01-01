"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { rnd } from "@/lib/art";
import { clock, mins, plural, say } from "@/lib/dates";
import { placeOf, sunTimes } from "@/lib/almanac";
import { cfg, hash, plansOn, type Item } from "@/lib/logic";
import { now, save } from "@/lib/store";
import { petals } from "@/lib/ui";
import { editPlan } from "./dialogs";
import { Check, Icon } from "./ui";

const EDGE = ["#7fb2e6", "#f09a74", "#86ba8c", "#b394e0", "#eebb55"];
const CARD = 184, PITCH = 64, TOP = 46, LAND = 96, PEAK = 14, NARROW = 780;

const away = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`);
const Tick = ({ p }: { p: Item }) => (
  <button className="tk" role="checkbox" aria-checked={!!p.done} aria-label={`Done: ${p.text}`} onClick={(e) => { if (!p.done) petals(e.currentTarget, EDGE[hash(p.id) % 5]); save("plans", p.id, { done: !p.done }); }}><Check /></button>
);

/** Today from first light to night. The sun, and later the moon, stands where the clock is. */
export default function Schedule() {
  const box = useRef<HTMLDivElement>(null), [width, setWidth] = useState(1000);
  const stars = useMemo(() => { const r = rnd(12); return Array.from({ length: 34 }, () => [66 + r() * 33, r() * 66, 1 + r() * 1.6]); }, []);
  const plans = plansOn(now), timed = plans.filter((p) => p.time), loose = plans.filter((p) => !p.time);
  const d = new Date(), at = d.getHours() * 60 + d.getMinutes(), starts = timed.map((p) => mins(p.time));
  const from = Math.min(6 * 60, ...starts.map((m) => Math.floor(m / 60) * 60)), to = Math.max(23 * 60, ...starts.map((m) => Math.ceil(m / 60) * 60));
  const x = (m: number) => (0.045 + (Math.max(0, Math.min(1, (m - from) / (to - from))) * 0.91)) * width;

  // Each card takes the first row where it touches no other
  const rows: number[] = [];
  const cards = timed.map((p) => {
    const pin = x(mins(p.time)), left = Math.max(12, Math.min(width - CARD - 12, pin - 26));
    let row = rows.findIndex((e) => e < left);
    if (row < 0) row = rows.length;
    rows[row] = left + CARD + 8;
    return { p, pin, left, top: TOP + row * PITCH };
  });
  const height = TOP + Math.max(2, rows.length) * PITCH + LAND, ground = height - 50;
  const arc = (m: number) => { const t = (x(m) / width - 0.5) * 2; return PEAK + t * t * (ground - PEAK - 26); };
  const path = Array.from({ length: 41 }, (_, i) => { const w = (i / 40) * width, t = (i / 40 - 0.5) * 2; return `${i ? "L" : "M"}${w.toFixed(1)} ${(PEAK + t * t * (ground - PEAK - 26)).toFixed(1)}`; }).join("");
  const sun = placeOf(cfg().city) && sunTimes(d.getTime(), placeOf(cfg().city)!), night = !sun ? at >= 18.5 * 60 || at < 5.5 * 60 : sun.rise === null ? !sun.up : d.getTime() > sun.set || d.getTime() < sun.rise, moon = night ? at : 21 * 60;

  useEffect(() => {
    const o = new ResizeObserver(([e]) => setWidth(Math.max(NARROW, e.contentRect.width)));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  // On a phone only part of the day fits, so open it at the present hour
  useEffect(() => { const b = box.current!; b.scrollLeft = x(at) - b.clientWidth / 2; }, [width]);

  const live = timed.find((p) => !p.done && mins(p.time) <= at && at < mins(p.time) + (p.dur || 60)), next = timed.find((p) => !p.done && mins(p.time) > at);
  const say2 = live ? `Now: ${live.text}, until ${say(clock((mins(live.time) + (live.dur || 60)) % 1440))}` : next ? `Next: ${next.text} in ${away(mins(next.time) - at)}` : timed.length ? "Nothing else on the clock" : "An open day";
  return (
    <div className="card c12 tl">
      <div className="tlh">
        <div><h2>Today’s schedule</h2><p>{plans.length ? `${plural(timed.length, "plan")} with a time, ${loose.length} any time` : "Nothing planned yet"}</p><p className="nx">{say2}</p></div>
        <div className="tlb"><button onClick={() => editPlan({ date: now })}><Icon name="plus" />Add a plan</button><Link href="/calendar" aria-label="Open the calendar"><Icon name="calendar" /></Link></div>
        {!!loose.length && <div className="loose">{loose.map((p) => <span key={p.id} className={p.done ? "done" : ""} style={{ "--e": EDGE[hash(p.id) % 5] } as React.CSSProperties}><Tick p={p} /><button onClick={() => editPlan(p)}><b>{p.text}</b></button></span>)}</div>}
      </div>
      <div className="scroll" ref={box}>
        <div className="in" style={{ height, width }}>
          <svg className="skyart" width={width} height={height} aria-hidden="true">
            {stars.map(([l, t, r], i) => <circle key={i} cx={(l / 100) * width} cy={(t / 100) * height} r={r} fill="#fff" opacity={0.75} className={i % 3 ? undefined : "tw"} />)}
            <path d={path} fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="1.5 6" strokeLinecap="round" opacity=".6" />
          </svg>
          {!night && <i className="tsun" style={{ left: x(at), top: arc(at) }} />}
          <i className={`tmoon${night ? " up" : ""}`} style={{ left: x(moon), top: arc(moon) }} />
          <svg className="land2" viewBox="0 0 1000 110" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id="tg1"><stop stopColor="#a5cdb0" /><stop offset=".55" stopColor="#8d9fbb" /><stop offset="1" stopColor="#4a4486" /></linearGradient><linearGradient id="tg2"><stop stopColor="#6ca893" /><stop offset=".6" stopColor="#5b8a96" /><stop offset="1" stopColor="#33366f" /></linearGradient><linearGradient id="tg3"><stop stopColor="#33705f" /><stop offset=".6" stopColor="#2f5c68" /><stop offset="1" stopColor="#20244f" /></linearGradient></defs>
            <path d="M0 26c90 22 170 6 270 0s210 26 330 14 250-34 400-4v74H0z" fill="url(#tg1)" /><path d="M0 48c120-26 260-10 380 10s240-46 360-34 170 24 260 12v74H0z" fill="url(#tg2)" /><path d="M0 72c170-22 320 6 500 0s330-16 500-2v40H0z" fill="url(#tg3)" />
          </svg>
          <svg className="firs" viewBox="0 0 150 60" aria-hidden="true">{[[14, 58, 0.8], [40, 60, 1.15], [62, 59, 0.7], [90, 60, 1], [112, 58, 1.25], [136, 60, 0.85]].map(([a, b, s]) => <path key={a} transform={`translate(${a} ${b}) scale(${s})`} d="M0-46l13 22H8l10 18H2v10h-4V-6h-16l10-18h-5z" fill="#1f2350" />)}</svg>
          {[...Array(24).keys()].filter((h) => h % 3 === 0 && h * 60 >= from && h * 60 <= to).map((h) => <span key={h} className="hr" style={{ left: x(h * 60) }}>{say(`${h}:00`)}</span>)}
          <i className="nowp" style={{ left: x(at), top: arc(at), height: ground - arc(at) }} />
          {cards.map(({ p, pin, top }, i) => <i key={p.id} className="stem" style={{ left: pin, top: top + 40, height: ground - top - 40, "--i": i } as React.CSSProperties} />)}
          {cards.map(({ p, left, top }, i) => (
            <div key={p.id} className={`pc${p.done ? " done" : ""}${p === next || p === live ? " nxt" : ""}`} style={{ left, top, width: CARD, "--e": EDGE[hash(p.id) % 5], "--i": i } as React.CSSProperties}>
              <button className="pt" title={p.text} onClick={() => editPlan(p)}><b>{p.text}</b><small>{say(p.time)}</small></button><Tick p={p} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
