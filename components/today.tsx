"use client";
import Link from "next/link";
import { useState } from "react";
import { day, period, short, week, type Scope } from "@/lib/dates";
import { addTodo, dayOf, doneDay, list, markStep, settle, tasksLink, toggleTodo, visible, type Item } from "@/lib/logic";
import { drop, now, S, save, useStore } from "@/lib/store";
import { bounce, toast } from "@/lib/ui";
import { editBook, editTodo } from "./dialogs";
import { AutoText } from "./auto";
import CrossOff from "./crossoff";
import Habits from "./habits";
import Hero from "./hero";
import { MoodPicker } from "./moods";
import Schedule from "./schedule";
import Shelf from "./shelf";
import { Check, Icon, IconButton } from "./ui";
import { Balance, Breathe, Consistency, Sleep, Tree, Water } from "./wellbeing";

const HINT: Record<Scope, string> = { daily: "Something for today", weekly: "Something for this week", monthly: "Something for this month" };

export function Row({ t, scope, old }: { t: Item; scope: Scope; old?: boolean }) {
  const star = t.top === now, goal = t.goal && S.goals.get(t.goal), late = !old && !t.done && t.period < period(scope, now);
  const pin = () => {
    if (!star && list("todos").filter((x) => x.top === now).length >= 3) return toast("You already have three. Take one off first");
    save("todos", t.id, { top: star ? null : now });
  };
  return (
    <li className="todo">
      <button className="tick" role="checkbox" aria-checked={!!t.done} onClick={(e) => { bounce(e.currentTarget.querySelector(".box")); toggleTodo(t.id); if (old) toast("Back on your to-do list", () => toggleBack(t)); }}>
        <Check />
        <span className="t">{t.text}{goal && <small>{goal.title}</small>}{old && scope !== "daily" && <small>{scope === "weekly" ? "Weekly" : "Monthly"}</small>}{old && scope === "daily" && t.period < doneDay(t) && <small>Planned for {short(t.period)}</small>}{late && <small>Carried over from {scope === "daily" ? short(t.period) : scope === "weekly" ? "an earlier week" : "an earlier month"}</small>}</span>
      </button>
      {!old && !t.done && <IconButton name="star" className={`star${star ? " y" : ""}`} pressed={star} label={`Top 3: ${t.text}`} onClick={pin} />}
      <IconButton name="pen" label={`Edit ${t.text}`} onClick={() => editTodo(t)} />
      <IconButton name="bin" className="bin" label={`Delete ${t.text}`} onClick={() => (drop("todos", t.id, "To-do"), tasksLink())} />
    </li>
  );
}

/** Undo for a tick taken off in the record: it goes back to the day it was really finished. */
const toggleBack = (t: Item) => { save("todos", t.id, { done: true, doneOn: t.doneOn ?? null }); if (t.goal && t.step) markStep(t.goal, t.step, true); tasksLink(); };

function Todos() {
  const [scope, setScope] = useState<Scope>("daily"), [text, setText] = useState("");
  const l = visible(scope);
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addTodo(text.trim(), scope);
    setText("");
  };
  return (
    <div className="card c7">
      <div className="row" style={{ alignItems: "baseline" }}><h2>To-do</h2><Link className="link small" href="/done">Finished to-dos</Link></div>
      <div className="tabs">{(["daily", "weekly", "monthly"] as Scope[]).map((s) => <button key={s} aria-pressed={s === scope} onClick={() => setScope(s)}>{s[0].toUpperCase() + s.slice(1)}</button>)}</div>
      <form className="add" onSubmit={add}><input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} autoComplete="off" placeholder={HINT[scope]} aria-label="New to-do" /><button className="btn">Add</button></form>
      {l.length ? <ul style={{ marginTop: 8 }}>{l.map((t) => <Row key={t.id} t={t} scope={scope} />)}</ul> : <p className="empty">Nothing here yet. Add your first one above.</p>}
    </div>
  );
}

function TopThree() {
  const top = list("todos").filter((t) => t.top === now).slice(0, 3), first = top.find((t) => !t.done)?.id;
  return (
    <div className="top3">
      {top.map((t, i) => <button key={t.id} role="checkbox" aria-checked={!!t.done} className={t.id === first ? "first" : ""} onClick={() => toggleTodo(t.id)}><span className="n">{t.done ? "✓" : i + 1}</span>{t.text}</button>)}
      {top.length < 3 && <p className="soft small" style={{ padding: 4 }}>{top.length ? `Room for ${3 - top.length} more.` : "What would make today a good day?"} Tap the star on a to-do to put it here.</p>}
    </div>
  );
}

export default function Today() {
  useStore();
  const d = dayOf(), weekend = [0, 6].includes(day(now).getDay()), ask = weekend && !S.resets.get(week(now))?.closed;
  return (
    <>
      <Hero />
      {ask && <div className="card row" style={{ flexWrap: "wrap" }}><div><h2>Close the week</h2><p className="soft">Ten minutes: what went well, what can wait, what’s next.</p></div><Link className="btn" href="/reset">Start the reset</Link></div>}
      <div className="grid">
        <Habits />
        <Water />
        <Todos />
        <div className="card c5"><h2>Top 3 today</h2><TopThree /><h2 style={{ margin: "26px 0 12px" }}>How do you feel?</h2><MoodPicker value={d.mood} onPick={(mood) => save("days", now, { mood })} /></div>
        <CrossOff />
        <Schedule />
        <div className="card c12"><div className="row"><h2><label htmlFor="journal">Journal</label></h2><Link className="ico" href="/journal" aria-label="Open the journal"><Icon name="go" /></Link></div><AutoText key={now} id="journal" maxLength={20000} placeholder="A few lines about today" value={d.journal ?? ""} onSave={((k) => (v: string) => { save("days", k, { journal: v }); if (k === now) settle("journal"); })(now)} /></div>
        <div className="card c8 shelf">
          <div className="row shead">
            <h2>Library</h2>
            <span><IconButton name="plus" label="Add a book" onClick={() => editBook()} /><Link className="ico" href="/library" aria-label="Open the library"><Icon name="go" /></Link></span>
          </div>
          <Shelf mini />
        </div>
        <Sleep />
        <Tree />
        <Breathe />
        <Balance />
        <Consistency />
      </div>
    </>
  );
}
