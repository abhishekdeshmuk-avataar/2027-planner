"use client";
import { useEffect, useRef, type CSSProperties, type FormEvent } from "react";
import { bookInk, coverArt } from "@/lib/art";
import { plural, short } from "@/lib/dates";
import { finishBook, pagesText, setPage } from "@/lib/logic";
import { drop, S, save, useStore } from "@/lib/store";
import { calm, closeDialog, toast } from "@/lib/ui";
import { AutoText } from "./auto";
import { Art, Bar, Icon, IconButton, Num } from "./ui";

const STEPS = [5, 10, 25];

/** The closed book comes from its place on the shelf, the cover swings over, two pages follow, and the left page lies down last. */
function unfold(el: HTMLElement, from: DOMRect) {
  const r = el.getBoundingClientRect(), wide = innerWidth > 760, half = wide ? r.width / 2 : 0, s = Math.max(0.16, Math.min(0.9, from.height / r.height)), time = 1250, $ = (q: string) => [...el.querySelectorAll<HTMLElement>(q)];
  const go = (e: HTMLElement, k: Keyframe[]) => e.animate(k, { duration: time, fill: "backwards" }), move = "cubic-bezier(.3,0,.2,1)", swing = "cubic-bezier(.45,0,.25,1)";
  const over = (e: HTMLElement, a: number, b: number, hi: number, lo: number) => { const m = a + (b - a) * 0.52; go(e, [{ zIndex: hi, visibility: "visible" }, { zIndex: hi, offset: m, visibility: "visible" }, { zIndex: lo, offset: m, visibility: "visible" }, { zIndex: lo, visibility: "visible" }]); };
  el.dataset.opening = "";
  go(el, [{ transform: `translate(${from.left - r.left - half * s}px,${from.top - r.top}px) scale(${s})`, easing: move }, { transform: `translate(${-half / 2}px,0) scale(1)`, offset: 0.36, easing: "linear" }, { transform: `translate(${-half / 2}px,0) scale(1)`, offset: 0.4, easing: move }, { transform: "none", offset: 0.82 }, { transform: "none" }]).onfinish = () => { delete el.dataset.opening; };
  const cover = $(".ocover")[0], fly = $(".ofly"), end = wide ? -180 : -115;
  const swinging = (e: HTMLElement, a: number, b: number) => go(e, [{ transform: "rotateY(0deg)" }, { transform: "rotateY(0deg)", offset: a, easing: swing }, { transform: `rotateY(${end}deg)`, offset: b }, { transform: `rotateY(${end}deg)` }]);
  swinging(cover, 0.36, 0.76); swinging(fly[0], 0.46, 0.86); swinging(fly[1], 0.54, 0.93);
  over(cover, 0.36, 0.76, 9, 2); over(fly[0], 0.46, 0.86, 8, 3); over(fly[1], 0.54, 0.93, 7, 4);
  if (!wide) return [cover, ...fly].forEach((e, i) => go(e, [{ opacity: 1 }, { opacity: 1, offset: 0.58 + i * 0.08 }, { opacity: 0, offset: 0.74 + i * 0.08 }, { opacity: 0 }]));
  const page = $(".oleft")[0], board = $(".oboard")[0];
  go(page, [{ transform: "rotateY(180deg)", zIndex: 6 }, { transform: "rotateY(180deg)", offset: 0.6, easing: swing }, { transform: "rotateY(0deg)", offset: 0.99 }, { transform: "rotateY(0deg)", zIndex: 6 }]);
  go(board, [{ opacity: 0 }, { opacity: 0, offset: 0.78 }, { opacity: 1, offset: 0.8 }, { opacity: 1 }]);
}

