import type { SceneId } from "@/lib/scene-list";

const COLORS = ["#e0525c", "#e3a93c", "#3f9068", "#f08a92", "#5fa3c4", "#9a7bd0"];
/** What hangs on the string goes with the view you chose. Every shape hangs down from 0,0. */
const SHAPES: Record<SceneId, (c: string) => string> = {
  meadow: (c) => `<path d="M-11 0h22L0 24z" fill="${c}"/><path d="M-11 0h22l-2.300 5H-8.700z" fill="#fff" opacity=".35"/>`,
  reef: (c) => `<path d="M0 0v7" stroke="currentColor" stroke-width="1"/><path d="M0 7c13 0 15 12 9 19H-9c-6-7-4-19 9-19z" fill="${c}"/><path d="M0 9v17M-5 10l-2.500 16M5 10l2.500 16" stroke="#fff" stroke-width="1.200" opacity=".55"/>`,
  sky: (c) => `<path d="M0 0v7" stroke="currentColor" stroke-width="1"/><path d="M0 6l3.600 7.600 8.200 1-6 5.700 1.500 8.200L0 24.500l-7.300 4 1.500-8.200-6-5.700 8.200-1z" fill="${c}"/>`,
  koi: (c) => `<path d="M0 0v5" stroke="currentColor" stroke-width="1"/><path d="M-5 5H5v3H-5zM-5 25H5v3H-5z" fill="#6b4630"/><ellipse cy="16.500" rx="11" ry="9.500" fill="${c}"/><path d="M0 7v19M-5.500 8.500q-4 8 0 16M5.500 8.500q4 8 0 16" fill="none" stroke="#fff" opacity=".45"/>`,
  peaks: (c) => `<path d="M0 0v5" stroke="currentColor" stroke-width="1"/><path d="M0 5l7 9H4l6 8H-10l6-8H-7z" fill="${c}"/><path d="M-1.500 22h3v4h-3z" fill="#7a4f3e"/>`,
  desert: (c) => `<path d="M0 0v5" stroke="currentColor" stroke-width="1"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="9" rx="3.200" ry="6" fill="${c}" transform="rotate(${a} 0 15)"/>`).join("")}<circle cy="15" r="3.200" fill="#ffdf70"/>`,
  fuji: (c) => `<path d="M0 0v6" stroke="currentColor" stroke-width="1"/><path d="M0 26L-13 11Q0 0 13 11z" fill="${c}"/><path d="M0 26L-6.500 7M0 26V5.500M0 26L6.500 7" stroke="#fff" stroke-width="1" opacity=".55"/><circle cy="25" r="1.800" fill="#6b4630"/>`,
  cafe: (c) => `<path d="M0 0v5" stroke="currentColor" stroke-width="1"/><path d="M-4 5h8v4h-8z" fill="#6b4630"/><path d="M-4 9Q-10 15-7 21a7.500 7.500 0 0 0 14 0Q10 15 4 9z" fill="${c}"/><path d="M-3 20l2-6 2 6 2-6" fill="none" stroke="#fff" stroke-width="1.100" opacity=".8"/>`,
  festival: (c) => `<path d="M0 0v5" stroke="currentColor" stroke-width="1"/>${[9, 16, 23].map((y, i) => `<circle cy="${y}" r="${5.5 - i}" fill="${i % 2 ? "#ffc23a" : c}"/><circle cy="${y}" r="${2.6 - i * 0.5}" fill="#fff" opacity=".4"/>`).join("")}`,
  trees: (c) => `<path d="M0 0v5" stroke="currentColor" stroke-width="1"/><path d="M-10 13L0 4l10 9z" fill="${c}"/><path d="M-7 13H7v12H-7z" fill="#c99767"/><circle cy="18.500" r="3" fill="#fff0b0"/>`,
  savanna: (c) => `<path d="M0 0v5" stroke="currentColor" stroke-width="1"/><path d="M0 5Q12 12 0 27Q-12 12 0 5z" fill="${c}"/><path d="M0 7v19M0 13l5-3M0 13l-5-3M0 19l4-3M0 19l-4-3" stroke="#fff" stroke-width="1" opacity=".6"/>`,
  jungle: (c) => `<path d="M0 0v5" stroke="currentColor" stroke-width="1"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="9.500" rx="4.600" ry="6" fill="${c}" transform="rotate(${a} 0 15.500)"/>`).join("")}<path d="M0 15.500l4 7" stroke="#ffdf70" stroke-width="2" stroke-linecap="round"/>`,
  lavender: (c) => `<path d="M0 0v5" stroke="currentColor" stroke-width="1"/><path d="M0 5v9" stroke="#6f9a5c" stroke-width="1.600"/>${[[-3, 12], [3, 12], [-3.600, 17], [3.600, 17], [-2.400, 22], [2.400, 22], [0, 26]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="3.400" fill="${c}"/>`).join("")}`,
  village: (c) => `<path d="M0 0v5" stroke="currentColor" stroke-width="1"/><path d="M-2.500 5h5v4h-5z" fill="#d9b45c"/><circle cy="17.500" r="9.500" fill="${c}"/><circle cx="-3.200" cy="14" r="2.500" fill="#fff" opacity=".75"/>`,
};
const N = 16, W = 1000, y = (x: number) => 8 + Math.sin((x / W) * Math.PI) * 18;

export default function Garland({ scene }: { scene: SceneId }) {
  return (
    <svg className="garland" viewBox="0 0 1000 64" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <path d={`M0 8${Array.from({ length: 40 }, (_, i) => `L${(i + 1) * 25} ${y((i + 1) * 25).toFixed(1)}`).join("")}`} fill="none" stroke="currentColor" strokeWidth="1.4" />
      {Array.from({ length: N }, (_, i) => { const x = ((i + 0.5) / N) * W; return <g key={i} transform={`translate(${x} ${y(x).toFixed(1)})`}><g className="hang" style={{ animationDelay: `-${(i * 0.43) % 4}s` }} dangerouslySetInnerHTML={{ __html: SHAPES[scene](COLORS[i % 6]) }} /></g>; })}
    </svg>
  );
}
