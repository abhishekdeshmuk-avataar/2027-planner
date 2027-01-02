/** Smooth chance, for painting stone point by point. */
const GRAIN = Float32Array.from({ length: 4096 }, (_, i) => { const n = Math.sin(i * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); });
const hash = (x: number, y: number) => GRAIN[(Math.imul(x, 374761) + Math.imul(y, 668265) + ((x * y) | 0)) & 4095];
export const grain = (x: number, y: number) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(X, Y) * (1 - a) + hash(X + 1, Y) * a) * (1 - b) + (hash(X, Y + 1) * (1 - a) + hash(X + 1, Y + 1) * a) * b; };
export const ridge = (x: number, y: number) => { let s = 0, a = 0.56, f = 1; for (let i = 0; i < 4; i++) { const n = 1 - Math.abs(grain(x * f + i * 17, y * f * 0.42 + i * 9) * 2 - 1); s += n * n * a; a *= 0.5; f *= 2.05; } return s; };
export const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
