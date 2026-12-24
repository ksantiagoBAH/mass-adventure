import {useEffect,useRef,useState,type RefObject,type ReactNode} from 'react';
import {useStored} from '../preferences';
import {Reading} from './Reading';

type Props={
 n:number;
 heading:RefObject<HTMLHeadingElement|null>;
 scenes:ReadonlyArray<readonly [string,string,string,string,number,...string[]]>;
 link:(n:number)=>string;
 folder:string;
 alt:string;
 artwork?:string;
 candle?:boolean;
 extra:ReactNode;
 lastLabel:string;
};
export function NarratedScene({n,heading,scenes,link,folder,alt,artwork,candle=false,extra,lastLabel}:Props){
 const [part,title,first,second,cue]=scenes[n-1];
 const [last,showLast]=useStored(folder+'-'+n,false,v=>typeof v==='boolean');
 const [lit,light]=useState(!candle||last);
 const player=useRef<HTMLAudioElement>(null);
 const media=import.meta.env.BASE_URL+folder+'/'+n;
 useEffect(()=>{
  const audio=player.current;
  return ()=>audio?.pause();
 },[]);
 const follow=(a:HTMLAudioElement)=>showLast(a.currentTime>=cue);
 return <article className={'way way-session '+folder+' scene-'+n} lang="en">
  <div className="way-bar"><a href={link(0)}>← Exit</a>
   <label>Scene {n} of {scenes.length}<select aria-label="Choose a scene" value={n} onChange={e=>location.hash=link(Number(e.target.value))}>
    {scenes.map((s,i)=><option key={s[1]} value={i+1}>{i+1} · {s[0]} · {s[1]}</option>)}
   </select></label>{extra}
  </div>
  <div className="way-stage">
   <div className={'way-painting '+(lit?'lit':'unlit')}>
    <img src={artwork??media+'.webp'} alt={lit?alt:'A darkened church'}/>
    {!lit&&<button className="ignite" onClick={()=>light(true)}>Light the Paschal candle</button>}
   </div>
   <section>
    <h1 tabIndex={-1} ref={heading}>{title}</h1>
    <div className="way-parts">
     <button disabled={!last} aria-label="Previous passage" onClick={()=>{player.current?.pause();showLast(false)}}>‹</button>
     <span>{part} · {last?2:1}/2</span>
     <button disabled={last} aria-label="Next passage" onClick={()=>{player.current?.pause();showLast(true);light(true)}}>›</button>
    </div>
    <Reading key={String(last)} content={last?second:first}/>
    <div className="way-voice">
     <span>Listen to this scene</span>
     <audio ref={player} controls preload="metadata" src={media+'.mp3'} aria-label={'Narration · '+title}
      onPlay={e=>follow(e.currentTarget)} onSeeked={e=>follow(e.currentTarget)}
      onTimeUpdate={e=>{const a=e.currentTarget;if(!a.paused){follow(a);if(a.currentTime>=cue-2)light(true)}}}/>
    </div>
    <div className="way-actions"><a href={link(n-1)}>← Back</a>
     <a className="way-next" href={link(n+1)}>{n===scenes.length?lastLabel:'Next scene'} →</a></div>
   </section>
  </div>
 </article>
}
