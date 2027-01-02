"use client";
import { useRef, useState, type CSSProperties, type FormEvent } from "react";
import { fmt, money, monthName, monthShift, pad, plural, shift } from "@/lib/dates";
import { cfg, entries, list, sumOf, type Item } from "@/lib/logic";
import { addFlow, byCategory, byDay, ceiling, dayId, daysCounted, look, names, paceBefore, round, thisWeek, total } from "@/lib/money";
import { drop, make, now, put, useStore } from "@/lib/store";
import { toast } from "@/lib/ui";
import { editFlow, editJar, editSaving } from "./dialogs";
import Slip, { Barcode } from "./slip";
import { Bar, Icon, IconButton, Rupees } from "./ui";

const IN = "var(--in)", OUT = "var(--out)"; // checked for contrast and colour blindness

const Badge = ({ kind, name }: { kind: string; name: string }) => <span className="badge" style={{ "--k": look(kind, name)[1] } as CSSProperties}><Icon name={look(kind, name)[0]} /></span>;
const dayName = (k: string) => (k === now ? "Today" : k === shift(now, -1) ? "Yesterday" : fmt(k, { weekday: "short", day: "numeric", month: "short" }));
const nice = (k: string) => fmt(k, { weekday: "long", day: "numeric", month: "long" });

/** The quick way in: an amount, one tap for the category, done. */
function Logger({ onAdded }: { onAdded: (k: string) => void }) {
  const [kind, setKind] = useState("expense"), [amount, setAmount] = useState(""), [cat, setCat] = useState(""), [own, setOwn] = useState(""), [date, setDate] = useState(""), [note, setNote] = useState(""), [ask, setAsk] = useState(""), [slip, setSlip] = useState("");
  const box = useRef<HTMLInputElement>(null), k = date || now, turn = (to: string) => (setKind(to), setCat(""), setOwn(""), setAsk(""));
  const add = (e: FormEvent) => {
    e.preventDefault();
    const n = round(+amount), name = cat === "+" ? own.trim() : cat;
    if (!(n > 0)) return setAsk("Type an amount first."), box.current?.focus();
    if (!name) return setAsk(cat === "+" ? "Give the new category a name." : "Pick a category.");
    const id = addFlow(kind, name, n, k, note.trim());
    setAmount(""); setNote(""); setOwn(""); setCat(""); setAsk(""); setSlip(id);
    toast(`${money(n)} ${kind === "income" ? "from" : "on"} ${name} added`, () => put({ c: "money", id, kind: "del" }));
    onAdded(k); box.current?.focus();
  };
  return (
    <form className="card c5 logger" onSubmit={add} noValidate>
      <div className="tabs" role="group" aria-label="What to add"><button type="button" aria-pressed={kind === "expense"} onClick={() => turn("expense")}>Expense</button><button type="button" aria-pressed={kind === "income"} onClick={() => turn("income")}>Income</button></div>
      <label className="amt"><span aria-hidden="true">₹</span><input ref={box} aria-label="Amount in ₹" type="number" inputMode="decimal" min="0.01" step="0.01" placeholder="0" value={amount} onChange={(e) => (setAmount(e.target.value), setAsk(""))} /></label>
      <div className="cats" role="group" aria-label="Category">
        {names(kind).map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => (setCat(cat === c ? "" : c), setAsk(""))}><Badge kind={kind} name={c} /><span>{c}</span></button>)}
        <button type="button" aria-pressed={cat === "+"} onClick={() => (setCat(cat === "+" ? "" : "+"), setAsk(""))}><span className="badge plain"><Icon name="plus" /></span><span>New</span></button>
      </div>
      {cat === "+" && <input aria-label="New category name" placeholder="Name of the new category" maxLength={60} value={own} onChange={(e) => (setOwn(e.target.value), setAsk(""))} autoFocus />}
      <input aria-label="Note" placeholder={kind === "income" ? "Where from? (optional)" : "What was it? (optional)"} maxLength={160} value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="when"><button type="button" className="btn alt" aria-pressed={k === now} onClick={() => setDate("")}>Today</button><button type="button" className="btn alt" aria-pressed={k === shift(now, -1)} onClick={() => setDate(shift(now, -1))}>Yesterday</button><input type="date" aria-label="Day" max={now} value={k} onChange={(e) => setDate(e.target.value && e.target.value <= now ? e.target.value : "")} /></div>
      {ask && <p className="small late" role="alert">{ask}</p>}
      <div className="print"><button className="btn">Add {kind}</button>{slip && <Slip key={slip} id={slip} onDone={() => setSlip("")} />}</div>
    </form>
  );
}

