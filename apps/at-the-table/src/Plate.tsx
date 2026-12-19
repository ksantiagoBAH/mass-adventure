import {useId} from 'react';

type Subject = 'mass' | 'bible' | 'rosary' | 'chaplet' | 'church' | 'sun';
const ink = 'var(--plate-ink, #122e54)', paper = 'var(--plate-page, #fff5da)', gold = '#dca448', red = '#bb4127';
const series = (count: number) => Array.from({length: count}, (_, i) => i);

function Rays({x,y,r}:{x:number;y:number;r:number}) {
  return <g transform={`translate(${x} ${y})`} fill={gold} stroke="none">
    {series(72).map(i => {
      const end = r * [1,.8,.9,.77,.86,.8][i%6];
      return <path key={i} transform={`rotate(${5*i})`} d={`M-1.2 -${r*.42} L0 -${end} L${i%6===0?1.8:.6} -${r*.42}Z`}/>;
    })}
    <circle r={r*.47} fill={paper} stroke={gold} strokeWidth="1.2"/>
  </g>;
}

function Wheat() {
  return <g transform="rotate(-19 73 119)">
    <path d="M82 133Q66 97 71 43" fill="none" strokeWidth="2"/>
    <path fill={ink} d="M78 123Q74 91 45 79Q60 110 78 123M75 114Q72 88 90 75Q89 97 75 114"/>
    <path stroke={paper} strokeWidth="1" fill="none" d="M52 87Q68 101 76 119M85 85L76 106"/>
    {series(6).map(i=><g key={i} transform={`translate(70 ${48+6*i})`}>
      <path fill={gold} strokeWidth="1.2" d="M0 4Q-9 3-8-8Q1-3 0 4M1 2Q9 2 10-10Q0-5 1 2Z"/>
      <path fill="none" strokeWidth=".9" d="M-8-8L-10-16M10-10L14-17"/>
    </g>)}
    <path fill={gold} d="M71 49Q65 43 72 31Q77 44 71 49"/>
  </g>;
}

function Eucharist({hatch}:{hatch:string}) {
  return <>
    <Rays x={110} y={56} r={54}/>
    <Wheat/><g transform="translate(220 0) scale(-1 1)"><Wheat/></g>
    <circle cx="110" cy="54" r="23" fill={paper}/>
    <circle cx="110" cy="54" r="19" fill="none" stroke={gold} strokeWidth="1"/>
    <path fill={red} stroke="none" d="M107 40H113L112 49L120 48V54L112 53L113 67H107L108 53L100 54V48L108 49Z"/>
    <path d="M105 96H115C112 121 120 128 137 132L140 138Q110 144 80 138L83 132C102 128 108 119 105 96Z" fill={gold}/>
    <path d="M111 100V121Q113 129 133 132L115 131Z" fill={ink}/>
    <path d="M84 133Q110 136 136 133" fill="none" strokeWidth="1.3"/>
    <path d="M101 112L109 106Q111 105 119 112L110 118Z" fill={red}/>
    <path fill={gold} d="M74 67Q74 94 110 105Q144 96 146 67Z"/>
    <path d="M75 70Q109 76 145 70L144 77Q107 84 76 77Z" fill={ink}/>
    <path fill={hatch} stroke="none" d="M100 81Q107 93 113 101Q132 95 142 79Z"/>
    <path fill={ink} d="M143 77Q137 96 110 104Q128 95 128 80Z"/>
    <path d="M74 65Q110 62 146 65V70Q110 75 74 70Z" fill={paper}/>
    <path stroke={paper} strokeWidth="1" fill="none" d="M81 74Q110 79 139 74M132 81L128 89"/>
    <path fill="none" strokeWidth="1.2" d="M56 139L91 141M75 144L149 143M122 140L164 139M97 147L130 146"/>
  </>;
}

function Gospel() {
  return <>
    <Rays x={110} y={57} r={54}/>
    <path fill={red} d="M39 48Q76 40 110 63Q146 40 181 48L199 123Q147 115 120 133Q110 140 100 133Q73 115 21 123Z"/>
    <path fill={ink} d="M40 48L24 118Q74 110 102 129Q110 135 118 129Q146 111 196 118L180 48Z"/>
    {[false,true].map(right=><g key={String(right)} transform={right?'translate(220 0) scale(-1 1)':undefined}>
      <path fill={paper} d="M110 61Q83 39 42 46L28 114Q77 110 110 127Z"/>
      <path fill="none" strokeWidth=".9" d="M31 111Q76 105 108 124M31 108Q76 102 108 121M33 105Q77 99 108 118"/>
      <path fill={paper} d="M110 61Q90 37 47 40L34 102Q77 97 110 116Z"/>
      <path fill={ink} stroke="none" d="M110 61L110 116Q108 104 98 54Z"/>
      {series(10).map(i=><path key={i} strokeWidth={i%4===0?1.9:1} fill="none" d={`M${53-i} ${49+5*i}q${i%4===3?13:24} -.5 ${i%4===3?24:42} ${i%4===3?3:10}`}/>)}
    </g>)}
    <path fill={red} d="M117 59Q131 60 139 54L146 145L137 138L128 149Z"/>
    <path d="M122 61L131 140M135 58L142 136" stroke={gold} fill="none" strokeWidth=".9"/>
    <path fill={paper} stroke="none" d="M46 70L51 46L69 48L66 71Z"/>
    <path fill={red} stroke="none" d="M57 48L62 49L60 54L66 54L65 59L60 58L59 69L54 68L56 58L50 57L51 53L56 54Z"/>
  </>;
}

