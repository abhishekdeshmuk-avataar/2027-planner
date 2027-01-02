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

/** A book lying open: what stayed with you on the left page, where you are in it on the right. */
export default function OpenBook({ id, onEdit }: { id: string; onEdit: () => void }) {
  useStore();
  const b = S.books.get(id), leaf = useRef<HTMLElement>(null), box = useRef<HTMLInputElement>(null), gone = !b;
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
    <div className="obook" style={{ "--c": b.color, "--t": bookInk(b.color) } as CSSProperties}>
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
    </div>
  );
}
