"use client";
import { useRef, useState } from "react";
import { addTodo, cfg, hash, list, type Item } from "@/lib/logic";
import { drop, make, put, S, save, useStore } from "@/lib/store";
import { openDialog, toast } from "@/lib/ui";
import { erase, photoUrl, upload } from "@/lib/photos";
import { sceneOf } from "@/lib/scene-list";
import Garland from "./garland";
import { useSky } from "@/lib/sky";
import Scene, { SceneButton } from "./scene";
import { Field, FormDialog, Icon } from "./ui";

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const cards = () => list("photos");
const topZ = () => Math.max(0, ...cards().map((p) => p.z || 0)) + 1;
/** A card leans a little by itself until you tilt it. */
const lean = (p: Item) => p.tilt ?? (hash(p.id) % 70) / 10 - 3.5;
const wide = (v: number) => clamp(v, 12, 90);
/** On a phone a card never gets too small to read, whatever its share of the board. */
const LEAST = 118, shown = (w: number, board: number) => Math.max(w, (LEAST / board) * 100);
/** The emptiest place on the board for a card this wide and this tall (as a share of its width). */
function gap(board: HTMLElement, w: number, tall: number) {
  const b = board.getBoundingClientRect(), W = (shown(w, b.width) / 100) * b.width, H = W * tall + 30, taken = [...board.querySelectorAll(".ph")].map((e) => e.getBoundingClientRect());
  let best = { x: 0.5, y: 0.3 }, least = Infinity;
  for (let i = 0; i < 160; i++) {
    const x = 0.03 + Math.random() * 0.94, y = 0.1 + Math.random() * 0.86, l = b.left + x * (b.width - W), t = b.top + y * (b.height - H);
    const cover = taken.reduce((n, r) => n + Math.max(0, Math.min(l + W, r.right) - Math.max(l, r.left) + 14) * Math.max(0, Math.min(t + H, r.bottom) - Math.max(t, r.top) + 14), 0) + y * 200;
    if (cover < least) { least = cover; best = { x, y }; }
  }
  return best;
}

