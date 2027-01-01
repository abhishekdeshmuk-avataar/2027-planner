"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flower, habitIcon, HUES } from "@/lib/art";
import { pad } from "@/lib/dates";
import { moved, useArrange } from "@/lib/arrange";
import { arrangeHabits, did, goalOf, hues, kindOf, list, measured, setPage, setValue, span, startTimer, stepPages, streak, timerOf, toggleHabit, unitFor, valueOf, type Item } from "@/lib/logic";
import { now, useStore } from "@/lib/store";
import { closeDialog, confetti, openDialog, petals } from "@/lib/ui";
import { editHabit, logHabit, stopHabitTimer } from "./dialogs";
import { Icon, IconButton } from "./ui";

const num = (n: number) => n.toLocaleString("en-IN");
const iconOf = (h: Item) => {
  const k = kindOf(h);
  return ({ water: "drop", sleep: "moon", breathe: "lotus", read: "book", tasks: "list", journal: "pen" } as Record<string, string>)[k]
    ?? (/step/i.test(h.name) ? "steps" : /spend|sav(e|ing)|money/i.test(h.name) ? "wallet" : /call|phone/i.test(h.name) ? "phone" : /deep|work$|code|study/i.test(h.name) && !/work ?out/i.test(h.name) ? "laptop" : /skin|face|clean/i.test(h.name) ? "spark" : habitIcon(h.name));
};

/** What the card says and how full it is, each habit in its own measure. */
function read(h: Item, on: boolean, extra: number): [number, string] {
  const kind = kindOf(h), v = valueOf(h) + extra, goal = goalOf(h), short = goal && v < goal;
  const fill = on ? 1 : goal ? Math.min(1, v / goal) : 0, blank = on ? "Done" : "Not yet";
  switch (kind) {
    case "water": return [fill, `${v} / ${goal} glasses`];
    case "tasks": return [fill, goal ? `${v} / ${goal} to-dos` : on ? "Done" : "No to-dos yet"];
    case "sleep": return [fill, v ? `${span(Math.round(v * 60))}${short ? ` / ${goal}h` : ""}` : on || !goal ? blank : `0 / ${goal}h`];
    case "time": case "breathe": return [fill, v ? `${span(Math.round(v))}${short ? ` / ${span(goal!)}` : ""}` : on || !goal ? blank : `0m / ${span(goal)}`];
    case "read": return [fill, v || (goal && !on) ? `${num(v)}${goal ? ` / ${goal}` : ""} ${v === 1 && !goal ? "page" : "pages"}` : blank];
    case "count": return [fill, on && !v ? "Done" : `${num(v)}${goal ? ` / ${num(goal)}` : ""} ${unitFor(h)}`];
    default: return [on ? 1 : 0, blank];
  }
}

function Card({ h, tone }: { h: Item; tone: number }) {
  const hue = HUES[tone], on = did(h.id, now), kind = kindOf(h), s = streak(h), start = timerOf(h), running = start !== null, before = useRef(on);
  const [floats, setFloats] = useState<number[]>([]), [, beat] = useState(0), ring = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (on && !before.current) setFloats((f) => [...f, Date.now()]), petals(ring.current, HUES[tone][0]);
    before.current = on;
  }, [on, tone]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => beat((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  const secs = running ? Math.max(0, Math.floor((Date.now() - start) / 1000)) : 0, [p, text] = read(h, on, secs / 60);
  const clock = `${Math.floor(secs / 60)}:${pad(secs % 60)}`, tapable = !measured(h);
  const book = kind === "read" ? list("books").filter((b) => b.status === "reading" && b.pages).at(-1) : undefined;

  let act = <IconButton name="dots" label={`Edit ${h.name}`} onClick={() => editHabit(h)} />;
  if (kind === "time" || kind === "breathe") act = <IconButton name={running ? "pause" : "play"} className="act" label={running ? `Stop timing ${h.name}` : `Time ${h.name}`} onClick={() => (stopHabitTimer(), running || startTimer(h))} />;
  else if (!on && kind === "water") act = <IconButton name="plus" className="act" label={`Add a glass to ${h.name}`} onClick={() => setValue(h, valueOf(h) + 1)} />;
  else if (!on && kind === "count") act = <IconButton name="plus" className="act" label={`Add ${num(h.by || 1)} to ${h.name}`} onClick={() => setValue(h, valueOf(h) + (h.by || 1))} />;
  else if (!on && kind === "read" && book) act = <IconButton name="plus" className="act" label={`Add ${stepPages()} pages to ${h.name}`} onClick={() => setPage(book.id, (book.page || 0) + stepPages())} />;
  return (
    <div className={`hc${on ? " on" : ""}${running ? " run" : ""}`} data-id={h.id} data-kind={kind} style={{ "--b": hue[2], "--f": hue[3], "--d": hue[1] } as CSSProperties}>
      <i className="liq" style={{ transform: `translateY(${(100 - p * 100) * 0.9 + (p ? 0 : 14)}%)` }}><svg viewBox="0 0 400 14" preserveAspectRatio="none"><path d="M0 8q25-9 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v7H0z" /></svg></i>
      <button className="hit" {...(tapable ? { role: "checkbox", "aria-checked": on } : {})} aria-label={`${h.name}, ${text}${on && !/done/i.test(text) ? ", done" : ""}${s ? `, streak ${s}` : ""}`} onClick={() => (tapable ? toggleHabit(h) : logHabit(h))} />
      <div className="rowx">
        <span className="ring" ref={ring}>
          <svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="18.5" stroke={`color-mix(in srgb, ${hue[0]}, transparent 68%)`} /><circle className="v" cx="21" cy="21" r="18.5" strokeDasharray="116.3" style={{ strokeDashoffset: 116.3 * (1 - p), opacity: p ? 1 : 0 }} /></svg>
          <Icon name={on ? "check" : iconOf(h)} className="ic" />
        </span>
        {s && <span className="st"><Icon name="flame" />{s}</span>}
      </div>
      <div className="tx">{h.name}<small>{running ? clock : text}</small></div>
      <svg className="mini" viewBox="-30 -100 60 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: flower(tone) }} />
      {floats.map((f) => <span key={f} className="xp" onAnimationEnd={() => setFloats((l) => l.filter((x) => x !== f))}>+10 XP</span>)}
      {act}
    </div>
  );
}

const Bloom = ({ color }: { color: string }) => <svg viewBox="0 0 24 24">{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx="12" cy="6.2" r="5" fill={color} transform={`rotate(${a} 12 12)`} />)}<circle cx="12" cy="12" r="3" fill="#fff6dc" /></svg>;

