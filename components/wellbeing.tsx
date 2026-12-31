"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { LEAVES, rnd, tone, treeArt } from "@/lib/art";
import { day, fmt, monday, pad, plural, shift, short } from "@/lib/dates";
import { activeDays, addBreathe, area, CUPS, dayOf, did, list, overall, setSleep, setWater, SLEEP_MAX, stage, xp } from "@/lib/logic";
import { now, S } from "@/lib/store";
import { FLOOR, FULL, half, startWater, type Glass } from "@/lib/water";
import { openDay } from "./dialogs";
import { Art, Bar } from "./ui";

const surface = (cups: number) => FLOOR - (cups / CUPS) * (FLOOR - FULL);
export function Water() {
  const n = Math.min(dayOf().water || 0, CUPS), full = n >= CUPS;
  const canvas = useRef<HTMLCanvasElement>(null), glass = useRef<Glass | null>(null), poured = useRef(false), hand = useRef({ x: 0, y: 0, t: 0 });
  const [drag, setDrag] = useState<number | null>(null), level = drag ?? n;
  useEffect(() => { const g = (glass.current = startWater(canvas.current!, n / CUPS)); return () => g.stop(); }, []);
  useEffect(() => { glass.current?.set(level / CUPS, poured.current ? "pour" : "flow"); poured.current = false; }, [level]);
  const pour = () => { if (!full) poured.current = true, setWater(n + 1); };
  const stir = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top, h = hand.current, d = (e.timeStamp - h.t) / 1000;
    if (d > 0.004 && d < 0.12) glass.current?.stir(x, y, (x - h.x) / d, (y - h.y) / d);
    hand.current = { x, y, t: e.timeStamp };
  };
  const read = (e: React.PointerEvent) => { const y = e.clientY - canvas.current!.getBoundingClientRect().top; return Math.max(0, Math.min(CUPS, ((FLOOR - y) / (FLOOR - FULL)) * CUPS)); };
  const keys = (e: React.KeyboardEvent) => {
    const to = ({ ArrowUp: n + 1, ArrowRight: n + 1, ArrowDown: n - 1, ArrowLeft: n - 1, Home: 0, End: CUPS } as Record<string, number>)[e.key];
    if (to !== undefined) e.preventDefault(), setWater(to);
  };
  const seen = Math.round(level), y = surface(level);
  return (
    <div className="card c4 wcard">
      <h2>Drink water</h2>
      <p className="small"><b>{seen} of {CUPS}</b> glasses{full && drag === null && ". Full for today"}</p>
      <div className="gwrap">
        <button id="glass" onClick={pour} onPointerMove={stir} aria-label={`Pour a glass of water. ${n} of ${CUPS} so far`}><canvas ref={canvas} /></button>
        <div className={`lvl${drag === null ? "" : " on"}`} role="slider" tabIndex={0} aria-label="Water level" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={CUPS} aria-valuenow={seen} aria-valuetext={`${seen} of ${CUPS} glasses`}
          style={{ transform: `translate(${half(y) + 2}px,${y - 22}px)` }} onKeyDown={keys}
          onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); setDrag(n); }}
          onPointerMove={(e) => drag !== null && setDrag(read(e))}
          onPointerUp={() => { if (drag !== null) setWater(Math.round(drag)), setDrag(null); }} onPointerCancel={() => setDrag(null)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 10l4-4 4 4M8 14l4 4 4-4" /></svg>
        </div>
      </div>
      <div className="wbtn">
        <button className="step" onClick={() => setWater(n - 1)} disabled={!n} aria-label="Take one glass back">−</button>
        <button className="btn" onClick={pour} disabled={full}>{full ? "All eight done" : "Pour a glass"}</button>
      </div>
    </div>
  );
}

