import { calm } from "./ui";

const OUT = "cubic-bezier(.23,1,.32,1)", IN_OUT = "cubic-bezier(.77,0,.175,1)";
const GROUP = ".tabs,.vw,.seg,.filters,.sky,nav", ROW = ".todo,.snap,.line,.pl,.ev,.hc,.top3>button";
const on = (v: string | null) => v === "true" || v === "page";

/** Watches the page for two things: a new choice in a group of tabs, and rows that were just added. */
export function startMotion() {
  const slide = (from: Element, to: Element) => {
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    if (!a.width || !b.width) return;
    to.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})` }, { transform: "none" }], { duration: 260, easing: IN_OUT, pseudoElement: "::before" });
  };
  const seen = new MutationObserver((list) => {
    if (calm()) return;
    const off = new Map<Element, Element>(), picked = new Map<Element, Element>();
    let rows = 0;
    for (const m of list) {
      const el = m.target as Element;
      if (m.type === "attributes") {
        const group = el.closest(GROUP), is = on(el.getAttribute(m.attributeName!));
        if (group && is !== on(m.oldValue)) (is ? picked : off).set(group, el);
      } else m.addedNodes.forEach((n) => {
        // A row that arrives with its whole page is already part of the page's own entrance
        if (n instanceof HTMLElement && n.matches(ROW) && rows < 8) n.animate([{ opacity: 0, translate: "0 8px", scale: ".97" }, { opacity: 1, translate: "0 0", scale: "1" }], { duration: 240, delay: rows++ * 30, easing: OUT, fill: "backwards" });
      });
    }
    picked.forEach((el, group) => off.has(group) && slide(off.get(group)!, el));
  });
  seen.observe(document.body, { subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: ["aria-pressed", "aria-current"] });
  return () => seen.disconnect();
}