type Hold = { id: string; how: "move" | "size" | "tilt"; x: number; y: number; cx: number; cy: number; from: Item; on: boolean; now: { x?: number; y?: number; w?: number; tilt?: number } };
export default function Vision() {
  const light = useSky();
  useStore();
  const board = useRef<HTMLDivElement>(null), file = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<string | null>(null), [hold, setHold] = useState<Hold | null>(null);
  const all = cards(), sel = all.find((p) => p.id === picked), scene = sceneOf(cfg().scene).id;

  const fresh = () => (innerWidth < 560 ? 42 : 22);
  const add = (files: File[]) => upload(files, (p) => make("photos", { ...p, w: fresh(), ...gap(board.current!, fresh(), 1 / p.ratio + 0.12), z: topZ() }));
  const write = (p?: Item) => openDialog(
    <FormDialog title={p ? "Edit these words" : "Words to live by"} save={p ? "Save" : "Add to board"} onSave={(v) => {
      const text = v.text.trim();
      if (!text) return false;
      p ? save("photos", p.id, { text }) : setPicked(make("photos", { text, w: fresh(), ...gap(board.current!, fresh(), 0.5), z: topZ() }));
    }}>
      <label>Words<textarea name="text" rows={3} maxLength={140} required defaultValue={p?.text ?? ""} placeholder="One line, or a few" /></label>
    </FormDialog>,
  );
  const words = () => sel!.text ? write(sel) : openDialog(
    <FormDialog title="Words for this photo" onSave={(v) => save("photos", sel!.id, { caption: v.caption.trim(), next: v.next.trim() })}>
      <Field label="Caption" name="caption" value={sel!.caption} maxLength={80} /><Field label="Next step (optional)" name="next" value={sel!.next} maxLength={120} />
    </FormDialog>,
  );
  const remove = () => sel!.text ? drop("photos", sel!.id, "Card") : openDialog(
    <FormDialog title="Remove this photo?" save="Remove" onSave={() => { const p = S.photos.get(sel!.id); put({ c: "photos", id: sel!.id, kind: "del" }); if (p) erase(p.asset); }}>
      <p>It is deleted for good. Your original stays on your phone or computer.</p>
    </FormDialog>,
  );

  const grab = (e: React.PointerEvent<HTMLElement>, p: Item, how: Hold["how"]) => {
    if (e.button) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.closest(".ph")!.getBoundingClientRect();
    setHold({ id: p.id, how, x: e.clientX, y: e.clientY, cx: r.left + r.width / 2, cy: r.top + r.height / 2, from: { ...p, w: shown(p.w, board.current!.clientWidth) }, on: false, now: {} });
  };
  const pull = (e: React.PointerEvent<HTMLElement>) => {
    if (!hold) return;
    const { from: p, how, cx, cy } = hold, dx = e.clientX - hold.x, dy = e.clientY - hold.y, b = board.current!, card = e.currentTarget.closest<HTMLElement>(".ph")!;
    if (!hold.on && Math.hypot(dx, dy) < 5) return;
    let to: Hold["now"];
    if (how === "move") { const w = b.clientWidth - card.offsetWidth, h = b.clientHeight - card.offsetHeight; to = { x: w > 0 ? clamp(p.x + dx / w) : 0, y: h > 0 ? clamp(p.y + dy / h) : 0 }; }
    else if (how === "size") to = { w: wide(p.w * (Math.hypot(e.clientX - cx, e.clientY - cy) / Math.max(20, Math.hypot(hold.x - cx, hold.y - cy)))) };
    else { // tilting snaps to straight
      const turn = ((Math.atan2(e.clientY - cy, e.clientX - cx) - Math.atan2(hold.y - cy, hold.x - cx)) * 180) / Math.PI, v = clamp(lean(p) + ((turn + 540) % 360) - 180, -30, 30);
      to = { tilt: Math.abs(v) < 1.5 ? 0 : Math.round(v * 10) / 10 };
    }
    setHold({ ...hold, on: true, now: to });
  };
  const free = () => {
    if (!hold) return;
    setPicked(hold.id);
    if (hold.on) save("photos", hold.id, { ...hold.now, z: topZ() });
    setHold(null);
  };
  const lost = () => setHold(null);
  const keys = (e: React.KeyboardEvent, p: Item) => {
    const m = ({ ArrowLeft: [-0.04, 0], ArrowRight: [0.04, 0], ArrowUp: [0, -0.04], ArrowDown: [0, 0.04] } as Record<string, number[]>)[e.key];
    if (!m) return;
    e.preventDefault();
    setPicked(p.id);
    save("photos", p.id, { x: clamp(p.x + m[0]), y: clamp(p.y + m[1]) });
  };
  const size = (f: number) => save("photos", sel!.id, { w: wide(Math.round(shown(sel!.w, board.current!.clientWidth) * f)) });
  const tilt = (d: number) => save("photos", sel!.id, { tilt: clamp(Math.round(lean(sel!)) + d, -30, 30) });

  return (
    <>
      <div className="hero banner" data-t={light} data-scene={scene}>
        <Scene id={scene} />
        <div className="hello"><p>Vision board</p><h1>The life you’re building</h1>
          <div className="row"><button className="btn alt" onClick={() => write()}><Icon name="words" />Words</button><button className="btn" onClick={() => file.current!.click()}><Icon name="vision" />Photos</button></div>
        </div>
        <div className="pills"><SceneButton /></div>
        <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => { const f = [...e.target.files!]; e.target.value = ""; void add(f); }} />
      </div>
      <div className="pinup">
        <Garland scene={scene} />
        <div className="card" id="board" ref={board} onPointerDown={(e) => e.target === e.currentTarget && setPicked(null)}>
          {all.map((card, i) => {
            const mine = hold?.id === card.id && hold.on, p: Item = mine ? { ...card, ...hold.now } : card, on = card.id === picked, name = p.text || p.caption || `Photo ${i + 1}`;
            const grip = (how: Hold["how"]) => ({ onPointerDown: (e: React.PointerEvent<HTMLElement>) => grab(e, card, how), onPointerMove: pull, onPointerUp: free, onPointerCancel: lost });
            return (
              <div key={p.id} className={`ph${p.text ? " say" : ""}${on ? " sel" : ""}${mine ? ` drag ${hold.how}` : ""}`} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, transform: `translate(${-p.x * 100}%,${-p.y * 100}%)`, rotate: `${lean(p)}deg`, width: `max(${p.w}%,${LEAST}px)`, zIndex: mine ? 9999 : on ? 9998 : p.z || 1, "--i": i, "--tape": `${(hash(p.id) % 9) - 4}deg` } as React.CSSProperties}>
                <span className="tape" aria-hidden="true" />
                <button className="face-up" aria-label={`${name}. Arrow keys move it`} aria-pressed={on} {...grip("move")} onKeyDown={(e) => keys(e, card)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && setPicked(p.id)} onDoubleClick={() => on && words()}>
                  {p.text ? <q>{p.text}</q> : <><img src={photoUrl(p.asset)} alt="" draggable={false} style={{ aspectRatio: p.ratio || 1 }} />{p.caption && <b>{p.caption}</b>}{p.next && <small>Next: {p.next}</small>}</>}
                </button>
                {on && <><span className="grip tilt" title="Tilt" {...grip("tilt")}><Icon name="turn" /></span><span className="grip size" title="Resize" {...grip("size")}><Icon name="grow" /></span></>}
              </div>
            );
          })}
          {!all.length && <div className="empty"><h2>The life you want in 2027</h2><p style={{ marginTop: 8 }}>Pin a photo or a few words. Then drag, tilt and resize them until it feels like yours.</p></div>}
        </div>
      </div>
      <div className="row tools">
        {sel ? <>
          <button className="btn" onClick={words}>{sel.text || sel.caption || sel.next ? "Edit words" : "Add words"}</button>
          {sel.next && <button className="btn alt" onClick={() => (addTodo(sel.next), toast("Added to today’s to-dos"))}>Do next step today</button>}
          <button className="btn alt" onClick={() => size(1.2)}>Bigger</button><button className="btn alt" onClick={() => size(1 / 1.2)}>Smaller</button>
          <button className="btn alt" onClick={() => tilt(-3)}>Tilt left</button><button className="btn alt" onClick={() => tilt(3)}>Tilt right</button>
          <button className="btn alt" onClick={() => save("photos", sel.id, { z: topZ() })}>Bring to front</button><button className="btn alt" onClick={remove}>Remove</button>
        </> : !!all.length && <p className="soft">Tap a card to move, resize, tilt or caption it.</p>}
      </div>
    </>
  );
}
