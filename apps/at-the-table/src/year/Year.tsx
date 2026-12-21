import {useState,useRef,useEffect,type RefObject,type PointerEvent} from 'react';
import {seasons,picture} from './calendar';
const step=360/7;
const wrap=(n:number)=>((n%7)+7)%7;
const day=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function current(){
 const now=new Date(),today=day(now);
 if(today<seasons[0].start||today>='2027-11-28')return -1;
 if(today==='2027-03-25'&&now.getHours()<18)return 3;
 if(today==='2026-12-24'&&now.getHours()>=18)return 1;
 return seasons.filter(s=>s.start<=today).length-1;
}
const todayFeast=(i:number)=>i===4&&day(new Date())==='2027-03-27'&&new Date().getHours()>=18?3:seasons[i]?.feasts.findIndex(f=>f[0]===day(new Date()).slice(5))??-1;
function angle(e:PointerEvent<SVGSVGElement>){
 const b=e.currentTarget.getBoundingClientRect();
 return Math.atan2(e.clientX-b.left-b.width/2,b.top+b.height/2-e.clientY)*180/Math.PI;
}
function dateLabel(md:string){
 return new Date('2027-'+md+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
}
const ticks=Array.from({length:140},(_,j)=><path key={j} d={j%5?'M0 -341v6':'M0 -341v12'} transform={'rotate('+j*360/140+')'}/>);
export function Year({heading}:{heading:RefObject<HTMLHeadingElement|null>}){
 const [position,setPosition]=useState(()=>location.hash==='#year/advent'?0:Math.max(current(),0));
 const [offset,move]=useState(0);
 const [selected,select]=useState(()=>location.hash==='#year/advent'?-1:todayFeast(current()));
 const drag=useRef<{angle:number;total:number;hit:number}|null>(null);
 const active=wrap(position);
 const {name,range,feasts}=seasons[active];
 const image=feasts[selected]?.[3]??active;
 const list=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   const el=list.current;
   if(el)el.scrollTop=selected<0?0:Math.max(0,(el.children[selected] as HTMLElement).offsetTop-50);
 },[position,selected]);
 function choose(n:number,feast=-1){
   const delta=wrap(n-active+3)-3;
   setPosition(position+delta);select(feast);
 }
 function finish(e:PointerEvent<SVGSVGElement>){
   const d=drag.current;
   if(!d)return;
   drag.current=null;move(0);
   if(e.type==='pointercancel')return;
   if(Math.abs(d.total)>6)choose(active-Math.round(d.total/step));
   else if(d.hit>=0)choose(d.hit);
 }
 return <section className="ly" lang="en">
  <div className="ly-bar"><a href="#lessons">← All lessons</a><h1 ref={heading} tabIndex={-1}>The Liturgical Year</h1>
   <button disabled={current()<0} onClick={()=>choose(current(),todayFeast(current()))}>◎ Today</button>
  </div>
  <div className="ly-layout">
   <div className="ly-dial">
    <svg viewBox="-364 -364 728 728" aria-label="Liturgical seasons. Drag to rotate or use arrow keys." role="group"
     onKeyDown={e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();choose(active+(e.key==='ArrowRight'?1:-1))}}}
     onPointerDown={e=>{
       if(!e.isPrimary||e.button!==0)return;
       const hit=(e.target as Element).closest('[data-season]');
       drag.current={angle:angle(e),total:0,hit:hit?Number(hit.getAttribute('data-season')):-1};
       e.currentTarget.setPointerCapture(e.pointerId);
     }}
     onPointerMove={e=>{
       const d=drag.current;
       if(!d||!e.isPrimary)return;
       const a=angle(e);
       d.total+=(a-d.angle+540)%360-180;d.angle=a;
       if(Math.abs(d.total)>6)move(d.total);
     }} onPointerUp={finish} onPointerCancel={finish}>
     <defs>
      <linearGradient id="ly-gold" x2=".8" y2="1"><stop stopColor="#a37734"/><stop offset=".26" stopColor="#fff0b4"/><stop offset=".54" stopColor="#b1803d"/><stop offset=".79" stopColor="#ffe0a1"/><stop offset="1" stopColor="#9c692e"/></linearGradient>
      <clipPath id="ly-portrait"><circle r="65"/></clipPath>
      <clipPath id="ly-center"><circle r="139"/></clipPath>
      <path id="ly-label" d="M-124 -272 Q0 -329 124 -272"/>
      <path id="ly-flip" d="M131 -283 Q0 -345 -131 -283"/>
      <path id="ly-star" d="M0 -10 2 -2 8 0 2 2 0 10 -2 2 -8 0 -2 -2Z"/>
     </defs>
     <circle r="349" fill="#142436" stroke="url(#ly-gold)" strokeWidth="7"/>
     <circle r="325" fill="none" stroke="#f4d598" strokeWidth="2"/>
     <g style={{transform:'rotate('+(-position*step+offset)+'deg)',transition:offset?'none':undefined}} className="ly-turn">
      <g stroke="#edca84" strokeWidth="1.5">{ticks}</g>
      {seasons.map((s,i)=>{
       const a=wrap(i-active);
       const flip=a===3||a===4;
       return <g key={s.name} transform={'rotate('+i*step+')'} data-season={i} role="button" tabIndex={0} aria-pressed={active===i} aria-label={s.name}
        onClick={e=>{if(!e.detail)choose(i)}}
        onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(i)}}}>
        <path className="ly-slice" d="M0 0 L-139.71 -290.11 A322 322 0 0 1 139.71 -290.11Z" stroke="#e6bb74" strokeWidth="1.6" fill={s.color} fillOpacity={active===i?1:.58}/>
        <g transform="translate(0 -220)">
         <circle r="69" fill="#101929" stroke="url(#ly-gold)" strokeWidth={active===i?7:2}/>
         <image x="-66" y="-66" width="132" height="132" clipPath="url(#ly-portrait)" href={picture(i)} style={{transform:'rotate('+(position*step-i*step-offset)+'deg)',transition:offset?'none':undefined}} className="ly-turn"/>
         <circle r="65" fill="none" stroke="#ffe9b6" strokeWidth="1.5"/>
        </g>
        <g fill="#fbd791"><use href="#ly-star" x="-100" y="-241"/><use href="#ly-star" x="100" y="-241"/></g>
        <text fill="#fff2cd" fontSize={s.name.length>12?19:22} letterSpacing="1.6" textAnchor="middle"><textPath startOffset="50%" href={flip?'#ly-flip':'#ly-label'}>{s.name.toUpperCase()}</textPath></text>
       </g>
      })}
     </g>
     <circle r="150" fill="#122132" stroke="url(#ly-gold)" strokeWidth="5"/>
     <image x="-140" y="-140" width="280" height="280" href={picture(image)} clipPath="url(#ly-center)"/>
     <circle r="139" stroke="#f8d892" strokeWidth="2" fill="none"/>
     <path d="M-14 -356H14L0 -326Z" fill="#ffdfa0" stroke="#664319" strokeWidth="2"/>
    </svg>
    <div className="ly-controls"><button aria-label="Previous season" onClick={()=>choose(active-1)}>←</button><span>Drag the wheel or tap a painting</span><button aria-label="Next season" onClick={()=>choose(active+1)}>→</button></div>
   </div>
   <div className="ly-details">
    <small>2026 – 2027  ✦  YEAR B</small>
    <h2 aria-live="polite">{name}</h2><p>{range}</p>
    {active===0&&<a className="ad-open" href="#advent">What is Advent? →</a>}
    <details className="ly-dates" key={active}><summary>Feasts &amp; key dates</summary>
    <div className="ly-list" ref={list}>
     {feasts.map(([md,title,note],j)=><button key={title} aria-expanded={selected===j} onClick={()=>select(j===selected?-1:j)}>
       <span>{dateLabel(md)}</span><strong>{title}</strong><b aria-hidden="true">{selected===j?'−':'+'}</b>
       {selected===j&&<em>{note}</em>}
     </button>)}
    </div>
    </details>
    <a className="ly-src" href="https://www.usccb.org/resources/2027cal.pdf" target="_blank" rel="noreferrer">U.S. calendar · Chicago dates ↗</a>
   </div>
  </div>
 </section>;
}
