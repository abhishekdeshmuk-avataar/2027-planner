"use client";
import { useLayoutEffect, useRef, useState } from "react";
import type { Doc } from "@/lib/collections";
import { fmt, monday, plural, shift, short } from "@/lib/dates";
import { cfg, dayOf, hash, list, settle, type Item } from "@/lib/logic";
import { erase, photoUrl, upload } from "@/lib/photos";
import { make, now, put, S, save, useStore } from "@/lib/store";
import { copyOf, turn } from "@/lib/turn";
import { calm, openDialog, petals, toast } from "@/lib/ui";
import { AutoInput, Energy } from "./auto";
import { Face, MoodPicker, moodOf } from "./moods";
import { Lines, Sheet } from "./paper";
import { Field, FormDialog, Icon, IconButton } from "./ui";

const ASKS = [
  "What is one small thing you learned?", "What made you smile today?", "What took more energy than it should have?", "What are you proud of today?", "Who did you enjoy talking to?", "What would you do differently?",
  "What did you make progress on?", "What is on your mind right now?", "What surprised you today?", "What did you do just for yourself?", "What are you looking forward to?", "What felt easy today?",
  "What did you say no to?", "What helped you focus?", "What do you want to remember about today?", "What is worrying you, and what is one next step?", "How did you look after your body?", "What would make tomorrow a good day?",
];
const GLAD = [["a", "spark", "First thing"], ["b", "bloom", "Second thing"], ["c", "today", "Third thing"]];
const WEEKS = 12, FIRST = 8;

const glad = (d: Doc) => GLAD.map(([k]) => d.glad?.[k]?.trim()).filter(Boolean) as string[];
const words = (d: Doc) => d.journal?.trim() || glad(d).join(", ");

/** A small view over the hills. The sun climbs and sinks as the month goes by. */
function Strip({ k }: { k: string }) {
  const t = (+k.slice(8) - 1) / 30, x = 500 + t * 55, y = 74 - Math.sin(t * Math.PI) * 38;
  return (
    <div className="strip">
      <svg viewBox="0 0 600 130" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
        <g className="rise-sun"><circle cx={x} cy={y} r="44" fill="#ffe9ae" opacity=".28" /><circle cx={x} cy={y} r="23" fill="#ffe6a3" /></g>
        <path className="h1" d="M0 104c110-26 220-22 330 2s190-26 270-14v38H0z" /><path className="h2" d="M0 118c150-16 260 6 380 2s150-22 220-16v26H0z" />
      </svg>
      <p>{fmt(k, { month: "long", year: "numeric" })}</p>
      <h2>{fmt(k, { weekday: "long", day: "numeric", month: "long" })}</h2>
    </div>
  );
}

function Moments({ k }: { k: string }) {
  const file = useRef<HTMLInputElement>(null), mine = list("moments").filter((m) => m.date === k);
  const remove = (m: Item) => openDialog(
    <FormDialog title="Remove this photo?" save="Remove" onSave={() => (put({ c: "moments", id: m.id, kind: "del" }), erase(m.asset))}><p>It is deleted for good. Your original stays on your phone or computer.</p></FormDialog>,
  );
  const open = (m: Item) => openDialog(
    <FormDialog title="A moment" onSave={(v) => save("moments", m.id, { caption: v.caption.trim() })} onDelete={() => remove(m)} remove="Remove">
      <img className="big" src={photoUrl(m.asset)} alt="" style={{ aspectRatio: m.ratio || 1 }} /><Field label="Caption" name="caption" value={m.caption} maxLength={80} />
    </FormDialog>,
  );
  return (
    <div className="card">
      <div className="row"><div><h2>Moments</h2><p className="soft small">{short(k)}</p></div><button className="btn alt" onClick={() => file.current!.click()}>Add photo</button></div>
      <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => { const f = [...e.target.files!]; e.target.value = ""; void upload(f, (p) => make("moments", { ...p, date: k })); }} />
      {mine.length ? <div className="snaps">{mine.map((m, i) => <button key={m.id} className="snap" style={{ rotate: `${(hash(m.id) % 70) / 10 - 3.5}deg`, "--i": i } as React.CSSProperties} aria-label={m.caption ? `Photo: ${m.caption}` : `Photo ${i + 1}`} onClick={() => open(m)}><img src={photoUrl(m.asset)} alt="" loading="lazy" /><b>{m.caption}</b></button>)}</div>
        : <p className="soft" style={{ marginTop: 10 }}>No photos from this day.</p>}
    </div>
  );
}

