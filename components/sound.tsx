"use client";
import { useEffect } from "react";
import { cfg } from "@/lib/logic";
import { hush, play, volume } from "@/lib/sound";
import { save, useStore } from "@/lib/store";
import { Icon } from "./ui";

const loud = () => { const v = cfg().loud; return typeof v === "number" ? v : 60; };
const flip = () => save("settings", "settings", { sound: !cfg().sound });

/** Plays the scene you are looking at, and stops when you leave it. */
export function SoundButton({ scene, part }: { scene: string; part: string }) {
  const on = !!cfg().sound, v = loud();
  useEffect(() => { volume(v / 100); if (on) play(scene, part); else hush(); }, [on, scene, part, v]);
  useEffect(() => hush, []);
  return <button type="button" className="chip" aria-pressed={on} aria-label="Scene sounds" data-tip={on ? "Sounds on" : "Sounds off"} onClick={flip}><Icon name={on ? "sound" : "mute"} /></button>;
}
export function SoundSettings() {
  useStore();
  return (
    <div className="sounds">
      <label className="tickrow"><input type="checkbox" checked={!!cfg().sound} onChange={flip} />Play the sounds of the scene on Today</label>
      <label>Volume<input type="range" min={5} max={100} step={5} value={loud()} disabled={!cfg().sound} onChange={(e) => save("settings", "settings", { loud: +e.target.value })} /></label>
      <label className="tickrow"><input type="checkbox" checked={!!cfg().scratch} onChange={() => save("settings", "settings", { scratch: !cfg().scratch })} />Play the sound of the pencil in the journal</label>
    </div>
  );
}
