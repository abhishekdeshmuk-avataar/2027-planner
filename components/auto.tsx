"use client";
import { useEffect, useRef, useState, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

type Auto = { value: string; onSave: (v: string) => void };
/** Saves shortly after you stop typing, and at once when you leave the box or the page. */
function useAuto({ value, onSave }: Auto) {
  const [draft, setDraft] = useState<string | null>(null);
  const live = useRef({ draft, onSave });
  live.current = { draft, onSave };
  const flush = () => {
    if (live.current.draft !== null) live.current.onSave(live.current.draft);
  };
  useEffect(() => {
    if (draft === null) return;
    const t = setTimeout(flush, 500);
    return () => clearTimeout(t);
  }, [draft]);
  useEffect(() => {
    window.addEventListener("pagehide", flush, true);
    return () => (window.removeEventListener("pagehide", flush, true), flush());
  }, []);
  return { value: draft ?? value, onChange: (e: { target: { value: string } }) => setDraft(e.target.value), onBlur: () => (flush(), setDraft(null)) };
}
export const AutoText = ({ value, onSave, ...rest }: Auto & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value">) => <textarea {...rest} {...useAuto({ value, onSave })} />;
export const AutoInput = ({ value, onSave, ...rest }: Auto & Omit<InputHTMLAttributes<HTMLInputElement>, "value">) => <input {...rest} {...useAuto({ value, onSave })} />;

/** One to ten. Shows nothing chosen until you move it. */
export function Energy({ value, onSave }: { value?: number; onSave: (v: number) => void }) {
  const a = useAuto({ value: value ? String(value) : "", onSave: (v) => onSave(+v) }), n = +a.value;
  return (
    <label className="energy"><span className="row"><span>Energy</span><b>{n ? `${n}/10` : "Not set"}</b></span>
      <input type="range" min={1} max={10} aria-valuetext={n ? `${n} out of 10` : "Not set"} className={n ? "" : "unset"} style={{ "--at": `${(((n || 5) - 1) / 9) * 100}%` } as React.CSSProperties} {...a} value={n || 5} onClick={() => !n && onSave(5)} />
    </label>
  );
}