/** The same as dragging, with buttons. */
function Arrange() {
  useStore();
  const l = list("habits"), tone = hues(l), ids = l.map((h) => h.id), box = useRef<HTMLUListElement>(null), last = useRef("");
  const go = (id: string, by: number) => { last.current = `${id} ${by}`; arrangeHabits(moved(ids, id, ids.indexOf(id) + by)); };
  useEffect(() => { if (last.current) [...box.current!.querySelectorAll<HTMLElement>("button")].find((b) => b.dataset.go === last.current)?.focus(); }, [ids.join()]);
  return (
    <div className="stack">
      <h2 id="dialog-title">Reorder habits</h2><p className="soft">You can also drag the cards on Today. On a phone, hold a card first.</p>
      <ul className="order" ref={box}>{l.map((h, i) => (
        <li key={h.id}><span className="oic" style={{ background: HUES[tone[i]][2], color: HUES[tone[i]][1] }}><Icon name={iconOf(h)} /></span><span className="t">{h.name}</span>
          {([[-1, "up", i === 0], [1, "down", i === l.length - 1]] as const).map(([by, way, end]) => <button key={way} type="button" className="ico" data-go={`${h.id} ${by}`} aria-disabled={end} aria-label={`Move ${h.name} ${way}`} onClick={() => end || go(h.id, by)}><Icon name={way} /></button>)}
        </li>))}</ul>
      <div className="foot"><span style={{ marginRight: "auto" }} /><button type="button" className="btn" onClick={closeDialog}>Done</button></div>
    </div>
  );
}

export default function Habits() {
  const box = useRef<HTMLDivElement>(null);
  useArrange(box, arrangeHabits);
  const l = list("habits"), tone = hues(l), done = l.filter((h) => did(h.id, now)).length, was = useRef({ done, day: now });
  // The last habit of the day is worth a little party
  useEffect(() => {
    if (l.length > 1 && done === l.length && was.current.done === done - 1 && was.current.day === now) confetti(120);
    was.current = { done, day: now };
  }, [done, l.length]);
  return (
    <div className="card c8 hcard">
      <div className="row" style={{ marginBottom: 12 }}>
        <div><h2>Habits</h2>{!!l.length && <p className="soft small">{done} of {l.length} done</p>}</div>
        <div id="hstring" aria-hidden="true">{l.map((h, i) => <span key={h.id} className="link2"><i />{did(h.id, now) ? <Bloom color={HUES[tone[i]][0]} /> : <b style={{ background: HUES[tone[i]][3] }} />}</span>)}{!!l.length && <i />}</div>
        {l.length > 1 && <IconButton name="order" label="Reorder habits" onClick={() => openDialog(<Arrange />)} />}
        <IconButton name="plus" label="Add a habit" onClick={() => editHabit()} />
      </div>
      <div id="habits" ref={box} className={l.length < 5 ? "few" : ""}>
        {l.map((h, i) => <Card key={h.id} h={h} tone={tone[i]} />)}
        {!l.length && <p className="empty">Add a habit you want to keep, and a flower grows for it.</p>}
      </div>
    </div>
  );
}