/** A book lying open: what stayed with you on the left page, where you are in it on the right. */
export default function OpenBook({ id, onEdit, from }: { id: string; onEdit: () => void; from?: DOMRect }) {
  useStore();
  const b = S.books.get(id), leaf = useRef<HTMLElement>(null), box = useRef<HTMLInputElement>(null), book = useRef<HTMLDivElement>(null), gone = !b;
  useEffect(() => { if (!from || calm()) return; const f = requestAnimationFrame(() => book.current && unfold(book.current, from)); return () => cancelAnimationFrame(f); }, []);
  useEffect(() => { if (gone) closeDialog(); }, [gone]); // deleted on another device
  if (!b) return null;
  const page = b.page || 0, done = b.status === "done", want = b.status === "want", left = b.pages ? b.pages - page : 0;

  const turn = () => { if (!calm()) leaf.current?.animate([{ transform: "rotateY(0)", opacity: 1 }, { opacity: 1, offset: 0.92 }, { transform: "rotateY(-178deg)", opacity: 0 }], { duration: 620, easing: "cubic-bezier(.77,0,.175,1)" }); };
  const go = (to: number) => {
    to = Math.max(0, Math.min(b.pages, Math.round(to)));
    if (to === page) return;
    const by = to - page;
    if (by > 0) turn();
    if (by > 0 && by <= 60) save("settings", "settings", { readStep: by }); // the shelf's own button offers the same amount next time
    setPage(id, to);
    if (to < b.pages) toast(by > 0 ? `${pagesText(by)} added` : `Moved back to page ${to}`, () => setPage(id, page));
  };
  const jump = (e: FormEvent) => { e.preventDefault(); const v = box.current!; if (v.value !== "") go(+v.value); v.value = ""; };
  const finish = () => { turn(); finishBook(id); };
  const start = () => (b.pages ? save("books", id, { status: "reading" }) : onEdit());
  const remove = () => { closeDialog(); drop("books", id, "Book"); };

  return (
    <div className="obook" ref={book} style={{ "--c": b.color, "--t": bookInk(b.color) } as CSSProperties}>
      <i className="oboard" aria-hidden="true" /><i className="oboard r" aria-hidden="true" />
      <IconButton name="close" label="Close the book" className="oshut" onClick={closeDialog} />
      <section className="opage oleft">
        <h3 id="stayed">What stayed with you?</h3>
        <AutoText className="lined" aria-labelledby="stayed" maxLength={20000} placeholder="A line, an idea, something to try." value={b.notes ?? ""} onSave={(notes) => notes !== (S.books.get(id)?.notes ?? "") && save("books", id, { notes })} />
      </section>
      <section className="opage oright">
        <header>
          <span className="omini" aria-hidden="true"><Art html={coverArt(id)} /></span>
          <div><h2 id="dialog-title">{b.title}</h2>{b.author && <p>{b.author}</p>}</div>
        </header>
        {done ? <p className="ostate"><Icon name="check" />Finished{b.doneOn ? ` on ${short(b.doneOn)}` : ""}{b.pages ? `, ${plural(b.pages, "page")}` : ""}</p>
          : want || !b.pages ? <p className="ostate">{b.pages ? `Waiting to be read, ${plural(b.pages, "page")}` : "Waiting to be read"}</p>
          : (
            <>
              <div className="owhere" role="status"><Num>{page}</Num><span>of {plural(b.pages, "page")}<br />{left} left</span></div>
              <Bar value={(page / b.pages) * 100} color="var(--c)" />
              <div className="osteps" role="group" aria-label="Pages you just read">{STEPS.map((n) => <button key={n} type="button" onClick={() => go(page + n)} aria-label={`Add ${n} pages`}>+{n}</button>)}</div>
              <form className="ojump" onSubmit={jump}><label>I’m on page<input ref={box} type="number" name="page" min="0" max={b.pages} inputMode="numeric" placeholder={String(page)} /></label><button className="btn alt">Set</button></form>
            </>
          )}
        <div className="oacts">
          {want || (!b.pages && !done) ? <button type="button" className="btn" onClick={start}>Start reading</button> : !done && <button type="button" className="btn" onClick={finish}><Icon name="check" />Mark as finished</button>}
          <IconButton name="pen" tip label="Edit book" onClick={onEdit} />
          <IconButton name="bin" tip label="Delete book" className="obin" onClick={remove} />
        </div>
      </section>
      <i ref={leaf} className="oleaf" aria-hidden="true" />
      <i className="ofly" aria-hidden="true" /><i className="ofly" aria-hidden="true" />
      <div className="ocover" aria-hidden="true"><span className="ofront"><Art html={coverArt(id)} /><b>{b.title}</b><small>{b.author}</small></span><span className="oback" /></div>
    </div>
  );
}
