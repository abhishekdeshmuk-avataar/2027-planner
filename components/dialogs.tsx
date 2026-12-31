"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BOOKC } from "@/lib/art";
import type { Doc } from "@/lib/collections";
import { fmt, longDay, money, monthName, plural, say } from "@/lib/dates";
import { addFlow, addTodo, area, bookYear, cfg, CUPS, dayOf, did, duesOn, howOf, list, moneyId, pagesText, plansOn, goalOf, guessKind, kindOf, settle, setPage, setSleep, setSteps, setValue, setWater, startTimer, stopTimer, tasksLink, tick, timerOf, unitFor, valueOf, type Item, type Kind } from "@/lib/logic";
import { parse, type Parsed } from "@/lib/quick";
import { drop, make, now, put, S, save } from "@/lib/store";
import { closeDialog, openDialog, toast } from "@/lib/ui";
import { Bar, Field, FormDialog, Pick, type Values } from "./ui";
import { MoodPicker } from "./moods";

const PLAN_MINUTES = 60;

/* ---------- quick add ---------- */
function describe(p: Parsed): [string, string] {
  switch (p.to) {
    case "plan": return ["Calendar", `${p.text}, ${longDay(p.date)}${p.time ? `, ${say(p.time)}` : ""}`];
    case "todo": return ["To-do for today", p.text];
    case "money": return [p.kind === "income" ? "Income" : "Expense", `${money(p.amount)} on ${p.name}, added to this month’s total`];
    case "water": return ["Water", plural(p.n, "glass", "glasses")];
    case "read": return ["Library", `${pagesText(p.n)} of ${p.book.title}`];
    case "sleep": return ["Sleep", `${p.n} hours last night`];
    case "habit": return ["Habit", p.minutes ? `${p.minutes} minutes of ${p.habit.name}` : `${p.habit.name}, done today`];
  }
}
function QuickAdd() {
  const [text, setText] = useState("");
  const p = parse(text);
  const add = (): false | void => {
    if (!p) return false;
    if (p.to === "plan") make("plans", { text: p.text, date: p.date, time: p.time, dur: PLAN_MINUTES });
    if (p.to === "todo") addTodo(p.text);
    if (p.to === "money") addFlow(p.kind, p.name, p.amount);
    if (p.to === "water") setWater((dayOf().water || 0) + p.n);
    if (p.to === "read") setPage(p.book.id, (p.book.page || 0) + p.n);
    if (p.to === "sleep") setSleep(p.n);
    if (p.to === "habit") p.minutes ? setValue(p.habit, valueOf(p.habit) + p.minutes) : tick(p.habit, true);
    toast(`Added to ${describe(p)[0].toLowerCase()}`);
  };
  return (
    <FormDialog title="Quick add" save="Add" onSave={add}>
      <label>Type it the way you’d say it<input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} autoComplete="off" placeholder="Dentist Friday 3pm" /></label>
      <div className="prev" role="status">
        {p ? <><span style={{ color: "var(--plum)" }}>{describe(p)[0]}</span><br />{describe(p)[1]}</> : <span className="soft">Try “groceries ₹450”, “read 20 pages”, “2 glasses of water” or “call the bank tomorrow 11am”.</span>}
      </div>
    </FormDialog>
  );
}
export const quickAdd = () => openDialog(<QuickAdd />);

