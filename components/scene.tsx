"use client";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { heroArt } from "@/lib/art";
import { cfg } from "@/lib/logic";
import { startScene, type Habit } from "@/lib/scene";
import { SCENES, sceneOf, type SceneId } from "@/lib/scene-list";
import { pickScene } from "@/lib/theme";
import Meadow from "./meadow";
import { Art, Icon } from "./ui";

export const partOf = (h: number) => (h < 5 || h >= 20 ? "night" : h < 11 ? "morning" : h < 17 ? "day" : "evening");

function Painted({ id, habits }: { id: SceneId; habits: Habit[] }) {
  const ref = useRef<HTMLCanvasElement>(null), run = useRef<ReturnType<typeof startScene>>(null), key = JSON.stringify(habits);
  useEffect(() => { run.current = startScene(ref.current!, ref.current!.closest<HTMLElement>(".hero")!, id); return () => run.current?.stop(); }, [id]);
  useEffect(() => run.current?.set(JSON.parse(key)), [id, key]);
  return <canvas ref={ref} className="meadow" aria-hidden="true" />;
}
/** Fills a .hero with the scene you chose. `children` are the meadow's own flowers; the painted scenes draw your habits themselves. */
export default function Scene({ id, habits = [], children }: { id: SceneId; habits?: Habit[]; children?: ReactNode }) {
  const meadow = useMemo(() => heroArt(), []);
  return id === "meadow" ? <><Art className="scenery" html={meadow} /><canvas className="behind" aria-hidden="true" />{children}<Meadow habits={habits} /></> : <Painted id={id} habits={habits} />;
}

const Thumb = ({ id }: { id: SceneId }) => <svg className="view" viewBox={id === "village" ? "20 0 160 100" : "0 0 160 100"} preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: sceneOf(id).art }} />;

export function Scenes({ labelledby, onPick }: { labelledby: string; onPick?: () => void }) {
  const mine = sceneOf(cfg().scene).id;
  return (
    <div className="views" role="group" aria-labelledby={labelledby}>
      {SCENES.map((s) => (
        <button key={s.id} type="button" className="vtile" aria-pressed={s.id === mine} onClick={(e) => { const from = e.currentTarget; onPick?.(); if (s.id !== mine) pickScene(s.id, from); }}>
          <span className="vart"><Thumb id={s.id} /><span className="on-now" aria-hidden="true"><Icon name="check" /></span></span><b>{s.name}</b>
        </button>
      ))}
    </div>
  );
}

/** The round picture that opens "Your view". */
export function SceneButton() {
  const pop = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), mine = sceneOf(cfg().scene);
  const place = () => {
    const b = btn.current!.getBoundingClientRect(), p = pop.current!, w = innerWidth < 760 ? Math.min(360, innerWidth - 24) : 700;
    p.style.width = `${w}px`;
    p.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, b.right - w))}px`;
    p.style.maxHeight = `${Math.max(300, innerHeight - b.bottom - 22)}px`; // the rest scrolls inside
    p.style.top = `${b.bottom + scrollY + 10}px`;
  };
  return (
    <>
      <button ref={btn} type="button" className="chip scenes" aria-label={`Change the view. Now: ${mine.name}`} data-tip="Scene" popoverTarget="views" onClick={place}><span className="round"><Thumb id={mine.id} /></span></button>
      {createPortal(<div ref={pop} id="views" popover="auto" role="dialog" aria-labelledby="views-title"><h2 id="views-title">Your view</h2><Scenes labelledby="views-title" onPick={() => pop.current!.hidePopover()} /></div>, document.body)}
    </>
  );
}
