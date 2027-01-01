import type { Thing, Wear } from "@/lib/pet-mind";
import type { Pet } from "@/lib/pets";

/** The small things a pet uses. They are always in the drawing and the stylesheet shows one at a time, by what the pet is doing. */
const line = (d: string, stroke: string, w: number, c?: string) => <path className={c} d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;

/** The things it can carry, drawn from the mouth outwards. */
const letter = <><rect x="-3" y="-1.500" width="18" height="12" rx="1.800" fill="#fffdf8" stroke="#d8c4bd" strokeWidth=".8" />{line("M-2.300-.6L6 5.600 14.300-.6", "#d8c4bd", 1)}<circle cx="6" cy="5.300" r="2.300" fill="#e8576f" /></>;
export const THINGS: Record<Thing, React.ReactNode> = {
  letter,
  phone: <><rect x="0" y="-3" width="9.500" height="17" rx="2" fill="#3b3550" /><rect x="1.200" y="-.8" width="7.100" height="11.500" rx=".6" fill="#8fd0ff" /><circle cx="4.750" cy="12.300" r=".8" fill="#fff" />{line("M12 0q2.500 2.500 2.500 5.500M12.500 4q1 1 1 2", "#e8576f", 1.300)}</>,
  bag: <>{line("M2 3.500q-.5-5.500 4-5.500t4 5.500", "#8a5b41", 1.400)}<path d="M-2 3h16l1.200 12h-18.400z" fill="#ee8a62" /><path d="M-2 3h16l.3 3h-16.600z" fill="#d9694f" /><path d="M6 8.300q2-2 3.300 0 .6 1.800-3.300 4-3.900-2.200-3.300-4 1.300-2 3.300 0z" fill="#fff" /></>,
  cake: <><path d="M-2 7h17v7q-8.500 2.500-17 0z" fill="#f6b3bb" /><path d="M-2 7q0-2.500 8.500-2.500T15 7q0 3-2.800 1.800T6.500 9 1 8.800-2 7z" fill="#fff8ea" />{line("M6.500 5v-5", "#7aa7f2", 1.800)}<path d="M6.500-5q2.500 3 0 4.500-2.500-1.500 0-4.500z" fill="#ffb03a" /></>,
  pill: <g transform="rotate(-25 6 5)"><rect x="-2" y="1" width="17" height="8" rx="4" fill="#fff" stroke="#d8c4bd" strokeWidth=".6" /><path d="M6.500 1H11a4 4 0 0 1 0 8H6.500z" fill="#e8576f" /></g>,
  pay: <><rect x="-3" y="0" width="18" height="11" rx="1.500" fill="#7fb594" /><rect x="-1.500" y="1.500" width="15" height="8" rx="1" fill="none" stroke="#e4f4e8" strokeWidth=".8" />{line("M4 3h5M4 5h5M4 3q4 0 4 2t-4 2l3.500 2.500", "#fff", 1)}</>,
  plane: <g transform="rotate(-18 6 5)"><path d="M-3 4.500q0-2 3-2h11q5 .5 5 2.300T11 7H0q-3 0-3-2.500z" fill="#fdfbff" stroke="#b9b3cc" strokeWidth=".7" /><path d="M5 5l-3 8h3l6-8zM-2 3l-1.500-5H-.5l3 5z" fill="#7aa7f2" /></g>,
  doctor: <><path d="M3 1v-2.500h6V1" fill="none" stroke="#8d93a8" strokeWidth="1.400" /><rect x="-3" y="1" width="18" height="12.500" rx="2.200" fill="#fffdf8" stroke="#d8c4bd" strokeWidth=".8" /><path d="M4.500 3.500h3v2.300h2.300v3H7.500v2.300h-3V8.800H2.200v-3h2.300z" fill="#e8576f" /></>,
  book: <><rect x="-2" y="-2" width="14" height="16" rx="1.400" fill="#5f7fd0" /><path d="M0-2v16" stroke="#3f5aa6" strokeWidth="1.400" /><rect x="2.800" y="1" width="6.800" height="4" rx=".7" fill="#fff8ea" /></>,
  weight: <>{line("M-1 5h15", "#8d93a8", 2.200)}<rect x="-3" y="-.5" width="4" height="11" rx="1.500" fill="#5f4390" /><rect x="12" y="-.5" width="4" height="11" rx="1.500" fill="#5f4390" /></>,
  drop: <><path d="M6-3q8 9 6 13.500Q9.500 15 6 15T0 10.500Q-2 6 6-3z" fill="#6cb8f5" />{line("M3 9q0 2.500 2.500 3", "#fff", 1.200)}</>,
  broom: <g transform="rotate(20 4 4)">{line("M4-10V5", "#a5713f", 2)}<path d="M0 5h8l2 9q-6 2-12 0z" fill="#f3c65c" />{line("M1 8l-.7 5.500M4 8v6M7 8l.7 5.500", "#c9973a", .8)}<rect x="0" y="4" width="8" height="2" rx=".8" fill="#e8576f" /></g>,
  camera: <><path d="M15 3l5-2.500v11L15 9z" fill="#3b3550" /><rect x="-3" y="0" width="18" height="12" rx="2.500" fill="#5f4390" /><circle cx="5.500" cy="6" r="3.700" fill="#8fd0ff" stroke="#fff" strokeWidth="1" /><circle cx="12" cy="2.800" r="1" fill="#ff6b6b" /></>,
  paper: <g transform="rotate(-8)"><rect x="-4" y="-2" width="21" height="14" rx="1" fill="#fbf7ee" stroke="#cfc4b4" strokeWidth=".8" />{line("M-2 1h17", "#3b2a33", 1.800)}{line("M-2 4.200h7M-2 6.500h7M-2 8.800h7", "#b8ab9c", .9)}<rect x="7.500" y="3.700" width="7.500" height="6" fill="#ffc9ab" /></g>,
  flower: <>{line("M5 5q1 6-2 10", "#5fa554", 1.500)}{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="5" cy="-.5" rx="2.700" ry="4" fill="#f58fb0" transform={`rotate(${a} 5 3.500)`} />)}<circle cx="5" cy="3.500" r="2.200" fill="#ffd25e" /></>,
  shell: <><path d="M5 12C-4 9-5-2 5-3c10 1 9 12 0 15z" fill="#ffc9ab" />{line("M5 11.500V-2M5 11.500Q0 6 .5-.5M5 11.500q5-5.500 4.500-12", "#e59a77", .9)}<path d="M2.500 11h5l-.8 2.300H3.300z" fill="#e59a77" /></>,
  feather: <g transform="rotate(35 5 5)"><path d="M5-6q6 7 3 16l-3 3-3-3Q-1 1 5-6z" fill="#7aa7f2" />{line("M5-4v20", "#fff", .9)}</g>,
  acorn: <><path d="M0 4h11q0 7-5.500 9.500Q0 11 0 4z" fill="#c98647" /><path d="M-1.500 4.500Q-1-1.500 5.500-1.500T12.500 4.500z" fill="#7d5138" />{line("M5.500-1.500v-2.500", "#7d5138", 1.500)}</>,
  leaf: <g transform="rotate(20 5 5)"><path d="M5-5q8 7 0 17-8-10 0-17z" fill="#e8893a" />{line("M5-2v17M5 4l3-2M5 8l-3-2", "#b55f22", .9)}</g>,
  gem: <><path d="M0 1l3-4h6l3 4-6 11z" fill="#8a6bd0" /><path d="M0 1h12L6 12z" fill="#a48be0" /><path d="M4 1h4L6 12z" fill="#d0c0f5" /></>,
  starfish: <><path d="M6-4l2.500 5.500 6 .700-4.500 4 1.300 6L6 9.200.7 12.200l1.300-6-4.500-4 6-.700z" fill="#ff8f6b" stroke="#ff8f6b" strokeWidth="2" strokeLinejoin="round" /><circle cx="6" cy="1" r=".7" fill="#fff" /><circle cx="6" cy="5" r=".7" fill="#fff" /><circle cx="3" cy="4" r=".6" fill="#fff" /><circle cx="9" cy="4" r=".6" fill="#fff" /></>,
  berry: <>{line("M3 5Q4-2 8-4q3 4 2 9", "#5fa554", 1.300)}<circle cx="3" cy="8" r="4" fill="#e0435c" /><circle cx="10.500" cy="8" r="4" fill="#e0435c" /><circle cx="2" cy="6.700" r="1" fill="#fff" opacity=".7" /><circle cx="9.500" cy="6.700" r="1" fill="#fff" opacity=".7" /></>,
};
/** What it holds in its mouth: the ball, a snack, or what it brings you. Several reminders make a pile of letters. */
export const Mouth = ({ x, y, hold, count = 1 }: { x: number; y: number; hold?: Thing; count?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="dball"><circle r="4.600" fill="#d9e34a" /><path d="M-3.500-2.700q3.500 2.500 2.700 7" fill="none" stroke="#fff" strokeWidth="1.100" /></g>
    {hold && <g className={`dhold${count > 2 ? " many" : ""}`}>{Array.from({ length: Math.min(count, 5) }, (_, i) => <g key={i} transform={`translate(${i % 2 ? 1.500 : 0} ${-i * 5}) rotate(${i ? (i % 2 ? 5 : -4) : -7}) scale(1.200)`}>{THINGS[hold]}</g>)}</g>}
    <ellipse className="dyawn" cx="-3" cy="-1.500" rx="2.600" ry="3.600" fill="#a8434f" />
    <g className="dblade">{line("M-1 0q6-1 9 3.500M-1 0q5 2 6 6", "#5fa554", 1.700)}</g>
    <g className="dcarrot"><path d="M-2-1.500q7-1.500 13 3.500-7 2.500-13 .5z" fill="#f58a3c" />{line("M-2-.5l-5-3M-2 0l-6 0M-2 .5l-4.500 2.500", "#5fa554", 1.500)}</g>
  </g>
);

const EYES: Record<Pet, [number, number][]> = { dog: [[67.5, 14]], cat: [[59.5, 15.8], [72, 15.8]], cow: [[57.5, 14.3], [69, 14.3]], goat: [[58.5, 15], [69.5, 15]], rabbit: [[60.5, 15.3], [73, 15.3]], panda: [[58.3, 16], [71.2, 16]], pig: [[59, 14.3], [73, 14.3]] };
export const Glasses = ({ pet }: { pet: Pet }) => {
  const e = EYES[pet], [x, y] = e[0];
  return <g className="dspecs">{e.map(([a, b]) => <circle key={a} cx={a} cy={b} r="4.700" fill="rgba(255,255,255,.28)" stroke="#5f4390" strokeWidth="1.300" />)}{e[1] ? line(`M${x + 4.7} ${y - 0.6}L${e[1][0] - 4.7} ${y - 0.6}`, "#5f4390", 1.3) : line(`M${x - 4.7} ${y - 0.4}l-9-1.200`, "#5f4390", 1.3)}</g>;
};

/** Where a hat sits, between the ears: x, y, size and tilt. */
const TOP: Record<Pet, [number, number, number, number]> = { dog: [61, 6, 1, -4], cat: [62.5, 7, .95, 0], cow: [62, 6, .95, 0], goat: [68, 7, .8, 14], rabbit: [70, 8, .85, 20], panda: [63, 5.5, 1, 0], pig: [63, 6, .95, 2] };
/** Hats and sunglasses move with the head. */
export const OnHead = ({ pet, w }: { pet: Pet; w: Wear }) => {
  const [x, y, k, a] = TOP[pet], e = EYES[pet];
  return (
    <>
      {w.shades && <g>{e.length > 1 ? line(`M${e[0][0]} ${e[0][1] - 1}L${e[1][0]} ${e[1][1] - 1}`, "#2b2333", 1.500) : line(`M${e[0][0]} ${e[0][1] - 1}l-12-1.500`, "#2b2333", 1.500)}{e.map(([a, b]) => <g key={a}><path d={`M${a - 5} ${b - 2.500}h10q.3 7-5 7t-5-7z`} fill="#2b2333" />{line(`M${a - 2.800} ${b - .8}l1.800 2.500`, "#8d86a3", 1)}</g>)}</g>}
      {w.crown && <g transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`}><path d="M-9 1L-10.500-9l5.500 4L0-12l5 7 5.500-4L9 1q-9 2.500-18 0z" fill="#ffd25e" stroke="#dba52f" strokeWidth=".9" strokeLinejoin="round" /><circle cx="0" cy="-3" r="1.700" fill="#e8576f" /><circle cx="-5.500" cy="-2" r="1.200" fill="#7aa7f2" /><circle cx="5.500" cy="-2" r="1.200" fill="#7aa7f2" /></g>}
      {w.hat && <g transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`}><path d="M-7.500 1L0-18 7.500 1q-7.500 2.500-15 0z" fill="#a48be0" /><path d="M-5.200-4.800l8 -5.500 1.600 4-11 7.300zM-1.500-14.200L0-18l2 5z" fill="#ffc94d" /><circle cx="0" cy="-18.500" r="2.800" fill="#ee6f8a" /></g>}
    </>
  );
};
/** Round the neck and over the back. `sat` is the sitting drawing. */
export const OnBack = ({ w, sat }: { w: Wear; sat?: boolean }) => w.cape ? <path d={sat ? "M49 24C34 26 17 37 10 55q12 4 24 .5Q46 46 54.500 30z" : "M53 23C40 20 24 22 12 29 8 37 5 43 4 50q14 1 26-5 14-3 25.500-16z"} fill="#c23b5a" stroke="#9c2b47" strokeWidth=".8" /> : null;
export const OnNeck = ({ w, sat }: { w: Wear; sat?: boolean }) => (
  <>
    {w.cape && <circle cx={sat ? 53 : 55.500} cy={sat ? 29 : 27.500} r="2" fill="#ffd25e" />}
    {w.scarf && <>{line(sat ? "M50 29l-3.500 13" : "M54 27l-3.500 13", "#24785a", 5)}{line(sat ? "M47.300 39l-.6 2.500" : "M51.300 37l-.6 2.500", "#fff3e1", 5)}{line(sat ? "M47.500 24.500q5 6.500 13.500 5.500" : "M50.500 22.500q5 7 14 6.500", "#2f8f6b", 5.500)}{line(sat ? "M52 28.200l2-1.500M57 30.300l1.200-2" : "M55 26.600l2-1.500M60 29l1.200-2", "#fff3e1", 1.500)}</>}
    {w.star && <path d="M0-4.600l1.400 2.900 3.200.4-2.300 2.200.6 3.200L0 2.500l-2.900 1.600.6-3.200-2.300-2.200 3.200-.4z" transform={sat ? "translate(57.500 35) scale(1.150)" : "translate(60.500 34.500) scale(1.150)"} fill="#ffcf3f" stroke="#c98e1a" strokeWidth=".7" strokeLinejoin="round" />}
  </>
);
export const Umbrella = () => <g className="dbrolly">{line("M36 34V-17", "#8a5b41", 2)}<path d="M-8-11Q-4-37 36-38 76-37 80-11q-7.300-5.500-14.600 0-7.400-5.500-14.700 0-7.300-5.500-14.700 0-7.300-5.500-14.700 0-7.300-5.500-14.700 0Q-.7-16.500-8-11z" fill="#ee8a62" /><path d="M21.300-11Q23-33 36-38 49-33 50.700-11q-7.300-5.500-14.700 0-7.300-5.500-14.700 0z" fill="#ffc9ab" />{line("M36-38v-4", "#8a5b41", 2)}</g>;

