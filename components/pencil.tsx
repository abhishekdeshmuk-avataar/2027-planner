/** A pencil leaning back from the page, its point at 10,10 of the drawing. */
export default function Pencil() {
  return (
    <svg viewBox="0 0 190 140" aria-hidden="true">
      <defs>
        <linearGradient id="wood" gradientUnits="userSpaceOnUse" x1="-8" y1="0" x2="8" y2="0"><stop stopColor="#f9d065" /><stop offset=".3" stopColor="#f3b932" /><stop offset=".31" stopColor="#e6a420" /><stop offset=".68" stopColor="#da9216" /><stop offset=".69" stopColor="#b8730b" /><stop offset="1" stopColor="#9c5d06" /></linearGradient>
        <linearGradient id="cone" gradientUnits="userSpaceOnUse" x1="-8" y1="0" x2="8" y2="0"><stop stopColor="#f6dcb4" /><stop offset=".5" stopColor="#e6bd8a" /><stop offset="1" stopColor="#b98350" /></linearGradient>
        <linearGradient id="band" gradientUnits="userSpaceOnUse" x1="-8" y1="0" x2="8" y2="0"><stop stopColor="#9aa2aa" /><stop offset=".3" stopColor="#f6f8f9" /><stop offset=".6" stopColor="#aab1b8" /><stop offset="1" stopColor="#666e77" /></linearGradient>
        <linearGradient id="rub" gradientUnits="userSpaceOnUse" x1="-8" y1="0" x2="8" y2="0"><stop stopColor="#f3aaa4" /><stop offset=".5" stopColor="#e08983" /><stop offset="1" stopColor="#b8625f" /></linearGradient>
        <filter id="cast" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <path className="cast" d="M10 11L30 20 168 133 158 140 24 26z" fill="#3b2412" opacity=".3" filter="url(#cast)" />
      <g className="pbody"><g transform="translate(10 10) rotate(125)">
        <path d="M-2.700-8.500L-8-28q4 3.400 5.300 0 2.700 4.400 5.400 0 2.300 3.400 5.300 0L2.700-8.500Q0-7-2.700-8.500z" fill="url(#cone)" /><path d="M-1.500-12l-3-11M1-11l1.500-12" stroke="#a8743f" strokeWidth=".5" opacity=".55" />
        <path d="M0 0Q-1.600-4-2.700-8.500 0-7 2.700-8.500 1.600-4 0 0z" fill="#35322f" /><path d="M-.6-2.500l-1.100-5" stroke="#8d8984" strokeWidth=".6" />
        <path d="M-8-28q4 3.400 5.300 0 2.700 4.400 5.400 0 2.300 3.400 5.300 0v-132h-16z" fill="url(#wood)" /><path d="M-5.800-31v-127" stroke="#fff3cf" strokeWidth="1" opacity=".7" />
        <path d="M-8.300-160h16.600v-15h-16.600z" fill="url(#band)" /><path d="M-8.300-163.500h16.600M-8.300-167.500h16.600M-8.300-171.500h16.600" stroke="#5f6770" strokeWidth=".8" opacity=".7" />
        <path d="M-7.600-175v-11q0-6 7.600-6t7.600 6v11z" fill="url(#rub)" />
      </g></g>
    </svg>
  );
}
