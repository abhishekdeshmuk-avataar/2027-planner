import type { ReactNode } from "react";
import type { Pet } from "@/lib/pets";
import type { Thing, Wear } from "@/lib/pet-mind";
import { Behind, Glasses, Mouth, OnBack, OnHead, OnNeck, Props, Umbrella } from "./pet-props";

const INK = "#3b2a33";
/** Eyes that blink, smile when it is pleased and close when it sleeps. Each eye is [x, y, size]. */
const Eyes = ({ at, ink = INK }: { at: [number, number, number][]; ink?: string }) => (
  <>
    <g className="deye">{at.map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill={ink} /><circle cx={x + r * 0.35} cy={y - r * 0.38} r={r * 0.34} fill="#fff" /></g>)}</g>
    <path className="dglad" d={at.map(([x, y]) => `M${x - 2.4} ${y + 1.2}q2.4-3.400 4.800 0`).join("")} fill="none" stroke={ink} strokeWidth="1.500" strokeLinecap="round" />
    <path className="dshut" d={at.map(([x, y]) => `M${x - 2.2} ${y + 0.3}q2.200 1.700 4.400 0`).join("")} fill="none" stroke={ink} strokeWidth="1.300" strokeLinecap="round" />
  </>
);
const line = (d: string, stroke: string, w: number) => <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const cheeks = (...at: [number, number][]) => at.map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="2.300" ry="1.400" fill="#f58fa3" opacity=".55" />);

