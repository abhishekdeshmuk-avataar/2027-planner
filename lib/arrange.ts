"use client";
import { useEffect, type RefObject } from "react";
import { calm } from "./ui";

/** Takes `id` out of the list and puts it back at place `to`. */
export const moved = (ids: string[], id: string, to: number) => { const l = ids.filter((x) => x !== id); l.splice(Math.max(0, Math.min(l.length, to)), 0, id); return l; };

const HOLD = 320; // how long a finger rests on a card before it lifts
/** Cards with `data-id` inside `box` can be dragged to a new place: at once with a mouse, after a short hold with a finger, so scrolling still works. */
export function useArrange(box: RefObject<HTMLElement | null>, drop: (ids: string[]) => void) {
  useEffect(() => {
    const el = box.current!, all = () => [...el.querySelectorAll<HTMLElement>("[data-id]")];
    type Slot = { x: number; y: number; w: number; h: number };
    let card: HTMLElement | null = null, pid = -1, touch = false, on = false, cards: HTMLElement[] = [], slots: Slot[] = [], from = 0, to = 0, sx = 0, sy = 0, cx = 0, cy = 0, hold: ReturnType<typeof setTimeout> | undefined, raf = 0, quiet = false;
    const ids = () => cards.map((c) => c.dataset.id!);
    const place = () => {
      const x = cx + scrollX - sx, y = cy + scrollY - sy, s = slots[from], mx = s.x + s.w / 2 + x, my = s.y + s.h / 2 + y;
      card!.style.translate = `${x}px ${y}px`;
      let best = to, near = Infinity;
      slots.forEach((q, i) => { const d = Math.hypot(q.x + q.w / 2 - mx, q.y + q.h / 2 - my); if (d < near) near = d, best = i; });
      if (best === to) return;
      to = best;
      const order = moved(ids(), card!.dataset.id!, to);
      cards.forEach((c, i) => { if (c === card) return; const q = slots[order.indexOf(c.dataset.id!)], o = slots[i]; c.style.translate = `${q.x - o.x}px ${q.y - o.y}px`; });
    };
    const edge = () => { // the page follows when you reach the top or the bottom
      const foot = innerWidth <= 820 ? 130 : 60, v = cy < 70 ? cy - 70 : cy > innerHeight - foot ? cy - innerHeight + foot : 0;
      if (v) { scrollBy({ top: v * 0.18, behavior: "instant" }); place(); }
      raf = requestAnimationFrame(edge);
    };
    const lift = () => {
      cards = all(); from = to = cards.indexOf(card!);
      if (from < 0 || cards.length < 2) return void (card = null);
      slots = cards.map((c) => { const r = c.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; });
      on = true; el.classList.add("moving"); card!.classList.add("held");
      try { el.setPointerCapture(pid); } catch {}
      if (touch) navigator.vibrate?.(12);
      raf = requestAnimationFrame(edge);
    };
    const end = (keep: boolean) => {
      clearTimeout(hold); cancelAnimationFrame(raf);
      const c = card; card = null;
      if (!c || !on) return;
      on = false; quiet = true; setTimeout(() => { quiet = false; }, 80); // the click that ends a drag is not a tap on the habit
      if (!keep || !c.isConnected) to = from;
      const order = moved(ids(), c.dataset.id!, to), s = slots[to], o = slots[from], list = cards;
      el.classList.remove("moving"); c.classList.remove("held");
      const was = c.style.translate; list.forEach((q) => { q.style.translate = ""; });
      if (to !== from) drop(order); // drawn in the new order before the next frame
      if (!calm()) requestAnimationFrame(() => { const [x = 0, y = 0] = was.split(" ").map(parseFloat); c.animate([{ translate: `${x + o.x - s.x}px ${y + o.y - s.y}px`, zIndex: 3 }, { translate: "0px 0px", zIndex: 3 }], { duration: 220, easing: "cubic-bezier(.23,1,.32,1)" }); });
    };
    const down = (e: PointerEvent) => {
      const c = (e.target as Element).closest<HTMLElement>("[data-id]");
      if (e.button || !e.isPrimary || !c || on || (e.target as Element).closest(".ico")) return;
      card = c; pid = e.pointerId; touch = e.pointerType !== "mouse"; cx = e.clientX; cy = e.clientY; sx = cx + scrollX; sy = cy + scrollY;
      clearTimeout(hold); if (touch) hold = setTimeout(() => card && lift(), HOLD);
    };
    const move = (e: PointerEvent) => {
      if (!card || e.pointerId !== pid) return;
      cx = e.clientX; cy = e.clientY;
      if (!on) { if (Math.hypot(cx + scrollX - sx, cy + scrollY - sy) < 7) return; if (touch) { clearTimeout(hold); card = null; return; } lift(); }
      if (on) place();
    };
    const up = (e: PointerEvent) => { if (e.pointerId === pid) end(true); }, stop = (e: PointerEvent) => { if (e.pointerId === pid) end(false); };
    const still = (e: TouchEvent) => { if (on && e.cancelable) e.preventDefault(); }, menu = (e: Event) => { if (touch && card) e.preventDefault(); };
    const click = (e: MouseEvent) => { if (quiet) { e.preventDefault(); e.stopPropagation(); } }, key = (e: KeyboardEvent) => { if (on && e.key === "Escape") end(false); }, no = (e: Event) => e.preventDefault();
    const list: [EventTarget, string, (e: any) => void, AddEventListenerOptions?][] = [[el, "pointerdown", down], [window, "pointermove", move], [window, "pointerup", up], [window, "pointercancel", stop], [el, "touchmove", still, { passive: false }], [el, "contextmenu", menu], [el, "click", click, { capture: true }], [el, "dragstart", no], [window, "keydown", key]];
    list.forEach(([t, k, f, o]) => t.addEventListener(k, f, o));
    return () => { end(false); list.forEach(([t, k, f, o]) => t.removeEventListener(k, f, o)); };
  }, []);
}
