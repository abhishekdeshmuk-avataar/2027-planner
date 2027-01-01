"use client";
import { useRef, useState } from "react";
import { cfg, overall } from "@/lib/logic";
import { now, reload, save, unsent, useStore } from "@/lib/store";
import { openDialog, toast } from "@/lib/ui";
import { pickTheme } from "@/lib/theme";
import { THEMES, themeOf } from "@/lib/theme-list";
import { pushOff } from "@/lib/push-client";
import { gifts } from "@/lib/pet-mind";
import { PETS, petOf } from "@/lib/pets";
import { plural, short } from "@/lib/dates";
import { PetArt } from "./pet-art";
import { THINGS } from "./pet-props";
import { CitySettings } from "./city";
import { PushCard } from "./push";
import { Scenes } from "./scene";
import { SoundSettings } from "./sound";
import { Field, FormDialog, Icon, Pick } from "./ui";

const post = (url: string, body?: unknown) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }).catch(() => null);

export default function Settings() {
  const { status } = useStore(), file = useRef<HTMLInputElement>(null), [busy, setBusy] = useState(false), c = cfg(), found = gifts();
  const profile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    save("settings", "settings", { name: v.name.trim(), word: v.word.trim() });
    toast("Saved");
  };
  const keep = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    save("settings", "settings", { petName: v.petName.trim(), birthday: v.birthday || "", petQuiet: v.petQuiet || "" });
    toast("Saved");
  };
  const password = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, r = await post("/api/auth/password", Object.fromEntries(new FormData(form)));
    if (r?.ok) form.reset();
    toast(r?.ok ? "Password changed. Other devices are signed out" : (await r?.json().catch(() => null))?.error ?? "That did not work. Check your connection");
  };
  const backup = async () => {
    const r = await fetch("/api/data", { cache: "no-store" }).catch(() => null);
    if (!r?.ok) return toast("The backup did not download. Check your connection");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "planner", exported: now, collections: await r.json() }, null, 1)], { type: "application/json" }));
    a.download = `planner-${now}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const bring = async (f: File) => {
    const text = await f.text();
    openDialog(
      <FormDialog title="Bring in this file?" save="Import" onSave={() => void run(text)}><p>Entries in the file replace ones with the same id. Everything else you have stays.</p></FormDialog>,
    );
  };
  const run = async (text: string) => {
    setBusy(true);
    const r = await fetch("/api/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: text }).catch(() => null), b = await r?.json().catch(() => null);
    if (r?.ok) await reload();
    setBusy(false);
    toast(r?.ok ? `Imported ${b.imported} entries${b.skippedPhotos ? `. ${b.skippedPhotos} photos were not in the file` : ""}` : b?.error ?? "The import did not work. Check your connection");
  };
  const leave = async () => {
    await pushOff(); // the next person on this device should not get your reminders
    const r = await post("/api/auth/signout");
    r?.ok ? location.assign("/signin") : toast("Could not sign out. Check your connection");
  };
  const signOut = () => (unsent() ? openDialog(<FormDialog title="Some changes are not saved yet" save="Sign out anyway" onSave={() => void leave()}><p>They stay on this device and are saved the next time you sign in here.</p></FormDialog>) : void leave());
  return (
    <>
      <div className="head"><h1>Settings</h1></div>
      <div className="grid">
        <div className="card c12"><h2 id="themes">Theme</h2>
          <div className="themes" role="group" aria-labelledby="themes">
            {THEMES.map((t) => (
              <button key={t.id} className="theme" aria-pressed={themeOf(c.theme).id === t.id} onClick={(e) => themeOf(c.theme).id !== t.id && pickTheme(t.id, e.currentTarget)}>
                <span className="peek" data-theme={t.id} aria-hidden="true"><i /><i /><i /><i /></span><span><b>{t.name}</b><small>{t.note}</small></span><span className="on-now" aria-hidden="true"><Icon name="check" /></span>
              </button>
            ))}
          </div>
        </div>
        <div className="card c12"><h2 id="scenes">Your view</h2><p className="soft">The scene at the top of Today and Vision. It works with any theme.</p><Scenes labelledby="scenes" /><SoundSettings /><CitySettings /></div>
        <div className="card c12"><h2 id="pets">Your pet</h2><p className="soft">It walks along the bottom of the page and tells you what is due.</p>
          <div className="pets" role="group" aria-labelledby="pets">{PETS.map(([id, name]) => <button key={id} type="button" className="petpick" aria-pressed={petOf(c.pet) === id} onClick={() => save("settings", "settings", { pet: id })}><PetArt pet={id} /><b>{name}</b></button>)}</div>
          <form className="petform" onSubmit={keep} key={`${c.petName}${c.birthday}${c.petQuiet}`}><Field label="What is it called?" name="petName" value={c.petName} maxLength={16} autoComplete="off" /><Field label="Your birthday" name="birthday" type="date" value={c.birthday} max={now} /><Pick label="Whispers at night" name="petQuiet" value={c.petQuiet || ""} options={[["", "Never"], ["20", "From 8 pm"], ["21", "From 9 pm"], ["22", "From 10 pm"], ["23", "From 11 pm"]]} /><div><button className="btn">Save pet</button></div></form>
          <p className="soft petnote">Keep a streak to dress it up: a gold star at 7 days, a cape at 30 and a crown at 100. You are at {plural(overall().n, "day")}.</p>
          {!!found.length && <><h3>Gifts it found for you</h3><ul className="shelfgifts">{found.map(([d, g]) => <li key={d} title={`${g}, ${short(d)}`}><svg viewBox="-5 -8 24 26" role="img" aria-label={`${g}, ${short(d)}`}>{THINGS[g]}</svg></li>)}</ul></>}
        </div>
        <form className="card c6 stack" onSubmit={profile} key={`${c.name}${c.word}`}><h2>You</h2><Field label="Name" name="name" value={c.name} maxLength={60} /><Field label="Word for 2027" name="word" value={c.word} maxLength={60} /><div><button className="btn">Save</button></div></form>
        <form className="card c6 stack" onSubmit={password}><h2>Password</h2><Field label="Current password" name="current" type="password" autoComplete="current-password" required /><Field label="New password" name="next" type="password" autoComplete="new-password" minLength={10} maxLength={200} required /><div><button className="btn">Change password</button></div></form>
        <div className="card c6 stack"><h2>Your data</h2><p className="soft">A backup holds everything except the photos themselves.</p><div className="acts"><button className="btn" onClick={backup}>Download a backup</button><button className="btn alt" disabled={busy} onClick={() => file.current!.click()}>{busy ? "Importing…" : "Import a file"}</button></div><input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void bring(f); }} /></div>
        <div className="card c6 stack"><h2>Reminders on this device</h2><PushCard /></div>
        <div className="card c6 stack"><h2>This device</h2><p className="soft">{status === "saved" ? "Everything is saved." : status === "saving" ? "Saving…" : "Offline. Changes are kept here until you’re back."}</p><div className="acts"><button className="btn alt" onClick={signOut}>Sign out</button></div></div>
      </div>
    </>
  );
}
