"use client";
import { useState } from "react";
import { fmt, money, monthName, monthShift, pad } from "@/lib/dates";
import { cfg, entries, list, moneyId, sumOf, type Item } from "@/lib/logic";
import { drop, now, set, useStore } from "@/lib/store";
import { editFlow, editJar, editSaving } from "./dialogs";
import { Bar, Icon, IconButton, Rupees } from "./ui";

const IN = "var(--in)", OUT = "var(--out)"; // checked for contrast and colour blindness

function Receipt({ month, kind, title }: { month: string; kind: string; title: string }) {
  const l = entries(month, kind).sort((a, b) => b.amount - a.amount);
  return (
    <div className="card c6 receipt">
      <div className="row"><h2>{title}</h2><button className="btn alt" onClick={() => editFlow(kind, month)}>Add</button></div>
      <div key={month} className="flip" style={{ marginTop: 10 }}>{l.map((x) => <button key={x.id} className="line" onClick={() => editFlow(kind, month, x)}><span>{x.name}{x.note && <small className="soft block">{x.note}</small>}</span><span className="nowrap">{money(x.amount)}</span></button>)}{!l.length && <p className="soft" style={{ padding: "10px 0" }}>Nothing yet.</p>}</div>
      {!!l.length && <div className="row total-row"><span>Total</span><span>{money(sumOf(month, kind))}</span></div>}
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
  const a = sumOf(month, "income"), b = sumOf(month, "expense"), left = a - b, before = entries(monthShift(month, -1));
  const saved = list("savings").sort((x, y) => (x.date < y.date ? 1 : x.date > y.date ? -1 : y.at - x.at));
  const copy = () => before.forEach((x) => set("money", moneyId(month, x.kind, x.name), { month, kind: x.kind, name: x.name, amount: x.amount, note: x.note || "", at: Date.now() }));
  return (
    <>
      <div className="head"><h1>Money</h1><div className="row"><button className="btn alt" onClick={() => setMonth(monthShift(month, -1))} aria-label="Previous month"><Icon name="left" /></button><b className="mname">{monthName(month)}</b><button className="btn alt" onClick={() => setMonth(monthShift(month, 1))} aria-label="Next month"><Icon name="right" /></button></div></div>
      <div className="grid">
        <div className="card c12 flow">
          {a || b ? <><p style={{ fontWeight: 700 }}>{left >= 0 ? "Left over" : "Overspent"} in {monthName(month)}</p><Rupees n={Math.abs(left)} style={left < 0 ? { color: "var(--late)" } : undefined} />{a > 0 && <Bar value={Math.min(100, (b / a) * 100)} color={b > a ? "var(--late)" : OUT} style={{ height: 14 }} />}<p style={{ marginTop: 10 }}>{a ? `${money(b)} spent of ${money(a)} earned${left > 0 ? `, so you kept ${Math.round((left / a) * 100)}%` : ""}` : `${money(b)} spent. Add your income to see what’s left.`}</p></>
            : <><h2>Nothing recorded for {monthName(month)} yet</h2><p className="soft" style={{ margin: "8px 0 14px" }}>Add one total per category at the end of the month, or add to them as you go.</p>{!!before.length && <button className="btn alt" onClick={copy}>Copy last month’s categories</button>}</>}
        </div>
        <Receipt month={month} kind="income" title="Income" /><Receipt month={month} kind="expense" title="Expenses" />
        <Chart month={month} onPick={setMonth} />
        <Jar />
        <div className="card c12"><h2>What went in and out of the jar</h2>{saved.length ? <ul>{saved.map((x) => <Entry key={x.id} x={x} />)}</ul> : <p className="empty">Nothing in the jar yet.</p>}</div>
      </div>
    </>
  );
}