/* ---------- today ---------- */
export const editTodo = (t: Item) => openDialog(
  <FormDialog title="Edit to-do" onSave={(v) => (v.text.trim() ? save("todos", t.id, { text: v.text.trim() }) : false)} onDelete={() => (drop("todos", t.id, "To-do"), tasksLink())}>
    <Field label="To-do" name="text" value={t.text} maxLength={300} required />
  </FormDialog>,
);
const KIND_NAMES: [Kind, string][] = [["check", "Done or not done"], ["time", "Minutes, with a timer"], ["count", "A number, like steps"], ["water", "Glasses of water"], ["sleep", "Hours slept"], ["breathe", "Minutes meditated, with a timer"], ["read", "Pages read"], ["journal", "Writing in the journal"], ["tasks", "Today’s to-dos"]];
const KIND_NOTE: Partial<Record<Kind, string>> = { water: "Fills with the water glass and ticks itself at 8 glasses.", tasks: "Ticks itself when all of today’s to-dos are done.", journal: "Ticks itself when you write in today’s journal.", read: "Counts the pages you log in the library.", sleep: "Uses the hours you set on the Sleep card.", breathe: "Counts the timer here and the Breathe card." };
const TARGET: Partial<Record<Kind, string>> = { time: "Minutes a day (optional)", breathe: "Minutes a day (optional)", sleep: "Hours a night (optional)", read: "Pages a day (optional)", count: "Daily target (optional)" };
function HabitForm({ h }: { h?: Item }) {
  const [kind, setKind] = useState<Kind>(h ? kindOf(h) : "check"), [picked, setPicked] = useState(!!h);
  const onSave = (v: Values): false | void => {
    const name = v.name.trim();
    if (!name) return false;
    const d: Doc = { name, per: +v.per, area: v.area || null, kind, link: null, target: +v.target > 0 ? +v.target : null };
    if (kind === "count") Object.assign(d, { unit: v.unit.trim(), by: +v.by > 0 ? +v.by : 1 });
    const id = h ? (save("habits", h.id, d), h.id) : make("habits", d);
    settle(["count", "time"].includes(kind) ? id : kind);
  };
  return (
    <FormDialog title={h ? "Edit habit" : "Add a habit"} onSave={onSave} onDelete={h && (() => drop("habits", h.id, "Habit"))}>
      <Field label="Habit" name="name" value={h?.name} maxLength={80} required onChange={(e) => picked || setKind(guessKind(e.target.value))} />
      <Pick key={picked ? "mine" : kind} label="How is it measured?" name="kind" value={kind} options={KIND_NAMES} onChange={(v) => (setPicked(true), setKind(v as Kind))} />
      {TARGET[kind] && <Field key={kind} label={TARGET[kind]!} name="target" type="number" min="0" max={kind === "sleep" ? 12 : undefined} step="any" inputMode="decimal" value={h?.target} />}
      {kind === "count" && <div className="two"><Field label="Of what?" name="unit" value={h ? unitFor(h) : ""} placeholder="steps" maxLength={30} /><Field label="Each tap on + adds" name="by" type="number" min="0" step="any" value={h?.by || 1} /></div>}
      {(KIND_NOTE[kind] || TARGET[kind]) && <p className="soft small">{KIND_NOTE[kind]} {TARGET[kind] && "Without a target, any amount counts as done."}</p>}
      <div className="two">
        <Pick label="How often" name="per" value={String(h?.per || 7)} options={[["7", "Every day"], ...[6, 5, 4, 3, 2, 1].map((n): [string, string] => [String(n), n === 1 ? "Once a week" : `${n} days a week`])]} />
        <Pick label="Area" name="area" value={h ? area(h) : ""} options={[...(h ? [] : [["", "Choose for me"] as [string, string]]), ["Body", "Body"], ["Mind", "Mind"], ["Life", "Life"]]} />
      </div>
      <p className="soft small">With fewer than 7 days, rest days never break your streak. It counts in weeks.</p>
    </FormDialog>
  );
}
export const editHabit = (h?: Item) => openDialog(<HabitForm h={h} />);