type Look = {
  fur: string; shade: string; belly: string; foot: string; farFoot: string; leg?: string; farLeg?: string; collar?: string; bell?: boolean;
  head: ReactNode; tail: ReactNode; low?: ReactNode; marks?: ReactNode; lowMarks?: ReactNode; napMarks?: ReactNode;
};
const LOOKS: Record<Pet, Look> = {
  dog: {
    fur: "#e59a55", shade: "#c97b3c", belly: "#fff3e1", foot: "#fff3e1", farFoot: "#e8d3ba", collar: "#d5483c",
    tail: <>{line("M20 31C8 28 6 15 14 12.5c6-1.5 8.5 4 5 7", "#e59a55", 7.5)}{line("M11.5 21c-.5-4 1-6 3.5-6.2", "#fff3e1", 2.6)}</>,
    low: line("M20 54C9 55 6 47 12 43.5", "#e59a55", 7),
    head: <>
      <path d="M53 13L52 1.5q6 1 9 7zM64 8.5L68.5 0q3 5 2 11z" fill="#c97b3c" /><path d="M54.8 11L54.3 4.5q3 1 4.7 4z" fill="#f6c2a4" />
      <path d="M50 17C50 8.5 56 5 62.5 5S74 9 74.5 15c3 .5 5.5 2.5 5.5 5.5 0 4-4 6-9 6.5-3 2-6 2.5-9 2.5C54.5 29.5 50 24.5 50 17z" fill="#e59a55" />
      <path d="M58 22c2-4 7-6 11.5-6 5 0 10.5 1 10.5 4.5 0 4-4 6-9 6.5-3 2-6 2.5-9 2.5-3.5 0-5.5-3-4-7.5z" fill="#fff3e1" />
      <ellipse cx="78" cy="18.2" rx="2.7" ry="2.1" fill={INK} />{line("M77.5 20.5q-.5 3-4.5 2.8", INK, 1.2)}
      <Eyes at={[[67, 14, 1.9]]} /><ellipse cx="65.5" cy="9.8" rx="1.7" ry="1" fill="#fff3e1" />
    </>,
  },
  cat: {
    fur: "#8f97ad", shade: "#6c748c", belly: "#f7f5f4", foot: "#f7f5f4", farFoot: "#cfd1da", collar: "#3f9aa8", bell: true,
    tail: <>{line("M19 30C7 30 4 20 8 12c2-4.500 7-5 7.500-1", "#8f97ad", 5.6)}{line("M8.300 11.500c2-4 6.700-4.500 7.200-.5", "#6c748c", 5.6)}</>,
    low: <>{line("M21 54.500C8 57 3 50 8 44", "#8f97ad", 5.6)}{line("M6.400 48.500q-.8-2.500 1.600-4.500", "#6c748c", 5.6)}</>,
    marks: line("M30 24.500l1.500 8M38 24.500l1 8.500M46 23.500l.5 8", "#6c748c", 2.8), lowMarks: line("M25.500 34l7 4.500M21.500 41l8 3.500M31 29l5 5", "#6c748c", 2.8), napMarks: line("M30 34.500l2 6M40 34l1 7M49 36.500l-.500 6", "#6c748c", 2.8),
    head: <>
      <path d="M50.500 14L50 1.200q7 2 11 7zM66 8L75.500 1q1.500 7-.5 12.500z" fill="#8f97ad" /><path d="M52.500 10.500l-.3-5.800q3.500 1.300 5.500 4zM69.500 8.300l4.200-3.600q.7 3.500-.2 6.300z" fill="#f4b3bd" />
      <ellipse cx="63" cy="17.500" rx="14.500" ry="11.800" fill="#8f97ad" />{line("M60 6.800v4M64 6.200v4.800M68 6.800v4", "#6c748c", 2)}
      <path d="M57 22.500q0-4.500 9-4.700 9.300 0 9.300 4.500-3.800 7-12.300 7-4.700 0-6-6.800z" fill="#f7f5f4" />
      <path d="M64.800 19.300h4l-2 2.200z" fill="#e8798c" />{line("M66.800 21.400q-.3 2.600-3 2.300M66.800 21.400q.4 2.600 3 2.300", INK, 1)}
      <path d="M50 19.500l-6-1.300M50.300 22.500l-6 .8M76.300 19.500l5.700-1.300M76 22.500l5.700 .8" stroke="#fff" strokeWidth=".8" strokeLinecap="round" opacity=".9" />
      <Eyes at={[[59.500, 15.800, 2.2], [72, 15.800, 2.1]]} />
    </>,
  },
  cow: {
    fur: "#fffaf3", shade: "#e3d8cf", belly: "#fffaf3", foot: "#6b5560", farFoot: "#54434c", farLeg: "#dccfc6", collar: "#c8553d", bell: true,
    tail: <>{line("M18 27C9 27 8 36 9 42", "#e3d8cf", 2.6)}<path d="M9 40q-4 5-1 9.500 4.500-.5 4-5.500 0-3-3-4z" fill="#5a4450" /></>,
    low: <>{line("M20 53C12 54 8 51 7 47", "#e3d8cf", 2.6)}<path d="M7.500 48.500q-5-1-5.500-5.500 4-2 6.500 1 1.500 2.500-1 4.500z" fill="#5a4450" /></>,
    marks: <><path d="M22 25.500q8-4 13 .5 3 6-3 8.500-8 2-11-2-1.500-4 1-7zM43 37q8-3 12 1.500-1 5-6 5.800-7 .5-8-3 0-3 2-4.300z" fill="#5a4450" /><ellipse cx="33" cy="46.500" rx="5" ry="2.400" fill="#f6b3bb" /></>,
    lowMarks: <path d="M24 37q7-7 12-3 2 6-4 9.500-7 3-10.500 0 0-4 2.500-6.500zM43 30q5-3 8 0 0 5-4 6-4-1-4-6z" fill="#5a4450" />, napMarks: <path d="M17 41q7-7 15-5 3 5-3 9-8 3-13 0-1-2 1-4zM43 36.500q8 0 10 5-2 5-7 4-5-3-3-9z" fill="#5a4450" />,
    head: <>
      {line("M55 7Q51.500 3.500 53.500 .5M70 7q4-3 2.500-6.300", "#d9c9a8", 3)}
      <path d="M53 12q-8-3.500-10 .5 2 5.500 10 4.500zM72 12q7.500-4 9.500 0-1.500 5.500-9 4.700z" fill="#5a4450" /><path d="M51 13.300q-4-1.500-5.500 0 2 2.700 6 2zM74 13.300q4-2 5.300 0-1.800 2.700-5.300 2.200z" fill="#f6b3bb" />
      <path d="M51.500 15C51.500 8 56.500 5 62.500 5S73.500 8 73.500 15c0 8-3 14.500-11 14.500S51.500 23 51.500 15z" fill="#fffaf3" /><path d="M52 12.500C53 7.500 57 5 62 5c1 5-1 11-5.500 13.500-3.500 .5-5-2.500-4.500-6z" fill="#5a4450" />
      <rect x="52" y="19" width="22" height="11.500" rx="5.700" fill="#f6b3bb" /><ellipse cx="58.500" cy="23.300" rx="1.300" ry="1.700" fill="#c97583" /><ellipse cx="68" cy="23.300" rx="1.300" ry="1.700" fill="#c97583" />{line("M59.500 27q3.800 1.800 7.500 0", "#a95867", 1)}
      <Eyes at={[[69, 14.300, 1.9]]} /><circle cx="57.500" cy="14.300" r="3" fill="#fffaf3" /><Eyes at={[[57.500, 14.300, 1.9]]} />
    </>,
  },
  goat: {
    fur: "#f3e6d2", shade: "#d3bb9b", belly: "#fffaf0", foot: "#75604f", farFoot: "#5e4c40", farLeg: "#d8c3a6", collar: "#4f8a5b", bell: true,
    tail: <path d="M20 29Q12 27 10 18q6-1 10 4.500 2 4 0 6.500z" fill="#fffaf0" stroke="#d3bb9b" strokeWidth=".8" />, low: <path d="M21 53q-9 1-12-6 5-3 10-.500z" fill="#fffaf0" stroke="#d3bb9b" strokeWidth=".8" />,
    marks: <path d="M17.500 30q2-7 12-6.700 16 1 23-2.300 5 2 5.500 6-8 4.500-19 4.300-14-.8-21.500-1.300z" fill="#c69a6b" />, lowMarks: <path d="M44 24C33 27 23 35 20.500 44q9-1 15-7 7-6 12-6z" fill="#c69a6b" />, napMarks: <path d="M11 45q3-10.500 25-11 12 .5 18 6-9 2-20 1.500-15 0-23 3.500z" fill="#c69a6b" />,
    head: <>
      {line("M59.500 7.500C58 1 52 -1.500 47.500 1.500", "#a58d6e", 3.8)}{line("M67 7C67 1 62.500-2 57.500-1.500", "#bba383", 3.8)}{line("M57 2.300l-1.800 1.800M53 .4l-.8 2M64.300 1.200l-2 1.500M61-1.300l-.8 2", "#8d7557", .9)}
      <path d="M54 12.500q-7.500 0-9.500 7 5 3 10-2.500zM72 11.500q6 .5 7.500 6.500-4.500 2-8.300-2z" fill="#c69a6b" />
      <path d="M52.500 15C52 8.500 57 5.500 63 5.500c6.500 0 10 4 10.500 9 .5 6.500-2 15-9.500 15S53 22 52.500 15z" fill="#f3e6d2" /><path d="M61 5.700q4-.7 6.500 .8l-1.500 12q-2.500 1.500-4 0z" fill="#fffaf0" />
      <path d="M57 22q0-4 7-4t7.300 4q0 7.500-7.300 7.500T57 22z" fill="#fffaf0" /><path d="M61 28.500q3 1.500 6 0-.5 6-3.500 8-2.500-3-2.500-8z" fill="#fffaf0" stroke="#d3bb9b" strokeWidth=".7" />
      <path d="M61.700 21h4.800l-2.400 2z" fill="#a8716b" />{line("M64.100 23q-.2 2.300-2.700 2.200M64.100 23q.3 2.300 2.700 2.200", INK, 1)}{cheeks([57, 20.500], [71, 20.500])}
      <Eyes at={[[58.500, 15, 1.9], [69.500, 15, 1.9]]} />
    </>,
  },
  rabbit: {
    fur: "#fff6ef", shade: "#e5d3c8", belly: "#ffffff", foot: "#ffffff", farFoot: "#ecdcd2", farLeg: "#e5d3c8",
    tail: <circle cx="15.500" cy="30" r="5.500" fill="#fff" stroke="#e5d3c8" strokeWidth=".8" />, low: <circle cx="18" cy="50" r="5.500" fill="#fff" stroke="#e5d3c8" strokeWidth=".8" />,
    marks: <path d="M18 29q5-7 16-5.500 9 .8 15-1.500 0 6-8 8-13 3-23-1z" fill="#d9b49d" opacity=".75" />, lowMarks: <path d="M44 24C34 27 25 33 21.500 41q9 0 15-6 6-6 10-7z" fill="#d9b49d" opacity=".75" />, napMarks: <path d="M12 43q5-8.500 24-9 10 .5 16 4.500-9 3-20 3-13 0-20 1.500z" fill="#d9b49d" opacity=".75" />,
    head: <>
      <path d="M56.500 9.500C48 5.500 41.500-1 43.500-4.500S57 0 61 7.500zM63.500 7.500C58.500 1 55.500-6.500 59-8.200S69-1 69 7.500z" fill="#d9b49d" /><path d="M56.300 7.300C50.500 4 45.500-.5 46-2.500s8 2 12 7.800zM64.200 5.500C61 .5 58.700-4.800 60.300-5.700S66.500-.5 66.800 5.500z" fill="#f7bcc4" />
      <ellipse cx="63" cy="17.500" rx="13.800" ry="12" fill="#fff6ef" /><path d="M51 12q4-6.500 12-6.500-1 6-5.500 8.500-4 1.500-6.500-2z" fill="#d9b49d" opacity=".75" />
      <ellipse cx="67.500" cy="21.800" rx="6.800" ry="5" fill="#fff" /><path d="M65.800 18.800h4l-2 2.200z" fill="#ec8799" />{line("M67.800 21q-.3 2.400-2.700 2.200M67.800 21q.3 2.400 2.700 2.200", INK, 1)}<path d="M66.500 23.600h2.700v2.700q-1.300 .8-2.700 0z" fill="#fff" stroke="#d9c6bb" strokeWidth=".5" />{cheeks([57.500, 21], [75, 20.500])}
      <Eyes at={[[60.500, 15.300, 2.2], [73, 15.300, 2]]} />
    </>,
  },
  panda: {
    fur: "#fdfbf7", shade: "#ddd8d6", belly: "#fdfbf7", foot: "#3a3744", farFoot: "#2b2935", leg: "#3a3744", farLeg: "#2b2935",
    tail: <circle cx="16.500" cy="33" r="4" fill="#fdfbf7" stroke="#ddd8d6" strokeWidth=".8" />, low: <circle cx="18.500" cy="51" r="4" fill="#fdfbf7" stroke="#ddd8d6" strokeWidth=".8" />,
    marks: <path d="M46.500 22.700q7.500-2 11.500 .5 5 8 1.500 18-5 3-10 2.500-5.500-10-3-21z" fill="#3a3744" />, lowMarks: <path d="M41 25q9-3 18 2.500 2 7 .5 14-9 2-15-3-4-6-3.500-13.500z" fill="#3a3744" />, napMarks: <path d="M41 34.300q14 1 17.500 9 .5 7-3 11-8 2-13 1-5-10-1.500-21z" fill="#3a3744" />,
    head: <>
      <circle cx="52.500" cy="7.500" r="5" fill="#3a3744" /><circle cx="73" cy="7" r="4.800" fill="#3a3744" /><ellipse cx="63" cy="17" rx="15" ry="12.600" fill="#fdfbf7" />
      <ellipse cx="57.500" cy="16.500" rx="4" ry="4.800" fill="#3a3744" transform="rotate(28 57.500 16.500)" /><ellipse cx="71.500" cy="16.500" rx="3.800" ry="4.700" fill="#3a3744" transform="rotate(-28 71.500 16.500)" />
      <ellipse cx="65" cy="21" rx="2.300" ry="1.600" fill={INK} />{line("M65 22.300q-.3 2.400-2.800 2.200M65 22.300q.3 2.400 2.800 2.200", INK, 1)}{cheeks([53.500, 23], [75, 22.500])}
      <g className="deye">{[[58.300, 15.900], [71, 15.900]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="1.900" fill="#fff" /><circle cx={x + 0.3} cy={y + 0.1} r="1.200" fill={INK} /></g>)}</g>
      <path className="dglad" d="M56 17q2.300-3.200 4.600 0M68.700 17q2.300-3.200 4.600 0" fill="none" stroke="#fff" strokeWidth="1.400" strokeLinecap="round" /><path className="dshut" d="M56 16.300q2.300 1.700 4.600 0M68.700 16.300q2.300 1.700 4.600 0" fill="none" stroke="#fff" strokeWidth="1.300" strokeLinecap="round" />
    </>,
  },
  pig: {
    fur: "#f7b3bc", shade: "#e58f9d", belly: "#fbcdd2", foot: "#a8606e", farFoot: "#8f4f5d", collar: "#5d7fc4",
    tail: line("M18 30c-5 1-8-2-6-5s6-1 4.500 2-7 2-8.500-2", "#e58f9d", 2.6), low: line("M19 52c-5 1-8-2-6-5s6-1 4.500 2-7 2-8.500-2", "#e58f9d", 2.6),
    head: <>
      <path d="M52 13.500Q47.500 6 51.500 1.500q7.500 .5 9.500 7zM66 8q3-6.500 9.500-6.500 2.500 5.500-1.500 11.500z" fill="#e58f9d" />
      <ellipse cx="63" cy="17.300" rx="14.300" ry="12.300" fill="#f7b3bc" />{cheeks([54, 21.500], [76, 21])}
      <ellipse cx="67" cy="20.300" rx="6.300" ry="4.700" fill="#ee8f9e" /><ellipse cx="64.900" cy="20.300" rx="1.100" ry="1.700" fill="#a8505f" /><ellipse cx="69.100" cy="20.300" rx="1.100" ry="1.700" fill="#a8505f" />{line("M63.500 26.500q3.500 2 6.500-.3", "#a8505f", 1.1)}
      <Eyes at={[[59, 14.300, 2], [73, 14.300, 1.9]]} />
    </>,
  },
};
const MOUTH: Record<Pet, [number, number]> = { dog: [79.5, 23.5], cat: [67, 26], cow: [63.500, 29], goat: [64.500, 27.500], rabbit: [68, 26.500], panda: [65.500, 27], pig: [67.500, 27.500] };
const Leg = ({ x, far, c, l }: { x: number; far?: boolean; c: string; l: Look }) => <g className={`dleg ${c}`}><path d={`M${x} 36h8.5l-1 18.5q0 2.5 2 2.5h-8q-1.5 0-1.5-2z`} fill={far ? l.farLeg ?? l.shade : l.leg ?? l.fur} /><path d={`M${x + 0.6} 50h7l-.1 4.5q0 2.500 2 2.500h-8q-1.500 0-1.500-2z`} fill={far ? l.farFoot : l.foot} /></g>;
const Collar = ({ l, d, x, y }: { l: Look; d: string; x: number; y: number }) => l.collar ? <>{line(d, l.collar, 3.4)}{l.bell ? <g transform={`translate(${x} ${y + 0.8})`}><path d="M-2.800 2q.300-5 2.800-5t2.800 5z" fill="#ffd25e" /><circle cy="2.300" r="1" fill="#b8842a" /></g> : <circle cx={x} cy={y} r="2.1" fill="#ffd25e" />}</> : null;

