"use client";
import { useEffect, useState } from "react";

const QUIET = 5000;
/** True after a few seconds without the mouse, a touch, a scroll or a key. */
export function useIdle() {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>, x = -1, y = -1;
    const busy = (e?: Event) => {
      if (e?.type === "pointermove") { const p = e as PointerEvent; if (p.clientX === x && p.clientY === y) return; x = p.clientX; y = p.clientY; } // the page moving under a still mouse is not you
      setIdle(false); clearTimeout(t); t = setTimeout(() => setIdle(true), QUIET);
    };
    const all = ["pointermove", "pointerdown", "wheel", "touchmove", "scroll", "keydown", "focusin"];
    all.forEach((n) => addEventListener(n, busy, { passive: true, capture: true }));
    busy();
    return () => { clearTimeout(t); all.forEach((n) => removeEventListener(n, busy, { capture: true })); };
  }, []);
  return idle;
}
/** The scene over the whole screen. iPhones cannot hide the browser's own bars, so there it fills the page. */
export function useFull(): [boolean, () => void] {
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!full) return;
    const root = document.documentElement, at = scrollY;
    root.classList.add("full");
    root.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {});
    const out = () => { if (!document.fullscreenElement) setFull(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open],[popover]:popover-open")) setFull(false); };
    document.addEventListener("fullscreenchange", out); addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("fullscreenchange", out); removeEventListener("keydown", esc);
      root.classList.remove("full");
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      scrollTo({ top: at, behavior: "instant" });
    };
  }, [full]);
  return [full, () => setFull((f) => !f)];
}