function ByDay({ month, cat, picked, onPick }: { month: string; cat: string; picked: string; onPick: (k: string) => void }) {
  const [over, setOver] = useState(""), v = byDay(month, cat), so = daysCounted(month), sum = round(v.reduce((a, b) => a + b, 0)), max = ceiling(Math.max(...v)), avg = so ? sum / so : 0, before = cat ? null : paceBefore(month);
  const k = over || picked, n = k ? v[+k.slice(8) - 1] : 0, parts = k && !cat ? byCategory(entries(month, "expense").filter((x) => x.date === k)) : [], gap = before === null ? 0 : round(sum - before);
  return (
    <div className="card">
      <div className="row" style={{ flexWrap: "wrap" }}><h2>{cat ? `${cat}, day by day` : "Spending by day"}</h2>{avg > 0 && <div className="key"><span><i className="dash" />Average {money(Math.round(avg))} a day</span></div>}</div>
      <p className="small readout" role="status">{k ? <><b>{nice(k)}:</b> {n ? money(n) : "nothing spent"}{!!parts.length && <span className="soft"> ({parts.map(([c, a]) => `${c} ${money(a)}`).join(", ")})</span>}</>
        : !sum ? "Each day you log something, a bar grows here." : gap && month === now.slice(0, 7) ? <><b>{money(Math.abs(gap))} {gap < 0 ? "less" : "more"}</b> than by this day last month. <span className="soft">Tap a day to see it.</span></> : <span className="soft">Tap a day to see what it went on.</span>}</p>
      <div className="plot"><span className="top" aria-hidden="true">{sum ? money(max) : ""}</span>
        <div className="chart days" style={{ "--n": v.length } as CSSProperties} onPointerLeave={() => setOver("")}>
          {avg > 0 && <b className="avg" style={{ bottom: `${(avg / max) * 100}%` }} />}
          {v.map((x, i) => { const d = dayId(month, i); return <button key={d} className={d === now ? "now" : undefined} style={{ "--i": i / 3 } as CSSProperties} aria-pressed={d === picked} aria-label={`${nice(d)}: ${x ? money(x) : "nothing spent"}`} onClick={() => onPick(d === picked ? "" : d)} onPointerEnter={(e) => e.pointerType === "mouse" && setOver(d)} onFocus={() => setOver(d)} onBlur={() => setOver("")}><i style={{ height: `${(x / max) * 100}%`, background: cat ? look("expense", cat)[1] : OUT }} /></button>; })}
        </div>
        <div className="dlab" style={{ "--n": v.length } as CSSProperties} aria-hidden="true">{v.map((_, i) => <span key={i}>{i === 0 || (i + 1) % 5 === 0 ? i + 1 : ""}</span>)}</div></div>
    </div>
  );
}

function Where({ month, cat, onPick }: { month: string; cat: string; onPick: (c: string) => void }) {
  const l = byCategory(entries(month, "expense")), sum = sumOf(month, "expense");
  return (
    <div className="card c6 split">
      <h2>Where it goes</h2>
      {l.length ? <div className="where">{l.map(([c, n]) => (
        <button key={c} aria-pressed={cat === c} onClick={() => onPick(cat === c ? "" : c)} style={{ "--k": look("expense", c)[1] } as CSSProperties}>
          <Badge kind="expense" name={c} /><span className="wbody"><span className="row"><b>{c}</b><span className="nowrap"><b>{money(n)}</b> <span className="soft">{n / sum < 0.01 ? "under 1" : Math.round((n / sum) * 100)}%</span></span></span><span className="bar"><i style={{ width: `${(n / l[0][1]) * 100}%` }} /></span></span>
        </button>))}</div>
        : <p className="empty">Log an expense and you’ll see which categories take the most.</p>}
    </div>
  );
}