const ASK: Partial<Record<Kind, string>> = { water: "Glasses today", sleep: "Hours slept last night", time: "Minutes today", breathe: "Minutes today" };
/** Today's amount for one habit: type it, time it, or mark it done by hand. */
export function logHabit(h: Item, preset?: number) {
  const kind = kindOf(h), was = valueOf(h), done = did(h.id, now), goal = goalOf(h), unit = kind === "count" ? unitFor(h) : kind === "sleep" ? "hours" : kind === "water" ? "glasses" : kind === "read" ? "pages" : "minutes";
  const book = kind === "read" ? list("books").filter((b) => b.status === "reading" && b.pages).at(-1) : undefined;
  const onSave = (v: Values) => {
    if (book && +v.page !== (book.page || 0)) setPage(book.id, +v.page);
    if (kind !== "read" && +v.n !== was) setValue(h, +v.n);
    if (!!v.done !== done) tick(h, !!v.done);
  };
  const timer = () => {
    closeDialog();
    if (timerOf(h) !== null) return stopHabitTimer();
    stopHabitTimer();
    startTimer(h);
  };
  openDialog(
    <FormDialog title={h.name} onSave={onSave}>
      {kind === "read" ? (book ? <><p className="soft">{pagesText(was)} read today{goal ? `, of ${goal}` : ""}</p><Field label={`Page you’re on in ${book.title}, of ${book.pages}`} name="page" type="number" min="0" max={book.pages} inputMode="numeric" value={book.page || 0} required /></>
        : <p>Start a book in the library and the pages you read count here. <button type="button" className="link" onClick={() => editBook()}>Add a book</button></p>)
        : <Field label={ASK[kind] ?? `${unit[0].toUpperCase()}${unit.slice(1)} today`} name="n" type="number" min="0" max={kind === "water" ? CUPS : kind === "sleep" ? 12 : kind === "count" ? undefined : 1440} step={kind === "water" ? 1 : "any"} inputMode="decimal" value={preset ?? was} required />}
      {goal && kind !== "read" && <p className="soft small">Your target is {goal.toLocaleString("en-IN")} {unit}.</p>}
      <label className="tickrow"><input type="checkbox" name="done" defaultChecked={done} />Done today</label>
      <div className="acts" style={{ marginTop: 0 }}>
        {(kind === "time" || kind === "breathe") && <button type="button" className="btn alt" onClick={timer}>{timerOf(h) !== null ? "Stop the timer" : "Start the timer"}</button>}
        <button type="button" className="btn alt" onClick={() => editHabit(h)}>Edit habit</button>
      </div>
    </FormDialog>,
  );
}
/** Stops whatever is being timed. A timer left on for hours asks for the real number first. */
export function stopHabitTimer() {
  const long = stopTimer();
  if (long) logHabit(long.habit, long.minutes);
}
export function openDay(k: string) {
  if (k > now) return openDialog(<FormDialog title={longDay(k)}><p>This day has not happened yet. Its dot takes the colour of the mood you pick on the day.</p></FormDialog>);
  openDialog(<PastDay k={k} />);
}
function PastDay({ k }: { k: string }) {
  const d = dayOf(k), habits = list("habits");
  const [mood, setMood] = useState<string | null>(d.mood ?? null);
  return (
    <FormDialog title={longDay(k)} onSave={(v) => save("days", k, { mood, journal: v.journal, habits: Object.fromEntries(habits.map((h) => [h.id, !!v[`h_${h.id}`]])) })}>
      <MoodPicker value={mood} onPick={setMood} />
      <div>{habits.map((h) => <label key={h.id} className="tickrow"><input type="checkbox" name={`h_${h.id}`} defaultChecked={did(h.id, k)} />{h.name}</label>)}</div>
      <label>Journal<textarea name="journal" maxLength={20000} defaultValue={d.journal ?? ""} /></label>
    </FormDialog>
  );
}

