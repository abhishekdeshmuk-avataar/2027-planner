"use client";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { shift } from "@/lib/dates";
import { answer, dogDo, glance, type Trick } from "@/lib/dog";
import { cfg } from "@/lib/logic";
import { about, evening, FOCUS, focus, giveGift, hasPlan, isBirthday, isNewYear, late, leftOf, morning, open, quiet, soon, stopFocus, thisWeek, urgency, wear, type Thing } from "@/lib/pet-mind";
import { PETS, petOf } from "@/lib/pets";
import { due, finish as tickOff, words } from "@/lib/reminders";
import { now, useStore } from "@/lib/store";
import { calm } from "@/lib/ui";
import { raining } from "@/lib/weather";
import { openPaper, openWeek } from "./papers";
import { PetArt } from "./pet-art";
import { THINGS } from "./pet-props";
import { openReminders } from "./reminders";

const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20.500C5.500 16 2.500 12.500 2.500 8.800A5 5 0 0 1 12 6.800a5 5 0 0 1 9.500 2c0 3.700-3 7.200-9.500 11.700z"/></svg>';
const SPEED = 42, RUN = 215, TROT = 120; // pixels a second
const MIN = 60_000, EVERY = { nudge: 4 * MIN, point: 3 * MIN, friend: 6 * MIN, gift: 2 * MIN }, STRETCH = 60 * MIN;
const sleep = (ms: number) => new Promise<void>((f) => setTimeout(f, ms));
/** Once per day or week on this device. */
const seen = (k: string, v: string) => { try { const was = localStorage.getItem(k); localStorage.setItem(k, v); return was; } catch { return v; } };
/** What it is doing for a while, rather than just once. */
const steady = () => (focus() ? "focus" : soon() ? "clock" : "");

