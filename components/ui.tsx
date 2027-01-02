"use client";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { I } from "@/lib/art";
import { closeDialog, dialogKey, hideToast, useUi } from "@/lib/ui";

const PATHS = {
  ...(I as Record<string, string>),
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', bin: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', menu: '<path d="M5 7h14M5 12h14M5 17h14"/>',
  words: '<path d="M5 7.500V5h14v2.500M12 5v14M9 19h6"/>', turn: '<path d="M19 12a7 7 0 1 1-2.200-5.100M19 3.500v4.200h-4.200"/>', grow: '<path d="M13.500 5H19v5.500M10.500 19H5v-5.500M19 5l-6 6M5 19l6-6"/>',
 sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9.500a3.600 3.600 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>', mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
  fold: '<rect x="3.500" y="4.500" width="17" height="15" rx="3.500"/><path d="M9.500 4.500v15M16 9.500L13.500 12l2.500 2.500"/>', unfold: '<rect x="3.500" y="4.500" width="17" height="15" rx="3.500"/><path d="M9.500 4.500v15M13.500 9.500L16 12l-2.500 2.500"/>',
  order: '<path d="M8 19V5M4.500 8.500L8 5l3.500 3.500M16 5v14M12.500 15.500L16 19l3.500-3.500"/>', up: '<path d="M5 15l7-7 7 7"/>', down: '<path d="M5 9l7 7 7-7"/>',
  large: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>', small: '<path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/>',
  dots: '<g fill="currentColor" stroke="none"><circle cx="5.500" cy="12" r="1.900"/><circle cx="12" cy="12" r="1.900"/><circle cx="18.500" cy="12" r="1.900"/></g>',
  play: '<path d="M8 5.500v13l10.500-6.500z" fill="currentColor" stroke-width="1.500"/>', pause: '<path d="M8.500 6v12M15.500 6v12" stroke-width="3.600"/>',
  steps: '<path d="M3 12h4l3-7 4 14 3-7h4"/>', phone: '<path d="M6 3.500h3l1.500 4.500-2 1.500a12 12 0 0 0 6 6l1.500-2 4.500 1.500v3c0 1.500-1 2.500-2.500 2.500C10.500 20 4 13.500 3.500 6 3.500 4.500 4.500 3.500 6 3.500z"/>', laptop: '<rect x="5" y="5" width="14" height="10.500" rx="2"/><path d="M2.500 19h19"/>',
  spark: '<path d="M11 4l1.800 5.200L18 11l-5.200 1.800L11 18l-1.800-5.200L4 11l5.200-1.800zM18.500 3v4M16.500 5h4M18.500 17v3M17 18.500h3"/>', wallet: '<rect x="3" y="6" width="18" height="13.500" rx="3"/><path d="M3 10.500h18M16 15h2"/>',
  bowl: '<path d="M3.500 11.500h17a8.500 8.500 0 0 1-5.500 8h-6a8.500 8.500 0 0 1-5.500-8zM9 8c-1.200-1.300 1.200-2.200 0-4M13.500 8c-1.200-1.300 1.200-2.200 0-4"/>', house: '<path d="M4 11l8-7 8 7M6 9.500V19.500h12V9.500M10 19.500v-5h4v5"/>',
  bag: '<path d="M5.500 8h13l1 12h-15zM8.500 10.500V7.500a3.500 3.500 0 0 1 7 0v3"/>', car: '<path d="M4 16.500v-4l2-5.500h12l2 5.500v4zM4 12.500h16M5.500 16.500v2M18.500 16.500v2M7.500 14.500h.01M16.500 14.500h.01"/>',
  pulse: '<path d="M12 20C5 15.500 3.500 12 3.500 9a4.500 4.500 0 0 1 8.500-2 4.500 4.500 0 0 1 8.500 2c0 3-1.500 6.500-8.500 11zM12 10v5M9.500 12.500h5"/>', ticket: '<path d="M3.500 7h17v3.200a2 2 0 0 0 0 3.600V17h-17v-3.200a2 2 0 0 0 0-3.600zM14.500 7v1.500M14.500 11.200v1.600M14.500 15.500V17"/>',
  again: '<path d="M5 11a7 7 0 0 1 12.500-3.500M19 13a7 7 0 0 1-12.500 3.500M18 4v4h-4M6 20v-4h4"/>', people: '<circle cx="8.500" cy="8.500" r="3"/><circle cx="16.500" cy="9.500" r="2.300"/><path d="M3 19c0-3.500 2.500-5.500 5.500-5.500S14 15.500 14 19M15.500 14.500c3 0 5.500 1.500 5.500 4.500"/>',
  tag: '<path d="M4 4.500h7.500l8.500 8.500-7 7L4.500 11.500z"/><circle cx="8.500" cy="8.800" r="1.100"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  today: '<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>',
  calendar: '<rect x="3.500" y="5" width="17" height="15.500" rx="3.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
  goals: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r="1"/>',
  journal: '<path d="M7 3.500h10.500A1.500 1.500 0 0 1 19 5v14a1.500 1.500 0 0 1-1.500 1.500H7A2 2 0 0 1 5 18.500v-13a2 2 0 0 1 2-2zM8.500 3.500v17M12 8.500h4M12 12h4"/>',
  bloom: '<circle cx="12" cy="12" r="2.200"/><path d="M12 9.800c-3-3-2-6.300 0-6.300s3 3.300 0 6.300zM12 14.200c-3 3-2 6.300 0 6.300s3-3.300 0-6.300zM9.800 12c-3-3-6.300-2-6.300 0s3.300 3 6.300 0zM14.200 12c3-3 6.300-2 6.300 0s-3.300 3-6.300 0z"/>',
  library: '<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>',
  money: '<rect x="3" y="6" width="18" height="13.500" rx="3"/><path d="M3 10.500h18M16 15h2"/>',
  vision: '<rect x="3" y="4" width="18" height="16" rx="3.500"/><circle cx="8.500" cy="9.500" r="1.600"/><path d="M4 18l5.500-5 3.500 3 3-2.500 4.500 4"/>',
  year: [5.5, 12, 18.5].flatMap((y) => [5.5, 12, 18.5].map((x) => `<circle cx="${x}" cy="${y}" r="1.800"/>`)).join(""),
  reset: '<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  sunrise: '<path d="M4 18h16M7 14a5 5 0 0 1 10 0M12 3v4M5 8l1.500 1.500M19 8l-1.500 1.500"/>', sunset: '<path d="M4 18h16M7 14a5 5 0 0 1 10 0M12 7V3M10 5l2 2 2-2"/>',
} as Record<string, string>;