/** Behind the animal. */
export const Behind = () => (
  <>
    <g className="dp p-breathe"><circle className="dair" cx="41" cy="31" r="31" fill="#b9a6ea" opacity=".28" /><circle className="dair d2" cx="41" cy="31" r="23" fill="#ffc9ab" opacity=".4" /><ellipse cx="40" cy="57" rx="31" ry="4.500" fill="#8a6bd0" /><ellipse cx="40" cy="55.800" rx="29" ry="3.300" fill="#a48be0" /></g>
    <g className="dp p-mud"><ellipse cx="36" cy="57" rx="45" ry="5.500" fill="#7d5138" /><ellipse cx="33" cy="56" rx="38" ry="3.600" fill="#96654a" /></g>
  </>
);

/** In front of the animal. `paw` is the colour of its leg and `tip` of its foot. */
export const Props = ({ paw, tip }: { paw: string; tip: string }) => (
  <>
    <g className="dp p-drink">
      <ellipse cx="83" cy="49" rx="13" ry="3" fill="#3f6fc9" /><ellipse cx="83" cy="49.300" rx="11" ry="2.200" fill="#a9dcff" /><ellipse className="wave" cx="79" cy="49.300" rx="5" ry="1.100" fill="none" stroke="#fff" strokeWidth=".8" /><path d="M70 49.300q0 8 5 8h16q5 0 5-8-3 2.600-13 2.600t-13-2.600z" fill="#5b8def" /><path d="M83 53.200q1.800 2 0 3-1.800-1 0-3z" fill="#fff" />
    </g>
    <g className="dp p-biscuit" ><g transform="translate(7 0)"><g className="snack"><path d="M73 51.500c-4-1-4.500 3-2 3.600-2 1.800 1 4 3 2h15c2 2 5-.2 3-2 2.500-.6 2-4.600-2-3.600-1.500 1-13.500 1-17 0z" fill="#d99a55" stroke="#b3743a" strokeWidth=".9" /><circle cx="78" cy="54.300" r=".8" fill="#b3743a" /><circle cx="82" cy="54.300" r=".8" fill="#b3743a" /><circle cx="86" cy="54.300" r=".8" fill="#b3743a" /></g>{[[74, 0], [80, 1], [88, 2], [84, 3]].map(([x, i]) => <circle key={x} className="crumb" style={{ animationDelay: `${i * 0.13}s` }} cx={x} cy="53" r="1.200" fill="#c98647" />)}</g></g>
    <g className="dp p-graze">{line("M76 57q0-7-4-10M80 57q-1-9 0-13M84 57q1-8 4-12M88 57q1-5 5-8M72 57q-1-4-3.500-6", "#5fa554", 2.400)}<circle cx="88" cy="44" r="1.900" fill="#fff" /><circle cx="88" cy="44" r=".8" fill="#ffc94d" /></g>
    <g className="dp p-dig"><ellipse cx="74" cy="57" rx="12" ry="2.600" fill="#5d3d2c" /><path d="M6 58q7-9 15-8 7 1 11 8z" fill="#8a5b41" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} className="dirt" style={{ animationDelay: `${i * 0.14}s` }} cx="62" cy="53" r={1.400 + (i % 3) * 0.5} fill={i % 2 ? "#8a5b41" : "#6e4632"} />)}</g>
    <g className="dp p-lift"><g className="curl">{line("M54 37L75 42", paw, 7)}{line("M73.500 41.600L76 42.200", tip, 7)}<path d="M76 32.500v19" stroke="#8d93a8" strokeWidth="2.600" /><rect x="70.500" y="28" width="11" height="6" rx="2.200" fill="#5f4390" /><rect x="70.500" y="50" width="11" height="6" rx="2.200" fill="#5f4390" /><rect x="72" y="25.500" width="8" height="3.200" rx="1.400" fill="#ee8a62" /><rect x="72" y="55.300" width="8" height="3.200" rx="1.400" fill="#ee8a62" /></g></g>
    <g className="dp p-read p-write">
      <path d="M63 37.500q6.500-3 13 1 6.500-4 13-1v14q-6.500-3-13 1-6.500-4-13-1z" fill="#fff8ea" /><path className="dpage" d="M76 38.500q6-4 12-1.300v13.500q-6-2.700-12 1.300z" fill="#fffdf6" stroke="#e4d3bd" strokeWidth=".6" /><path d="M61.500 39.500q7.500-3 14.500 1 7-4 14.500-1v15q-7.500-3-14.500 1-7-4-14.500-1z" fill="#d9694f" /><path d="M76 40.500v15" stroke="#b34f39" strokeWidth="1.200" /><path d="M83 45.500q1.600-2 3 0 .6 1.700-3 3.700-3.600-2-3-3.700 1.400-2 3 0z" fill="#ffd9c4" transform="translate(-.5 0)" />
      {line("M53 41Q57 49 64 48.500", paw, 6)}{line("M63 48.500h1.500", tip, 6)}
    </g>
    <g className="dp p-write pencil"><path d="M81 37l9-15 3.500 2-9 15-4 2z" fill="#f7bf62" /><path d="M90 22l1.300-2.200 3.500 2L93.500 24z" fill="#ee8a62" /><path d="M81 37l-.5 4 4-2z" fill="#3b2a33" /></g>
    <g className="dp p-coin">
      <g className="coin"><circle cx="91" cy="37" r="4.800" fill="#ffd25e" stroke="#dba52f" strokeWidth="1.200" />{line("M91 34.700v4.600", "#dba52f", 1.300)}</g>
      <path d="M81 53h4.500v5H81zM94 53h4.500v5H94z" fill="#8a6bd0" /><path d="M78 47c0-5.500 5.500-8.500 12-8.500s11.500 3.500 11.500 8.500-4.500 8.500-11.500 8.500S78 52.500 78 47z" fill="#a48be0" /><path d="M95 40.500l4-3.500 1.300 5.500z" fill="#8a6bd0" /><ellipse cx="102" cy="47.500" rx="2.200" ry="2.900" fill="#8a6bd0" /><circle cx="97" cy="45" r="1" fill="#3b2a33" />{line("M87.500 40.300h6.500", "#5f4390", 1.500)}{line("M78 46q-3 0-2.500-2.500", "#8a6bd0", 1.600)}
    </g>
    <g className="dp p-sleep">{[0, 1, 2].map((i) => <g key={i} className="zed" style={{ animationDelay: `${i * 0.8}s` }}>{line("M70 22h5.500l-5.500 6.500h5.500", "#8a6bd0", 1.800)}</g>)}</g>
    <g className="dp p-bamboo"><g className="stick">{line("M79 55L66 21", "#6fae52", 4)}{line("M75.700 47l3-1.200M71.500 36l3-1.200M68 27l3-1.100", "#4f8a3c", 1)}<path d="M68 25q-1-8 5-12 2 7-5 12zM72 36q5-6 11-4-3 6-11 4z" fill="#5f9e46" /></g>{line("M53 40Q58 48 73 45", paw, 6.500)}{line("M71 45.300h2", tip, 6.500)}</g>
    <g className="dp p-mud"><path d="M-8 57q8-4 22-2.500T44 54t36 2.500q-6 6-44 6t-44-5.500z" fill="#8a5b41" /><ellipse cx="26" cy="43" rx="4" ry="2.300" fill="#96654a" /><ellipse cx="45" cy="47" rx="2.800" ry="1.800" fill="#96654a" />{[[2, 0], [16, 1], [60, 2], [74, 3]].map(([x, i]) => <circle key={x} className="splash" style={{ animationDelay: `${i * 0.23}s` }} cx={x} cy="53" r="2" fill="#96654a" />)}</g>
    <g className="dp p-fly"><g className="flutter"><g className="wing"><path d="M0 0C-3-9-11-9-10-3c.5 3 5 4 10 3zM0 0C-4 2-8 5-5.500 8 -2 9 0 5 0 0z" fill="#7aa7f2" /></g><g className="wing w2"><path d="M0 0C3-9 11-9 10-3c-.5 3-5 4-10 3zM0 0C4 2 8 5 5.500 8 2 9 0 5 0 0z" fill="#9dc0ff" /></g>{line("M0-3.500v8", "#3b2a33", 1.500)}</g></g>
    <g className="dp p-clock"><path d="M82 55l-3 3M98 55l3 3" stroke="#5f4390" strokeWidth="2" strokeLinecap="round" /><circle cx="83.500" cy="36.500" r="3.500" fill="#ee8a62" /><circle cx="96.500" cy="36.500" r="3.500" fill="#ee8a62" /><circle cx="90" cy="46" r="11" fill="#5f4390" /><circle cx="90" cy="46" r="8.600" fill="#fffdf8" />{line("M90 46v-5.500", "#3b2a33", 1.400)}<path className="hand" d="M90 46h4.500" stroke="#e8576f" strokeWidth="1.300" strokeLinecap="round" /></g>
    <g className="dp p-focus">{line("M66 44v13M104 44v13", "#8a5b41", 3)}<rect x="60" y="41" width="48" height="4" rx="1.500" fill="#b98055" /><path d="M78 27h20l-2.500 14h-20z" fill="#4a4560" /><path d="M68 41h20" stroke="#8d93a8" strokeWidth="2" strokeLinecap="round" /><circle cx="87" cy="34" r="1.700" fill="#ffc9ab" />{line("M103 41V29l-5-5", "#5f4390", 1.600)}<path d="M93 25l7-5 2.500 5z" fill="#ffc94d" /><path className="dglow" d="M93 26l9-1-2 15H76z" fill="#ffe9a3" opacity=".25" /><g className="dtype">{line("M53 39L69 39.500", paw, 6)}{line("M68 39.600h2", tip, 6)}</g></g>
    <g className="dp p-wave"><g className="dwaves">{line("M55 38L71 27", paw, 7)}{line("M70 27.700l2-1.400", tip, 7)}</g></g>
    <g className="dp p-point">{line("M55 38L69 14", paw, 6.800)}{line("M68.500 15l1.300-2.200", tip, 6.800)}<g className="darrow">{line("M76 8V-10M70-4l6-6.500 6 6.500", "#ee8a62", 3.600)}</g></g>
    <g className="dp p-knock"><g className="dwaves">{line("M55 36L74 24", paw, 7.500)}{line("M73 24.600l2-1.300", tip, 7.500)}</g>{[0, 1, 2].map((i) => <path key={i} className="dbang" style={{ animationDelay: `${i * 0.12}s` }} d={["M82 15l5-5", "M84 22h7", "M82 29l5 5"][i]} stroke="#ee8a62" strokeWidth="2.600" strokeLinecap="round" />)}</g>
    <g className="dp p-chart">{line("M84 57V24", "#8a5b41", 2.200)}<rect x="66" y="8" width="38" height="28" rx="2.500" fill="#fffdf8" stroke="#d8c4bd" strokeWidth="1" />{[["#ffc9ab", 8], ["#a48be0", 14], ["#7fb594", 11], ["#f7bf62", 19], ["#ee8a62", 16]].map(([c, h], i) => <rect key={i} x={70 + i * 6.300} y={33 - +h} width="4.300" height={h} rx="1" fill={c as string} />)}{line("M54 40L80 41", paw, 6.500)}{line("M79 41h2", tip, 6.500)}</g>
  </>
);
