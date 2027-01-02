import { expect, test } from "@playwright/test";
import { local, post, signUp } from "./helpers";

const SIZES: [string, number, number][] = [["small-phone", 320, 640], ["phone", 390, 844], ["phone-sideways", 844, 390], ["big-phone", 700, 900], ["tablet", 820, 1180], ["small-laptop", 1024, 768], ["laptop", 1360, 860], ["wide", 1920, 1080]];
const PAGES = ["today", "calendar", "goals", "journal", "library", "money", "vision", "year", "reset", "settings"];
const at = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return local(d); };

const seed = () => {
  const ops: any[] = [], add = (c: string, id: string, data: object) => ops.push({ c, id, kind: "set", data });
  add("settings", "settings", { name: "Testperson", word: "Successful & Happy", bookTarget: 12, jar: { name: "Emergency fund", target: 500000 } });
  ["Water", "Gym", "Meditation", "Tasks", "Reading every evening"].forEach((name, i) => add("habits", `h${i}`, { name, at: i, per: i === 1 ? 5 : 7 }));
  for (let i = 0; i < 100; i++) add("days", at(-i), { water: i % 9, sleep: 6 + (i % 5) / 2, mood: ["great", "good", "okay", "low", "rough"][i % 5], energy: (i % 10) + 1, journal: i % 3 ? "" : "Averylongwordwithoutanyspacesthatcouldbreakthelayout and a normal sentence after it", glad: { a: i % 4 ? "" : "Time with friends" }, habits: { h0: i % 2 === 0, h1: i % 3 > 0, h2: i % 4 > 0, h3: true } });
  ["Finish the quarterly report and send it to the team for review before lunch", "Call the bank", "Averyveryverylongwordwithoutanyspacesthatcouldbreakthelayoutofthepage"].forEach((text, i) => add("todos", `t${i}`, { text, scope: "daily", period: at(-i), top: at(0), done: i === 1, doneOn: i === 1 ? at(0) : null, at: i }));
  add("goals", "g0", { title: "Reach 1,000 YouTube subscribers", why: "It is the business", cat: "YouTube", due: "2027-09-30", how: "count", target: 1000, count: 162, unit: "subscribers", at: 1 });
  add("goals", "g1", { title: "Build Physique", cat: "Health", due: "2027-12-31", how: "steps", steps: [{ id: "a", text: "Gym five days a week for a month", due: at(-3) }, { id: "b", text: "Reach 72 kg", due: at(9), done: true, doneOn: at(0) }], at: 2 });
  add("goals", "g2", { title: "Money", progress: 0, at: 3 });
  ["Deep Work", "Never Split the Difference", "The 5 AM Club", "Atomic Habits", "Big Trust"].forEach((title, i) => add("books", `b${i}`, { title, author: "Someone", pages: 200 + i * 60, page: i === 4 ? 120 : 200, status: i === 4 ? "reading" : i === 2 ? "want" : "done", color: ["#5f4390", "#a4482a", "#2f6f62", "#33599b", "#c98a2b"][i], doneOn: at(-i), at: i }));
  [0, 0, 1, 2].forEach((d, i) => add("plans", `p${i}`, { text: ["Stand-up with the team", "Edit video", "Dentist", "Flight to Dubai"][i], date: at(d), time: ["11:00", "11:30", "15:00", ""][i], dur: 60 }));
  const m = at(0).slice(0, 7);
  add("money", `${m}-income-salary`, { month: m, kind: "income", name: "Salary", amount: 1234567 });
  add("money", `${m}-expense-rent`, { month: m, kind: "expense", name: "Rent and bills", amount: 345678.5, note: "A longer note about what this covered this month" });
  ["Food", "Travel", "Averyverylongcategorynamewithoutanyspaces", "Shopping", "Family"].forEach((name, i) => add("money", `d${i}`, { month: m, date: `${m}-${String(Math.min(i + 1, +at(0).slice(8))).padStart(2, "0")}`, kind: "expense", name, amount: 1234.5 * (i + 1), note: i % 2 ? "" : "Something with a longer note about what it was", at: i }));
  add("savings", "s", { amount: 125000, note: "First deposit", date: at(0), at: 1 });
  return ops;
};

for (const [name, width, height] of SIZES) test(`${name} ${width}x${height}: nothing is cut off or runs off the side`, async ({ page }) => {
  await signUp(page);
  await post(page, seed());
  await page.setViewportSize({ width, height });
  const bad: string[] = [];
  for (const p of PAGES) {
    await page.goto(`/${p}`);
    await page.locator("section h1").waitFor();
    await page.waitForTimeout(250);
    await page.evaluate(() => document.getAnimations().forEach((a) => { try { a.finish(); } catch {} }));
    bad.push(...(await page.evaluate((p) => {
      const out: string[] = [], w = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth > w) out.push(`${p}: page is ${document.documentElement.scrollWidth} wide in ${w}`);
      for (const e of document.querySelectorAll<HTMLElement>("section button, section a, section input, section select, section textarea, section h1, section h2, nav a, nav button")) {
        if (e.closest(".hero svg,.tl,.bk,#board") || !e.offsetParent) continue;
        const r = e.getBoundingClientRect(), id = `${p}: ${e.tagName} "${(e.getAttribute("aria-label") || e.textContent || "").slice(0, 30)}"`;
        if (r.width && (r.right > w + 1 || r.left < -1)) out.push(`${id} runs off the side (${Math.round(r.left)} to ${Math.round(r.right)})`);
        if (/^H[12]$/.test(e.tagName) && e.scrollWidth > e.clientWidth + 1) out.push(`${id} is cut off`);
        if (w < 821 && /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && parseFloat(getComputedStyle(e).fontSize) < 16) out.push(`${id} makes an iPhone zoom in`);
      }
      for (const c of document.querySelectorAll<HTMLElement>("section .card:not(.tl,.shelf,#board)")) {
        const edge = c.getBoundingClientRect();
        for (const e of c.querySelectorAll<HTMLElement>("span,small,p,b,button")) {
          if (e.closest("svg,.bk,.hc,.week") || !e.offsetParent || e.children.length) continue;
          const r = e.getBoundingClientRect();
          if (r.width && r.right > edge.right + 1) out.push(`${p}: "${e.textContent!.slice(0, 30)}" spills out of its card`);
        }
      }
      return out;
    }, p)));
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}-${p}.png`, fullPage: true });
  }
  if (width <= 820) {
    await page.getByRole("button", { name: "More", exact: true }).click();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}-more.png` });
    await page.getByRole("dialog").getByRole("link", { name: "Library" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Library");
    await expect(page.getByRole("dialog")).toBeHidden();
  }
  expect(bad).toEqual([]);
});

test("sign-in page fits every size", async ({ page }) => {
  for (const [name, width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await page.goto("/signup");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name).toBe(true);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}-signup.png` });
  }
});
