"use client";
import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { calm } from "@/lib/ui";
import { AutoText } from "./auto";
import Pencil from "./pencil";

const LINE = 34, LEAST = 9, SPARE = 2; // one ruled line in px (the same as in the stylesheet), lines on a fresh page, empty lines kept under the writing
type Box = HTMLTextAreaElement | HTMLInputElement;

/** Where the writing is inside a field: the browser does not say, so the same text is laid out in a hidden copy. */
function measure(el: Box, at: number) {
  const c = getComputedStyle(el), copy = document.createElement("div"), mark = document.createElement("span"), wrap = el.tagName === "TEXTAREA";
  copy.setAttribute("aria-hidden", "true");
  for (const p of ["font", "letter-spacing", "line-height", "padding", "tab-size", "text-indent"]) copy.style.setProperty(p, c.getPropertyValue(p));
  Object.assign(copy.style, { position: "absolute", visibility: "hidden", left: "0", top: "0", boxSizing: "border-box", width: wrap ? `${el.clientWidth}px` : "max-content", whiteSpace: wrap ? "pre-wrap" : "pre", overflowWrap: "break-word" });
  mark.textContent = "\u200b";
  copy.append(el.value.slice(0, at), mark, `${el.value.slice(at)}\u200b`);
  el.parentElement!.append(copy);
  const spot = { x: mark.offsetLeft - el.scrollLeft, y: mark.offsetTop, tall: copy.offsetHeight };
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
  useEffect(fit); // also when the day, or another device, changes the text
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

/** A sheet of paper with a pencil that writes wherever you type on it. It only draws: clicks go through it. */
export function Sheet({ children }: { children: ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null), pen = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sheet.current!, h = pen.current!, arm = h.firstElementChild as HTMLElement;
    let at: Box | null = null, last = -1, pause: ReturnType<typeof setTimeout> | undefined, frame = 0;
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
      const r = at.getBoundingClientRect(), i = at.selectionEnd ?? at.value.length, m = measure(at, i), wrap = at.tagName === "TEXTAREA";
      const x = r.left - page.left + Math.min(m.x, r.width - 8), y = r.top - page.top + (wrap ? m.y + 24 : r.height / 2 + 8);
      h.dataset.at = at.value.slice(i).trim() ? "away" : "page"; // never in front of words you are changing
      put(x + 2, y);
    };
    const soon = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(follow); };
    const wrote = () => {
      soon(); h.classList.add("writing"); clearTimeout(pause); pause = setTimeout(() => h.classList.remove("writing"), 700);
      if (!calm() && !arm.getAnimations().length) arm.animate([{ translate: "0 0", rotate: "0deg" }, { translate: "-1px -7px", rotate: "-3deg" }, { translate: "2px 1px", rotate: "1.5deg" }, { translate: "4px -6px", rotate: "-2.5deg" }, { translate: "1px 2px", rotate: "1deg" }, { translate: "0 0", rotate: "0deg" }], { duration: 230 });
    };
    const into = (e: FocusEvent) => { const t = e.target as HTMLElement; at = t.matches("textarea,input") ? (t as Box) : null; soon(); }, out = () => { at = null; soon(); }, moved = () => at && soon();
    const ro = new ResizeObserver(soon); ro.observe(el);
    const list: [EventTarget, string, (e: any) => void][] = [[el, "focusin", into], [el, "focusout", out], [el, "input", wrote], [el, "click", moved], [el, "keyup", moved], [document, "selectionchange", moved]];
    list.forEach(([t, k, f]) => t.addEventListener(k, f));
    follow(); requestAnimationFrame(() => h.classList.add("ready")); // in place first, then it may glide
    return () => { ro.disconnect(); clearTimeout(pause); cancelAnimationFrame(frame); list.forEach(([t, k, f]) => t.removeEventListener(k, f)); };
  }, []);
  return <div className="jot" ref={sheet}>{children}<div className="scribe" ref={pen} aria-hidden="true"><div><Pencil /></div></div></div>;
}