/** One animal in its four poses; the stylesheet shows the right one. */
export const PetArt = ({ pet, hold, count, w = {} }: { pet: Pet; hold?: Thing; count?: number; w?: Wear }) => {
  const l = LOOKS[pet], head = <g className="dhead">{l.head}<Glasses pet={pet} /><OnHead pet={pet} w={w} /><Mouth x={MOUTH[pet][0]} y={MOUTH[pet][1]} hold={hold} count={count} /></g>, leg = l.leg ?? l.fur;
  return (
    <svg className="dogart" viewBox="0 0 84 60" aria-hidden="true">
      <ellipse className="dshade" cx="40" cy="57.500" rx="29" ry="2.300" fill="#1e143c" opacity=".2" />
      <Behind />
      <g className="up">
        <g className="dtail">{l.tail}</g><Leg x={27} far c="b" l={l} /><Leg x={48} far c="a" l={l} />
        <path d="M16.5 34c0-9 7-11.5 16-10.5 9 1 16-3 23-2.5 7 3 7.5 17 1.500 22-9 3.500-26 3-33.500 2-5-1.500-7-6-7-11z" fill={l.fur} /><path d="M27 44.800c8 .8 22 1 30-1.800 4-3.500 5-10 3.500-15.500-3 6-9 11-17 12.500-7 1.300-12 2-16.500 4.800z" fill={l.belly} />{l.marks}
        <OnBack w={w} /><Leg x={19} c="a" l={l} /><Leg x={52} c="b" l={l} /><Collar l={l} d="M51 23q5 6.500 12.500 6" x={59.5} y={31.5} /><OnNeck w={w} />{head}
      </g>
      <g className="down">
        <g className="dtail">{l.low ?? l.tail}</g>
        <path d="M44 24C32 27 20 38 19 49q0 8 7 8h28c5 0 8-14 6-26z" fill={l.fur} /><ellipse cx="31" cy="48.300" rx="10.500" ry="8.700" fill={l.leg ?? l.shade} opacity={l.leg ? 1 : 0.35} />{l.lowMarks}<path d="M59.500 28c2 9 1.500 20-3 29h-8c3-9 2-17-1-24z" fill={l.leg ?? l.belly} />
        <path d="M25 52.500h13q3.500 0 3.500 2.300 0 2.200-3 2.200H25z" fill={l.foot} /><path d="M48 36h8l.5 18.500q.5 2.500 2.500 2.500h-9q-1.500 0-1.500-2z" fill={leg} /><path d="M48.600 50h7.700l.2 4.500q.5 2.500 2.500 2.500h-9q-1.500 0-1.500-2z" fill={l.foot} />
        <OnBack w={w} sat /><Collar l={l} d="M48 24.500q5 6 12.500 5.500" x={56.5} y={32} /><OnNeck w={w} sat /><g transform="translate(-3 1)">{head}</g>
      </g>
      <g className="nap">
        <path d="M10 49c0-11 13-16 27-15 13 1 22 7 22 15 0 6-5 8.500-12 8.500H22c-7 0-12-2.500-12-8.500z" fill={l.fur} />{l.napMarks}<path d="M22 57.500h26c5 0 9-1.500 10.500-5-8-4-28-3-36.500 5z" fill={l.belly} />
        {pet === "dog" && line("M12 47c-3 10 10 10.500 24 8.500", l.shade, 7)}<g transform={`translate(-6 ${pet === "goat" ? 24 : 28})`}>{head}</g><path d="M31 56l6-1" stroke={l.foot} strokeWidth="5" strokeLinecap="round" />
      </g>
      {w.umbrella && <Umbrella />}
      <Props paw={leg} tip={l.foot} />
    </svg>
  );
};