/* ---------- calendar ---------- */
const LENGTHS: [string, string][] = [["15", "15 min"], ["30", "30 min"], ["45", "45 min"], ["60", "1 hour"], ["90", "1½ hours"], ["120", "2 hours"], ["180", "3 hours"], ["240", "4 hours"]];
export function editPlan(p: Doc) {
  const onSave = (v: Values): false | void => {
    const d = { text: v.text.trim(), date: v.date, time: v.time, dur: +v.dur };
    if (!d.text || !d.date) return false;
    p.id ? save("plans", p.id, d) : make("plans", d);
  };
  openDialog(
    <FormDialog title={p.id ? "Edit plan" : "Add a plan"} save={p.id ? "Save" : "Add plan"} onSave={onSave} onDelete={p.id && (() => drop("plans", p.id, "Plan"))}>
      <Field label="Plan" name="text" value={p.text} maxLength={200} required />
      <Field label="Date" name="date" type="date" value={p.date} required />
      <div className="two">
        <Field label="Time (optional)" name="time" type="time" value={p.time} />
        <Pick label="Lasts" name="dur" value={String(p.dur || PLAN_MINUTES)} options={LENGTHS} />
      </div>
    </FormDialog>,
  );
}
function DayPlans({ k }: { k: string }) {
  const router = useRouter();
  const add = (v: Values): false | void => {
    if (!v.text.trim()) return false;
    make("plans", { date: k, text: v.text.trim(), time: v.time, dur: PLAN_MINUTES });
  };
  return (
    <FormDialog title={longDay(k)} save="Add plan" onSave={add}>
      <div>
        {duesOn(k).map((x, i) => <button type="button" key={i} className="pl" style={{ background: "var(--warn)" }} onClick={() => (closeDialog(), router.push(`/goals#g-${x.goal}`))}>{x.text}</button>)}
        {plansOn(k).map((p) => <button type="button" key={p.id} className={`pl${p.done ? " done" : ""}`} onClick={() => editPlan(p)}>{p.time ? `${say(p.time)}  ` : ""}{p.text}</button>)}
      </div>
      <Field label="New plan" name="text" maxLength={200} required />
      <Field label="Time (optional)" name="time" type="time" />
    </FormDialog>
  );
}
export const dayPlans = (k: string) => (plansOn(k).length || duesOn(k).length ? openDialog(<DayPlans k={k} />) : editPlan({ date: k }));

/* ---------- goals ---------- */
export const CATS = ["Career", "Skills", "YouTube", "Money", "Health", "Mind", "Learning", "Family", "Life"];
function GoalForm({ id }: { id?: string }) {
  const g: Doc = (id && S.goals.get(id)) || {};
  const [how, setHow] = useState(id ? howOf(g) : "steps");
  const counts = !["steps", "percent"].includes(how);
  const onSave = (v: Values): false | void => {
    const title = v.title.trim(), target = Number(v.target), from = Number(v.from || 0);
    if (!title) return false;
    if (counts && (!v.target || target === (how === "count" ? from : 0))) return toast("Add a target number first"), false;
    const d: Doc = { title, why: v.why.trim(), cat: v.cat, due: v.due || null, how };
    if (counts) d.target = target;
    if (how === "count") Object.assign(d, { unit: v.unit.trim(), from, count: v.count === "" ? from : Number(v.count), by: Number(v.by) || 1 });
    if (how === "percent") d.progress = Math.max(0, Math.min(100, Math.round(Number(v.progress) || 0)));
    id ? save("goals", id, d) : make("goals", d);
  };
  return (
    <FormDialog title={id ? "Edit goal" : "Add a goal"} onSave={onSave} onDelete={id ? () => drop("goals", id, "Goal") : undefined}>
      <Field label="Goal" name="title" value={g.title} maxLength={120} required />
      <Field label="Why it matters (optional)" name="why" value={g.why} maxLength={240} />
      <div className="two">
        <Pick label="Area" name="cat" value={g.cat || ""} options={[["", "None"], ...CATS.map((c): [string, string] => [c, c])]} />
        <Field label="Deadline (optional)" name="due" type="date" value={g.due} />
      </div>
      <Pick label="How progress is measured" name="how" value={how} onChange={setHow} options={[["steps", "Milestones I tick off"], ["count", "A number I update"], ["percent", "A percentage I set"], ["books", "Counts itself: books finished"], ["pages", "Counts itself: pages read"], ["saved", "Counts itself: money in the jar"], ...list("habits").map((h): [string, string] => [`habit:${h.id}`, `Counts itself: ${h.name} days`])]} />
      {how === "count" && (
        <>
          <div className="two"><Field label="Starting from" name="from" type="number" step="any" value={g.from ?? 0} /><Field label="Target" name="target" type="number" step="any" value={g.target} /></div>
          <div className="two"><Field label="Where it is now" name="count" type="number" step="any" value={g.count} /><Field label="Of what?" name="unit" value={g.unit} maxLength={30} placeholder="kg" /></div>
          <Field label="Each tap adds" name="by" type="number" step="any" min="0" value={g.by || 1} />
        </>
      )}
      {counts && how !== "count" && <Field label="Target" name="target" type="number" min="1" value={g.target} />}
      {how === "percent" && <Field label="Progress in %" name="progress" type="number" min="0" max="100" value={g.progress || 0} />}
    </FormDialog>
  );
}
export const editGoal = (id?: string) => openDialog(<GoalForm id={id} />);
export function editStep(gid: string, s?: Doc) {
  const onSave = (v: Values): false | void => {
    const text = v.text.trim(), due = v.due || null;
    if (!text) return false;
    setSteps(gid, (l) => (s ? l.map((x) => (x.id === s.id ? { ...x, text, due } : x)) : [...l, { id: Date.now().toString(36), text, due, done: false }]));
  };
  const remove = () => {
    const was = S.goals.get(gid)?.steps;
    setSteps(gid, (l) => l.filter((x) => x.id !== s!.id));
    toast("Milestone deleted", () => save("goals", gid, { steps: was }));
  };
  openDialog(
    <FormDialog title={s ? "Edit milestone" : "Add a milestone"} onSave={onSave} onDelete={s && remove}>
      <Field label="Milestone" name="text" value={s?.text} maxLength={200} required />
      <Field label="By when (optional)" name="due" type="date" value={s?.due} />
    </FormDialog>,
  );
}

