"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { bookInk, coverArt, DECO, hash } from "@/lib/art";
import { plural, short } from "@/lib/dates";
import { bookYear, cfg, finished, list, setPage, stepPages, type Item } from "@/lib/logic";
import { bookTarget, editBook, openBook } from "./dialogs";
import { Art } from "./ui";

const GAP = 3, COVER = 112, FRAME = 118;
const tint = (b: Item) => ({ "--c": b.color, "--t": bookInk(b.color) }) as CSSProperties;

const Cover = ({ b }: { b: Item }) => <><Art html={coverArt(b.id)} /><b>{b.title}</b>{b.author && <small>{b.author}</small>}</>;

function Reading({ b }: { b: Item }) {
  const page = b.page || 0, step = Math.min(stepPages(), b.pages - page);
  return (
    <div className="nowb">
      <button className="face" style={tint(b)} onClick={() => openBook(b)} aria-label={`${b.title}, page ${page} of ${b.pages}`}><Cover b={b} /><i className="rib" style={{ height: `${14 + Math.min(1, page / b.pages) * 80}%` }} /></button>
      <div className="rinfo"><b>{b.title}</b><span>Page {page} of {b.pages}</span><button onClick={() => setPage(b.id, page + step)} aria-label={`Read ${plural(step, "page")} of ${b.title}`}>Read {plural(step, "page")}</button></div>
    </div>
  );
}

/** The framed count of books finished this year. */
function Frame() {
  const target = cfg().bookTarget, n = finished(bookYear()).length, part = target ? Math.min(100, (n / target) * 100) : 0;
  return (
    <button className="frame" onClick={bookTarget} aria-label={`${plural(n, "book")} finished in ${bookYear()}${target ? `, target ${target}` : ""}. Change the yearly target`}>
      <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" /><circle className="v" cx="32" cy="32" r="28" pathLength="100" strokeDasharray={`${part} 200`} opacity={part ? 1 : 0} /><text x="32" y="41" textAnchor="middle">{n}</text></svg>
      {target ? `of ${target} in ${bookYear()}` : `finished in ${bookYear()}`}
    </button>
  );
}

type Row = { nodes: ReactNode[]; used: number };
export default function Shelf({ mini }: { mini?: boolean }) {
  const ref = useRef<HTMLDivElement>(null), [width, setWidth] = useState(600), [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setWidth(Math.max(236, e.contentRect.width - 20)));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, []);

  const books = list("books"), rows: Row[] = [];
  const shelf = () => void rows.push({ nodes: [], used: 0 });
  const place = (w: number, node: ReactNode | ((x: number) => ReactNode)) => {
    if (rows.at(-1)!.used + w > width && rows.at(-1)!.nodes.length) shelf();
    const row = rows.at(-1)!;
    row.nodes.push(typeof node === "function" ? node(row.used) : node);
    row.used += w + GAP;
  };
  const tap = (b: Item) => (e: React.MouseEvent<HTMLButtonElement>) => {
    // With a mouse the cover is already out, so one click opens it. On a phone the first tap slides it out.
    if (open === b.id || (matchMedia("(hover:hover)").matches && e.currentTarget.matches(":hover"))) return openBook(b);
    setOpen(b.id);
  };
  const thick = (b: Item) => 36 + Math.min(12, Math.floor((b.pages || 240) / 50));
  const spine = (b: Item, note: string) => {
    const w = thick(b), h = hash(b.id);
    place(w, (x) => (
      <button key={b.id} className={`bk k${h % 3}${open === b.id ? " open" : ""}${x + w + COVER > width ? " flip" : ""}`} style={{ ...tint(b), "--w": `${w}px`, "--h": `${Math.max(150 + ((h >> 4) % 30), Math.min(200, b.title.length * 7.4 + 58))}px` } as CSSProperties} onClick={tap(b)} aria-label={`${b.title}, ${note}`}>
        <span className="sp"><span>{b.title}</span></span><span className="cov"><Cover b={b} /></span>
      </button>
    ));
  };

  const reading = books.filter((b) => b.status === "reading" && b.pages);
  const done = books.filter((b) => b.status === "done").sort((a, b) => ((a.doneOn || "") < (b.doneOn || "") ? 1 : -1));
  const want = books.filter((b) => b.status === "want" || (b.status === "reading" && !b.pages));

  shelf();
  reading.forEach((b) => place(264, <Reading key={b.id} b={b} />));
  (mini ? done.slice(0, width < 430 ? 6 : 14) : done).forEach((b) => spine(b, `finished ${b.doneOn ? short(b.doneOn) : ""}`));
  if (!reading.length && !done.length) place(210, <p key="none" className="noneyet">{want.length ? "Tap a book below to start reading it." : <>Your shelf is empty. <button className="link" onClick={() => editBook()}>Add your first book</button></>}</p>);
  const top = rows.at(-1)!;
  if (width - top.used > 96) top.nodes.push(<div key="plant" className="deco"><Art html={DECO.plant} /></div>), (top.used += 96);

  shelf();
  const seats = Math.max(1, Math.floor((width - FRAME) / 44));
  (mini ? want.slice(0, seats) : want).forEach((b) => spine(b, "want to read"));
  if (!want.length) place(130, <p key="nowant" className="noneyet">Books you plan to read wait here.</p>);
  if (width - rows.at(-1)!.used < FRAME) shelf();
  const last = rows.at(-1)!;
  let room = width - last.used - FRAME;
  const fits = (w: number) => room >= w && ((room -= w), true);
  const cat = fits(94), candle = fits(64);
  last.nodes.push(<div key="deco" className="deco"><Frame />{candle && <Art html={DECO.candle} />}{cat && <Art html={DECO.cat} />}</div>);
  last.used = width - room;

  // A book pushes its neighbours aside when the shelf has room, and opens over them when it is full
  return <div className="shelves" ref={ref}>{rows.map((r, i) => <div key={i} className={`rowb${width - r.used < COVER ? " full" : ""}`}>{r.nodes}</div>)}</div>;
}
