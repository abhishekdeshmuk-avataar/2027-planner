"use client";
import { useEffect, useRef, useState } from "react";
import { dogDo, type Trick } from "@/lib/dog";
import { cfg, did, list } from "@/lib/logic";
import { words } from "@/lib/reminders";
import { now, useStore } from "@/lib/store";
import { calm } from "@/lib/ui";
import { openReminders } from "./reminders";

const FUR = "#e59a55", SHADE = "#c97b3c", CREAM = "#fff3e1", HEART = '<svg viewBox="0 0 24 24"><path d="M12 20.500C5.500 16 2.500 12.500 2.500 8.800A5 5 0 0 1 12 6.800a5 5 0 0 1 9.500 2c0 3.700-3 7.200-9.500 11.700z"/></svg>', DARK = "#3b2a33";
const Head = () => (
  <g className="dhead">
    <path d="M53 13L52 1.5q6 1 9 7zM64 8.5L68.5 0q3 5 2 11z" fill={SHADE} /><path d="M54.8 11L54.3 4.5q3 1 4.7 4z" fill="#f6c2a4" />
    <path d="M50 17C50 8.5 56 5 62.5 5S74 9 74.5 15c3 .5 5.5 2.5 5.5 5.5 0 4-4 6-9 6.5-3 2-6 2.5-9 2.5C54.5 29.5 50 24.5 50 17z" fill={FUR} />
    <path d="M58 22c2-4 7-6 11.5-6 5 0 10.5 1 10.5 4.5 0 4-4 6-9 6.5-3 2-6 2.5-9 2.5-3.5 0-5.5-3-4-7.5z" fill={CREAM} />
    <ellipse cx="78" cy="18.2" rx="2.7" ry="2.1" fill={DARK} /><path d="M77.5 20.5q-.5 3-4.5 2.8" fill="none" stroke={DARK} strokeWidth="1.2" strokeLinecap="round" />
    <g className="deye"><circle cx="67" cy="14" r="1.9" fill={DARK} /><circle cx="67.7" cy="13.3" r=".6" fill="#fff" /></g><path className="dglad" d="M64.500 15.200q2.500-3.200 5 0" fill="none" stroke={DARK} strokeWidth="1.500" strokeLinecap="round" /><path className="dshut" d="M64.8 14.3q2.2 1.6 4.4 0" fill="none" stroke={DARK} strokeWidth="1.3" strokeLinecap="round" />
    <g className="dball"><circle cx="79.500" cy="23.500" r="4.600" fill="#d9e34a" /><path d="M76 20.800q3.500 2.500 2.700 7" fill="none" stroke="#fff" strokeWidth="1.100" /></g>
    <ellipse cx="65.5" cy="9.8" rx="1.7" ry="1" fill={CREAM} />
  </g>
);
const Leg = ({ x, far, c }: { x: number; far?: boolean; c: string }) => <g className={`dleg ${c}`}><path d={`M${x} 36h8.5l-1 18.5q0 2.5 2 2.5h-8q-1.5 0-1.5-2z`} fill={far ? SHADE : FUR} /><path d={`M${x + 0.6} 50h7l-.1 4.5q0 2.5 2 2.5h-8q-1.5 0-1.5-2z`} fill={far ? "#e8d3ba" : CREAM} /></g>;

