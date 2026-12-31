"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { start, useStore, save } from "@/lib/store";
import { cfg } from "@/lib/logic";
import { startMotion } from "@/lib/motion";
import { applyTheme } from "@/lib/theme";
import { closeDialog, openDialog } from "@/lib/ui";
import { quickAdd } from "./dialogs";
import Dog from "./dog";
import { openReminders } from "./reminders";
import { startPush } from "@/lib/push-client";
import { FormDialog, Icon, Overlays } from "./ui";

const PAGES: [string, string][] = [["today", "Today"], ["calendar", "Calendar"], ["goals", "Goals"], ["journal", "Journal"], ["library", "Library"], ["money", "Money"], ["vision", "Vision"], ["year", "Year"], ["reset", "Weekly reset"], ["settings", "Settings"]];
const BAR = 3; // how many stay on the bottom bar of a phone

export default function Shell({ user, children }: { user: string; children: ReactNode }) {
  const path = usePathname(), { ready, status } = useStore();
  useEffect(() => start(user), [user]);
  useEffect(startMotion, []);
  useEffect(() => { // a tap on a notification lands here
    void startPush();
    const told = (e: MessageEvent) => e.data === "reminders" && openReminders();
    navigator.serviceWorker?.addEventListener("message", told);
    return () => navigator.serviceWorker?.removeEventListener("message", told);
  }, []);
  useEffect(() => { if (ready && location.hash === "#reminders") { history.replaceState(null, "", location.pathname); openReminders(); } }, [ready]);
  const theme = cfg().theme;
  useEffect(() => { if (ready) applyTheme(theme); }, [ready, theme]);
  useEffect(() => void closeDialog(), [path]);
  const bare = ready && !!cfg().bare, fold = (v: boolean) => save("settings", "settings", { bare: v });
  const more = () => openDialog(
    <FormDialog title="More">
      <div className="sheet">{PAGES.slice(BAR).map(([p, l]) => <Link key={p} href={`/${p}`} onClick={() => path === `/${p}` && closeDialog()}><Icon name={p} />{l}</Link>)}</div>
    </FormDialog>,
  );
  const item = ([p, l]: [string, string], i: number) => <Link key={p} href={`/${p}`} className={i >= BAR ? "off" : undefined} aria-current={path === `/${p}` ? "page" : undefined} title={l}><Icon name={p} /><span>{l}</span></Link>;
  const deep = PAGES.slice(BAR).some(([p]) => path === `/${p}`);
  return (
    <div className={`app${bare ? " bare" : ""}`}>
      {bare && <button type="button" className="unfold" aria-label="Show the menu" title="Show the menu" onClick={() => fold(false)}><Icon name="unfold" /></button>}
      <nav aria-label="Pages">
        <b>2027</b>
        {PAGES.slice(0, 2).map(item)}
        <button className="add" onClick={quickAdd} aria-label="Quick add" title="Quick add"><Icon name="plus" /><span>Quick add</span></button>
        {PAGES.slice(2).map((p, i) => item(p, i + 2))}
        <button className="more" aria-current={deep ? "page" : undefined} onClick={more}><Icon name="menu" />More</button>
        <button type="button" className="fold" title="Hide the menu" onClick={() => fold(true)}><Icon name="fold" /><span>Hide the menu</span></button>
        <span id="state" role="status">{!ready ? "" : status === "saved" ? "All saved" : status === "saving" ? "Saving…" : "Offline, will save later"}</span>
      </nav>
      <main>
        {ready && status === "offline" && <div id="note" role="status">You’re offline. Keep going: your changes are kept on this device and saved when you’re back.</div>}
        {ready ? <section key={path}>{children}</section> : <div id="note" role="status">Opening your planner…</div>}
      </main>
      {ready && <Dog />}
      <Overlays />
    </div>
  );
}