function Rosary() {
  // Five decades around the loop and five opening beads on the pendant.
  const beads = series(55).map(i=>{
    const theta = i*2*Math.PI/55;
    return [100+68*Math.sin(theta), 60+39*Math.cos(theta)+6*Math.sin(2*theta)];
  });
  const pendant = [[112,106],[122,110],[132,112],[142,113],[154,114]];
  return <>
    <Rays x={100} y={61} r={49}/>
    <path d="M100 41C94 40 91 48 90 56L79 74Q91 83 113 76L121 73L111 54Q108 41 100 41Z" fill={ink}/>
    <path d="M94 51Q101 47 105 55L103 62Q100 66 95 61Z" fill={paper} strokeWidth="1"/>
    <path d="M90 68Q88 57 94 48Q101 38 108 53M109 57L115 73M84 74L90 62M89 77L99 65M104 77L104 67M108 76L107 63" stroke={paper} strokeWidth="1.3" fill="none"/>
    <path d="M100 0L104 9L112 10L105 15L106 24L100 19L93 24L95 15L87 10L96 9Z" transform="translate(25 23) scale(.75)" fill={red} stroke="none"/>
    <polygon points={beads.join(' ')} fill="none" strokeWidth="1.3"/>
    <path d="M100 99Q121 114 165 114" fill="none"/>
    {[...beads,...pendant].map(([x,y],i)=>{
      const large = i<55 ? i%11===0 : i===55||i===59;
      return <g key={i} transform={`translate(${x} ${y})`} strokeWidth="1.25">
        <circle r={large?4.6:3.25} fill={large?red:ink}/>
        <path d="M-1.8 0Q-1-2 .6-1.8" stroke={paper} fill="none"/>
      </g>;
    })}
    <path d="M91 96L100 90L109 98L100 107Z" fill={gold}/>
    <g transform="translate(165 113) rotate(-31)">
      <path fill={gold} d="M-4 0H4V10H15V18H4V41H-4V18H-15V10H-4Z"/>
      <path d="M0 4V37M-11 14H11" fill="none" strokeWidth="2.6"/>
    </g>
    <path strokeWidth="1.1" fill="none" d="M42 116L103 114M67 119L111 117M89 123L141 120M110 126L130 125"/>
  </>;
}

function Mercy({hatch}:{hatch:string}) {
  return <>
    <Rays x={110} y={79} r={77}/>
    <path d="M106 13H114V23H125V31H114V53H106V31H95V23H106Z" fill={gold}/>
    <path fill={red} d="M87 65C76 48 98 51 86 31C105 38 99 50 108 50Q118 44 117 34Q129 39 123 50Q134 45 132 37Q146 55 130 70Z"/>
    <path fill={gold} stroke="none" d="M92 61Q93 55 92 48Q102 62 113 54L119 47L117 59L133 51L126 64Z"/>
    <path fill={red} d="M110 67C80 37 50 72 75 98L110 129L145 98C171 68 136 38 110 67Z"/>
    <path fill={hatch} stroke="none" d="M70 83Q107 115 150 70Q153 86 136 102L110 127L81 101Z"/>
    <path fill={ink} stroke="none" d="M110 127L126 104Q143 92 152 78Q150 91 143 98Z"/>
    <path d="M77 76Q81 60 98 67M80 81L80 83" fill="none" stroke={paper} strokeWidth="3"/>
    <path d="M67 79C86 92 130 97 153 81M68 86Q115 102 151 86" fill="none" strokeWidth="3"/>
    {series(7).map(i=><path key={i} transform={`translate(${73+12*i} ${91-.006*(36-i*12)**2}) rotate(${i*4-12})`} fill={ink} d="M-3-1L-5-7L3 0L5 8Z"/>)}
    <path d="M109 97L51 143L87 139Z" fill={red} stroke={paper} strokeWidth="1.4"/>
    <path d="M111 97L129 141L169 143Z" fill={paper} strokeWidth="1.4"/>
    <path d="M115 108L139 139M119 111L146 137M126 113L154 138" fill="none" strokeWidth="1.2"/>
    <path d="M104 108L79 136M98 112L69 138" fill="none" stroke={paper} strokeWidth="1.2"/>
  </>;
}

function Cypress({x,y,s}:{x:number;y:number;s:number}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0V-29M0-8C-16-11-6-55 0-71C7-54 15-10 0-8Z" fill={ink}/>
    <path fill="none" stroke={paper} strokeWidth="1" d="M-1-57L-4-39M-2-30L-5-22M-1-23L-4-17M0-44L-3-32"/>
  </g>;
}