const at = (h: number) => { const a = Math.PI * (1 - h / SLEEP_MAX); return [130 + 100 * Math.cos(a), 130 - 100 * Math.sin(a)]; };
export function Sleep() {
  const [drag, setDrag] = useState<number | null>(null);
  const stars = useMemo(() => { const r = rnd(33); return Array.from({ length: 26 }, () => [r() * 260, r() * 150, 0.6 + r()]); }, []);
  const v = drag ?? dayOf().sleep, h = v || 0, [x, y] = at(h), m = Math.round((h % 1) * 60);
  const week = [6, 5, 4, 3, 2, 1, 0].map((i) => shift(now, -i)), got = week.map((k) => dayOf(k).sleep).filter(Boolean);
  const read = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect(), k = 260 / r.width, px = (e.clientX - r.left) * k;
    const a = Math.atan2(130 - (e.clientY - r.top) * k, px - 130);
    const hours = a < -0.6 ? (px < 130 ? 0 : SLEEP_MAX) : SLEEP_MAX * (1 - Math.max(0, a) / Math.PI);
    return Math.max(0, Math.min(SLEEP_MAX, Math.round(hours * 4) / 4));
  };
  const keys = (e: React.KeyboardEvent) => {
    const s = ({ ArrowRight: 0.25, ArrowUp: 0.25, ArrowLeft: -0.25, ArrowDown: -0.25 } as Record<string, number>)[e.key];
    if (!s) return;
    e.preventDefault();
    setSleep(Math.max(0, Math.min(SLEEP_MAX, (dayOf().sleep || (s > 0 ? 7 : 0)) + s)));
  };
  return (
    <div className="card c4 night-c">
      <div className="row"><h2>Sleep</h2><span className="soft small">{got.length > 1 && `${(got.reduce((a, b) => a + b, 0) / got.length).toFixed(1)}h average`}</span></div>
      <svg id="sleepArc" viewBox="0 0 260 158" role="slider" tabIndex={0} aria-label="Hours slept last night" aria-valuemin={0} aria-valuemax={SLEEP_MAX} aria-valuenow={h} aria-valuetext={v ? `${h} hours` : "Not logged"} onKeyDown={keys}
        onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), setDrag(read(e)))} onPointerMove={(e) => drag !== null && setDrag(read(e))}
        onPointerUp={(e) => { if (drag !== null) setSleep(read(e)), setDrag(null); }} onPointerCancel={() => setDrag(null)}>
        <defs><linearGradient id="sg"><stop stopColor="#b79bea" /><stop offset="1" stopColor="#ffd9a0" /></linearGradient></defs>
        {stars.map((s, i) => <circle key={i} cx={s[0]} cy={s[1]} r={s[2]} fill="#fff" opacity=".6" className={i % 3 ? undefined : "tw"} />)}
        <path d="M30 130A100 100 0 0 1 230 130" fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="13" strokeLinecap="round" />
        {h > 0 && <path d="M30 130A100 100 0 0 1 230 130" fill="none" stroke="url(#sg)" strokeWidth="13" strokeLinecap="round" pathLength="100" strokeDasharray="100 200" strokeDashoffset={100 * (1 - h / SLEEP_MAX)} />}
        <g transform={`translate(${x} ${y})`}><circle r="26" fill="#fff" opacity=".12" /><circle r="17" fill="#f6f1ff" /><circle cx="-5" cy="-4" r="4" fill="#d6cdec" /><circle cx="6" cy="4" r="3" fill="#d6cdec" /><circle cx="3" cy="-8" r="2" fill="#d6cdec" /></g>
        <text x="130" y="108" textAnchor="middle" fontSize="38" fontWeight="600" fill="#fff" style={{ fontFamily: "var(--serif)" }}>{v ? `${Math.floor(h)}h${m ? ` ${m}m` : ""}` : ""}</text>
        <text x="130" y="132" textAnchor="middle" fontSize="14" fontWeight="600" fill="#d6cdf0">{v ? (drag === null ? "Last night" : "") : "Drag the moon"}</text>
      </svg>
      <div className="caps">{week.map((k) => <span key={k} title={`${short(k)}: ${dayOf(k).sleep || 0}h`}><i style={{ "--v": `${Math.min(100, ((dayOf(k).sleep || 0) / 10) * 100)}%` } as React.CSSProperties} />{fmt(k, { weekday: "narrow" })}</span>)}</div>
    </div>
  );
}

