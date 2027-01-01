"use client";
/**
 * The sound of each scene, made by the browser itself: filtered noise for wind and water, short tones for birds and crickets.
 * Everything is written a few seconds ahead with `fill`, so the same code can be played live or drawn to a file by the tests.
 */
type Fill = (from: number, to: number) => void;
type Layer = (c: BaseAudioContext, out: AudioNode) => Fill;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

const noises = new WeakMap<BaseAudioContext, AudioBuffer>();
function noise(c: BaseAudioContext) {
  let b = noises.get(c);
  if (!b) {
    b = c.createBuffer(2, c.sampleRate * 6, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    noises.set(c, b);
  }
  return b;
}
const gain = (c: BaseAudioContext, out: AudioNode, v = 0) => { const g = c.createGain(); g.gain.value = v; g.connect(out); return g; };
/** Endless noise through one filter. */
function bed(c: BaseAudioContext, out: AudioNode, type: BiquadFilterType, freq: number, q: number, v: number) {
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = gain(c, out, v);
  s.buffer = noise(c); s.loop = true;
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  s.connect(f).connect(g); s.start(0, rnd(0, 5));
  return { f: f.frequency, g: g.gain };
}
/** Things that happen now and then: `gap` seconds apart. */
const often = (gap: () => number, make: (t: number) => void): Fill => { let at = -1; return (from, to) => { if (at < from) at = from + rnd(0, gap()); for (; at < to; at += gap()) make(at); }; };
function tone(c: BaseAudioContext, out: AudioNode, t: number, len: number, v: number, freqs: number[], pan = 0) {
  const o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner();
  o.frequency.setValueAtTime(freqs[0], t);
  freqs.slice(1).forEach((f, i) => o.frequency.exponentialRampToValueAtTime(f, t + (len * (i + 1)) / (freqs.length - 1)));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.012, len * 0.25)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  p.pan.value = pan;
  o.connect(g).connect(p).connect(out); o.start(t); o.stop(t + len + 0.02);
}

