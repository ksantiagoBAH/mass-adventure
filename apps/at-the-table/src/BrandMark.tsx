/** A radiant host above a chalice, cut from two inks. */
export default function BrandMark(){
  return <svg className="brand-mark" viewBox="0 0 60 64" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1.5">
      {Array.from({length:33},(_,i)=><path key={i} d={`M30 6V${i%2 ? 1 : -2}`} transform={`rotate(${(i-16)*9} 30 26)`} />)}
    </g>
    <circle cx="30" cy="26" r="16.7" fill="var(--cinnabar)" />
    <path d="M30 14v21m-6-14h12" stroke="var(--paper)" strokeWidth="2.5" />
    <path d="M10 33h40c-1 9-8 15-18 16v6q0 3 10 4v2H18v-2q10-1 10-4v-6c-10-1-17-7-18-16" fill="currentColor" stroke="var(--paper)" strokeWidth="1.5"/>
    <path d="M15 37h30m-28 3h26m-23 3h20m-16 3h12" stroke="var(--paper)" strokeWidth=".8" />
  </svg>
}
