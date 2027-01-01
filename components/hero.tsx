"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flower, HUES } from "@/lib/art";
import { fmt, plural } from "@/lib/dates";
import { cfg, did, hues, list, overall, visible, xp } from "@/lib/logic";
import { now } from "@/lib/store";
import { useFull, useIdle } from "@/lib/view";
import { useSky } from "@/lib/sky";
import Scene, { SceneButton } from "./scene";
import { sceneOf } from "@/lib/scene-list";
import { SoundButton } from "./sound";
import { Icon } from "./ui";

const SKIES = [["morning", "Morning", "sunrise"], ["day", "Midday", "today"], ["evening", "Sunset", "sunset"], ["night", "Night", "moon"]];

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const idle = useIdle(), [full, flip] = useFull();
  const [width, setWidth] = useState(1000);
  const [picked, setPicked] = useState<string | null>(null);
  const h = new Date().getHours(), real = useSky(), sky = picked ?? real, c = cfg(), habits = list("habits"), tone = hues(habits), x = xp(), days = overall().n;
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
    <div className={`hero${idle ? " idle" : ""}${full ? " whole" : ""}`} ref={ref} data-t={sky} data-scene={scene}>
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
          <SoundButton scene={scene} part={sky} />
        </div>
        <div className="sky" role="group" aria-label="See the view at another time of day">
          {SKIES.map(([id, label, icon]) => <button key={id} aria-pressed={id === sky} aria-label={label} title={label} onClick={() => setPicked(id === real ? null : id)}><Icon name={icon} /></button>)}
        </div>
        <div className="looks"><SceneButton /><button type="button" className="chip big" onClick={flip} aria-label={full ? "Leave full screen" : "Full screen"} data-tip={full ? "Leave full screen" : "Full screen"}><Icon name={full ? "small" : "large"} /></button></div>
      </div>
    </div>
  );
}