const SHOWN = 6;
function Log({ month, cat, day, onAll }: { month: string; cat: string; day: string; onAll: () => void }) {
  const [all, setAll] = useState(false), l = entries(month).filter((x) => (!cat || (x.kind === "expense" && x.name === cat)) && (!day || x.date === day)), dated = l.filter((x) => x.date), whole = l.filter((x) => !x.date);
  const days = [...new Set(dated.map((x) => x.date as string))].sort().reverse(), some = all ? days : days.slice(0, SHOWN);
  const lines = (q: Item[]) => q.sort((a, b) => (b.at || 0) - (a.at || 0)).map((x) => <button key={x.id} className="line" onClick={() => editFlow(x)}><Badge kind={x.kind} name={x.name} /><span className="what">{x.note || x.name}{x.note && <small className="soft block">{x.name}</small>}</span><span className="nowrap" style={x.kind === "income" ? { color: "var(--in-text)" } : undefined}>{x.kind === "income" && "+"}{money(x.amount)}</span></button>);
  const head = (name: string, q: Item[]) => <h3><span>{name}</span><span className="soft">{total(q.filter((x) => x.kind === "expense")) ? money(total(q.filter((x) => x.kind === "expense"))) : ""}</span></h3>;
  return (
    <div className="card c6 receipt log">
      <div className="row"><h2>{day ? nice(day) : cat || "Daily log"}</h2>{(day || cat) && <button className="btn alt" onClick={onAll}>Show everything</button>}</div>
      <div key={month + cat + day} className="flip">
        {some.map((d) => { const q = dated.filter((x) => x.date === d); return <div key={d}>{!day && head(dayName(d), q)}{lines(q)}</div>; })}
        {days.length > some.length && <button className="btn alt more-days" onClick={() => setAll(true)}>Show {plural(days.length - some.length, "earlier day")}</button>}
        {!!whole.length && <div>{head("Whole month", whole)}{lines(whole)}</div>}
        {!l.length && <p className="soft" style={{ padding: "12px 0" }}>{day ? "Nothing logged on this day." : `Nothing logged in ${monthName(month)} yet.`}</p>}
        {!!l.length && <div className="tot">{total(l.filter((x) => x.kind === "income")) > 0 && <p><span>In</span><span>{money(total(l.filter((x) => x.kind === "income")))}</span></p>}<p><b>Total spent</b><b>{money(total(l.filter((x) => x.kind === "expense")))}</b></p><Barcode of={month + cat + day} /></div>}
      </div>
    </div>
  );
}

function Chart({ month, onPick }: { month: string; onPick: (m: string) => void }) {
  const [over, setOver] = useState<string | null>(null);
  const months = Array.from({ length: 12 }, (_, i) => `${month.slice(0, 4)}-${pad(i + 1)}`), v = months.map((m) => [sumOf(m, "income"), sumOf(m, "expense")]);
  const top = Math.max(...v.flat(), 1), mag = 10 ** Math.floor(Math.log10(top)), max = [1, 2, 2.5, 5, 10].map((x) => x * mag).find((x) => x >= top)!;
  const m = over ?? month, a = sumOf(m, "income"), b = sumOf(m, "expense"), any = v.flat().some(Boolean);
  return (
    <div className="card c12">
      <div className="row" style={{ flexWrap: "wrap" }}><h2>Cash flow by month</h2><div className="key"><span><i style={{ background: IN }} />Income</span><span><i style={{ background: OUT }} />Expenses</span></div></div>
      <p className="small readout" role="status"><b>{monthName(m)}:</b> {a || b ? `${money(a)} in, ${money(b)} out, ${money(Math.abs(a - b))} ${a >= b ? "left" : "short"}` : "nothing recorded"}{any && <span className="soft">. Top line is {money(max)}</span>}</p>
      <div className="chart" onPointerLeave={() => setOver(null)}>
        {months.map((k, i) => (
          <button key={k} style={{ "--i": i } as React.CSSProperties} aria-pressed={k === month} aria-label={`${monthName(k)}: income ${money(v[i][0])}, expenses ${money(v[i][1])}`} onClick={() => onPick(k)} onPointerEnter={() => setOver(k)} onFocus={() => setOver(k)} onBlur={() => setOver(null)}>
            <i style={{ height: `${(v[i][0] / max) * 100}%`, background: IN }} /><i style={{ height: `${(v[i][1] / max) * 100}%`, background: OUT }} />
          </button>
        ))}
      </div>
      <div className="mlab">{months.map((k) => <span key={k}><span className="wide">{fmt(`${k}-01`, { month: "short" })}</span><span className="slimm">{fmt(`${k}-01`, { month: "narrow" })}</span></span>)}</div>
    </div>
  );
}

