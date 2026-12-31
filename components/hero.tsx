"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flower, HUES } from "@/lib/art";
import { fmt, plural } from "@/lib/dates";
import { cfg, did, hues, list, overall, visible, xp } from "@/lib/logic";
import { now, save } from "@/lib/store";
import { openDialog } from "@/lib/ui";
import Scene, { partOf, SceneButton } from "./scene";
import { sceneOf } from "@/lib/scene-list";
import { Field, FormDialog, Icon } from "./ui";

const SKIES = [["morning", "Morning", "sunrise"], ["day", "Midday", "today"], ["evening", "Sunset", "sunset"], ["night", "Night", "moon"]];

export const editProfile = () => {
  const c = cfg();
  openDialog(
    <FormDialog title="You and your year" onSave={(v) => save("settings", "settings", { name: v.name.trim(), word: v.word.trim() })}>
      <Field label="Name" name="name" value={c.name} maxLength={60} /><Field label="Word for 2027" name="word" value={c.word} maxLength={60} />
    </FormDialog>,
  );
};

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1000);
  const [picked, setPicked] = useState<string | null>(null);
  const h = new Date().getHours(), sky = picked ?? partOf(h), c = cfg(), habits = list("habits"), tone = hues(habits), x = xp(), days = overall().n;
  const todos = visible("daily"), all = habits.length + todos.length;
  const done = habits.filter((v) => did(v.id, now)).length + todos.filter((t) => t.done).length;
  useLayoutEffect(() => {
    const el = ref.current!;
    const size = () => { const r = el.getBoundingClientRect(); setWidth(Math.min(1000, (380 * r.width) / r.height)); };
    size();
    const o = new ResizeObserver(size);
    o.observe(el);
    return () => o.disconnect();
  }, []);
  // Flowers start as buds and open just after the page appears
  const [awake, setAwake] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAwake(true), 350); return () => clearTimeout(t); }, []);
  const n = habits.length, scene = sceneOf(c.scene).id, grown = habits.map((v, i) => { const [a, d, , l] = HUES[tone[i] % 8]; return { name: v.name, c: a, d, l, on: awake && did(v.id, now) }; }), scale = n > 9 ? 0.95 : 1.25;
  return (
    <div className="hero" ref={ref} data-t={sky} data-scene={scene}>
      <Scene id={scene} habits={grown}>
        <svg viewBox="0 0 1000 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          {habits.map((v, i) => (
            <g key={v.id} transform={`translate(${Math.round(500 - width / 2 + (width * (i + 0.7)) / (n + 0.4))} ${[352, 338, 362][i % 3]}) scale(${scale * (1 + (i % 4) * 0.09)})`}>
              <g className="sway" style={{ animationDelay: `-${i * 1.3}s` }}><g className={awake && did(v.id, now) ? "on" : ""} dangerouslySetInnerHTML={{ __html: flower(tone[i]) }} /></g>
            </g>
          ))}
        </svg>
      </Scene>
      <div className="hello">
        <h1>{h >= 4 && h < 12 ? "Good morning" : h >= 12 && h < 17 ? "Good afternoon" : "Good evening"}{c.name ? `, ${c.name}` : ""}</h1>
        <p>{fmt(now)}{all ? `. ${done} of ${all} done today.` : ""}</p>
        {c.word && <span id="word">{c.word}</span>}
      </div>
      <div className="pills">
        <div>
          <span className="chip" title="Days in a row, rest days included"><Icon name="flame" />{plural(days, "day")}</span>
          <span className="chip"><Icon name="bolt" />{x.by[now] || 0} XP<span className="hm"> today</span></span>
          <button className="chip" onClick={editProfile} aria-label="Edit your name and word"><Icon name="pen" /></button>
        </div>
        <div className="sky" role="group" aria-label="See the view at another time of day">
          {SKIES.map(([id, label, icon]) => <button key={id} aria-pressed={id === sky} aria-label={label} title={label} onClick={() => setPicked(id === partOf(h) ? null : id)}><Icon name={icon} /></button>)}
        </div>
        <SceneButton />
      </div>
    </div>
  );
}
