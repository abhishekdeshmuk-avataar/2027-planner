"use client";
import { useEffect, useRef, useState } from "react";
import { dogDo, type Trick } from "@/lib/dog";
import { cfg, did, list } from "@/lib/logic";
import { petOf } from "@/lib/pets";
import { words } from "@/lib/reminders";
import { now, useStore } from "@/lib/store";
import { calm } from "@/lib/ui";
import { PetArt } from "./pet-art";
import { openReminders } from "./reminders";

const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20.500C5.500 16 2.500 12.500 2.500 8.800A5 5 0 0 1 12 6.800a5 5 0 0 1 9.500 2c0 3.700-3 7.200-9.500 11.700z"/></svg>';
const SPEED = 42, RUN = 215, TROT = 120; // pixels a second
const sleep = (ms: number) => new Promise<void>((f) => setTimeout(f, ms));
/** A small animal (a dog, unless you chose another) that walks along the bottom of the window, from edge to edge, and says when something is due. Stroke it, or hold it on a phone, and it is pleased. */
export default function Dog() {
  useStore();
  const { text, n } = words(), rests = !!cfg().dogRests, pet = petOf(cfg().pet), el = useRef<HTMLButtonElement>(null), ball = useRef<HTMLSpanElement>(null), had = useRef(n), petted = useRef(false);
  const habits = list("habits"), done = habits.filter((h) => did(h.id, now)).length, was = useRef({ done, all: habits.length, day: now }), [cheer, setCheer] = useState(false);

  useEffect(() => { // the last habit of the day
    const w = was.current;
    was.current = { done, all: habits.length, day: now };
    if (!habits.length || done < habits.length || w.done !== done - 1 || w.all !== habits.length || w.day !== now) return;
    setCheer(true);
    dogDo("party");
    const t = setTimeout(() => setCheer(false), 6000);
    return () => clearTimeout(t);
  }, [done, habits.length]);

  useEffect(() => {
    const b = el.current!, toy = ball.current!, main = document.querySelector("main")!, still = rests || calm(), art = b.querySelector<SVGElement>(".dogart")!;
    let x = 0, turn = 0, go: Animation | undefined, timer: ReturnType<typeof setTimeout> | undefined, glad: ReturnType<typeof setTimeout> | undefined, held = false, playing = false, rubbed = 0, press: ReturnType<typeof setTimeout> | undefined;
    const half = () => art.getBoundingClientRect().width / 2 + 4;
    const room = () => { const a = half(); return [a, Math.max(a, document.documentElement.clientWidth - a)]; };
    /** Near an edge the words stay on the screen while the animal walks on under them. */
    const nudge = (v: number) => { const h = b.offsetWidth / 2 + 8, wide = document.documentElement.clientWidth; return Math.max(h - v, 0) - Math.max(v - (wide - h), 0); };
    const place = (v: number) => ({ transform: `translateX(${v}px) translateX(-50%)`, "--nudge": `${nudge(v)}px` });
    const put = (v: number) => { x = v; const p = place(x); b.style.transform = p.transform; b.style.setProperty("--nudge", p["--nudge"]); };
    const pose = (p: string) => { b.dataset.pose = p; };
    const next = (ms: number) => { clearTimeout(timer); timer = setTimeout(walk, ms); };
    const at = () => new DOMMatrix(getComputedStyle(b).transform).m41 + b.offsetWidth / 2;
    /** Goes there. False if something else happened on the way. */
    const move = async (to: number, speed: number, how: string) => {
      const me = turn;
      if (Math.abs(to - x) < 2) return true;
      b.dataset.way = to < x ? "left" : "right"; pose(how);
      const h = b.offsetWidth / 2 + 8, turns = [h, document.documentElement.clientWidth - h].map((v) => (v - x) / (to - x)).filter((f) => f > 0 && f < 1).sort((p, q) => p - q);
      go = b.animate([0, ...turns, 1].map((offset) => ({ offset, ...place(x + (to - x) * offset) })), { duration: (Math.abs(to - x) / speed) * 1000 });
      try { await go.finished; } catch { return false; }
      if (me !== turn) return false;
      go = undefined; put(to);
      return true;
    };
    const settle = () => {
      turn++;
      if (go) { const v = at(); go.cancel(); go = undefined; put(v); }
      if (playing) { playing = false; toy.hidden = true; delete b.dataset.ball; }
      const [a, z] = room(); put(still ? z : Math.max(a, Math.min(z, x)));
    };
    const walk = async () => {
      if (held || playing || document.hidden) return next(1500);
      const [a, z] = room(), to = a + Math.random() * (z - a);
      if (Math.abs(to - x) < 60) return next(1200);
      if (!(await move(to, SPEED, "walk"))) return;
      pose(Math.random() < 0.6 ? "sit" : "stand"); next(3500 + Math.random() * 5500);
    };

    const pleased = (ms = 2200) => { b.classList.add("pleased"); clearTimeout(glad); glad = setTimeout(() => b.classList.remove("pleased"), ms); };
    const hearts = (count: number) => {
      for (let i = 0; i < count; i++) {
        const h = document.createElement("i"); h.className = "heart"; h.innerHTML = HEART; art.after(h);
        const dx = (Math.random() - 0.5) * 74, quiet = calm();
        h.animate(quiet ? [{ opacity: 1 }, { opacity: 1 }, { opacity: 0 }] : [{ transform: "translate(-50%,0) scale(.4)", opacity: 0 }, { transform: `translate(calc(-50% + ${dx * 0.5}px),-26px) scale(1)`, opacity: 1, offset: 0.3 }, { transform: `translate(calc(-50% + ${dx}px),-70px) scale(.85)`, opacity: 0 }], { duration: quiet ? 1500 : 1300 + Math.random() * 500, delay: quiet ? 0 : i * 130, easing: "ease-out", fill: "both" }).onfinish = () => h.remove();
        if (quiet) break;
      }
    };
    const pet = () => { if (playing) return; if (!still) { settle(); pose("sit"); next(3200); } pleased(); hearts(5); };
    const hop = (times: number, high: number) => { if (!calm()) art.animate(Array.from({ length: times * 2 + 1 }, (_, i) => ({ translate: `0 ${i % 2 ? -high : 0}px`, easing: i % 2 ? "ease-in" : "ease-out" })), { duration: times * 340 }); };
    const party = () => { if (!still) { settle(); pose("stand"); next(5000); hop(5, 20); } pleased(5000); hearts(7); };
    const fetchBall = async () => {
      if (playing || still) return;
      settle(); clearTimeout(timer); playing = true;
      const me = turn, [a, z] = room(), home = x, dir = x < (a + z) / 2 ? 1 : -1, to = dir > 0 ? Math.max(a, z - 24) : Math.min(z, a + 24), far = to - home;
      b.dataset.way = dir > 0 ? "right" : "left"; pose("stand");
      toy.hidden = false; toy.style.transform = `translateX(${to}px)`;
      const time = 700 + Math.abs(far) * 0.9, skin = toy.firstElementChild!;
      toy.animate([{ transform: `translateX(${home}px)` }, { transform: `translateX(${to}px)` }], { duration: time, easing: "cubic-bezier(.2,.6,.4,1)" });
      skin.animate([[0, -46], [0.16, -96], [0.42, 0], [0.56, -42], [0.7, 0], [0.8, -14], [0.9, 0], [1, 0]].map(([offset, y], i) => ({ offset, translate: `0 ${y}px`, rotate: `${dir * offset * 900}deg`, easing: i % 2 ? "ease-in" : "ease-out" })), { duration: time });
      await sleep(380);
      if (me !== turn || !(await move(to - dir * 30, RUN, "run"))) return;
      pose("stand"); await sleep(Math.max(120, time - 380 - (Math.abs(far) / RUN) * 1000));
      if (me !== turn) return;
      toy.hidden = true; b.dataset.ball = "1"; await sleep(280);
      if (me !== turn || !(await move(home, TROT, "walk"))) return;
      b.dataset.way = dir > 0 ? "right" : "left"; pose("stand"); await sleep(250);
      if (me !== turn) return;
      delete b.dataset.ball; toy.hidden = false; toy.style.transform = `translateX(${home + dir * 34}px)`;
      skin.animate([{ translate: "0 -22px" }, { translate: "0 0" }, { translate: "0 -7px" }, { translate: "0 0" }], { duration: 480, easing: "ease-in" });
      pose("sit"); pleased(3000); hearts(3); await sleep(2600);
      if (me !== turn) return;
      toy.hidden = true; playing = false; next(2500);
    };

    // it waits for you while you point at it, so it is never hard to click
    const hold = () => { if (playing) return; held = true; if (go) { settle(); pose("stand"); } }, free = () => { held = false; rubbed = 0; clearTimeout(press); if (!playing) next(1200); };
    const rub = (e: PointerEvent) => { if (e.pointerType !== "mouse" || !(e.target as Element).closest(".dogart")) return; rubbed += Math.abs(e.movementX); if (rubbed > 130) { rubbed = -160; pet(); } };
    const down = (e: PointerEvent) => { petted.current = false; if (e.pointerType !== "mouse") press = setTimeout(() => { petted.current = true; pet(); }, 450); }, up = () => clearTimeout(press);
    const menu = (e: Event) => { if (petted.current) e.preventDefault(); };
    let wide = ""; const size = () => { const w = `${main.clientWidth} ${innerWidth}`; if (w === wide) return; wide = w; settle(); if (!still) { pose("sit"); next(1500); } };
    const told = (e: Event) => ({ pet, ball: fetchBall, party })[(e as CustomEvent<Trick>).detail]();
    const [a, z] = room(); put(still ? z : a + (z - a) * 0.7); pose(rests ? "nap" : "sit"); b.dataset.way = still ? "left" : "right";
    const talk = new ResizeObserver(() => { if (!go) put(x); }); talk.observe(b); // new words, a new width
    const seen = new ResizeObserver(size); seen.observe(main); seen.observe(document.documentElement);
    const on: [string, (e: any) => void][] = [["pointermove", rub], ["pointerdown", down], ["pointerup", up], ["pointercancel", up], ["contextmenu", menu], ...(still ? [] : [["pointerenter", hold], ["pointerleave", free], ["focus", hold], ["blur", free]] as [string, () => void][])];
    on.forEach(([k, f]) => b.addEventListener(k, f)); addEventListener("dog", told);
    if (!still) next(2500);
    return () => { turn++; clearTimeout(timer); clearTimeout(press); clearTimeout(glad); go?.cancel(); toy.hidden = true; delete b.dataset.ball; seen.disconnect(); talk.disconnect(); on.forEach(([k, f]) => b.removeEventListener(k, f)); removeEventListener("dog", told); };
  }, [rests]);

  useEffect(() => { // a little jump when something new is due
    if (n > had.current && !calm()) el.current!.querySelector(".dogart")!.animate([{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }, { translate: "0 -8px" }, { translate: "0 0" }], { duration: 700, easing: "ease-out" });
    had.current = n;
  }, [n]);

  const click = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (e.detail) e.currentTarget.blur();
    if (petted.current) return void (petted.current = false); // that was a stroke, not a tap
    openReminders();
  };
  return (
    <>
      <button ref={el} type="button" id="dog" data-pose="sit" data-pet={pet} className={n && !cheer ? "due" : undefined} aria-label={n ? `Open reminders. Due now: ${text}` : `Open reminders. ${text}`} onClick={click}>
        <span className="bub"><span>{cheer ? "All habits done!" : text}</span></span><PetArt pet={pet} />
      </button>
      <span ref={ball} id="ball" hidden aria-hidden="true"><i /></span>
    </>
  );
}
