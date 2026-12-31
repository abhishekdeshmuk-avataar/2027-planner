"use client";
import { useSyncExternalStore, type ReactNode } from "react";

/** One dialog and one toast for the whole app. */
type Toast = { text: string; undo?: () => void; key: number } | null;
let state: { dialog: ReactNode; dialogKey: number; toast: Toast } = { dialog: null, dialogKey: 0, toast: null };
const first = state;
const subs = new Set<() => void>();
const setState = (s: Partial<typeof state>) => {
  state = { ...state, ...s };
  subs.forEach((f) => f());
};
export const useUi = () => useSyncExternalStore((f) => (subs.add(f), () => void subs.delete(f)), () => state, () => first);
export const openDialog = (dialog: ReactNode) => setState({ dialog, dialogKey: state.dialogKey + 1 });
export const closeDialog = () => state.dialog && setState({ dialog: null });
export const dialogKey = () => state.dialogKey;

let timer: ReturnType<typeof setTimeout>;
export function toast(text: string, undo?: () => void) {
  setState({ toast: { text, undo, key: Date.now() } });
  clearTimeout(timer);
  timer = setTimeout(() => setState({ toast: null }), 6000);
}
export const hideToast = () => setState({ toast: null });

export const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

export function confetti(pieces = 90) {
  if (calm()) return;
  const colors = ["#ee8a62", "#ffc9ab", "#a48be0", "#f7bf62", "#7fb594", "#5f4390"];
  // A dialog that is about to close would take the confetti with it, so wait until it has
  setTimeout(() => throwConfetti(pieces, colors), 60);
}
function throwConfetti(pieces: number, colors: string[]) {
  const host = document.querySelector("dialog[open]") ?? document.body;
  for (let i = 0; i < pieces; i++) {
    const e = document.createElement("i");
    e.className = "cf";
    e.style.left = `${Math.random() * 100}vw`;
    e.style.background = colors[i % 6];
    if (i % 3 === 0) e.style.borderRadius = "50% 0";
    host.append(e);
    e.animate([{ transform: "none" }, { transform: `translate(${Math.random() * 160 - 80}px,${innerHeight + 60}px) rotate(${Math.random() * 1100 - 550}deg)` }],
      { duration: 1900 + Math.random() * 1700, delay: Math.random() * 500, easing: "cubic-bezier(.3,.2,.7,1)", fill: "both" }).onfinish = () => e.remove();
  }
}
/** A handful of petals from one spot, for a habit that just got done. */
export function petals(from: Element | null | undefined, color: string) {
  if (!from || calm()) return;
  for (let i = 0; i < 10; i++) {
    const e = document.createElement("i"), a = (i / 10) * Math.PI * 2, far = 34 + (i % 3) * 13;
    e.className = "petal";
    e.style.background = i % 2 ? color : "#ffd66e";
    from.append(e);
    e.animate([{ transform: "translate(-50%,-50%) scale(.9)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * far}px),calc(-50% + ${Math.sin(a) * far}px)) rotate(${a * 90}deg) scale(.35)`, opacity: 0 }], { duration: 650 + (i % 3) * 90, easing: "cubic-bezier(.23,1,.32,1)", fill: "forwards" }).onfinish = () => e.remove();
  }
}
export const bounce = (el: Element | null | undefined) => {
  if (el && !calm()) el.animate([{ transform: "scale(.7)" }, { transform: "scale(1.28)" }, { transform: "scale(.94)" }, { transform: "none" }], { duration: 420, easing: "ease-out" });
};
