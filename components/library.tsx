"use client";
import { monday, shift } from "@/lib/dates";
import { list, pagesOn } from "@/lib/logic";
import { now, useStore } from "@/lib/store";
import { editBook } from "./dialogs";
import Shelf from "./shelf";
import { IconButton, Num } from "./ui";

export default function Library() {
  useStore();
  const week = [0, 1, 2, 3, 4, 5, 6].reduce((a, i) => a + pagesOn(shift(monday(now), i)), 0);
  const stats: [number, string][] = [[list("books").filter((b) => b.status === "reading").length, "reading now"], [pagesOn(now), "pages today"], [week, "pages this week"]];
  return (
    <>
      <div className="card shelf">
        <div className="row shead"><h1>Library</h1><IconButton name="plus" label="Add a book" onClick={() => editBook()} /></div>
        <Shelf />
      </div>
      <div className="card stats">{stats.map(([v, l]) => <div key={l}><Num>{v}</Num>{l}</div>)}</div>
    </>
  );
}
