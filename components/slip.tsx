"use client";
import { useEffect, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { fmt, money } from "@/lib/dates";
import { hash, list } from "@/lib/logic";
import { now } from "@/lib/store";

/** Bars that look like a shop's, always the same for the same receipt. */
export function Barcode({ of }: { of: string }) {
  let x = 0;
  const bars = Array.from({ length: 38 }, (_, i) => { const h = hash(`${of}${i}`), w = 1 + (h % 3), at = x; x += w + 1 + ((h >> 3) % 2); return <rect key={i} x={at} width={w} height="30" />; });
  return <svg className="bars" viewBox={`0 0 ${x} 30`} preserveAspectRatio="none" aria-hidden="true">{bars}</svg>;
}

/** What you just logged, printed line by line out of the slot under the button. It tears off by itself. */
export default function Slip({ id, onDone }: { id: string; onDone: () => void }) {
  const x = list("money").find((m) => m.id === id);
  useEffect(() => { const t = setTimeout(onDone, 5600); return () => clearTimeout(t); }, [id]);
  if (!x) return null; // taken back with Undo
  const day = list("money").filter((m) => m.date === x.date && m.kind === x.kind), sum = day.reduce((a, m) => a + m.amount, 0);
  const slip = (
    <div className="slot" aria-hidden="true"><div className="slip" style={{ "--n": x.note ? 11 : 10 } as CSSProperties}>
      <b className="shop">{x.kind === "income" ? "MONEY IN" : "MONEY OUT"}</b>
      <span className="mid">{fmt(x.date, { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}{x.date === now && ` ${new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`}</span>
      <hr /><p><span>{x.name}</span><span>{money(x.amount)}</span></p>{x.note && <p className="note">{x.note}</p>}<hr />
      <p className="sum"><span>{x.date === now ? "TODAY" : "THAT DAY"}</span><span>{money(sum)}</span></p>
      <Barcode of={id} /><span className="mid">{x.kind === "income" ? "WELL EARNED" : "THANK YOU"}</span>
    </div></div>
  );
  // on a phone the button sits at the very bottom, so it prints from the top edge of the screen
  return innerWidth > 760 ? slip : createPortal(slip, document.body);
}