const Drawing = () => (
  <svg className="dogart" viewBox="0 0 84 60" aria-hidden="true">
    <ellipse className="dshade" cx="40" cy="57.5" rx="29" ry="2.3" fill="#1e143c" opacity=".2" />
    <g className="up">
      <g className="dtail"><path d="M20 31C8 28 6 15 14 12.5c6-1.5 8.5 4 5 7" fill="none" stroke={FUR} strokeWidth="7.5" strokeLinecap="round" /><path d="M11.5 21c-.5-4 1-6 3.5-6.2" fill="none" stroke={CREAM} strokeWidth="2.6" strokeLinecap="round" /></g>
      <Leg x={27} far c="b" /><Leg x={48} far c="a" />
      <path d="M16.5 34c0-9 7-11.5 16-10.5 9 1 16-3 23-2.5 7 3 7.5 17 1.5 22-9 3.5-26 3-33.5 2-5-1.5-7-6-7-11z" fill={FUR} /><path d="M27 44.8c8 .8 22 1 30-1.8 4-3.5 5-10 3.5-15.5-3 6-9 11-17 12.5-7 1.3-12 2-16.5 4.8z" fill={CREAM} />
      <Leg x={19} c="a" /><Leg x={52} c="b" />
      <path d="M51 23q5 6.5 12.5 6" fill="none" stroke="#d5483c" strokeWidth="3.4" strokeLinecap="round" /><circle cx="59.5" cy="31.5" r="2.1" fill="#ffd25e" />
      <Head />
    </g>
    <g className="down">
      <path className="dtail" d="M20 54C9 55 6 47 12 43.5" fill="none" stroke={FUR} strokeWidth="7" strokeLinecap="round" />
      <path d="M44 24C32 27 20 38 19 49q0 8 7 8h28c5 0 8-14 6-26z" fill={FUR} /><ellipse cx="29" cy="48" rx="11.5" ry="9.3" fill={SHADE} opacity=".35" /><path d="M59.5 28c2 9 1.5 20-3 29h-8c3-9 2-17-1-24z" fill={CREAM} />
      <path d="M25 52.5h13q3.5 0 3.5 2.3 0 2.2-3 2.2H25z" fill={CREAM} /><path d="M48 36h8l.5 18.5q.5 2.5 2.5 2.5h-9q-1.5 0-1.5-2z" fill={FUR} /><path d="M48.6 50h7.7l.2 4.5q.5 2.5 2.5 2.5h-9q-1.5 0-1.5-2z" fill={CREAM} />
      <path d="M48 24.5q5 6 12.5 5.5" fill="none" stroke="#d5483c" strokeWidth="3.4" strokeLinecap="round" /><circle cx="56.5" cy="32" r="2.1" fill="#ffd25e" />
      <g transform="translate(-3 1)"><Head /></g>
    </g>
    <g className="nap">
      <path d="M10 49c0-11 13-16 27-15 13 1 22 7 22 15 0 6-5 8.5-12 8.5H22c-7 0-12-2.5-12-8.5z" fill={FUR} /><path d="M22 57.5h26c5 0 9-1.5 10.5-5-8-4-28-3-36.5 5z" fill={CREAM} />
      <g transform="translate(-6 28)"><Head /></g><path d="M12 47c-3 10 10 10.5 24 8.5" fill="none" stroke={SHADE} strokeWidth="7" strokeLinecap="round" /><path d="M31 56l6-1" stroke={CREAM} strokeWidth="5" strokeLinecap="round" />
    </g>
  </svg>
);

const SPEED = 42, RUN = 215, TROT = 120; // pixels a second
const sleep = (ms: number) => new Promise<void>((f) => setTimeout(f, ms));
/** A small dog that walks along the bottom of the page and says when something is due. Stroke it, or hold it on a phone, and it is pleased. */
export default function Dog() {
  useStore();
  const { text, n } = words(), rests = !!cfg().dogRests, el = useRef<HTMLButtonElement>(null), ball = useRef<HTMLSpanElement>(null), had = useRef(n), petted = useRef(false);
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
    const half = () => b.offsetWidth / 2 + 6;
    const room = () => { const r = main.getBoundingClientRect(), wide = document.documentElement.clientWidth, whole = document.documentElement.classList.contains("full"), a = (whole ? 0 : Math.max(0, r.left)) + half(), z = (whole ? wide : Math.min(wide, r.right)) - half(); return [a, Math.max(a, z)]; };
    const place = (v: number) => `translateX(${v}px) translateX(-50%)`;
    const put = (v: number) => { x = v; b.style.transform = place(x); };
    const pose = (p: string) => { b.dataset.pose = p; };
    const next = (ms: number) => { clearTimeout(timer); timer = setTimeout(walk, ms); };
    const at = () => new DOMMatrix(getComputedStyle(b).transform).m41 + b.offsetWidth / 2;
    /** Goes there. False if something else happened on the way. */
    const move = async (to: number, speed: number, how: string) => {
      const me = turn;
      if (Math.abs(to - x) < 2) return true;
      b.dataset.way = to < x ? "left" : "right"; pose(how);
      go = b.animate([{ transform: place(x) }, { transform: place(to) }], { duration: (Math.abs(to - x) / speed) * 1000 });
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
    const seen = new ResizeObserver(size); seen.observe(main); seen.observe(document.documentElement);
    const on: [string, (e: any) => void][] = [["pointermove", rub], ["pointerdown", down], ["pointerup", up], ["pointercancel", up], ["contextmenu", menu], ...(still ? [] : [["pointerenter", hold], ["pointerleave", free], ["focus", hold], ["blur", free]] as [string, () => void][])];
    on.forEach(([k, f]) => b.addEventListener(k, f)); addEventListener("dog", told);
    if (!still) next(2500);
    return () => { turn++; clearTimeout(timer); clearTimeout(press); clearTimeout(glad); go?.cancel(); toy.hidden = true; delete b.dataset.ball; seen.disconnect(); on.forEach(([k, f]) => b.removeEventListener(k, f)); removeEventListener("dog", told); };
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
      <button ref={el} type="button" id="dog" data-pose="sit" className={n && !cheer ? "due" : undefined} aria-label={n ? `Open reminders. Due now: ${text}` : `Open reminders. ${text}`} onClick={click}>
        <span className="bub"><span>{cheer ? "All habits done!" : text}</span></span><Drawing />
      </button>
      <span ref={ball} id="ball" hidden aria-hidden="true"><i /></span>
    </>
  );
}