const JAR = "M62 48h116c0 24 34 26 34 66v128a34 34 0 0 1-34 34H62a34 34 0 0 1-34-34V114c0-40 34-42 34-66z";
function Jar() {
  const j = cfg().jar ?? {}, sum = list("savings").reduce((a, x) => a + x.amount, 0), p = j.target ? Math.max(0, Math.min(1, sum / j.target)) : 0;
  return (
    <div className="card c12 jar">
      <svg viewBox="0 0 240 290" role="img" aria-label="Savings jar">
        <defs><clipPath id="jc"><path d={JAR} /></clipPath><linearGradient id="jg" x2="0" y2="1"><stop stopColor="#ffc79f" /><stop offset="1" stopColor="#ee8a62" /></linearGradient></defs>
        <path d={JAR} fill="#fff" style={{ opacity: "var(--glass)" }} />
        <g clipPath="url(#jc)"><g id="jl" style={{ transform: `translateY(${(1 - p) * 226}px)` }}><path d="M0 62q30-12 60 0t60 0 60 0 60 0v240H0z" fill="url(#jg)" /><g fill="#ffe0a8" stroke="#e0a04e" strokeWidth="3">{[[76, 96], [150, 120], [104, 158], [172, 188], [66, 210], [124, 236]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="15" />)}</g></g><path d="M48 116v116" stroke="#fff" strokeWidth="10" strokeLinecap="round" opacity=".5" /></g>
        <path d={JAR} fill="none" stroke="#8d78b8" strokeWidth="4" /><rect x="52" y="18" width="136" height="30" rx="10" fill="#8d78b8" /><rect x="52" y="18" width="136" height="11" rx="5.5" fill="#a894d0" />
      </svg>
      {j.target ? (
        <div><h2>{j.name || "My savings"}</h2><p style={{ margin: "14px 0 8px" }}><Rupees n={sum} style={{ fontSize: "clamp(38px,6vw,60px)" }} /></p><p className="soft">{Math.round((sum / j.target) * 100)}% of {money(j.target)}{sum >= j.target ? ". You reached it!" : `, ${money(j.target - sum)} to go`}</p>
          <div className="acts"><button className="btn" onClick={() => editSaving(1)}>Put money in</button><button className="btn alt" onClick={() => editSaving(-1)}>Take out</button><button className="btn alt" onClick={editJar}>Change goal</button></div></div>
      ) : <div><h2>Savings jar</h2><p className="soft" style={{ marginTop: 8 }}>What are you saving for? Set an amount and the jar fills up towards it.</p><div className="acts"><button className="btn" onClick={editJar}>Set a goal</button></div></div>}
    </div>
  );
}

