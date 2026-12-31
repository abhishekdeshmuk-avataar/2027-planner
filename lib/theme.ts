"use client";
import { flushSync } from "react-dom";
import type { SceneId } from "./scene-list";
import { save } from "./store";
import { THEME_COOKIE, themeOf, type ThemeId } from "./theme-list";
import { calm } from "./ui";

/** The cookie lets the server draw the next page in the right colours from the first moment. */
export function applyTheme(id: unknown) {
  const t = themeOf(id), root = document.documentElement;
  document.cookie = `${THEME_COOKIE}=${t.id};path=/;max-age=31536000;samesite=lax`;
  if (root.dataset.theme === t.id) return;
  root.dataset.theme = t.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t.bar);
}

/** Lets a new look spread out from where you tapped. */
export function reveal(from: Element, change: () => void) {
  if (!document.startViewTransition || calm()) return change();
  const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(change).ready.then(() => {
    document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 500, easing: "cubic-bezier(.77,0,.175,1)", pseudoElement: "::view-transition-new(root)" });
  }).catch(() => {});
}
export const pickTheme = (id: ThemeId, from: Element) => reveal(from, () => {
  applyTheme(id);
  save("settings", "settings", { theme: id });
});
export const pickScene = (id: SceneId, from: Element) => reveal(from, () => flushSync(() => save("settings", "settings", { scene: id })));
