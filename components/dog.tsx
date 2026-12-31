"use client";
import { useEffect, useRef } from "react";
import { cfg } from "@/lib/logic";
import { words } from "@/lib/reminders";
import { useStore } from "@/lib/store";
import { calm } from "@/lib/ui";
import { openReminders } from "./reminders";

const FUR = "#e59a55", SHADE = "#c97b3c", CREAM = "#fff3e1", DARK = "#3b2a33";
const Head = () => (
  <g className="dhead">
    <path d="M53 13L52 1.5q6 1 9 7zM64 8.5L68.5 0q3 5 2 11z" fill={SHADE} /><path d="M54.8 11L54.3 4.5q3 1 4.7 4z" fill="#f6c2a4" />
    <path d="M50 17C50 8.5 56 5 62.5 5S74 9 74.5 15c3 .5 5.5 2.5 5.5 5.5 0 4-4 6-9 6.5-3 2-6 2.5-9 2.5C54.5 29.5 50 24.5 50 17z" fill={FUR} />
    <path d="M58 22c2-4 7-6 11.5-6 5 0 10.5 1 10.5 4.5 0 4-4 6-9 6.5-3 2-6 2.5-9 2.5-3.5 0-5.5-3-4-7.5z" fill={CREAM} />
    <ellipse cx="78" cy="18.2" rx="2.7" ry="2.1" fill={DARK} /><path d="M77.5 20.5q-.5 3-4.5 2.8" fill="none" stroke={DARK} strokeWidth="1.2" strokeLinecap="round" />
    <g className="deye"><circle cx="67" cy="14" r="1.9" fill={DARK} /><circle cx="67.7" cy="13.3" r=".6" fill="#fff" /></g><path className="dshut" d="M64.8 14.3q2.2 1.6 4.4 0" fill="none" stroke={DARK} strokeWidth="1.3" strokeLinecap="round" />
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

const SPEED = 42; // pixels a second
/** A small dog that walks along the bottom of the page and says when something is due. */
export default function Dog() {
  useStore();
  const { text, n } = words(), rests = !!cfg().dogRests, el = useRef<HTMLButtonElement>(null), had = useRef(n);

  useEffect(() => {
    const b = el.current!, main = document.querySelector("main")!, still = rests || calm();
    let x = 0, go: Animation | undefined, timer: ReturnType<typeof setTimeout> | undefined, held = false;
    const half = () => b.offsetWidth / 2 + 6;
    const room = () => { const r = main.getBoundingClientRect(), a = Math.max(0, r.left) + half(), z = Math.min(document.documentElement.clientWidth, r.right) - half(); return [a, Math.max(a, z)]; };
    const put = (v: number) => { x = v; b.style.transform = `translateX(${x}px) translateX(-50%)`; };
    const pose = (p: string) => { b.dataset.pose = p; };
    const next = (ms: number) => { clearTimeout(timer); timer = setTimeout(walk, ms); };
    const walk = () => {
      if (held || document.hidden) return next(1500);
      const [a, z] = room(), to = a + Math.random() * (z - a), far = Math.abs(to - x);
      if (far < 60) return next(1200);
      b.dataset.way = to < x ? "left" : "right"; pose("walk");
      go = b.animate([{ transform: `translateX(${x}px) translateX(-50%)` }, { transform: `translateX(${to}px) translateX(-50%)` }], { duration: (far / SPEED) * 1000 });
      go.onfinish = () => { put(to); go = undefined; pose(Math.random() < 0.6 ? "sit" : "stand"); next(3500 + Math.random() * 5500); };
    };
    const at = () => new DOMMatrix(getComputedStyle(b).transform).m41 + b.offsetWidth / 2;
    const settle = () => { if (go) { const v = at(); go.onfinish = null; go.cancel(); go = undefined; put(v); } const [a, z] = room(); put(still ? z : Math.max(a, Math.min(z, x))); };
    // it waits for you while you point at it, so it is never hard to click
    const hold = () => { held = true; if (go) { settle(); pose("stand"); } }, free = () => { held = false; next(1200); };
    const size = () => { settle(); if (!still) { pose("sit"); next(1500); } };
    const [a, z] = room(); put(still ? z : a + (z - a) * 0.7); pose(rests ? "nap" : "sit"); b.dataset.way = still ? "left" : "right";
    const seen = new ResizeObserver(size); seen.observe(main); seen.observe(b);
    if (!still) { next(2500); b.addEventListener("pointerenter", hold); b.addEventListener("pointerleave", free); b.addEventListener("focus", hold); b.addEventListener("blur", free); }
    return () => { clearTimeout(timer); go?.cancel(); seen.disconnect(); b.removeEventListener("pointerenter", hold); b.removeEventListener("pointerleave", free); b.removeEventListener("focus", hold); b.removeEventListener("blur", free); };
  }, [rests]);

  useEffect(() => { // a little jump when something new is due
    if (n > had.current && !calm()) el.current!.querySelector(".dogart")!.animate([{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }, { translate: "0 -8px" }, { translate: "0 0" }], { duration: 700, easing: "ease-out" });
    had.current = n;
  }, [n]);

  return (
    <button ref={el} type="button" id="dog" data-pose="sit" className={n ? "due" : undefined} aria-label={n ? `Open reminders. Due now: ${text}` : `Open reminders. ${text}`} onClick={(e) => { if (e.detail) e.currentTarget.blur(); openReminders(); }}>
      <span className="bub"><span>{text}</span></span><Drawing />
    </button>
  );
}
