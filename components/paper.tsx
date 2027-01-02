"use client";
import { useEffect, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { cfg } from "@/lib/logic";
import { scratch } from "@/lib/scratch";
import { calm } from "@/lib/ui";
import { AutoText } from "./auto";
import Pencil from "./pencil";

const LINE = 34, LEAST = 9, SPARE = 2; // one ruled line in px (the same as in the stylesheet), lines on a fresh page, empty lines kept under the writing
type Box = HTMLTextAreaElement | HTMLInputElement;
const many = (el: Box) => el.tagName === "TEXTAREA";

/** The browser does not say where the writing is inside a field, so the same text is laid out in a copy. `part` is what stands from i to j. */
function lay(el: Box, text: string, i: number, j = i) {
  const c = getComputedStyle(el), copy = document.createElement("div"), part = document.createElement("span"), wrap = many(el);
  copy.setAttribute("aria-hidden", "true");
  for (const p of ["font", "letter-spacing", "line-height", "padding", "tab-size", "text-indent"]) copy.style.setProperty(p, c.getPropertyValue(p));
  Object.assign(copy.style, { position: "absolute", visibility: "hidden", left: "0", top: "0", boxSizing: "border-box", pointerEvents: "none", width: wrap ? `${el.clientWidth}px` : "max-content", whiteSpace: wrap ? "pre-wrap" : "pre", overflowWrap: "break-word" });
  part.textContent = text.slice(i, j);
  copy.append(text.slice(0, i), part, `${text.slice(j)}\u200b`);
  el.parentElement!.append(copy);
  return { copy, part };
}
function measure(el: Box, at: number) {
  const { copy, part } = lay(el, el.value, at), spot = { x: part.offsetLeft - el.scrollLeft, y: part.offsetTop, tall: copy.offsetHeight };
  copy.remove();
  return spot;
}

/** Lined paper: it grows as you write, and you can start on any line. */
export function Lines({ value, onSave, ...rest }: { id: string; value: string; placeholder: string; onSave: (v: string) => void }) {
  const box = useRef<HTMLTextAreaElement | null>(null);
  const fit = () => {
    const el = box.current ??= document.getElementById(rest.id) as HTMLTextAreaElement;
    if (el.clientWidth) el.style.height = `${Math.max(LEAST, Math.ceil(measure(el, 0).tall / LINE) + SPARE) * LINE}px`;
  };
  useLayoutEffect(fit); // also when the day, or another device, changes the text
  useEffect(() => {
    const el = box.current!, ro = new ResizeObserver(fit);
    ro.observe(el.parentElement!); el.addEventListener("input", fit); void document.fonts.ready.then(() => el.isConnected && fit());
    return () => (ro.disconnect(), el.removeEventListener("input", fit));
  }, []);
  const start = (e: MouseEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget, end = el.value.length;
    if (el.selectionStart !== end || el.selectionEnd !== end) return; // a click on the writing, or a selection
    const line = Math.floor((e.clientY - el.getBoundingClientRect().top) / LINE), last = Math.floor(measure(el, end).y / LINE), more = "\n".repeat(Math.max(0, line - last));
    if (!more) return;
    if (!document.execCommand("insertText", false, more)) el.setRangeText(more, end, end, "end"), el.dispatchEvent(new Event("input", { bubbles: true }));
  };
  // Lines left empty at the end are not part of the entry
  return <AutoText {...rest} className="lined" maxLength={20000} value={value} onClick={start} onSave={(v) => onSave(v.trimEnd())} />;
}

/** What changed between two texts: taken out of the old one, and put into the new one, both from `i`. */
function change(a: string, b: string) {
  let i = 0, z = 0;
  const n = Math.min(a.length, b.length);
  while (i < n && a[i] === b[i]) i++;
  while (z < n - i && a[a.length - 1 - z] === b[b.length - 1 - z]) z++;
  return { i, gone: a.length - z, come: b.length - z };
}

/** A sheet of paper with a pencil that writes wherever you type on it. It only draws: clicks go through it. */
export function Sheet({ children }: { children: ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null), pen = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sheet.current!, h = pen.current!, arm = h.firstElementChild as HTMLElement;
    let at: Box | null = null, was = "", last = -1, pause: ReturnType<typeof setTimeout> | undefined, turnBack: ReturnType<typeof setTimeout> | undefined, frame = 0;
    const put = (x: number, y: number) => {
      if (last >= 0 && Math.abs(y - last) > 20 && !calm()) arm.animate([{ translate: "0 0" }, { translate: "5px -16px" }, { translate: "0 0" }], { duration: 300, easing: "cubic-bezier(.77,0,.175,1)" });
      last = y; h.style.translate = `${x}px ${y}px`;
    };
    const follow = () => {
      const page = el.getBoundingClientRect();
      if (!page.width) return;
      if (!at) { // waiting near the foot of the page
        const t = el.querySelector("textarea")!, r = t.getBoundingClientRect();
        h.dataset.at = "rest"; return put(r.width * 0.64, r.bottom - page.top - LINE * 3.3);
      }
      const r = at.getBoundingClientRect(), i = at.selectionEnd ?? at.value.length, m = measure(at, i);
      const x = r.left - page.left + Math.min(m.x, r.width - 8), y = r.top - page.top + (many(at) ? m.y + 24 : r.height / 2 + 8);
      h.dataset.at = at.value.slice(i).split("\n").slice(0, 5).join("").trim() ? "away" : "page"; // never in front of words: it is four lines tall
      put(x + 2, y);
    };
    const soon = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(follow); };

    /** The new letters are covered with paper, and uncovered from left to right as the point passes. */
    const appear = (t: Box, i: number, j: number) => {
      const { copy, part } = lay(t, t.value, i, j), o = copy.getBoundingClientRect(), page = el.getBoundingClientRect(), r = t.getBoundingClientRect(), rows = [...part.getClientRects()].filter((q) => q.width > 0);
      let wait = 0;
      copy.remove();
      for (const q of rows) {
        const e = document.createElement("i"), x = q.left - o.left - t.scrollLeft, y = many(t) ? Math.floor((q.top - o.top + q.height / 2) / LINE) * LINE : 4, time = Math.max(110, Math.min(700, q.width * 9));
        if (x > r.width - 10) continue;
        e.className = "wet"; Object.assign(e.style, { left: `${r.left - page.left + x - 1}px`, top: `${r.top - page.top + y}px`, width: `${q.width + 5}px`, height: `${many(t) ? LINE - 1 : r.height - 8}px` });
        el.append(e);
        e.animate([{ clipPath: "polygon(0 0,100% 0,100% 100%,0 100%)" }, { clipPath: "polygon(70% 0,100% 0,100% 100%,38% 100%)", offset: 0.55 }, { clipPath: "polygon(120% 0,120% 0,100% 100%,100% 100%)" }], { duration: time, delay: wait, fill: "backwards" }).onfinish = () => e.remove();
        wait += time;
      }
    };
    /** The old letters stay a moment, and go as the eraser rubs over them. */
    const rub = (t: Box, text: string, i: number, j: number) => {
      const { copy, part } = lay(t, text, i, j), page = el.getBoundingClientRect(), r = t.getBoundingClientRect(), spot = part.getClientRects(), o = copy.getBoundingClientRect(), end = spot[spot.length - 1];
      copy.className = "wet ghost"; part.style.visibility = "visible"; part.style.color = getComputedStyle(t).color;
      Object.assign(copy.style, { left: `${r.left - page.left - t.scrollLeft}px`, top: `${r.top - page.top}px` });
      el.append(copy);
      copy.animate([{ opacity: 0.9 }, { opacity: 0.5, offset: 0.35 }, { opacity: 0.3, filter: "blur(.6px)", offset: 0.6 }, { opacity: 0, filter: "blur(1.5px)" }], { duration: 380 }).onfinish = () => copy.remove();
      if (!end) return;
      for (let n = 0; n < 3; n++) { // crumbs
        const c = document.createElement("i"), dx = Math.random() * 22 - 8;
        c.className = "wet crumb"; Object.assign(c.style, { left: `${r.left - page.left + end.left - o.left - t.scrollLeft + Math.random() * 8}px`, top: `${r.top - page.top + end.top - o.top + 21}px` }); el.append(c);
        c.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx}px,${6 + Math.random() * 8}px) rotate(${dx * 12}deg)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx * 1.2}px,${8 + Math.random() * 8}px) rotate(${dx * 12}deg)`, opacity: 0 }], { duration: 900, easing: "cubic-bezier(.23,1,.32,1)" }).onfinish = () => c.remove();
      }
    };
    const wrote = (e: Event) => {
      const t = e.target as Box, old = was, d = change(old, t.value), added = t.value.slice(d.i, d.come), lost = old.slice(d.i, d.gone);
      was = t.value; soon();
      if (!added.trim() && !lost.trim()) return; // only space: nothing to draw
      const erase = !added.trim();
      if (cfg().scratch) scratch(erase);
      h.classList.add("writing"); clearTimeout(pause); pause = setTimeout(() => h.classList.remove("writing"), 700);
      clearTimeout(turnBack); h.classList.toggle("rubbing", erase); if (erase) turnBack = setTimeout(() => h.classList.remove("rubbing"), 650);
      if (calm()) return;
      const clear = !t.value.slice(d.come).split("\n")[0].trim(); // the words behind it have already moved up
      if (erase) { if (clear && lost.length < 2000) rub(t, old, d.i, d.gone); } else if (added.length <= 90) appear(t, d.i, d.come);
      if (erase) { arm.getAnimations().forEach((a) => a.cancel()); arm.animate([{ translate: "0 0" }, { translate: "9px -1px" }, { translate: "-4px 1px" }, { translate: "8px 0" }, { translate: "-2px 0" }, { translate: "0 0" }], { duration: 360 }); }
      else if (!arm.getAnimations().length) arm.animate([{ translate: "0 0", rotate: "0deg" }, { translate: "-1px -7px", rotate: "-3deg" }, { translate: "2px 1px", rotate: "1.5deg" }, { translate: "4px -6px", rotate: "-2.5deg" }, { translate: "1px 2px", rotate: "1deg" }, { translate: "0 0", rotate: "0deg" }], { duration: 230 });
    };
    const into = (e: FocusEvent) => { const t = e.target as HTMLElement; at = t.matches("textarea,input") ? (t as Box) : null; was = at?.value ?? ""; soon(); }, out = () => { at = null; soon(); }, moved = () => at && soon();
    const ro = new ResizeObserver(soon); ro.observe(el);
    const list: [EventTarget, string, (e: any) => void][] = [[el, "focusin", into], [el, "focusout", out], [el, "input", wrote], [el, "click", moved], [el, "keyup", moved], [document, "selectionchange", moved]];
    list.forEach(([t, k, f]) => t.addEventListener(k, f));
    follow(); requestAnimationFrame(() => h.classList.add("ready")); // in place first, then it may glide
    return () => { ro.disconnect(); clearTimeout(pause); clearTimeout(turnBack); cancelAnimationFrame(frame); list.forEach(([t, k, f]) => t.removeEventListener(k, f)); };
  }, []);
  return <div className="jot" ref={sheet}>{children}<div className="scribe" ref={pen} aria-hidden="true"><div><Pencil /></div></div></div>;
}
