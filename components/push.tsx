"use client";
import { useState } from "react";
import { pushOff, pushOn, pushTest, usePush } from "@/lib/push-client";
import { toast } from "@/lib/ui";

const SAYS = {
  looking: "One moment…",
  none: "This browser cannot show notifications. Your reminders still show here.",
  off: "Get your reminders on this device even when the planner is closed.",
  on: "On for this device. Reminders without a time arrive at 9 am.",
};
/** The switch for notifications on this device. */
export function PushCard() {
  const p = usePush(), [busy, setBusy] = useState(false);
  const run = (f: () => Promise<string | void>) => async () => { setBusy(true); const m = await f(); setBusy(false); if (m) toast(m); };
  return (
    <div className="push" role="group" aria-label="Notifications">
      {p === "home" ? <><p>To get reminders when the planner is closed, add it to your Home Screen:</p><ol><li>Tap the Share button in your browser.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Open the planner from its new icon and come back here.</li></ol><p className="soft small">Needs iOS 16.4 or newer.</p></>
        : p === "blocked" ? <p>Notifications are blocked for this planner. Allow them in your browser or phone settings, then open this page again.</p>
        : <p>{SAYS[p]}</p>}
      {p === "off" && <button type="button" className="btn alt" disabled={busy} onClick={run(pushOn)}>{busy ? "One moment…" : "Turn on notifications"}</button>}
      {p === "on" && <div className="acts"><button type="button" className="btn alt" disabled={busy} onClick={run(pushTest)}>Send a test</button><button type="button" className="btn alt" disabled={busy} onClick={run(pushOff)}>Turn off</button></div>}
    </div>
  );
}
