"use client";
/** The small sounds of writing: a grain of graphite for each letter, a softer rub for the eraser. Off until you switch it on. */
let ctx: AudioContext | null = null, grain: AudioBuffer | null = null, played = 0;

/** Written by hand so the same code can be drawn to a file: a short burst of noise whose pitch drifts like a stroke. */
export function stroke(c: BaseAudioContext, out: AudioNode, t: number, rub: boolean) {
  if (!grain || grain.sampleRate !== c.sampleRate) {
    grain = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = grain.getChannelData(0); let low = 0;
    for (let i = 0; i < d.length; i++) { low = low * 0.72 + (Math.random() * 2 - 1) * 0.28; d[i] = low * (0.55 + 0.45 * Math.sin(i * 0.021) * Math.random()); } // paper is rough, so it stutters a little
  }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), len = rub ? 0.19 : 0.075 + Math.random() * 0.06, v = rub ? 0.22 : 0.17 + Math.random() * 0.08, hz = rub ? 620 : 2300 + Math.random() * 1500;
  s.buffer = grain; f.type = "bandpass"; f.Q.value = rub ? 0.6 : 0.9;
  f.frequency.setValueAtTime(hz, t); f.frequency.linearRampToValueAtTime(hz * (rub ? 1.35 : 0.8 + Math.random() * 0.5), t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * 0.25); g.gain.linearRampToValueAtTime(0, t + len);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.7, len + 0.02);
}
export function scratch(rub: boolean) {
  ctx ??= new AudioContext({ latencyHint: "interactive" });
  void ctx.resume(); played++;
  stroke(ctx, ctx.destination, ctx.currentTime + 0.005, rub);
}
/** For the tests. */
export const scratches = () => played;