/** Each wave comes in, breaks and slides back. */
const waves = (v: number, every = 8): Layer => (c, out) => {
  const deep = bed(c, out, "lowpass", 420, 0.4, 0.22 * v), foam = bed(c, out, "bandpass", 2600, 0.35, 0.004);
  return often(() => rnd(every * 0.8, every * 1.25), (t) => {
    const k = rnd(0.65, 1) * v;
    deep.g.setTargetAtTime(0.75 * k, t, 1.1); deep.g.setTargetAtTime(0.2 * v, t + 3, 1.3);
    deep.f.setTargetAtTime(950, t, 1.1); deep.f.setTargetAtTime(380, t + 3, 1.4);
    foam.g.setTargetAtTime(0.12 * k, t + 1.7, 0.45); foam.g.setTargetAtTime(0.004, t + 3.2, 1.3);
  });
};
const wind = (v: number, low = 420): Layer => (c, out) => {
  const a = bed(c, out, "bandpass", low, 0.7, 0.1 * v);
  return often(() => rnd(2.5, 5), (t) => { a.g.setTargetAtTime(rnd(0.08, 0.34) * v, t, 1.6); a.f.setTargetAtTime(rnd(low * 0.7, low * 1.6), t, 1.8); });
};
const birds = (v: number, gap = 4): Layer => (c, out) => {
  const kinds = Array.from({ length: 4 }, () => ({ f: rnd(2300, 4100), pan: rnd(-0.8, 0.8), up: Math.random() < 0.5, n: Math.floor(rnd(2, 6)), step: rnd(0.11, 0.24) }));
  return often(() => rnd(gap * 0.4, gap * 1.6), (t) => {
    const b = kinds[Math.floor(Math.random() * kinds.length)], far = rnd(0.35, 1);
    for (let i = 0; i < b.n; i++) { const f = b.f * rnd(0.95, 1.06); tone(c, out, t + i * b.step, rnd(0.07, 0.13), 0.07 * v * far, b.up ? [f * 0.82, f * 1.12, f] : [f * 1.18, f * 0.86], b.pan); }
  });
};
const crickets = (v: number): Layer => (c, out) => {
  const all = [[4150, -0.6, 0.95], [4480, 0.55, 1.3], [3900, 0.1, 1.7]].map(([f, pan, gap]) => often(() => rnd(gap * 0.9, gap * 1.15), (t) => { for (let i = 0; i < 4; i++) tone(c, out, t + i * 0.042, 0.034, 0.018 * v, [f, f * 1.01], pan); }));
  return (a, b) => all.forEach((f) => f(a, b));
};
const fire = (v: number): Layer => (c, out) => {
  bed(c, out, "lowpass", 170, 0.5, 0.3 * v);
  const spit = c.createBiquadFilter(); spit.type = "highpass"; spit.frequency.value = 900; spit.connect(out);
  return often(() => (Math.random() < 0.25 ? rnd(0.3, 0.9) : rnd(0.02, 0.2)), (t) => {
    const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(), len = rnd(0.004, 0.022), big = Math.random() < 0.06 ? 2.2 : 1;
    s.buffer = noise(c); p.pan.value = rnd(-0.25, 0.25);
    g.gain.setValueAtTime(rnd(0.05, 0.22) * v * big, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len * big);
    s.connect(g).connect(p).connect(spit); s.start(t, rnd(0, 5)); s.stop(t + len * big + 0.01);
  });
};
const stream = (v: number): Layer => (c, out) => {
  bed(c, out, "bandpass", 1100, 0.5, 0.06 * v); bed(c, out, "lowpass", 320, 0.4, 0.12 * v);
  return often(() => rnd(0.03, 0.26), (t) => { const f = rnd(420, 1250); tone(c, out, t, rnd(0.03, 0.09), rnd(0.008, 0.035) * v, [f, f * rnd(1.25, 1.8)], rnd(-0.5, 0.5)); });
};
const under: Layer = (c, out) => {
  const a = bed(c, out, "lowpass", 210, 0.6, 0.55), swell = often(() => rnd(4, 7), (t) => { a.g.setTargetAtTime(rnd(0.4, 0.8), t, 2); a.f.setTargetAtTime(rnd(160, 290), t, 2); });
  const bubbles = often(() => rnd(1.2, 5), (t) => { const pan = rnd(-0.6, 0.6); let at = t; for (let i = Math.floor(rnd(2, 8)); i > 0; i--) { const f = rnd(260, 620); tone(c, out, at, rnd(0.05, 0.11), rnd(0.03, 0.08), [f, f * rnd(1.5, 2.3)], pan); at += rnd(0.05, 0.16); } });
  return (x, y) => { swell(x, y); bubbles(x, y); };
};
const chimes = (v: number): Layer => (c, out) => often(() => rnd(4, 10), (t) => {
  const f = [784, 880, 1047, 1175, 1319][Math.floor(rnd(0, 5))], pan = rnd(-0.5, 0.5);
  [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(([k, a]) => tone(c, out, t, 2.8 / Math.sqrt(k), 0.028 * v * a, [f * k, f * k], pan));
});

/** Rain on glass: a soft hiss, and drops that tap. */
const rain = (v: number): Layer => (c, out) => {
  const a = bed(c, out, "highpass", 2400, 0.3, 0.035 * v); bed(c, out, "bandpass", 700, 0.4, 0.09 * v);
  const gusts = often(() => rnd(3, 7), (t) => a.g.setTargetAtTime(rnd(0.022, 0.06) * v, t, 1.5)), drops = often(() => rnd(0.04, 0.3), (t) => { const f = rnd(900, 2600); tone(c, out, t, rnd(0.015, 0.04), rnd(0.006, 0.03) * v, [f, f * 0.6], rnd(-0.8, 0.8)); });
  return (x, y) => { gusts(x, y); drops(x, y); };
};
const cascade = (v: number): Layer => (c, out) => {
  const a = bed(c, out, "lowpass", 620, 0.3, 0.3 * v); bed(c, out, "bandpass", 2100, 0.3, 0.05 * v);
  return often(() => rnd(2, 5), (t) => a.g.setTargetAtTime(rnd(0.24, 0.36) * v, t, 1.4));
};
/** Fireworks a long way off. */
const booms = (v: number): Layer => (c, out) => {
  const low = c.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 260; low.connect(out);
  return often(() => rnd(3, 9), (t) => { const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = noise(c); p.pan.value = rnd(-0.7, 0.7); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(rnd(0.25, 0.6) * v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1); s.connect(g).connect(p).connect(low); s.start(t, rnd(0, 4)); s.stop(t + 1.2); });
};

type Part = "morning" | "day" | "evening" | "night";
const BY: Record<string, (dark: boolean, part: Part) => Layer[]> = {
  meadow: (dark, p) => [wind(0.55), dark ? crickets(1) : birds(1, p === "morning" ? 2.6 : 4.5)],
  reef: () => [under],
  sky: (dark) => [waves(0.75), fire(0.75), ...(dark ? [] : [birds(0.45, 9)])],
  koi: (dark) => [stream(1.25), dark ? crickets(0.6) : birds(0.6, 6)],
  village: () => [wind(0.8, 330), chimes(1), fire(0.35)],
  peaks: (dark) => [wind(1.1, 380), dark ? crickets(0.6) : birds(0.7, 6)],
  desert: (dark) => [wind(1.25, 300), chimes(0.4), ...(dark ? [crickets(0.45)] : [])],
  cafe: () => [rain(1), fire(0.12)],
  festival: (dark) => [stream(0.7), chimes(1.1), ...(dark ? [booms(0.6)] : [birds(0.5, 7)])],
  trees: (dark) => [wind(0.6), ...(dark ? [crickets(0.9)] : [birds(1, 3.5)])],
  savanna: (dark) => [wind(0.8, 340), dark ? crickets(1) : birds(0.6, 6)],
  jungle: (dark) => [cascade(0.8), dark ? crickets(0.7) : birds(1.1, 2.6)],
  lavender: (dark) => [wind(0.6, 480), dark ? crickets(0.9) : birds(0.8, 5)],
  fuji: (dark) => [waves(0.38, 6), wind(0.35), dark ? crickets(0.7) : birds(0.7, 5)],
};
export function layers(c: BaseAudioContext, out: AudioNode, scene: string, part: string): Fill {
  const all = (BY[scene] ?? BY.meadow)(part === "night" || part === "evening", part as Part).map((l) => l(c, out));
  return (a, b) => all.forEach((f) => f(a, b));
}

const AHEAD = 4; // seconds written in advance, so a busy page never makes a gap
let ctx: AudioContext | null = null, main: GainNode | null = null, now: { key: string; stop: () => void } | null = null;
let loud = 0.6;
const wake = () => { if (now && !document.hidden) void ctx?.resume(); };

export function play(scene: string, part: string) {
  const key = `${scene} ${part === "night" || part === "evening"} ${part === "morning"}`;
  if (now?.key === key) return;
  now?.stop();
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "playback" });
    main = gain(ctx, ctx.destination, loud);
    // browsers stay silent until you touch the page, and there is no point playing to a hidden one
    for (const e of ["pointerdown", "keydown", "touchend"]) document.addEventListener(e, wake, { passive: true });
    document.addEventListener("visibilitychange", () => (document.hidden ? void ctx?.suspend() : wake()));
  }
  const c = ctx, g = gain(c, main!), fill = layers(c, g, scene, part);
  let to = c.currentTime;
  const more = () => { const end = c.currentTime + AHEAD; if (end > to) { fill(Math.max(to, c.currentTime + 0.05), end); to = end; } };
  g.gain.setTargetAtTime(1, c.currentTime, 0.7);
  more();
  const timer = setInterval(more, 1000);
  now = { key, stop: () => { clearInterval(timer); g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, c.currentTime, 0.35); setTimeout(() => g.disconnect(), 2200); } };
  wake();
}
export function hush() {
  now?.stop();
  now = null;
  setTimeout(() => { if (!now) void ctx?.suspend(); }, 2300);
}
export function volume(v: number) {
  loud = v * v * 1.6; // ears hear loudness on a curve
  if (main && ctx) main.gain.setTargetAtTime(loud, ctx.currentTime, 0.08);
}
/** For the tests. */
export const sounding = () => ({ key: now?.key ?? null, state: ctx?.state ?? "none", loud });
