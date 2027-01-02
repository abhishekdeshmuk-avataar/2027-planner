/** A right hand holding a pencil, seen by the person writing. The pencil's point is at 20,190 of the drawing. */
const Finger = ({ d, w, nail, edge = "#7d4a2e" }: { d: string; w: number; nail?: [number, number, number]; edge?: string }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={edge} strokeWidth={w + 1.6} /><path d={d} stroke="url(#skin)" strokeWidth={w} />
    <path d={d} stroke={nail ? "url(#shine)" : "#ffd9b4"} strokeWidth={w * 0.3} opacity=".5" filter="url(#soft)" transform={`translate(${-w * 0.1} ${-w * 0.2})`} />
    {nail && <g transform={`translate(${nail[0]} ${nail[1]}) rotate(${nail[2]})`}><rect x="-8" y="-6.500" width="17" height="13" rx="6" fill="#eebfa2" stroke="#a9694a" strokeWidth=".8" /><path d="M-6.500-3.500q-1.500 3.500 0 7" stroke="#fff3e6" strokeWidth="1.800" opacity=".8" /></g>}
  </g>
);

export default function Hand() {
  return (
    <svg viewBox="0 0 330 330" aria-hidden="true">
      <defs>
        <linearGradient id="skin" gradientUnits="userSpaceOnUse" x1="90" y1="70" x2="210" y2="270"><stop stopColor="#dda378" /><stop offset=".5" stopColor="#c78a60" /><stop offset="1" stopColor="#a56a45" /></linearGradient>
        <linearGradient id="join" gradientUnits="userSpaceOnUse" x1="140" y1="0" x2="186" y2="0"><stop stopColor="#7d4a2e" /><stop offset="1" stopColor="#7d4a2e" stopOpacity="0" /></linearGradient>
        <linearGradient id="shine" gradientUnits="userSpaceOnUse" x1="120" y1="0" x2="196" y2="0"><stop stopColor="#ffd9b4" /><stop offset="1" stopColor="#ffd9b4" stopOpacity="0" /></linearGradient>
        <linearGradient id="wood" gradientUnits="userSpaceOnUse" x1="-8" y1="0" x2="8" y2="0"><stop stopColor="#f7c64a" /><stop offset=".34" stopColor="#f2b52f" /><stop offset=".35" stopColor="#e39f1d" /><stop offset=".68" stopColor="#d88f14" /><stop offset=".69" stopColor="#b8730b" /><stop offset="1" stopColor="#a86507" /></linearGradient>
        <linearGradient id="band" gradientUnits="userSpaceOnUse" x1="-8" y1="0" x2="8" y2="0"><stop stopColor="#8f979f" /><stop offset=".35" stopColor="#f1f4f6" /><stop offset="1" stopColor="#737b84" /></linearGradient>
        <linearGradient id="away" gradientUnits="userSpaceOnUse" x1="218" y1="226" x2="278" y2="282"><stop stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
        <mask id="fades"><rect width="330" height="330" fill="url(#away)" /></mask>
        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.200" /></filter>
        <filter id="shade" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <g mask="url(#fades)"><path className="cast" d="M24 194l60 14q20 48 70 54l90 60 70-40-70-90-120-30z" fill="#3b2412" opacity=".3" filter="url(#shade)" /></g>
      <g mask="url(#fades)">
        <Finger d="M196 250q-50 8-86-8" w={29} /><Finger d="M196 232q-60 8-98-10" w={31} /><Finger d="M190 206q-66 10-106-14-10-8-8-20" w={31} />
        <path d="M150 126q28-24 56-8 30 18 52 56 22 30 76 66l-56 92q-40-44-76-50-44 4-64-20-14-24-10-60 4-46 22-76z" fill="url(#skin)" stroke="#7d4a2e" strokeWidth=".8" />
        <path d="M176 128q34 8 60 50 20 28 50 54" fill="none" stroke="#ffd9b4" strokeWidth="16" opacity=".36" filter="url(#soft)" />
        <path d="M150 232q18 24 62 30" fill="none" stroke="#6d3d22" strokeWidth="12" opacity=".28" filter="url(#soft)" />
      </g>
      <g transform="translate(20 190) rotate(43)">
        <path d="M0 0L-2.600-8h5.200z" fill="#33302f" /><path d="M-2.600-8L-8-27q4 3 5.300 0 2.700 4 5.400 0 2.300 3 5.300 0L2.600-8z" fill="#ecc797" /><path d="M1-8l4-18q2 1 3-1L2.600-8z" fill="#c99a63" />
        <path d="M-8-27q4 3 5.300 0 2.700 4 5.400 0 2.300 3 5.300 0v-150h-16z" fill="url(#wood)" /><path d="M-8-177h16v-15h-16z" fill="url(#band)" /><path d="M-8-181h16M-8-187h16" stroke="#6a727b" strokeWidth="1" /><path d="M-7.500-192v-10q0-6 7.500-6t7.500 6v10z" fill="#e58a86" />
      </g>
      <Finger d="M206 142q-38-36-70-30-24 6-47 24" w={30} nail={[91, 130, 146]} edge="url(#join)" />
      <path d="M147 107q-5 9-1 19M154 108q-4 8-1 17" fill="none" stroke="#7d4a2e" strokeWidth="1.300" opacity=".45" strokeLinecap="round" />
      <Finger d="M200 214q-46-2-78-28-20-18-46-25" w={30} nail={[78, 157, 20]} edge="url(#join)" />
      <path d="M128 182q4-7 11-8M133 188q4-7 10-8" fill="none" stroke="#7d4a2e" strokeWidth="1.300" opacity=".45" strokeLinecap="round" />
    </svg>
  );
}
