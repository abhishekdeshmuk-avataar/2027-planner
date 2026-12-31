"use client";
import { bounce } from "@/lib/ui";

export const MOODS = [
  ["great", "Great", "#ee7f58", "M15 28q9 12 18 0z"], ["good", "Good", "#f7bf62", "M15 29q9 8 18 0"], ["okay", "Okay", "#98c4a0", "M16 31h16"],
  ["low", "Low", "#86a6e0", "M16 33q8-6 16 0"], ["rough", "Rough", "#7d5bb0", "M15 35q9-11 18 0"],
] as const;
type Mood = (typeof MOODS)[number];
export const moodOf = (id?: string): Mood | undefined => MOODS.find((m) => m[0] === id);

export const Face = ({ mood, width }: { mood: Mood; width?: number }) => (
  <svg viewBox="0 0 48 48" width={width} aria-hidden="true">
    <circle cx="24" cy="24" r="22" fill={mood[2]} />
    <path d="M6 32a22 22 0 0 0 36 0 20 20 0 0 1-36 0z" fill="#35264a" opacity=".13" />
    <circle cx="17" cy="20" r="2.7" fill="#35264a" /><circle cx="31" cy="20" r="2.7" fill="#35264a" />
    <path d={mood[3]} fill={mood[0] === "great" ? "#35264a" : "none"} stroke="#35264a" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const MoodPicker = ({ value, onPick }: { value?: string | null; onPick: (v: string | null) => void }) => (
  <div className="moods">
    {MOODS.map((m) => (
      <button type="button" key={m[0]} aria-pressed={value === m[0]} onClick={(e) => (bounce(e.currentTarget.querySelector("svg")), onPick(value === m[0] ? null : m[0]))}><Face mood={m} />{m[1]}</button>
    ))}
  </div>
);
