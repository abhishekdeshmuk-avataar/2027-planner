"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HUES } from "@/lib/art";
import { clock, day, fmt, key, mins, monday, pad, plural, say, shift, short } from "@/lib/dates";
import { did, duesOn, hash, hues, list, plansOn, type Item } from "@/lib/logic";
import { now, save, useStore } from "@/lib/store";
import { toast } from "@/lib/ui";
import { dayPlans, editPlan } from "./dialogs";
import { Icon } from "./ui";

const H0 = 6, H1 = 24, HOUR = 44;
const COLORS = ["#5f4390", "#a4482a", "#3f6aa8", "#33704f", "#8c2f52"];

function Dues({ k }: { k: string }) {
  const router = useRouter();
  return duesOn(k).map((x, i) => <button key={`due${i}`} className="p dl" onClick={() => router.push(`/goals#g-${x.goal}`)}>{x.text}</button>);
}
const Chip = ({ p }: { p: Item }) => <button className={`p${p.done ? " done" : ""}`} onClick={() => editPlan(p)}>{p.time ? `${p.time} ` : ""}{p.text}</button>;

function Month({ at }: { at: string }) {
  const first = day(at), y = first.getFullYear(), m = first.getMonth(), n = new Date(y, m + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
  return (
    <div className="cal">
      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <b key={d}>{d}</b>)}
      {Array.from({ length: lead }, (_, i) => <div key={`off${i}`} className="day off" />)}
      {Array.from({ length: n }, (_, i) => {
        const k = `${y}-${pad(m + 1)}-${pad(i + 1)}`, plans = plansOn(k), due = duesOn(k).length, total = plans.length + due;
        return (
          <div key={k} className={`day${k === now ? " now" : ""}`}>
            <button onClick={() => dayPlans(k)} aria-label={`${fmt(k)}, ${plural(plans.length, "plan")}`}>{i + 1}</button>
            <Dues k={k} />{plans.slice(0, Math.max(0, 3 - due)).map((p) => <Chip key={p.id} p={p} />)}
            {total > 3 && <span className="rest">{total - 3} more</span>}
          </div>
        );
      })}
    </div>
  );
}

/** Plans that overlap sit side by side. */
function layout(plans: Item[]) {
  const out = plans.filter((p) => p.time).map((p) => ({ p, a: mins(p.time), b: mins(p.time) + (p.dur || 60), lane: 0, lanes: 1 }));
  let group: typeof out = [], end = -1;
  const close = () => { const n = Math.max(0, ...group.map((g) => g.lane)) + 1; group.forEach((g) => (g.lanes = n)); group = []; };
  for (const e of out) {
    if (e.a >= end) close();
    const used = group.filter((g) => g.b > e.a).map((g) => g.lane);
    while (used.includes(e.lane)) e.lane++;
    group.push(e);
    end = Math.max(end, e.b);
  }
  close();
  return out;
}

