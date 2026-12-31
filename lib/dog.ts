"use client";
export type Trick = "pet" | "ball" | "party";
/** Asks the dog to do something, from anywhere. */
export const dogDo = (what: Trick) => dispatchEvent(new CustomEvent("dog", { detail: what }));