/* ---------- library ---------- */
export function editBook(b?: Item) {
  const color = b?.color || BOOKC[S.books.size % BOOKC.length];
  openDialog(<BookForm b={b} color={color} />);
}
function BookForm({ b, color }: { b?: Item; color: string }) {
  const [shelf, setShelf] = useState<string>(b?.status || "reading");
  const onSave = (v: Values): false | void => {
    const title = v.title.trim(), pages = Math.round(+v.pages) || null;
    if (!title) return false;
    if (!pages && shelf !== "want") return toast("Add the total pages first"), false;
    let page = Math.max(0, Math.round(+v.page || 0)), status = shelf;
    if (pages) page = Math.min(pages, page);
    if (status === "done" || (pages && page >= pages)) (status = "done"), (page = pages!);
    const d = { title, author: v.author.trim(), pages, page, status, color: v.color || color, doneOn: status === "done" ? b?.doneOn || now : null };
    b ? save("books", b.id, d) : make("books", d);
  };
  return (
    <FormDialog title={b ? "Edit book" : "Add a book"} onSave={onSave} onDelete={b && (() => drop("books", b.id, "Book"))}>
      <Field label="Title" name="title" value={b?.title} maxLength={160} required />
      <Field label="Author (optional)" name="author" value={b?.author} maxLength={120} />
      <Pick label="Shelf" name="status" value={shelf} onChange={setShelf} options={[["reading", "Reading now"], ["want", "Want to read"], ["done", "Finished"]]} />
      <div className="two">
        <Field label={shelf === "want" ? "Total pages (optional)" : "Total pages"} name="pages" type="number" min="1" max="20000" inputMode="numeric" value={b?.pages} />
        <Field label="Page you’re on" name="page" type="number" min="0" max="20000" inputMode="numeric" value={b?.page || 0} />
      </div>
      <fieldset className="plain"><legend>Cover colour</legend><div className="sw">{BOOKC.map((c: string, i: number) => <label key={c} style={{ "--c": c } as React.CSSProperties}><input type="radio" name="color" value={c} aria-label={`Colour ${i + 1}`} defaultChecked={c === color} /></label>)}</div></fieldset>
    </FormDialog>
  );
}
export function openBook(b: Item) {
  if (b.status !== "reading" || !b.pages) return editBook(b);
  const onSave = (v: Values) => {
    const by = +v.page - (b.page || 0);
    if (by > 0 && by <= 60) save("settings", "settings", { readStep: by });
    setPage(b.id, +v.page);
  };
  openDialog(
    <FormDialog title={b.title} onSave={onSave}>
      {b.author && <p className="soft">{b.author}</p>}
      <Bar value={((b.page || 0) / b.pages) * 100} />
      <Field label={`Page you’re on, of ${b.pages}`} name="page" type="number" min="0" max={b.pages} inputMode="numeric" value={b.page || 0} required />
      <button type="button" className="link" style={{ justifySelf: "start" }} onClick={() => editBook(b)}>Edit book details</button>
    </FormDialog>,
  );
}
export const bookTarget = () => {
  const t = cfg().bookTarget;
  openDialog(
    <FormDialog title={`Books to finish in ${bookYear()}`} remove="Remove" onSave={(v) => save("settings", "settings", { bookTarget: Math.round(+v.n) })} onDelete={t && (() => save("settings", "settings", { bookTarget: null }))}>
      <Field label="How many?" name="n" type="number" min="1" max="999" inputMode="numeric" value={t} required />
    </FormDialog>,
  );
};

