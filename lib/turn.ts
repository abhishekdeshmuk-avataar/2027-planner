"use client";
/** A page that really turns: a copy of it is cut into strips that hang on to each other, so the paper bends on its way over. */

/** A picture of a page as it is now, that nobody can focus, click or hear. */
export function copyOf(page: HTMLElement): HTMLElement {
  const c = page.cloneNode(true) as HTMLElement, from = page.querySelectorAll<HTMLInputElement>("textarea,input");
  c.querySelectorAll<HTMLInputElement>("textarea,input").forEach((e, i) => { e.value = from[i].value; e.tabIndex = -1; });
  c.querySelectorAll(".scribe,.wet").forEach((e) => e.remove());
  for (const e of [c, ...c.querySelectorAll("*")]) for (const a of ["id", "name", "for", "aria-label", "aria-labelledby"]) if (!e.closest("svg")) e.removeAttribute(a);
  Object.assign(c.style, { width: `${page.offsetWidth}px`, height: `${page.offsetHeight}px`, margin: "0" });
  c.dataset.h = String(page.offsetHeight);
  return c;
}
const div = (cls: string) => { const d = document.createElement("div"); d.className = cls; return d; };

/** `old` is a copy of the page you leave; `page` already shows the new one. Going back, the earlier page comes over from the left. */
export function turn(host: HTMLElement, page: HTMLElement, old: HTMLElement, back: boolean) {
  host.querySelector(".turning")?.remove();
  const W = page.offsetWidth, leaf = back ? copyOf(page) : old, H = +leaf.dataset.h!, n = W > 560 ? 9 : 6, w = W / n, bend = 52 / n, all = div("turning"), time = 820;
  all.setAttribute("aria-hidden", "true"); all.inert = true;
  if (back) all.append(old);
  const shade = all.appendChild(div("tcast"));
  let into: HTMLElement = all;
  for (let i = 0; i < n; i++) {
    const s = div("tstrip"), face = div("tface"), c = i === n - 1 ? leaf : (leaf.cloneNode(true) as HTMLElement);
    if (i < n - 1) { const v = leaf.querySelectorAll<HTMLInputElement>("textarea,input"); c.querySelectorAll<HTMLInputElement>("textarea,input").forEach((e, j) => { e.value = v[j].value; }); }
    Object.assign(s.style, { left: `${i ? w : 0}px`, width: `${w + 0.6}px`, height: `${H}px` });
    c.style.marginLeft = `${-i * w}px`;
    const dark = div("tdark"); face.append(c, dark); const under = div("tback"); under.style.filter = `brightness(${1 - 0.1 * Math.sin((i / (n - 1)) * Math.PI)})`; s.append(face, under); into.append(s); into = s;
    const o: KeyframeAnimationOptions = { duration: time, easing: "linear", fill: "both", direction: back ? "reverse" : "normal" };
    s.animate(i ? [{ transform: "rotateY(0deg)", easing: "ease-out" }, { transform: `rotateY(${-bend}deg)`, offset: 0.3, easing: "ease-in-out" }, { transform: `rotateY(${bend * 0.7}deg)`, offset: 0.72, easing: "ease-in-out" }, { transform: "rotateY(0deg)" }]
      : [{ transform: "rotateY(0deg)", easing: "cubic-bezier(.5,0,.3,1)" }, { transform: "rotateY(-176deg)" }], o);
    under.animate([{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0, offset: 0.92 }, { opacity: 0 }], o);
    dark.animate([{ opacity: 0 }, { opacity: 0.05 + (i / n) * 0.22, offset: 0.35 }, { opacity: 0.3, offset: 0.6 }, { opacity: 0.3 }], o);
  }
  shade.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: time, fill: "both", direction: back ? "reverse" : "normal" });
  host.append(all);
  // it lies down outside the page, where there is no other page to lie on, so it thins out there
  all.animate([{ opacity: 1 }, { opacity: 1 }], { duration: time }).onfinish = () => all.remove();
}
