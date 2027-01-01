"use client";
import { useState } from "react";
import { clock, plural, shift } from "@/lib/dates";
import { cfg, did, list, visible, type Item } from "@/lib/logic";
import { ahead, due, finish, past, REPEATS, treat, wait, when } from "@/lib/reminders";
import { drop, make, now, save, useStore } from "@/lib/store";
import { bounce, calm, closeDialog, openDialog, toast } from "@/lib/ui";
import { petOf } from "@/lib/pets";
import { FOCUS, focus, leftOf, startFocus, stopFocus } from "@/lib/pet-mind";
import { openPaper, openWeek } from "./papers";
import { dogDo, type Trick } from "@/lib/dog";
import { usePush } from "@/lib/push-client";
import { PushCard } from "./push";
import { Check, Field, FormDialog, IconButton, Pick, type Values } from "./ui";

/** The next full hour, or tomorrow morning when it is late. */
const soon = () => { const h = new Date().getHours() + 1; return h > 23 ? { date: shift(now, 1), time: "09:00" } : { date: now, time: clock(h * 60) }; };
const read = (v: Values) => ({ text: v.text.trim(), date: v.date, time: v.time || "", repeat: v.repeat, start: v.date, later: null });
const Fields = ({ r }: { r?: Item }) => {
  const s = r ?? soon();
  return (
    <>
      <Field label="Remind me to" name="text" value={r?.text} maxLength={200} required autoComplete="off" />
      <div className="two"><Field label="Day" name="date" type="date" value={s.date} min="2020-01-01" max="2099-12-31" required /><Field label="Time (optional)" name="time" type="time" value={s.time} /></div>
      <Pick label="How often?" name="repeat" value={r?.repeat || "none"} options={REPEATS} />
    </>
  );
};
const edit = (r: Item) => openDialog(
  <FormDialog title="Edit reminder" onSave={(v) => { if (!v.text.trim() || !v.date) return false; const n = read(v), moved = n.date !== r.date || n.time !== (r.time || "") || n.repeat !== (r.repeat || "none"); save("reminders", r.id, moved ? { ...n, done: false, doneOn: null } : { text: n.text }); openReminders(); }} onDelete={() => drop("reminders", r.id, "Reminder")}><Fields r={r} /></FormDialog>,
);

function Row({ r, now: ripe }: { r: Item; now?: boolean }) {
  return (
    <li className="todo rem">
      <button type="button" className="tick" role="checkbox" aria-checked={!!r.done} onClick={(e) => (bounce(e.currentTarget.querySelector(".box")), finish(r))}><Check /><span className="t">{r.text}<small>{when(r)}</small></span></button>
      {ripe && <button type="button" className="hour" aria-label={`Ask again in an hour: ${r.text}`} onClick={() => wait(r)}>In 1 hour</button>}
      <IconButton name="pen" label={`Edit ${r.text}`} onClick={() => edit(r)} />
      <IconButton name="bin" className="keep" label={`Delete ${r.text}`} onClick={() => drop("reminders", r.id, "Reminder")} />
    </li>
  );
}

const trick = (what: Trick) => { closeDialog(); setTimeout(() => dogDo(what), 250); };

function Reminders() {
  useStore();
  const push = usePush();
  const d = due(), a = ahead(), p = past(), none = !d.length && !a.length, [open, setOpen] = useState(none), rests = !!cfg().dogRests, pet = petOf(cfg().pet), called = (cfg().petName as string) || `the ${pet}`, end = focus();
  const habits = list("habits").filter((h) => !did(h.id, now)).length, todos = visible("daily").filter((t) => !t.done).length;
  const left = [habits && plural(habits, "habit"), todos && plural(todos, "to-do")].filter(Boolean).join(" and ");
  const add = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = read(Object.fromEntries(new FormData(e.currentTarget)) as Values);
    if (!v.text || !v.date) return;
    make("reminders", { ...v, done: false });
    setOpen(false);
    toast("I’ll remind you");
  };
  return (
    <div className="rems">
      <h2 id="dialog-title">Reminders</h2>
      {!!d.length && <><h3>Now</h3><ul>{d.map((r) => <Row key={r.id} r={r} now />)}</ul><button type="button" className="btn alt treat" onClick={() => (treat(d), trick("biscuit"))}><svg viewBox="0 0 26 14" aria-hidden="true"><path d="M6 3.500C2-.500-1 4 2.500 7-1 10 2 14.500 6 10.500h14c4 4 7-.500 3.500-3.500C27 4 24-.500 20 3.500z" /></svg>Give a biscuit, ask again in 10 minutes</button></>}
      {!!a.length && <><h3>Coming up</h3><ul>{a.map((r) => <Row key={r.id} r={r} />)}</ul></>}
      {none && !open && <p className="empty">Nothing to remember.</p>}
      {open ? <form onSubmit={add}><Fields /><div className="foot">{none ? <span style={{ marginRight: "auto" }} /> : <button type="button" className="btn alt" onClick={() => setOpen(false)}>Cancel</button>}<button className="btn">Remind me</button></div></form> : <button type="button" className="btn" onClick={() => setOpen(true)}>Add a reminder</button>}
      {!!left && <p className="soft small">Still open today: {left}.</p>}
      {!!p.length && <details><summary>Done ({p.length})</summary><ul>{p.slice(0, 50).map((r) => <Row key={r.id} r={r} />)}</ul></details>}
      {(push === "off" || push === "home" || push === "blocked") && <details className="pushd"><summary>Get these when the planner is closed</summary><PushCard /></details>}
      <div className="mydog" role="group" aria-label="Your day"><button type="button" className="btn alt" onClick={() => (end ? stopFocus() : (startFocus(), closeDialog()))}>{end ? `Stop focusing (${leftOf(end)})` : `Focus for ${FOCUS} minutes`}</button><button type="button" className="btn alt" onClick={openPaper}>Today on one page</button><button type="button" className="btn alt" onClick={openWeek}>Your week</button></div>
      <div className="mydog" role="group" aria-label="Your pet"><button type="button" className="btn alt" onClick={() => trick("pet")}>Pet {called}</button>{!calm() && <>{!rests && <button type="button" className="btn alt" onClick={() => trick("ball")}>Throw a ball</button>}<button type="button" className="btn alt" onClick={() => save("settings", "settings", { dogRests: !rests })}>{rests ? `Let ${called} walk` : `Let ${called} rest`}</button></>}</div>
      <div className="foot"><span style={{ marginRight: "auto" }} /><button type="button" className="btn alt" onClick={closeDialog}>Close</button></div>
    </div>
  );
}
export const openReminders = () => openDialog(<Reminders />);