/* ---------- money ---------- */
const KINDS: Record<string, string[]> = { income: ["Salary", "YouTube", "Side income", "Other income"], expense: ["Food", "Rent and bills", "Shopping", "Travel", "Health", "Entertainment", "Subscriptions", "Education", "Family", "Other"] };
export function editFlow(kind: string, month: string, x?: Item) {
  const onSave = (v: Values): false | void => {
    const name = v.name.trim(), amount = Math.round(+v.amount * 100) / 100;
    if (!name || !(amount > 0)) return false;
    const id = moneyId(month, kind, name);
    if (x?.id === id) return save("money", id, { name, amount, note: v.note.trim() });
    if (x) put({ c: "money", id: x.id, kind: "del" });
    const total = addFlow(kind, name, amount, month, v.note.trim());
    if (total) toast(`Added to ${name}, now ${money(total)}`);
  };
  openDialog(
    <FormDialog title={x ? `Edit ${x.name}` : `${kind === "income" ? "Income" : "Expense"} in ${monthName(month)}`} onSave={onSave} onDelete={x && (() => drop("money", x.id, x.name))}>
      <Field label="Category" name="name" value={x?.name} maxLength={60} list="categories" autoComplete="off" required />
      <datalist id="categories">{KINDS[kind].map((c) => <option key={c} value={c} />)}</datalist>
      <Field label="Total for the month in ₹" name="amount" type="number" min="0.01" step="0.01" inputMode="decimal" value={x?.amount} required />
      <Field label="Note (optional)" name="note" value={x?.note} maxLength={160} />
    </FormDialog>,
  );
}
export function editSaving(sign: 1 | -1, x?: Item) {
  const onSave = (v: Values): false | void => {
    const a = Math.round(+v.amount * 100) / 100;
    if (!(a > 0)) return false;
    const d = { amount: a * sign, note: v.note.trim(), date: v.date };
    x ? save("savings", x.id, d) : make("savings", d);
  };
  openDialog(
    <FormDialog title={x ? "Change this entry" : sign < 0 ? "Take money out" : "Put money in"} onSave={onSave} onDelete={x && (() => drop("savings", x.id, "Entry"))}>
      <Field label="Amount in ₹" name="amount" type="number" min="0.01" step="0.01" inputMode="decimal" value={x && Math.abs(x.amount)} required />
      <Field label="Note (optional)" name="note" value={x?.note} maxLength={120} />
      <Field label="Date" name="date" type="date" value={x?.date || now} required />
    </FormDialog>,
  );
}
export function editJar() {
  const j = cfg().jar || {};
  const remove = () => {
    save("settings", "settings", { jar: { name: "", target: null } });
    toast("Goal deleted", () => save("settings", "settings", { jar: j }));
  };
  openDialog(
    <FormDialog title="Savings goal" onSave={(v) => (+v.target > 0 ? save("settings", "settings", { jar: { name: v.name.trim(), target: +v.target } }) : false)} onDelete={j.target && remove}>
      <Field label="Saving for" name="name" value={j.name} maxLength={80} />
      <Field label="Goal in ₹" name="target" type="number" min="1" step="0.01" inputMode="decimal" value={j.target} required />
    </FormDialog>,
  );
}
export { fmt };