type Drag = { id: string; x: number; y: number; dx: number; dy: number; on: boolean };
function Week({ days }: { days: string[] }) {
  const habits = list("habits"), tone = hues(habits), d = new Date(), at = d.getHours() * 60 + d.getMinutes();
  const cols = useRef<Record<string, HTMLDivElement | null>>({}), moved = useRef(false);
  const [drag, setDrag] = useState<Drag | null>(null);
  const drop = (e: React.PointerEvent, p: Item) => {
    const g = drag;
    setDrag(null);
    if (!g?.on) return;
    moved.current = true;
    setTimeout(() => (moved.current = false), 60);
    const mid = (k: string) => { const r = cols.current[k]!.getBoundingClientRect(); return Math.abs((r.left + r.right) / 2 - e.clientX); };
    const date = [...days].sort((a, b) => mid(a) - mid(b))[0];
    const time = clock(Math.max(H0 * 60, Math.min(H1 * 60 - 15, Math.round((mins(p.time) + (g.dy / HOUR) * 60) / 15) * 15)));
    if (date === p.date && time === p.time) return;
    save("plans", p.id, { date, time });
    toast(`Moved to ${fmt(date, { weekday: "long" })}, ${say(time)}`, () => save("plans", p.id, { date: p.date, time: p.time }));
  };
  const add = (e: React.MouseEvent<HTMLButtonElement>, k: string) => {
    if (moved.current) return;
    const y = e.detail ? e.clientY - e.currentTarget.getBoundingClientRect().top : HOUR * 3;
    editPlan({ date: k, time: clock(Math.min(H1 * 60 - 30, H0 * 60 + Math.floor((y / HOUR) * 2) * 30)) });
  };
  return (
    <div className="week" style={{ "--n": days.length } as React.CSSProperties}>
      <span />
      {days.map((k) => <div key={k} className={`hd${k === now ? " now" : ""}`}>{fmt(k, { weekday: "short" })}<b>{+k.slice(8)}</b><div className="hdots">{habits.map((h, i) => did(h.id, k) && <i key={h.id} style={{ background: HUES[tone[i]][0] }} />)}</div></div>)}
      <span className="small soft" style={{ paddingTop: 6 }}>Any time</span>
      {days.map((k) => <div key={k} className="ad"><Dues k={k} />{plansOn(k).filter((p) => !p.time).map((p) => <Chip key={p.id} p={p} />)}</div>)}
      <div className="hrs" style={{ height: (H1 - H0) * HOUR }}>{Array.from({ length: H1 - H0 - 1 }, (_, i) => <span key={i} style={{ top: (i + 1) * HOUR }}>{say(`${H0 + i + 1}:00`)}</span>)}</div>
      {days.map((k) => (
        <div key={k} className={`col${k === now ? " now" : ""}`} data-day={k} ref={(el) => void (cols.current[k] = el)}>
          <button className="slot" aria-label={`Add a plan on ${fmt(k)}`} onClick={(e) => add(e, k)} />
          {layout(plansOn(k)).map(({ p, a, b, lane, lanes }) => {
            const top = Math.max(0, (a / 60 - H0) * HOUR), height = Math.max(28, Math.min(((b - a) / 60) * HOUR, (H1 - H0) * HOUR - top) - 3), g = drag?.id === p.id && drag.on ? drag : null;
            return (
              <button key={p.id} className={`ev${g ? " drag" : ""}${p.done ? " done" : ""}`} style={{ top, height, left: `calc(${(lane / lanes) * 100}% + 2px)`, width: `calc(${100 / lanes}% - 4px)`, background: COLORS[hash(p.id) % 5], transform: g ? `translate(${g.dx}px,${Math.round(g.dy / 11) * 11}px)` : undefined }}
                onClick={() => !moved.current && editPlan(p)}
                onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); setDrag({ id: p.id, x: e.clientX, y: e.clientY, dx: 0, dy: 0, on: false }); }}
                onPointerMove={(e) => { if (drag?.id !== p.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; setDrag({ ...drag, dx, dy, on: drag.on || Math.hypot(dx, dy) > 6 }); }}
                onPointerUp={(e) => drop(e, p)} onPointerCancel={() => setDrag(null)}>
                {p.text}{height > 40 && <small>{say(p.time)}</small>}
              </button>
            );
          })}
          {k === now && at >= H0 * 60 && <i className="nl" style={{ top: (at / 60 - H0) * HOUR }} />}
        </div>
      ))}
    </div>
  );
}

export default function Calendar() {
  useStore();
  const [view, setView] = useState<"month" | "week">("month"), [dir, setDir] = useState(0), [at, setAt] = useState(now), [count, setCount] = useState(7);
  useEffect(() => {
    const q = matchMedia("(max-width: 699px)"), f = () => setCount(q.matches ? 3 : 7);
    f();
    q.addEventListener("change", f);
    return () => q.removeEventListener("change", f);
  }, []);
  const first = `${at.slice(0, 7)}-01`, from = count === 7 ? monday(at) : at, days = Array.from({ length: count }, (_, i) => shift(from, i));
  const move = (n: number) => { setDir(n); const d = day(first); d.setMonth(d.getMonth() + n); setAt(view === "month" ? key(d) : shift(at, n * count)); };
  const pick = (v: "month" | "week") => { if (v === "week" && at.slice(0, 7) === now.slice(0, 7) && view === "month") setAt(now); setDir(0); setView(v); };
  return (
    <>
      <div className="head">
        <h1>{view === "month" ? fmt(first, { month: "long", year: "numeric" }) : `${short(days[0])} to ${short(days[count - 1])}`}</h1>
        <div className="row" style={{ flexWrap: "wrap" }}>
          <div className="vw"><button aria-pressed={view === "month"} onClick={() => pick("month")}>Month</button><button aria-pressed={view === "week"} onClick={() => pick("week")}>{count === 7 ? "Week" : "Days"}</button></div>
          <button className="btn alt" onClick={() => (setDir(now > at ? 1 : -1), setAt(now))}>Today</button>
          <button className="btn alt" onClick={() => move(-1)} aria-label="Earlier"><Icon name="left" /></button>
          <button className="btn alt" onClick={() => move(1)} aria-label="Later"><Icon name="right" /></button>
        </div>
      </div>
      <div className="card" id="cal"><div key={view === "month" ? first : days[0]} className="flip" style={{ "--dir": dir } as React.CSSProperties}>{view === "month" ? <Month at={first} /> : <Week days={days} />}</div></div>
      <p className="soft">{view === "month" ? "Tap a day to add a plan. Tap a plan to change or remove it. Dashed ones are goal deadlines." : "Drag a plan to another day or time. Tap an empty slot to add one."}</p>
    </>
  );
}