/** A small animal (a dog, unless you chose another) that walks along the bottom of the window, from edge to edge, and says when something is due. Stroke it, or hold it on a phone, and it is pleased. Drag it and it dangles. */
export default function Dog() {
  useStore();
  const { text, n } = words(), rests = !!cfg().dogRests, pet = petOf(cfg().pet), name = (cfg().petName as string) || "", el = useRef<HTMLButtonElement>(null), ball = useRef<HTMLSpanElement>(null), pal = useRef<HTMLSpanElement>(null), post = useRef<HTMLSpanElement>(null), had = useRef(n), petted = useRef(false);
  const is = glance(), sees = JSON.stringify(is), was = useRef(is), met = useRef(false), kind = useRef(pet), hush = useRef<ReturnType<typeof setTimeout>>(undefined), end = focus(), near = soon();
  const [line, setLine] = useState({ s: "", low: false }), [offer, setOffer] = useState<"" | "paper" | "week">(""), [gift, setGift] = useState<Thing | "">(""), [rain, setRain] = useState(false), [, beat] = useState(""), [pick] = useState(() => Math.floor(Math.random() * 6));
  const friend = PETS.filter(([p]) => p !== pet)[pick % 6][0], w = wear(rain);
  kind.current = pet;
  /** `low` words give way to a reminder. */
  const speak = useRef((s: string, ms = 6000, low = false) => { setLine({ s, low }); clearTimeout(hush.current); hush.current = setTimeout(() => setLine({ s: "", low: false }), ms); }).current;

  useEffect(() => { // you did something: it does the same
    const what = answer(was.current, is);
    was.current = is;
    if (what === "party") speak("All habits done!");
    if (what) dogDo(what);
  }, [sees]);
  useEffect(() => () => clearTimeout(hush.current), []);

  useEffect(() => { // once a second: the rain, the focus timer, and how long you have been here
    let since = Date.now(), seenAt = since; // when you sat down, and when you were last here
    const t = setInterval(() => {
      setRain(raining());
      const e = focus();
      beat(e ? leftOf(e) : "");
      if (e && e <= Date.now()) { stopFocus(); if (Date.now() - e < 10 * MIN) { speak(`${FOCUS} minutes done. Take a break!`, 90_000, true); dogDo("party"); } since = Date.now(); }
      if (document.hidden) return;
      if (Date.now() - seenAt > 5 * MIN) since = Date.now();
      seenAt = Date.now();
      if (seenAt - since < STRETCH || focus() || had.current) return;
      since = seenAt; speak("An hour already. Stretch with me?", 12_000, true); dogDo("stretch");
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const b = el.current!, toy = ball.current!, mate = pal.current!, mail = post.current!, main = document.querySelector("main")!, still = rests || calm(), art = b.querySelector<SVGElement>(".dogart")!;
    let x = 0, turn = 0, go: Animation | undefined, timer: ReturnType<typeof setTimeout> | undefined, glad: ReturnType<typeof setTimeout> | undefined, held = false, playing = false, rubbed = 0, press: ReturnType<typeof setTimeout> | undefined, yawned = 0;
    const last = { nudge: Date.now() - MIN, point: Date.now(), friend: Date.now(), gift: Date.now() - MIN };
    /** True now and then, and never twice within its time. */
    const ready = (k: keyof typeof EVERY) => { if (Date.now() - last[k] < EVERY[k]) return false; last[k] = Date.now() + Math.random() * EVERY[k] * 0.6; return true; };
    const wide = () => document.documentElement.clientWidth, half = () => 39;
    const room = () => { const a = half(); return [a, Math.max(a, wide() - a)]; };
    /** Near an edge the words stay on the screen while the animal walks on under them. */
    const nudge = (v: number) => { const h = b.offsetWidth / 2 + 8; return Math.max(h - v, 0) - Math.max(v - (wide() - h), 0); };
    const place = (v: number) => ({ transform: `translateX(${v}px) translateX(-50%)`, "--nudge": `${nudge(v)}px` });
    const put = (v: number) => { x = v; const p = place(x); b.style.transform = p.transform; b.style.setProperty("--nudge", p["--nudge"]); };
    const pose = (p: string) => { b.dataset.pose = p; };
    const next = (ms: number) => { clearTimeout(timer); timer = setTimeout(walk, ms); };
    const at = () => new DOMMatrix(getComputedStyle(b).transform).m41 + b.offsetWidth / 2;
    const face = (dir: number) => { b.dataset.way = dir > 0 ? "right" : "left"; };
    /** Goes there. False if something else happened on the way. */
    const move = async (to: number, speed: number, how: string) => {
      const me = turn;
      if (Math.abs(to - x) < 2) return true;
      face(to - x); pose(how);
      const h = b.offsetWidth / 2 + 8, turns = [h, wide() - h].map((v) => (v - x) / (to - x)).filter((f) => f > 0 && f < 1).sort((p, q) => p - q);
      go = b.animate([0, ...turns, 1].map((offset) => ({ offset, ...place(x + (to - x) * offset) })), { duration: (Math.abs(to - x) / speed) * 1000 });
      try { await go.finished; } catch { return false; }
      if (me !== turn) return false;
      go = undefined; put(to);
      return true;
    };
    const settle = () => {
      turn++;
      if (go) { const v = at(); go.cancel(); go = undefined; put(v); }
      if (playing) { playing = false; toy.hidden = mate.hidden = true; delete b.dataset.ball; setGift(""); }
      for (const k of ["act", "step", "empty", "zz"]) delete b.dataset[k];
      b.style.translate = "";
      const [a, z] = room(); put(still && !b.dataset.put ? z : Math.max(a, Math.min(z, x)));
    };
    const walk = async () => {
      if (held || playing) return next(1500);
      const keep = steady();
      if (keep) { if (b.dataset.act !== keep) { settle(); face(x < wide() / 2 ? 1 : -1); pose("sit"); b.dataset.act = keep; } return next(2000); }
      if (["focus", "clock"].includes(b.dataset.act ?? "")) settle();
      if (document.hidden || still) return next(1500);
      if (b.dataset.zz) { if (late() && !had.current) return next(5000); delete b.dataset.zz; }
      const hushed = quiet();
      if (hushed) b.dataset.quiet = "1"; else delete b.dataset.quiet;
      if (had.current) { const u = hushed ? 0 : urgency(); if (u && Math.random() < 0.5) return void act(u > 1 ? "knock" : "wave"); }
      else {
        if (late() && Date.now() - yawned > 2 * MIN && Math.random() < 0.6) { yawned = Date.now(); const me = turn; b.dataset.act = "yawn"; pose("sit"); await sleep(1900); if (me !== turn) return; delete b.dataset.act; pose("nap"); b.dataset.zz = "1"; return next(25_000); }
        const left = open();
        if (left.length && evening() && ready("nudge")) { speak(`${left.length} left: ${left.slice(0, 3).map((h) => h.name).join(", ")}`, 9000, true); return void act("wave"); }
        if (left.length && ready("point") && (await point(left[0].id, left[0].name))) return;
        if (left.length < glance().all && ready("gift") && (await bring())) return;
        if (!hushed && ready("friend")) return void visit();
      }
      const [a, z] = room(), to = a + Math.random() * (z - a);
      if (Math.abs(to - x) < 60) return next(1200);
      if (!(await move(to, hushed ? SPEED * 0.6 : SPEED, "walk"))) return;
      if (!had.current && !hushed && Math.random() < 0.3) return void own();
      pose(Math.random() < 0.6 ? "sit" : "stand"); next(3500 + Math.random() * 5500);
    };

    const pleased = (ms = 2200) => { b.classList.add("pleased"); clearTimeout(glad); glad = setTimeout(() => b.classList.remove("pleased"), ms); };
    const hearts = (count: number) => {
      for (let i = 0; i < count; i++) {
        const h = document.createElement("i"); h.className = "heart"; h.innerHTML = HEART; art.after(h);
        const dx = (Math.random() - 0.5) * 74, still = calm();
        h.animate(still ? [{ opacity: 1 }, { opacity: 1 }, { opacity: 0 }] : [{ transform: "translate(-50%,0) scale(.4)", opacity: 0 }, { transform: `translate(calc(-50% + ${dx * 0.5}px),-26px) scale(1)`, opacity: 1, offset: 0.3 }, { transform: `translate(calc(-50% + ${dx}px),-70px) scale(.85)`, opacity: 0 }], { duration: still ? 1500 : 1300 + Math.random() * 500, delay: still ? 0 : i * 130, easing: "ease-out", fill: "both" }).onfinish = () => h.remove();
        if (still) break;
      }
    };
    const stroke = () => { if (playing) return; if (!still) { settle(); pose("sit"); next(3200); } pleased(); hearts(5); };
    const hop = (times: number, high: number, who: Element = art) => { if (!calm() && !b.dataset.quiet) who.animate(Array.from({ length: times * 2 + 1 }, (_, i) => ({ translate: `0 ${i % 2 ? -high : 0}px`, easing: i % 2 ? "ease-in" : "ease-out" })), { duration: times * 340 }); };
    const party = () => { if (!still) { settle(); pose("stand"); next(5000); hop(5, 20); } pleased(5000); hearts(7); };
    const fetchBall = async () => {
      if (playing || still) return;
      settle(); clearTimeout(timer); playing = true;
      const me = turn, [a, z] = room(), home = x, dir = x < (a + z) / 2 ? 1 : -1, to = dir > 0 ? Math.max(a, z - 24) : Math.min(z, a + 24), far = to - home;
      face(dir); pose("stand");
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
      face(dir); pose("stand"); await sleep(250);
      if (me !== turn) return;
      delete b.dataset.ball; toy.hidden = false; toy.style.transform = `translateX(${home + dir * 34}px)`;
      skin.animate([{ translate: "0 -22px" }, { translate: "0 0" }, { translate: "0 -7px" }, { translate: "0 0" }], { duration: 480, easing: "ease-in" });
      pose("sit"); pleased(3000); hearts(3); await sleep(2600);
      if (me !== turn) return;
      toy.hidden = true; playing = false; next(2500);
    };

    /** Starts something that takes a while. Gives back how to tell that it was interrupted. */
    const begin = (what: string, how: string) => {
      settle(); clearTimeout(timer); playing = true;
      const me = turn; face(x < wide() / 2 ? 1 : -1); // there is room in front of it
      if (what) b.dataset.act = what; pose(how);
      return () => me !== turn;
    };
    const finish = (count: number) => { delete b.dataset.act; delete b.dataset.step; playing = false; pose(rests ? "nap" : "sit"); if (count) { pleased(1800); hearts(count); } next(2600); };
    const TIMES: Record<string, [number, string]> = { drink: [2600, "stand"], lift: [3600, "sit"], breathe: [6000, "sit"], read: [4600, "sit"], write: [4200, "sit"], sleep: [4200, "nap"], coin: [2700, "sit"], spin: [1100, "stand"], biscuit: [2600, "stand"], stretch: [3300, "stand"], wave: [2600, "sit"], knock: [2000, "sit"], bow: [1600, "stand"], chart: [7000, "sit"] };
    const act = async (what: string) => {
      if (rests) { pleased(); return hearts(1); } // it only smiles in its sleep
      if (playing && b.dataset.act === what) return;
      const [ms, how] = TIMES[what], gone = begin(what, how);
      await sleep(ms);
      if (!gone()) finish(what === "biscuit" ? 3 : ["wave", "knock", "chart"].includes(what) ? 0 : 1);
    };
    /** Each animal has something it likes to do by itself. */
    const own = async () => {
      const pet = kind.current;
      if (still || playing || held) return;
      const gone = begin("own", pet === "panda" ? "sit" : pet === "pig" ? "nap" : "stand"), dir = b.dataset.way === "right" ? 1 : -1, [a, z] = room();
      if (pet === "cat") { // runs after a butterfly, jumps, and misses
        for (const far of [90, 70]) { if (!(await move(Math.max(a, Math.min(z, x + dir * far)), 150, "run"))) return; face(dir); pose("stand"); await sleep(450); if (gone()) return; }
        hop(1, 30); b.dataset.step = "2"; await sleep(1500);
      } else if (pet === "goat") { // butts the ball off the page
        const spot = x + dir * 130, out = dir > 0 ? wide() + 30 : -30, skin = toy.firstElementChild!;
        toy.hidden = false; toy.style.transform = `translateX(${spot}px)`; await sleep(900);
        if (gone() || !(await move(spot - dir * 42, RUN, "run"))) return;
        pose("stand"); b.dataset.step = "2"; const time = 500 + Math.abs(out - spot) * 1.1;
        toy.style.transform = `translateX(${out}px)`;
        toy.animate([{ transform: `translateX(${spot}px)` }, { transform: `translateX(${out}px)` }], { duration: time });
        skin.animate([0, -54, 0, -30, 0, -12, 0].map((y, i) => ({ offset: i / 6, translate: `0 ${y}px`, rotate: `${dir * i * 150}deg`, easing: i % 2 ? "ease-in" : "ease-out" })), { duration: time });
        await sleep(time + 100); if (gone()) return;
        toy.hidden = true;
      } else {
        await sleep(pet === "dog" ? 2100 : 3200); if (gone()) return;
        if (pet === "rabbit" || pet === "cow") { b.dataset.step = "2"; await sleep(2200); }
      }
      if (!gone()) finish(1);
    };
    /** Goes out of sight and comes back with your reminder. */
    const letter = async (away: boolean) => {
      if (still || playing || held) return;
      settle(); clearTimeout(timer);
      const me = turn, right = x > wide() / 2, edge = right ? wide() + 50 : -50, stop = Math.min(260, wide() * 0.4);
      if (away) { b.dataset.empty = "1"; pose("stand"); await sleep(750); if (me !== turn || !(await move(edge, RUN, "run"))) return; await sleep(350); if (me !== turn) return; delete b.dataset.empty; } else put(edge);
      if (!(await move(right ? wide() - stop : stop, TROT, "walk"))) return;
      pose("sit"); hop(2, 10); next(9000);
    };
    /** You were away for a day or more. */
    const greet = async () => {
      if (still) { pleased(4000); return hearts(1); }
      settle(); clearTimeout(timer); put(-50);
      if (!(await move(wide() * 0.4, RUN, "run"))) return;
      pose("stand"); hop(4, 16); pleased(4000); hearts(7); next(4500);
    };
    /** Walks to the next habit on the page and points at it. False when that habit is not in view. */
    const point = async (id: string, name: string) => {
      const card = document.querySelector<HTMLElement>(`.hc[data-id="${CSS.escape(id)}"]`), r = card?.getBoundingClientRect();
      if (!card || !r || r.bottom < 120 || r.top > innerHeight - 220) return false;
      const gone = begin("", "stand"), [a, z] = room(), to = Math.max(a, Math.min(z, r.left + r.width / 2));
      if (!(await move(to, TROT, "walk"))) return true;
      b.dataset.act = "point"; pose("sit"); speak(`Next: ${name}`, 4500, true); card.classList.add("hint");
      await sleep(4200); card.classList.remove("hint");
      if (!gone()) finish(0);
      return true;
    };
    /** Comes back with something it found. You keep it. */
    const bring = async () => {
      const g = still || playing || held ? null : giveGift();
      if (!g) return false;
      const gone = begin("", "stand"), right = x > wide() / 2;
      if (!(await move(right ? wide() + 50 : -50, RUN, "run"))) return true;
      setGift(g); await sleep(500);
      if (gone() || !(await move(right ? wide() - wide() * 0.35 : wide() * 0.35, TROT, "walk"))) return true;
      pose("sit"); speak(`I found you ${/^[aeiou]/.test(g) ? "an" : "a"} ${g}`, 7000, true); await sleep(5200);
      if (!gone()) { setGift(""); finish(3); }
      return true;
    };
    /** Another animal walks in, they play, and it leaves. */
    const visit = async () => {
      if (still || playing || held) return;
      const gone = begin("", "sit"), dir = b.dataset.way === "right" ? 1 : -1, out = dir > 0 ? wide() + 60 : -60, by = x + dir * 100;
      const go2 = async (from: number, to: number) => { mate.dataset.way = to < from ? "left" : "right"; mate.dataset.pose = "walk"; mate.style.transform = `translateX(${to}px) translateX(-50%)`; await mate.animate([from, to].map((v) => ({ transform: `translateX(${v}px) translateX(-50%)` })), { duration: (Math.abs(to - from) / 95) * 1000 }).finished.catch(() => {}); };
      mate.hidden = false; await go2(out, by); if (gone()) return;
      mate.dataset.pose = "stand"; mate.dataset.way = dir > 0 ? "left" : "right"; pose("stand");
      for (let i = 0; i < 3; i++) { hop(1, 16); await sleep(330); if (gone()) return; hop(1, 16, mate); await sleep(430); if (gone()) return; }
      hearts(4); pleased(2400); mate.dataset.pose = "sit"; pose("sit"); await sleep(2200); if (gone()) return;
      await go2(by, out); mate.hidden = true;
      if (!gone()) finish(0);
    };

    /* ---- your hand: pointing, stroking, picking it up, and taking the letter */
    const hold = () => { if (playing) return; held = true; if (go || b.dataset.empty) { settle(); pose("stand"); } }, free = () => { held = false; rubbed = 0; if (!playing) next(1200); };
    const rub = (e: PointerEvent) => { if (e.pointerType !== "mouse" || grip || !(e.target as Element).closest(".dogart")) return; rubbed += Math.abs(e.movementX); if (rubbed > 130) { rubbed = -160; stroke(); } };
    let grip: { x: number; y: number; id: number; what: "pet" | "letter"; on: boolean; lift: number; swing: number } | null = null;
    const ground = () => innerHeight - parseFloat(getComputedStyle(b).bottom || "0");
    const down = (e: PointerEvent) => {
      petted.current = false;
      if (e.button || !(e.target as Element).closest(".dogart")) return;
      const r = [...b.querySelectorAll(".dhold")].map((q) => q.getBoundingClientRect()).find((q) => q.width), near = e.pointerType === "mouse" ? 7 : 16;
      grip = { x: e.clientX, y: e.clientY, id: e.pointerId, what: had.current && r && e.clientX > r.left - near && e.clientX < r.right + near && e.clientY > r.top - near && e.clientY < r.bottom + near ? "letter" : "pet", on: false, lift: 0, swing: 0 };
      if (e.pointerType !== "mouse") press = setTimeout(() => { petted.current = true; grip = null; stroke(); }, 450);
    };
    const drag = (e: PointerEvent) => {
      if (!grip || e.pointerId !== grip.id) return;
      if (!grip.on) {
        if (Math.hypot(e.clientX - grip.x, e.clientY - grip.y) < 9) return;
        clearTimeout(press); grip.on = true; petted.current = true;
        if (grip.what === "letter") { settle(); clearTimeout(timer); pose("stand"); b.dataset.empty = "1"; mail.hidden = false; }
        else { begin("", "held"); b.dataset.put = "1"; }
      }
      if (grip.what === "letter") { mail.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; return; }
      const [a, z] = room();
      put(Math.max(a, Math.min(z, e.clientX))); grip.lift = Math.max(0, ground() - e.clientY - 20); b.style.translate = `0 ${-grip.lift}px`;
      grip.swing = grip.swing * 0.8 + Math.max(-28, Math.min(28, e.movementX * 3)) * 0.2; b.style.setProperty("--swing", `${calm() ? 0 : grip.swing}deg`);
    };
    const drop = (e: PointerEvent) => {
      clearTimeout(press);
      const g = grip; grip = null;
      if (!g?.on || e.pointerId !== g.id) return;
      setTimeout(() => { petted.current = false; }, 0); // the click that follows a drag is not a click
      if (g.what === "letter") {
        mail.hidden = true; delete b.dataset.empty;
        const r = due()[0];
        if (e.type === "pointerup" && r && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 55) { tickOff(r); void act("bow"); } else { pose(rests ? "nap" : "sit"); next(2500); }
        return;
      }
      b.style.translate = ""; b.style.removeProperty("--swing"); pose("stand");
      if (g.lift > 2 && !calm()) { const t = Math.min(900, 120 + Math.sqrt(g.lift) * 26); b.animate([{ translate: `0 ${-g.lift}px`, easing: "ease-in" }, { translate: "0 0", offset: 0.66, easing: "ease-out" }, { translate: `0 ${-Math.min(26, g.lift * 0.14)}px`, offset: 0.83, easing: "ease-in" }, { translate: "0 0" }], { duration: t * 1.5 }); }
      const me = turn; setTimeout(() => { if (me === turn) finish(g.lift > 60 ? 1 : 0); }, 1100);
    };
    const menu = (e: Event) => { if (petted.current) e.preventDefault(); };
    let frame = 0;
    const look = (e: PointerEvent) => { // its eyes follow you
      if (e.pointerType !== "mouse" || frame || still) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = art.getBoundingClientRect(), dir = b.dataset.way === "left" ? -1 : 1, dx = e.clientX - (r.left + r.width / 2 + dir * 18), dy = e.clientY - r.top - 12, d = Math.hypot(dx, dy) || 1, ahead = dx * dir;
        if (b.dataset.pose === "sit" && !b.dataset.act && ahead < -90 && !playing) return face(-dir);
        b.classList.add("looks"); b.style.setProperty("--ex", `${(ahead / d) * 1.3}px`); b.style.setProperty("--ey", `${(dy / d) * 1.2}px`); b.style.setProperty("--nod", `${b.dataset.act ? 0 : Math.max(-11, Math.min(9, (dy / d) * 11 * (ahead > 0 ? 1 : 0.4)))}deg`);
      });
    };
    let size0 = ""; const size = () => { const s = `${main.clientWidth} ${innerWidth}`; if (s === size0) return; size0 = s; if (grip?.on) return; settle(); if (!still) { pose("sit"); next(1500); } };
    const told = (e: Event) => {
      const what = (e as CustomEvent<Trick | "letter">).detail;
      if (grip?.on) return;
      if (what === "biscuit") speak("Yum! Back in 10 minutes", 6000, true);
      if (what === "pet") stroke(); else if (what === "ball") void fetchBall(); else if (what === "party") party(); else if (what === "own") void own(); else if (what === "friend") void visit(); else if (what === "gift") void bring(); else if (what === "point") { const h = open()[0]; if (h && !still) void point(h.id, h.name); } else if (what === "letter") void letter(true); else void act(what);
    };
    const [a, z] = room(); put(still ? z : a + (z - a) * 0.7); pose(rests ? "nap" : "sit"); face(still ? -1 : 1);
    const talk = new ResizeObserver(() => { if (!go) put(x); }); talk.observe(b); // new words, a new width
    const views = new ResizeObserver(size); views.observe(main); views.observe(document.documentElement);
    const on: [string, (e: any) => void][] = [["pointermove", rub], ["pointerdown", down], ["contextmenu", menu], ...(still ? [] : [["pointerenter", hold], ["pointerleave", free], ["focus", hold], ["blur", free]] as [string, () => void][])], all: [string, (e: any) => void][] = [["pointermove", drag], ["pointermove", look], ["pointerup", drop], ["pointercancel", drop], ["dog", told]];
    on.forEach(([k, f]) => b.addEventListener(k, f)); all.forEach(([k, f]) => addEventListener(k, f));
    next(2500);
    if (!met.current) {
      met.current = true;
      const before = seen("planner-seen", now), fresh = before !== now;
      if (had.current) void letter(false);
      else if (fresh && (isBirthday() || isNewYear())) { speak(isBirthday() ? "Happy birthday!" : "Happy New Year!", 9000); void greet(); }
      else if (morning() && hasPlan() && seen("planner-paper", now) !== now) { setOffer("paper"); void letter(false); }
      else if (new Date().getDay() === 0 && new Date().getHours() >= 16 && glance().all && seen("planner-week", thisWeek()) !== thisWeek()) { setOffer("week"); void act("chart"); }
      else if (before && before < shift(now, -1)) { speak("Welcome back!"); void greet(); }
    }
    return () => { turn++; clearTimeout(timer); clearTimeout(press); clearTimeout(glad); cancelAnimationFrame(frame); go?.cancel(); toy.hidden = mate.hidden = mail.hidden = true; for (const k of ["ball", "act", "step", "empty", "zz", "put"]) delete b.dataset[k]; b.style.translate = ""; views.disconnect(); talk.disconnect(); on.forEach(([k, f]) => b.removeEventListener(k, f)); all.forEach(([k, f]) => removeEventListener(k, f)); };
  }, [rests]);

  useEffect(() => { // a little jump when something new is due, and off it goes to get it
    if (n > had.current && !calm()) el.current!.querySelector(".dogart")!.animate([{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }, { translate: "0 -8px" }, { translate: "0 0" }], { duration: 700, easing: "ease-out" });
    const more = n > had.current; had.current = n;
    if (more) dispatchEvent(new CustomEvent("dog", { detail: "letter" }));
  }, [n]);
  useEffect(() => { if (!offer) return; const t = setTimeout(() => setOffer(""), 3 * MIN); return () => clearTimeout(t); }, [offer]);

  const call = line.s && !(n && line.low), asks = !call && !n && offer, tall = w.umbrella ? "2" : w.crown || w.hat ? "1" : undefined;
  const says = call ? line.s : n ? text : asks ? (offer === "paper" ? "Your day, in one page" : "Want to see your week?") : end ? leftOf(end) : near ? (near.left > 0 ? `In ${near.left} min: ${near.r.text}` : near.r.text) : text;
  const hold: Thing | undefined = n ? (n === 1 ? about(due()[0].text) : "letter") : gift || (asks === "paper" ? "paper" : undefined);
  const click = (e: MouseEvent<HTMLButtonElement>) => {
    if (e.detail) e.currentTarget.blur();
    if (petted.current) return void (petted.current = false); // that was a stroke or a drag, not a tap
    if (asks) { setOffer(""); return asks === "paper" ? openPaper() : openWeek(); }
    openReminders();
  };
  return (
    <>
      <button ref={el} type="button" id="dog" data-pose="sit" data-pet={pet} data-tall={tall} data-wear={Object.entries(w).filter(([, v]) => v).map(([k]) => k).join(" ") || undefined} className={n && !call ? "due" : undefined} aria-label={asks ? says : n ? `Open reminders. Due now: ${text}` : `Open reminders. ${says}`} onClick={click}>
        <span className={`bub${call ? " say" : ""}`}>{name && <span className="who">{name}</span>}<span>{says}</span></span><PetArt pet={pet} hold={hold} count={n || 1} w={w} />
      </button>
      <span ref={ball} id="ball" hidden aria-hidden="true"><i /></span>
      <span ref={pal} id="pal" data-pose="walk" data-pet={friend} hidden aria-hidden="true"><PetArt pet={friend} w={{ hat: w.hat, scarf: w.scarf }} /></span>
      <span ref={post} id="letter" hidden aria-hidden="true"><svg viewBox="-4 -6 22 22">{hold && THINGS[hold]}</svg></span>
    </>
  );
}
