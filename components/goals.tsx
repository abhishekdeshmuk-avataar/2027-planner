"use client";
import { useEffect, useState, type CSSProperties } from "react";
import type { Doc } from "@/lib/collections";
import { fmt, plural, short } from "@/lib/dates";
import { addTodo, goalNow, hash, howOf, list, pct, toggleStep, unitOf, type Item } from "@/lib/logic";
import { now, save, useStore } from "@/lib/store";
import { bounce, toast } from "@/lib/ui";
import { CATS, editGoal, editStep } from "./dialogs";
import { Bar, Check, IconButton, Num } from "./ui";

const COLOR: Record<string, string> = { Career: "#5f4390", Skills: "#33599b", YouTube: "#b34a24", Money: "#33704f", Health: "#a8452f", Mind: "#71409a", Learning: "#2f6f62", Family: "#9c3a68", Life: "#85570a" };
/** The paper of each note, and how much of the category's ink goes on it. */
const PAPER: Record<string, string> = { Career: "#e5daf8", Skills: "#d2e5f9", YouTube: "#ffd9c6", Money: "#d8eec6", Health: "#ffd6d0", Mind: "#ecd8f5", Learning: "#caeee0", Family: "#fcd4e2", Life: "#fff0a8" };

function Step({ g, s }: { g: Item; s: Doc }) {
  const late = !s.done && s.due && s.due < now;
  const doToday = () => {
    if (list("todos").some((t) => t.step === s.id && !t.done)) return toast("It is already on your to-do list");
    addTodo(s.text, "daily", { goal: g.id, step: s.id });
    toast("Added to today’s to-dos");
  };
  return (
    <li className="todo">
      <button className="tick" role="checkbox" aria-checked={!!s.done} onClick={(e) => (bounce(e.currentTarget.querySelector(".box")), toggleStep(g.id, s.id))}><Check /><span className="t">{s.text}{s.due && <small className={late ? "late" : ""}>{late && "Overdue, "}{short(s.due)}</small>}</span></button>
      {!s.done && <button className="link small" onClick={doToday}>Do today</button>}
      <IconButton name="pen" label={`Edit ${s.text}`} onClick={() => editStep(g.id, s)} />
    </li>
  );
}

function Goal({ g }: { g: Item }) {
  const p = pct(g), how = howOf(g), color = `color-mix(in srgb,${COLOR[g.cat] ?? "#85570a"} 82%,#1d1206)`, late = g.due && g.due < now && p < 100;
  const steps = [...(g.steps ?? [])].sort((a: Doc, b: Doc) => ((a.due || "9") < (b.due || "9") ? -1 : (a.due || "9") > (b.due || "9") ? 1 : 0));
  const nudge = (s: 1 | -1) => save("goals", g.id, how === "count" ? { count: Math.round(((g.count || 0) + s * (g.by || 1)) * 1000) / 1000 } : { progress: Math.max(0, Math.min(100, p + s * 5)) });
  const n = goalNow(g).toLocaleString("en-IN");
  return (
    <div className="card goal" id={`g-${g.id}`} style={{ "--note": PAPER[g.cat] ?? "#fff0a8", "--lean": `${(hash(g.id) % 5) * 0.35 - 0.7}deg` } as CSSProperties}><i className="nsh" aria-hidden="true" /><div className="npaper">
      <div className="row" style={{ alignItems: "start" }}>
        <div style={{ flex: 1 }}>
          <p className="meta">{g.cat && <span style={{ color }}>{g.cat} </span>}{g.due && <span className={late ? "late" : ""}>{late ? "was due" : "by"} {fmt(g.due, { day: "numeric", month: "short", year: "numeric" })}</span>}</p>
          <h2>{g.title}</h2>{g.why && <em>{g.why}</em>}
        </div>
        <div className="gr"><svg viewBox="0 0 62 62"><circle cx="31" cy="31" r="26" stroke={color} strokeOpacity=".16" /><circle cx="31" cy="31" r="26" stroke={color} pathLength="100" strokeDasharray={`${p} 200`} opacity={p ? 1 : 0} /></svg>{p}%</div>
        <IconButton name="pen" className="corner" label={`Edit ${g.title}`} onClick={() => editGoal(g.id)} />
      </div>
      {how === "steps" ? <div style={{ height: 12 }} /> : (
        <div className="row" style={{ margin: "12px 0 9px" }}>
          <span>{how === "percent" ? <><b>{p}%</b> done</> : how === "count" && g.from ? <><b>{n}</b> {g.unit}, from {g.from.toLocaleString("en-IN")} to {g.target.toLocaleString("en-IN")}</> : <><b>{n}</b> of {(g.target || 0).toLocaleString("en-IN")} {unitOf(g)}</>}</span>
          {how === "percent" || how === "count" ? <span style={{ display: "flex", gap: 6 }}><button className="step" onClick={() => nudge(-1)} disabled={(how === "count" ? g.count || 0 : p) <= 0} aria-label={`Less on ${g.title}`}>−</button><button className="step" onClick={() => nudge(1)} disabled={how === "percent" && p >= 100} aria-label={`More on ${g.title}`}>+</button></span> : <span className="soft small">Counts itself</span>}
        </div>
      )}
      <Bar value={p} color={color} />
      {steps.length ? <><ul style={{ marginTop: 10 }}>{steps.map((s: Doc) => <Step key={s.id} g={g} s={s} />)}</ul><button className="link" onClick={() => editStep(g.id)}>Add a milestone</button></>
        : p < 100 && <div className="need">This goal has no plan yet. What is the first milestone?<br /><button className="link" style={{ padding: 0 }} onClick={() => editStep(g.id)}>Add a milestone</button></div>}
    </div><i className="ncurl" aria-hidden="true" /></div>
  );
}

