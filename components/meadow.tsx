"use client";
import { useEffect, useRef } from "react";
import { startMeadow } from "@/lib/meadow";

/** The living layer of the landscape. Goes inside a .hero that already holds the drawing. */
export default function Meadow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => startMeadow(ref.current!, ref.current!.closest<HTMLElement>(".hero")!), []);
  return <canvas ref={ref} className="meadow" aria-hidden="true" />;
}