export const Icon = ({ name, className }: { name: string; className?: string }) => <svg viewBox="0 0 24 24" className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: PATHS[name] }} />;

/** For the fixed drawings in lib/art.ts only, never for text someone typed. */
export const Art = ({ html, ...rest }: { html: string; className?: string; style?: CSSProperties }) => <span {...rest} dangerouslySetInnerHTML={{ __html: html }} />;

export const IconButton = ({ name, label, onClick, className = "", pressed }: { name: string; label: string; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void; className?: string; pressed?: boolean }) => (
  <button type="button" className={`ico ${className}`} aria-label={label} aria-pressed={pressed} onClick={onClick}><Icon name={name} /></button>
);
export const Check = () => <span className="box"><Icon name="check" /></span>;
/** Big dotted numbers, with the unit in plain type because the dotted font draws symbols badly. */
export const Num = ({ children, unit, prefix, className = "", style }: { children: ReactNode; unit?: string; prefix?: string; className?: string; style?: CSSProperties }) => (
  <span className={`num ${className}`} style={style}>{prefix && <span className="rs">{prefix}</span>}<span key={String(children)} className="roll">{children}</span>{unit && <span className="rs">{unit}</span>}</span>
);
export const Rupees = ({ n, className, style }: { n: number; className?: string; style?: CSSProperties }) => <Num prefix={n < 0 ? "-₹" : "₹"} className={className} style={style}>{(Math.round(Math.abs(n) * 100) / 100).toLocaleString("en-IN")}</Num>;
export const Bar = ({ value, color, style }: { value: number; color?: string; style?: CSSProperties }) => <div className="bar" style={style}><i style={{ width: `${value}%`, background: color }} /></div>;

export const Field = ({ label, name, value, type = "text", ...rest }: { label: string; name: string; value?: unknown; type?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value">) => (
  <label>{label}<input name={name} type={type} defaultValue={(value as string) ?? ""} {...rest} /></label>
);
export const Pick = ({ label, name, value, options, onChange }: { label: string; name: string; value: string; options: [string, string][]; onChange?: (v: string) => void }) => (
  <label>{label}<select name={name} defaultValue={value} onChange={(e) => onChange?.(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
);

export type Values = Record<string, string>;
/** The one form used in every dialog. Return false from onSave to keep it open. */
export function FormDialog({ title, children, onSave, onDelete, save = "Save", remove = "Delete" }: { title: string; children: ReactNode; onSave?: (v: Values) => false | void; onDelete?: () => void; save?: string; remove?: string }) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const at = dialogKey();
    if (onSave?.(Object.fromEntries(new FormData(e.currentTarget)) as Values) !== false && dialogKey() === at) closeDialog();
  };
  return (
    <form onSubmit={submit}>
      <h2 id="dialog-title">{title}</h2>
      {children}
      <div className="foot">
        {onDelete ? <button type="button" className="btn alt" onClick={() => (closeDialog(), onDelete())}>{remove}</button> : <span style={{ marginRight: "auto" }} />}
        <button type="button" className="btn alt" onClick={closeDialog}>{onSave ? "Cancel" : "Close"}</button>
        {onSave && <button className="btn">{save}</button>}
      </div>
    </form>
  );
}

/** Keeps the last thing on screen a moment longer, so it can leave as smoothly as it came. */
function useLinger<T>(value: T | null, ms: number): T | null {
  const [kept, setKept] = useState(value);
  useEffect(() => {
    if (value) return setKept(value);
    const t = setTimeout(() => setKept(null), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return value ?? kept;
}

export function Overlays() {
  const { dialog, dialogKey: k, toast: said } = useUi();
  const shown = useLinger(dialog, 180), toast = useLinger(said, 240);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (dialog && !d.open) d.showModal();
    if (!dialog && d.open) d.close();
    if (dialog) d.querySelector<HTMLElement>("input:not([type=hidden]):not([type=radio]):not([type=checkbox]),textarea")?.focus();
  }, [dialog, k]);
  const note = toast && (
    <div id="toast" role="status" className={said ? undefined : "out"} style={toast.undo ? undefined : { paddingRight: 20 }}>
      <span>{toast.text}</span>
      {toast.undo && <button onClick={() => (toast.undo!(), hideToast())}>Undo</button>}
    </div>
  );
  return (
    <>
      <dialog ref={ref} aria-labelledby="dialog-title" onClose={closeDialog} onClick={(e) => e.target === ref.current && closeDialog()}>
        <div key={k} inert={!dialog}>{shown}</div>
        {dialog && note}
      </dialog>
      {!dialog && note}
    </>
  );
}