export default function Goals() {
  useStore();
  const [cat, setCat] = useState("All");
  useEffect(() => { const t = setTimeout(() => location.hash && document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "center", behavior: "smooth" }), 350); return () => clearTimeout(t); }, []);
  const goals = list("goals"), ps = goals.map(pct), total = goals.length ? Math.round(ps.reduce((a, b) => a + b, 0) / goals.length) : 0;
  const reached = ps.filter((p) => p >= 100).length, idle = ps.filter((p) => !p).length;
  const cats = ["All", ...CATS.filter((c) => goals.some((g) => g.cat === c))], on = cats.includes(cat) ? cat : "All";
  const next: [string, string, string][] = [];
  for (const g of goals) {
    if (g.due && pct(g) < 100) next.push([g.due, g.title, ""]);
    for (const s of g.steps ?? []) if (s.due && !s.done) next.push([s.due, s.text, g.title]);
  }
  next.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return (
    <>
      <div className="head"><h1>Where you’re headed</h1><button className="btn" onClick={() => editGoal()}>Add a goal</button></div>
      <div className="card total"><Num unit="%">{total}</Num><div style={{ flex: "1 1 240px" }}><h2>Total progress</h2><p className="soft" style={{ margin: "8px 0 14px" }}>{plural(goals.length, "goal")}: {reached} reached, {goals.length - reached - idle} under way, {idle} not started</p><Bar value={total} /></div></div>
      {cats.length > 2 && <div className="filters">{cats.map((c) => <button key={c} aria-pressed={c === on} onClick={() => setCat(c)}>{c}</button>)}</div>}
      <div className="three">{goals.filter((g) => on === "All" || g.cat === on).map((g) => <Goal key={g.id} g={g} />)}{!goals.length && <p className="empty">No goals yet.</p>}</div>
      <div className="card"><h2>Coming up</h2>{next.length ? next.slice(0, 8).map((n, i) => <div key={i} className="line solid"><span>{n[1]}{n[2] && <small className="soft block">{n[2]}</small>}</span><span className={n[0] < now ? "late nowrap" : "nowrap"}>{short(n[0])}</span></div>) : <p className="soft">Deadlines you set on goals and milestones show here, soonest first.</p>}</div>
    </>
  );
}