function Church({hatch}:{hatch:string}) {
  return <>
    <Rays x={115} y={72} r={66}/>
    <Cypress x={38} y={125} s={1.02}/><Cypress x={54} y={124} s={1.4}/>
    <path fill={paper} d="M127 120V50H156V121Z"/>
    <path fill={hatch} d="M145 50V118H156V50Z"/>
    <path fill={red} d="M123 51L140 24L160 51Z"/>
    <path d="M140 25V10M134 16H146M125 72H158" fill="none"/>
    <path d="M131 67V60A4 4 0 0 1 139 60V67ZM148 67V60Q150 53 153 60V67Z" fill={ink}/>
    <path fill={paper} d="M64 120V84L99 56L134 84V120Z"/>
    <path fill={hatch} d="M134 120V84L164 79V120Z"/>
    <path fill={red} d="M58 84L99 51L142 58L170 81L133 86L99 60L65 87Z"/>
    <path d="M99 52V34M92 41H106M107 53L141 83M117 55L150 82M128 57L159 81" fill="none"/>
    <circle cx="99" cy="79" r="9" fill={gold}/>
    {series(8).map(i=><path key={i} d="M99 79L99 70" transform={`rotate(${i*45} 99 79)`} strokeWidth="1.1"/>)}
    <path fill={red} d="M85 122V106A14 14 0 0 1 113 106V122Z"/>
    <path fill={ink} d="M89 122V106A10 10 0 0 1 109 106V122Z"/>
    <path fill="none" d="M72 88V116M125 88V116M63 92H80M118 92H133M145 94V107M155 93V106"/>
    <Cypress x={172} y={124} s={1.1}/><Cypress x={187} y={126} s={.8}/>
    <path fill={ink} d="M16 131Q57 113 100 121Q154 114 204 129Q151 129 121 142Q69 144 16 131Z"/>
    <path fill={paper} stroke="none" d="M94 120Q128 123 101 132Q81 139 139 141L99 148Q49 136 92 128Q110 124 94 120Z"/>
    <path fill="none" stroke={paper} strokeWidth="1.1" d="M36 130L67 123M49 131L84 123M61 133L76 129M126 125L160 122M120 131L181 125M115 136L160 130"/>
  </>;
}

function Sunrise() {
  return <>
    <Rays x={110} y={85} r={80}/>
    <circle cx="110" cy="85" r="30" fill={gold}/>
    {series(8).map(i=><path key={i} stroke={paper} strokeWidth=".9" d={`M87 ${70+3*i}H133`}/>)}
    <path d="M21 77Q52 67 98 91Q158 70 196 87L190 110L26 111Z" fill={paper}/>
    <path d="M18 91Q62 74 117 107Q151 121 188 126Q128 152 28 124Z" fill={ink}/>
    {series(6).map(i=><path key={i} d={`M${22+i*2} ${92+i*6}Q70 ${79+i*6} ${131-i*6} ${121+i*3}`} fill="none" stroke={paper} strokeWidth="1.2"/>)}
    <Cypress x={47} y={90} s={.66}/><Cypress x={58} y={89} s={.85}/>
    <path d="M179 94V40M166 54H192" strokeWidth="5"/>
    <path fill={ink} d="M203 91Q151 74 104 108Q67 131 43 133Q123 150 194 116Z"/>
    {series(6).map(i=><path key={i} d={`M${200-i*2} ${94+i*4}Q161 ${81+i*6} ${93+i*4} ${122+i*3}`} stroke={paper} strokeWidth="1.1" fill="none"/>)}
    <path d="M142 91Q71 113 115 121Q140 130 73 144H111Q163 123 120 116Q90 114 142 91Z" fill={gold}/>
    <path d="M72 50Q78 47 83 55Q85 47 93 47M46 35Q53 33 58 40Q61 34 68 34" fill="none"/>
  </>;
}

export function Plate({kind,alt}:{kind:Subject;alt?:string}) {
  const id = useId();
  const hatch = `url(#${id})`;
  return <svg className={`plate plate-${kind}`} viewBox="0 0 220 160" width="220" height="160"
    aria-hidden={alt?undefined:true} role={alt?'img':undefined} aria-label={alt}
    fill={paper} stroke={ink} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <pattern id={id} patternUnits="userSpaceOnUse" width="4" height="7" patternTransform="rotate(27)">
        <path d="M1 0L1.4 7" stroke={ink} strokeWidth="1.35"/>
      </pattern>
    </defs>
    {kind==='mass'&&<Eucharist hatch={hatch}/>}
    {kind==='bible'&&<Gospel/>}
    {kind==='rosary'&&<Rosary/>}
    {kind==='chaplet'&&<Mercy hatch={hatch}/>}
    {kind==='church'&&<Church hatch={hatch}/>}
    {kind==='sun'&&<Sunrise/>}
  </svg>;
}
