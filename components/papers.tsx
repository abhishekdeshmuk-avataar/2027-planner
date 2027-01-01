"use client";
import Link from "next/link";
import { fmt, longDay, plural, say } from "@/lib/dates";
import { hasPlan, myWeek, plan } from "@/lib/pet-mind";
import { now, useStore } from "@/lib/store";
import { closeDialog, openDialog } from "@/lib/ui";

const Foot = ({ children }: { children?: React.ReactNode }) => <div className="foot"><span style={{ marginRight: "auto" }} />{children}<button type="button" className="btn" onClick={closeDialog}>Close</button></div>;
/** Today on one page: what is planned and what is still open. */
function Paper() {
  useStore();
  const p = plan();
  return (
    <div className="papers">
      <h2 id="dialog-title">{longDay(now)}</h2>
      {!hasPlan() && <p className="empty">Nothing planned. The day is yours.</p>}
      {!!p.plans.length && <section><h3>Schedule</h3><ul>{p.plans.map((x) => <li key={x.id}>{x.time && <b>{say(x.time)}</b>}{x.text}</li>)}</ul></section>}
      {!!p.rems.length && <section><h3>Reminders</h3><ul>{p.rems.map((x) => <li key={x.id}>{x.time && <b>{say(x.time)}</b>}{x.text}</li>)}</ul></section>}
      {!!p.habits.length && <section><h3>Habits</h3><ul>{p.habits.map((x) => <li key={x.id}>{x.name}</li>)}</ul></section>}
      {!!p.todos.length && <section><h3>To-dos</h3><ul>{p.todos.map((x) => <li key={x.id}>{x.text}</li>)}</ul></section>}
      <Foot />
    </div>
  );
}
export const openPaper = () => openDialog(<Paper />);

function Week() {
  useStore();
  const w = myWeek(), top = Math.max(1, w.all, ...w.days.map((d) => d.n)), total = w.days.reduce((a, d) => a + d.n, 0);
  const more = [w.todos && `${plural(w.todos, "to-do")} done`, w.glasses && plural(w.glasses, "glass", "glasses") + " of water", w.pages && `${plural(w.pages, "page")} read`].filter(Boolean);
  return (
    <div className="papers">
      <h2 id="dialog-title">Your week</h2>
      <p>{total ? `${plural(total, "habit")} done since Monday.` : "No habits ticked yet this week."}{!!more.length && ` Also ${more.join(", ")}.`}</p>
      {!!w.all && <div className="weekbars">{w.days.map((d) => <div key={d.k} className={d.n ? undefined : "none"} aria-label={`${fmt(d.k, { weekday: "long" })}: ${d.ahead ? "still to come" : d.n}`} role="img"><span>{d.n || ""}<i style={{ height: `${(d.n / top) * 78}%` }} /></span>{fmt(d.k, { weekday: "short" })}</div>)}</div>}
      <Foot><Link className="btn alt" href="/reset" onClick={closeDialog}>Weekly reset</Link></Foot>
    </div>
  );
}
export const openWeek = () => openDialog(<Week />);