const Entry = ({ x }: { x: Item }) => (
  <li className="todo"><button className="tick" style={{ justifyContent: "space-between" }} onClick={() => editSaving(x.amount < 0 ? -1 : 1, x)}><span className="t">{x.note || (x.amount < 0 ? "Taken out" : "Put in")}<small>{fmt(x.date, { day: "numeric", month: "short", year: "numeric" })}</small></span><b className="nowrap">{x.amount > 0 && "+"}{money(x.amount)}</b></button><IconButton name="bin" label="Delete this entry" onClick={() => drop("savings", x.id, "Entry")} /></li>
);

export default function Money() {
  useStore();
  const [month, setMonth] = useState(now.slice(0, 7));
  const [cat, setCat] = useState(""), [picked, setPicked] = useState(""), go = (m: string) => (setMonth(m), setPicked(""), setCat(""));
  const a = sumOf(month, "income"), b = sumOf(month, "expense"), left = round(a - b), before = entries(monthShift(month, -1)).filter((x) => !x.date), current = month === now.slice(0, 7);
  const spent = byDay(month), logged = round(spent.reduce((x, y) => x + y, 0)), top = spent.indexOf(Math.max(...spent)), so = daysCounted(month);
  const stats: [string, number][] = current ? [["Today", spent[+now.slice(8) - 1]], ["This week", thisWeek()], ["A day, on average", Math.round(logged / (so || 1))]] : logged ? [[`Most in a day (${dayId(month, top).slice(8).replace(/^0/, "")} ${fmt(`${month}-01`, { month: "short" })})`, spent[top]], ["A day, on average", Math.round(logged / (so || 1))]] : [];
  const saved = list("savings").sort((x, y) => (x.date < y.date ? 1 : x.date > y.date ? -1 : y.at - x.at));
  const copy = () => before.forEach((x) => make("money", { month, kind: x.kind, name: x.name, amount: x.amount, note: x.note || "" }));
  return (
    <>
      <div className="head"><h1>Money</h1><div className="row"><button className="btn alt" onClick={() => go(monthShift(month, -1))} aria-label="Previous month"><Icon name="left" /></button><b className="mname">{monthName(month)}</b><button className="btn alt" onClick={() => go(monthShift(month, 1))} aria-label="Next month"><Icon name="right" /></button></div></div>
      <div className="grid">
        <Logger onAdded={(k) => (k.slice(0, 7) !== month ? go(k.slice(0, 7)) : (setPicked(""), setCat("")))} />
        <div className="c7 side"><div className="card flow">
          {a || b ? <><p style={{ fontWeight: 700 }}>{!a ? "Spent" : left >= 0 ? "Left over" : "Overspent"} in {monthName(month)}</p><Rupees n={a ? Math.abs(left) : b} style={a && left < 0 ? { color: "var(--late)" } : undefined} />{a > 0 && <Bar value={Math.min(100, (b / a) * 100)} color={b > a ? "var(--late)" : OUT} style={{ height: 14 }} />}<p style={{ marginTop: 10 }}>{a ? `${money(b)} spent of ${money(a)} earned${left > 0 ? `, so you kept ${Math.round((left / a) * 100)}%` : ""}` : "Add your income to see what’s left."}</p></>
            : <><h2>Nothing recorded for {monthName(month)} yet</h2><p className="soft" style={{ margin: "8px 0 14px" }}>Log what you spend as you go. It takes an amount and one tap.</p>{!!before.length && <button className="btn alt" onClick={copy}>Copy last month’s totals</button>}</>}
          {!!stats.length && !!b && <dl className="stats">{stats.map(([t, n]) => <div key={t}><dt>{t}</dt><dd>{money(n)}</dd></div>)}</dl>}
        </div>
        <ByDay month={month} cat={cat} picked={picked} onPick={setPicked} /></div>
        <Where month={month} cat={cat} onPick={setCat} /><Log key={month} month={month} cat={cat} day={picked} onAll={() => (setPicked(""), setCat(""))} />
        <Chart month={month} onPick={go} />
        <Jar />
        <div className="card c12"><h2>What went in and out of the jar</h2>{saved.length ? <ul>{saved.map((x) => <Entry key={x.id} x={x} />)}</ul> : <p className="empty">Nothing in the jar yet.</p>}</div>
      </div>
    </>
  );
}