function Entry({ k }: { k: string }) {
  const d = dayOf(k), ask = d.ask || ASKS[hash(k) % ASKS.length];
  const write = (v: string) => {
    if (v === (dayOf(k).journal ?? "")) return;
    save("days", k, { journal: v, ask });
    if (k === now) settle("journal");
  };
  return (
    <div className="card entry">
      <Strip k={k} />
      <Sheet>
      <div className="row ask"><label htmlFor="entry">{ask}</label><IconButton name="reset" label="Ask me something else" onClick={() => save("days", k, { ask: ASKS[(ASKS.indexOf(ask) + 1) % ASKS.length] })} /></div>
      <Lines id="entry" placeholder="Write on any line" value={d.journal ?? ""} onSave={write} />
      <h2>Three things I’m grateful for</h2>
      {GLAD.map(([g, icon, label]) => <div key={g} className="glad"><Icon name={icon} /><AutoInput aria-label={label} placeholder={label} maxLength={200} autoComplete="off" value={d.glad?.[g] ?? ""} onSave={(v) => save("days", k, { glad: { [g]: v } })} /></div>)}
      <div className="row" style={{ marginTop: 18 }}><span className="jfoot"><IconButton name={cfg().scratch ? "sound" : "mute"} tip label="Pencil sound" pressed={!!cfg().scratch} onClick={() => save("settings", "settings", { scratch: !cfg().scratch })} /><span className="soft small">Saves as you type</span></span><button className="btn done" onClick={(e) => { petals(e.currentTarget, "var(--plum)"); toast(words(dayOf(k)) ? "Entry saved" : "Nothing written yet"); }}>Save entry</button></div>
      </Sheet>
    </div>
  );
}

export default function Journal() {
  useStore();
  const [at, setAt] = useState<{ k: string | null; dir: number }>({ k: null, dir: 0 }), [find, setFind] = useState(""), [most, setMost] = useState(FIRST);
  const host = useRef<HTMLDivElement>(null), leaving = useRef<{ page: HTMLElement; back: boolean } | null>(null);
  const k = at.k ?? now, d = dayOf(k), snaps = new Set(list("moments").map((m) => m.date as string));
  const go = (to: string, up = false) => {
    if (to > now || to === k) return;
    if (!calm()) leaving.current = { page: copyOf(host.current!.querySelector<HTMLElement>(".entry")!), back: to < k };
    setAt({ k: to === now ? null : to, dir: to > k ? 1 : -1 });
    if (up) scrollTo({ top: 0, behavior: "smooth" });
  };
  useLayoutEffect(() => {
    const was = leaving.current;
    leaving.current = null;
    if (was) turn(host.current!, host.current!.querySelector<HTMLElement>(".entry")!, was.page, was.back);
  }, [k]);
  const kept = (x: string) => !!words(dayOf(x)) || snaps.has(x);
  const first = shift(monday(now), -7 * (WEEKS - 1)), cells = Array.from({ length: WEEKS * 7 }, (_, i) => shift(first, i)), count = cells.filter(kept).length;
  const all = [...new Set([...S.days.keys(), ...snaps])].filter((x) => x <= now && kept(x)).sort().reverse(), q = find.trim().toLowerCase();
  const found = q ? all.filter((x) => { const y = dayOf(x); return [y.journal, ...glad(y), ...list("moments").filter((m) => m.date === x).map((m) => m.caption)].join(" ").toLowerCase().includes(q); }) : all;
  return (
    <>
      <div className="head"><h1>My journal</h1><div className="row">
        <button className="btn alt" onClick={() => go(shift(k, -1))} aria-label="Previous day"><Icon name="left" /></button><button className="btn alt" disabled={k === now} onClick={() => go(shift(k, 1))} aria-label="Next day"><Icon name="right" /></button><button className="btn alt" disabled={k === now} onClick={() => go(now)}>Today</button>
      </div></div>
      <div className="diary">
        <div><div className="leafs" ref={host}><Entry key={k} k={k} /></div><div key={k} className="flip" style={{ "--dir": at.dir } as React.CSSProperties}><Moments k={k} /></div></div>
        <div>
          <div className="card"><h2>Mood and energy</h2><MoodPicker value={d.mood} onPick={(mood) => save("days", k, { mood })} /><Energy key={k} value={d.energy} onSave={(energy) => save("days", k, { energy })} /></div>
          <div className="card"><h2>Reflection days</h2><p className="soft small">{short(first)} to {short(now)}</p>
            <div className="refl">{cells.map((x, i) => x > now ? <span key={x} /> : <button key={x} className={`${kept(x) ? "on" : ""}${x === k ? " at" : ""}`} style={{ "--i": Math.floor(i / 7) } as React.CSSProperties} title={short(x)} aria-label={`${short(x)}: ${kept(x) ? "has an entry" : "no entry"}`} aria-current={x === k ? "date" : undefined} onClick={() => go(x)} />)}</div>
            <p className="soft small">{plural(count, "day")} with a note or photo</p></div>
          <div className="card"><h2>Past entries</h2>
            {all.length > 3 && <input type="search" aria-label="Search your journal" placeholder="Search your journal" value={find} onChange={(e) => (setFind(e.target.value), setMost(FIRST))} style={{ margin: "10px 0 4px" }} />}
            {found.slice(0, most).map((x) => { const y = dayOf(x), m = moodOf(y.mood); return <button key={x} className="line solid past" aria-current={x === k ? "date" : undefined} onClick={() => go(x, true)}><span><b>{fmt(x, { day: "numeric", month: "short", year: "numeric" })}{m && <Face mood={m} width={18} />}</b><small className="soft">{words(y) || "Photo memory"}</small></span></button>; })}
            {!found.length && <p className="soft" style={{ marginTop: 8 }}>{q ? "Nothing found." : "Days you write about are kept here."}</p>}
            {found.length > most && <button className="link" onClick={() => setMost(most + 30)}>Show older entries</button>}
          </div>
        </div>
      </div>
    </>
  );
}
