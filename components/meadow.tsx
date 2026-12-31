"use client";
import { useEffect, useRef } from "react";
import { startMeadow } from "@/lib/meadow";
import type { Habit } from "@/lib/scene";

/** The living layer of the landscape. Goes inside a .hero that already holds the drawing. `habits` name its flowers, in order. */
export default function Meadow({ habits = [] }: { habits?: Habit[] }) {
  const ref = useRef<HTMLCanvasElement>(null), run = useRef<ReturnType<typeof startMeadow>>(null), key = JSON.stringify(habits);
  useEffect(() => { run.current = startMeadow(ref.current!, ref.current!.closest<HTMLElement>(".hero")!); return () => run.current?.stop(); }, []);
  useEffect(() => run.current?.set(JSON.parse(key)), [key]);
  return <canvas ref={ref} className="meadow" aria-hidden="true" />;
}