export function Breathe() {
  const [mins, setMins] = useState(1), [left, setLeft] = useState<number | null>(null), [done, setDone] = useState(false);
  const began = useRef(0), going = left !== null, passed = going ? mins * 60 - left : 0;
  useEffect(() => {
    if (!going) return;
    const t = setInterval(() => {
      const l = mins * 60 - (Date.now() - began.current) / 1000;
      if (l > 0) return setLeft(l);
      setLeft(null);
      setDone(true);
      addBreathe(mins);
    }, 200);
    return () => clearInterval(t);
  }, [going, mins]);
  const toggle = () => {
    began.current = Date.now();
    setDone(false);
    setLeft(going ? null : mins * 60);
  };
  const secs = Math.ceil(left ?? 0), total = dayOf().breathe;
  return (
    <div className="card c4 br">
      <h2>Breathe</h2>
      <div id="petals" className={going ? "go" : ""}><div>{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div><span role="status">{going ? (passed % 10 < 4 ? "Breathe in" : "Breathe out") : done ? "Well done" : "Ready"}</span></div>
      <div className="seg">{[1, 3, 5, 10].map((m) => <button key={m} aria-pressed={m === mins} onClick={() => (setLeft(null), setDone(false), setMins(m))}>{m} min</button>)}</div>
      <button className="btn" style={{ marginTop: 12 }} onClick={toggle}>{going ? "Stop" : "Begin"}</button>
      <p className="soft small" style={{ marginTop: 8 }}>{going ? `${Math.floor(secs / 60)}:${pad(secs % 60)} left` : total ? `${total} min today` : "Four seconds in, six out"}</p>
    </div>
  );
}

export function Tree() {
  const x = xp(), rest = overall().rest, ref = useRef<SVGSVGElement>(null), art = useMemo(() => treeArt(), []);
  const n = Math.min(LEAVES, Math.round(6 + Math.sqrt(x.total) * 2.6));
  useEffect(() => ref.current!.querySelectorAll(".leaf").forEach((l, i) => l.classList.toggle("y", i < n)), [n]);
  return (
    <div className="card c4 tree">
      <div className="row"><h2>Your tree</h2>{rest > 0 && <span className="chip" title="Rest days you have earned">{plural(rest, "rest day")}</span>}</div>
      <p className="small soft">Level {x.level}, {stage(x.level)}</p>
      <svg ref={ref} viewBox="0 0 300 244" role="img" aria-label="A tree that fills out as you earn XP" style={{ "--grow": Math.min(1, 0.42 + (n / LEAVES) * 0.75) } as React.CSSProperties} dangerouslySetInnerHTML={{ __html: art }} />
      <Bar value={(x.into / x.need) * 100} />
      <p className="small spread"><span>{x.into} of {x.need} XP</span><span>{x.by[now] || 0} earned today</span></p>
    </div>
  );
}

const AREAS = [["Body", tone("#d9683b")], ["Mind", tone("#6b4aa8")], ["Life", tone("#2c9468")]];
export function Balance() {
  const from = activeDays()[0], days: string[] = [];
  if (from) for (let k = from > shift(now, -6) ? from : shift(now, -6); k <= now; k = shift(k, 1)) days.push(k);
  const rows = AREAS.map(([name, color]) => {
    const l = list("habits").filter((h) => area(h) === name);
    const want = l.reduce((s, h) => s + Math.min(1, (h.per || 7) / 7), 0) * days.length;
    const got = l.reduce((s, h) => s + days.filter((k) => did(h.id, k)).length, 0);
    return { name, color, any: l.length > 0, v: want ? Math.min(100, Math.round((got / want) * 100)) : 0 };
  });
  return (
    <div className="card c4">
      <h2>Life balance</h2>
      <div className="bal3">
        <svg viewBox="0 0 150 150" aria-hidden="true">{rows.map((r, i) => <g key={r.name} transform="rotate(-90 75 75)"><circle cx="75" cy="75" r={66 - i * 16} stroke={r.color} strokeOpacity=".16" /><circle cx="75" cy="75" r={66 - i * 16} stroke={r.color} pathLength="100" strokeDasharray="100 200" strokeDashoffset={100 - r.v} opacity={r.v ? 1 : 0} /></g>)}</svg>
        <ul>{rows.map((r) => <li key={r.name}><i style={{ background: r.color }} />{r.name}<b>{r.any ? `${r.v}%` : "none"}</b></li>)}<li className="soft small">Your habits over the last 7 days</li></ul>
      </div>
    </div>
  );
}

export function Consistency() {
  const ref = useRef<HTMLDivElement>(null), [weeks, setWeeks] = useState(40);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setWeeks(e.contentRect.width < 520 ? 18 : e.contentRect.width < 800 ? 28 : 40));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, []);
  const first = shift(monday(now), -7 * (weeks - 1));
  let active = 0;
  const cells = Array.from({ length: weeks * 7 }, (_, i) => {
    const k = shift(first, i);
    if (k > now) return <span key={k} style={{ opacity: 0.35 }} />;
    const n = Object.values(dayOf(k).habits ?? {}).filter(Boolean).length;
    if (n) active++;
    const tip = `${short(k)}: ${plural(n, "habit")} done`;
    return <button key={k} title={tip} aria-label={tip} className={`${n ? `g${Math.max(1, Math.ceil((n / Math.max(S.habits.size, n)) * 4))}` : ""}${k === now ? " now" : ""}`} style={n ? ({ "--i": Math.floor(i / 7) } as React.CSSProperties) : undefined} onClick={() => openDay(k)} />;
  });
  return (
    <div className="card c12">
      <div className="row" style={{ marginBottom: 14 }}><h2>Consistency</h2><span className="soft small">{plural(active, "active day")} in the last {weeks} weeks</span></div>
      <div id="grid" ref={ref} style={{ gridTemplateColumns: `repeat(${weeks},minmax(0,1fr))` }}>{cells}</div>
    </div>
  );
}
export { day };
