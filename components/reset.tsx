"use client";
import { useState } from "react";
import { fmt, monday, period, shift, short, week } from "@/lib/dates";
import { dayOf, did, list, pagesOn, tasksLink, xp, type Item } from "@/lib/logic";
import { drop, now, S, save, useStore } from "@/lib/store";
import { confetti, toast } from "@/lib/ui";
import { Face, moodOf } from "./moods";
import { AutoText } from "./auto";
import { Icon, Num } from "./ui";

const ASKS = [["well", "What went well?"], ["wait", "What can wait?"], ["next", "What matters most next week?"]];

export default function Reset() {
  useStore();
  const [picked, setPicked] = useState<string | null>(null);
  const from = picked ?? monday(now), id = week(from), end = shift(from, 6), current = from === monday(now), r = S.resets.get(id) ?? {};
  const week7 = Array.from({ length: 7 }, (_, i) => shift(from, i)), days = week7.filter((k) => k <= now), habits = list("habits"), sum = (f: (k: string) => number) => days.reduce((a, k) => a + f(k), 0);
  const slept = days.map((k) => dayOf(k).sleep).filter(Boolean), possible = habits.length * days.length;
  const stats: [string | number, string, string?][] = [
    [possible ? Math.round((sum((k) => habits.filter((h) => did(h.id, k)).length) / possible) * 100) : 0, "habits kept", "%"], [list("todos").filter((t) => t.done && t.doneOn >= from && t.doneOn <= end).length, "to-dos finished"], [sum(pagesOn), "pages read"],
    [slept.length ? (slept.reduce((a, b) => a + b, 0) / slept.length).toFixed(1) : 0, "average sleep", "h"], [sum((k) => dayOf(k).water || 0), "glasses of water"], [sum((k) => xp().by[k] || 0), "XP earned"],
  ];
  const open = list("todos").filter((t) => !t.done && t.scope !== "monthly" && t.period <= period(t.scope, end));
  const later = shift(monday(now), 7), target = (t: Item) => (t.scope === "daily" ? later : week(later));
  const past = list("resets").filter((x) => x.id !== id && x.from && (x.well || x.wait || x.next || x.closed)).sort((a, b) => (a.id < b.id ? 1 : -1));
  const go = (k: string) => setPicked(k === monday(now) ? null : k);
  const close = () => {
    save("resets", id, { from, closed: r.closed ? null : now });
    if (!r.closed) confetti(), toast("Week closed. See you next one");
  };
  return (
    <>
      <div className="head"><div><h1>Weekly reset</h1><p className="soft" style={{ marginTop: 8 }}>{short(from)} to {short(end)}{current && ", this week"}{r.closed && `. Closed ${short(r.closed)}`}</p></div><div className="row"><button className="btn alt" onClick={() => go(shift(from, -7))} aria-label="Previous week"><Icon name="left" /></button><button className="btn alt" disabled={current} onClick={() => go(shift(from, 7))} aria-label="Next week"><Icon name="right" /></button></div></div>
      <div className="card"><h2>The week in numbers</h2><div className="wsum">{stats.map(([n, l, u]) => <div key={l}><Num unit={u}>{n}</Num>{l}</div>)}</div>
        <div className="wfaces">{week7.map((k) => { const m = moodOf(dayOf(k).mood); return <span key={k}><span>{m ? <Face mood={m} width={38} /> : <i />}</span>{fmt(k, { weekday: "short" })}</span>; })}</div></div>
      <div className="card"><h2>Still open</h2>{open.length ? <ul>{open.map((t) => <li key={t.id} className="todo wrap"><span className="t">{t.text}</span>{t.period === target(t) ? <span className="soft small">Moved to next week</span> : <button className="link" onClick={() => (save("todos", t.id, { period: target(t) }), tasksLink())}>Next week</button>}<button className="link" onClick={() => (drop("todos", t.id, "To-do"), tasksLink())}>Let it go</button></li>)}</ul> : <p className="soft">Nothing left over.</p>}</div>
      <div className="card prompts" key={id}>
        {ASKS.map(([k, q]) => <label key={k}>{q}<AutoText maxLength={4000} value={r[k] ?? ""} onSave={(v) => save("resets", id, { from, [k]: v })} /></label>)}
        <div><button className="btn" onClick={close}>{r.closed ? "Reopen this week" : "Close the week"}</button></div>
      </div>
      <div className="card"><h2>Past weeks</h2>{past.length ? past.map((x) => <button key={x.id} className="line" onClick={() => (go(x.from), scrollTo(0, 0))}><span>{short(x.from)} to {short(shift(x.from, 6))}<small className="soft block">{(x.well || x.next || "").slice(0, 90)}</small></span></button>) : <p className="soft">Weeks you close are kept here to look back on.</p>}</div>
    </>
  );
}
