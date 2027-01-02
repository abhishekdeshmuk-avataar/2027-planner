"use client";
import Link from "next/link";
import { useState } from "react";
import { longDay, monthName, monthShift, plural, shift } from "@/lib/dates";
import { doneDay, list, type Item } from "@/lib/logic";
import { now, useStore } from "@/lib/store";
import { Row } from "./today";
import { Icon } from "./ui";

/** Every to-do you finished, under the day you finished it. */
export default function Done() {
  useStore();
  const [picked, setPicked] = useState<string | null>(null), m = picked ?? now.slice(0, 7);
  const days = new Map<string, Item[]>();
  for (const t of list("todos")) if (t.done && doneDay(t).startsWith(m)) days.set(doneDay(t), [...(days.get(doneDay(t)) ?? []), t]);
  const all = [...days].sort(([a], [b]) => (a < b ? 1 : -1)), n = all.reduce((a, [, l]) => a + l.length, 0);
  const go = (by: number) => { const to = monthShift(m, by); setPicked(to === now.slice(0, 7) ? null : to); };
  return (
    <>
      <div className="head"><div><h1>Finished to-dos</h1><p className="soft" style={{ marginTop: 8 }}>{monthName(m)}{n > 0 && `: ${n} done on ${plural(all.length, "day")}`}</p></div>
        <div className="row"><Link className="btn alt" href="/today">Today</Link><button className="btn alt" onClick={() => go(-1)} aria-label="Previous month"><Icon name="left" /></button><button className="btn alt" disabled={!picked} onClick={() => go(1)} aria-label="Next month"><Icon name="right" /></button></div></div>
      {all.map(([k, l]) => <div className="card kept" key={k}><div className="row"><h2>{k === now ? "Today" : k === shift(now, -1) ? "Yesterday" : longDay(k)}</h2><span className="soft small">{l.length} done</span></div><ul>{l.map((t) => <Row key={t.id} t={t} scope={t.scope} old />)}</ul></div>)}
      {!n && <div className="card"><p className="empty">Nothing finished in {monthName(m)}. Each to-do you tick is kept here, under the day you did it.</p></div>}
    </>
  );
}
