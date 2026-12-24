import {useStep} from '../preferences';
import {Reading} from './Reading';
import {useEffect,useRef,useSyncExternalStore,type RefObject} from 'react';
import {stations,prayers} from './stationReadings';
import './stations.css';

const root='#session/stations';
const numerals='I II III IV V VI VII VIII IX X XI XII XIII XIV'.split(' ');
const sign='In the name of the Father, and of the Son, and of the Holy Spirit. Amen.';
const path=(n:number)=>n ? root+'/'+n : root;
function subscribe(update:()=>void){
 window.addEventListener('hashchange',update);
 return ()=>window.removeEventListener('hashchange',update);
}
function current(){
 const n=Number(location.hash.split('/')[2]);
 return Number.isInteger(n)&&n>0&&n<=15?n:0;
}
export function Stations({heading,complete,toggle}:{heading:RefObject<HTMLHeadingElement|null>;complete:boolean;toggle:()=>void}){
 const n=useSyncExternalStore(subscribe,current);
 const station=stations[n-1];

 useEffect(()=>{
  window.scrollTo(0,0);
  heading.current?.focus({preventScroll:true});

 },[n,heading]);
 if(station)return <StationReader key={n} n={n} heading={heading}/>;
 return <article className="way" lang="en">
  <div className="way-top"><a href="#lessons">← OCIA journey</a><a href={root}>Stations of the Cross</a></div>
  <div className="way-layout">
   <aside>
    <div className="way-art"><img alt="" src={import.meta.env.BASE_URL+'course/5.webp'}/><span aria-hidden="true">✝</span></div>
    <div className="way-index" role="navigation" aria-label="Choose a station">
     {stations.map(([title],i)=><a key={title} href={path(i+1)} aria-current={n===i+1?'step':undefined} aria-label={`Station ${i+1}: ${title}`} title={title}>{numerals[i]}</a>)}
    </div>
   </aside>
   <section>
    <small>{n?'Closing prayer':'OCIA · Lesson 12'}</small>
    <h1 ref={heading} tabIndex={-1}>{(n?'In hope of Easter':'Stations of the Cross')}</h1>
    {!n?<><p>Walk with Jesus from his condemnation to his burial. At each of the fourteen stops, pause for the response, read the meditation and pray. If you are alone, say both parts.</p>
     <p>Some scenes, including the three falls and Veronica’s act of kindness, come from tradition. The Scripture readings invite you to reflect on each scene.</p>
     <h2>Sign of the Cross</h2><p>{sign}</p>
     <h2>Opening prayer</h2><p>Lord Jesus, as I follow you to Calvary, open my heart to your suffering. Help me turn from sin and love those I meet along the way. Amen.</p></>
    :<><p>Lord Jesus Christ, you gave your life for us. As we leave the tomb, help us carry your mercy into our homes. Give us faith in your Resurrection and the courage to follow you each day. Amen.</p>
     <h2>Sign of the Cross</h2><p>{sign}</p>
     <button type="button" aria-pressed={complete} onClick={toggle}>{complete?'✓ Lesson complete':'Mark lesson complete'}</button></>}
    <div className="way-actions">
     {!!n&&<a href={path(n-1)}>← Previous</a>}
     <a className="way-next" href={n===15?'#session/vigil':path(n+1)}>{n===15?'Preparing for the Easter Vigil':'Begin the first station'} →</a>
    </div>
    {!n&&<a href="https://westminstercathedral.org.uk/how-to-make-the-stations-of-the-cross/">Traditional prayer form · Westminster Cathedral ↗</a>}
   </section>
  </div>
 </article>
}

// Script cue points in seconds, including the silent pause at the Crucifixion.
const cues = [
 [17,33],[16,30],[16,29],[16,33],[18,34],[17,31],[17,31],
 [17,34],[17,31],[17,30],[16,29],[16,37],[19,35],[18,34]
];

function StationReader({n,heading}:{n:number;heading:RefObject<HTMLHeadingElement|null>}){
 const [title,verse,url,reflection,prayer]=stations[n-1];
 const media=import.meta.env.BASE_URL+'stations/'+n;
 const player=useRef<HTMLAudioElement>(null);
 const [part,setPart]=useStep('station-'+n,3+prayers.length);
 const labels=['Response','Meditation','Let us pray',...prayers.map(([name])=>name)];
 const [meditation,petition]=cues[n-1];
 const follow=(audio:HTMLAudioElement)=>{
  setPart(audio.currentTime>=petition?2:audio.currentTime>=meditation?1:0);
 };
 function choose(index:number){
  player.current?.pause();
  setPart(index);
 }
 useEffect(()=>{
  const audio=player.current;
  return ()=>audio?.pause();
 },[]);
 return <article lang="en" className="way way-session">
  <div className="way-bar">
   <a href={root}>← Exit</a>
   <label>Station {n} of 14
    <select aria-label="Choose a station" value={n} onChange={e=>location.hash=path(Number(e.target.value))}>
     {stations.map(([name],i)=><option key={name} value={i+1}>{numerals[i]} · {name}</option>)}
    </select>
   </label>
   <a href={'https://bible.usccb.org/bible/'+url} target="_blank" rel="noreferrer">{verse} ↗</a>
  </div>
  <div className="way-stage">
   <div className="way-painting"><img src={media+'.webp'} alt={title}/></div>
   <section>
    <h1 ref={heading} tabIndex={-1}>{title}</h1>
    <div className="way-parts">
     <button aria-label="Previous reading" disabled={!part} onClick={()=>choose(part-1)}>‹</button>
     <select aria-label="Reading or traditional prayer" value={part} onChange={e=>choose(Number(e.target.value))}>
      {labels.map((label,i)=><option key={label} value={i}>{label}</option>)}
     </select>
     <button aria-label="Next reading" disabled={part===labels.length-1} onClick={()=>choose(part+1)}>›</button>
    </div>
    <Reading key={part} content={part===0?<><b>Leader</b> We adore you, O Christ, and we praise you.<br/><b>All</b> Because by your holy Cross you have redeemed the world.</>:part===1?reflection:part===2?prayer+' Amen.':prayers[part-3][1]}/>
    <div className="way-voice">
     <span>{part>2?'Traditional prayer · Read silently':'Station narration · Follows playback'}</span>
     <audio ref={player} controls preload="metadata" src={media+'.mp3'} aria-label={'Narration · '+title}
      onPlay={e=>follow(e.currentTarget)} onSeeked={e=>follow(e.currentTarget)}
      onTimeUpdate={e=>{if(!e.currentTarget.paused)follow(e.currentTarget)}}/>
    </div>
    <div className="way-actions">
     <a href={path(n-1)}>← {n===1?'Opening':'Previous'}</a>
     <a className="way-next" href={path(n+1)}>{n===14?'Closing prayer':'Next station'} →</a>
    </div>
   </section>
  </div>
 </article>
}
