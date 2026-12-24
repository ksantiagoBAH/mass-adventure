import {useEffect,useSyncExternalStore,type RefObject} from 'react';
import {NarratedScene} from './NarratedScene';
import {days} from './holyWeekDays';
import './stations.css';
import './holyWeek.css';

const root='#session/holy-week';
const link=(day:number)=>day?root+'/'+day:root;
function subscribe(update:()=>void){
 window.addEventListener('hashchange',update);
 return ()=>window.removeEventListener('hashchange',update);
}
function current(){
 const n=Number(location.hash.split('/')[2]);
 return Number.isInteger(n)&&n>0&&n<=days.length+1?n:0;
}
function artwork(day:number){
 return import.meta.env.BASE_URL+(day===6?'stations/12':'holy-week/'+day)+'.webp';
}

export function HolyWeek({heading,complete,toggle}:{heading:RefObject<HTMLHeadingElement|null>;complete:boolean;toggle:()=>void}){
 const n=useSyncExternalStore(subscribe,current);
 useEffect(()=>{
  window.scrollTo(0,0);
  heading.current?.focus({preventScroll:true});
 },[n,heading]);
 const day=days[n-1];
 if(day){
  const [,,,,,verse,url,alt]=day;
  return <NarratedScene key={n} n={n} heading={heading} scenes={days} link={link}
   folder="holy-week" alt={alt} artwork={artwork(n)} lastLabel="Reflect"
   extra={<a href={'https://bible.usccb.org/bible/'+url} target="_blank" rel="noreferrer">{verse} ↗</a>}/>;
 }
 return <article className="way holy-week" lang="en">
  <div className="way-top"><a href="#lessons">← OCIA journey</a><a href={n?root:link(9)}>{n?'All eight days':'Closing reflection →'}</a></div>
  <div className="way-layout">
   <aside><img className="week-cover" src={artwork(n?8:1)} alt={days[n?7:0][7]}/></aside>
   <section>
    <small>OCIA · Lesson 14</small>
    <h1 ref={heading} tabIndex={-1}>{n?'Carrying Easter home':'Holy Week'}</h1>
    {n?<><p>At the start of the week, a crowd welcomes Jesus. On Easter morning, one person hears him call her name.</p>
     <h2>With your sponsor</h2>
     <p>Which moment stayed with you? Tell your sponsor what you noticed in the picture or the Gospel. Ask what they remember about their first Easter Vigil.</p>
     <h2>Let us pray</h2>
     <p>Risen Lord, help me recognize your voice. Give me the courage to serve someone quietly, to mend a friendship and to share the joy of your Resurrection. Amen.</p>
     <button type="button" aria-pressed={complete} onClick={toggle}>{complete?'✓ Lesson complete':'Mark lesson complete'}</button>
     <div className="way-actions"><a href={link(8)}>← Easter Sunday</a><a className="way-next" href="#session/practice">Reconciliation &amp; Vigil Preparation →</a></div>
    </>:<>
     <p>Follow Jesus from the gates of Jerusalem to the garden on Easter morning. Choose a day below or listen to the eight reflections in order.</p>
     <div className="way-actions"><a className="way-next" href={link(1)}>Begin with Palm Sunday →</a></div>
     <div className="week-days">{days.map(([name,title],i)=>
      <a href={link(i+1)} key={name}><img src={artwork(i+1)} alt=""/><span><small>{name}</small>{title}</span></a>)}</div>
     <h2>The three sacred days</h2>
     <p>The Easter Triduum begins on Holy Thursday evening and ends on Easter Sunday evening. The Church celebrates Jesus’ death and Resurrection as one mystery.</p>
     <p><a href="#session/stations">Pray the Stations of the Cross</a></p>
     <p><a href="#session/vigil">Prepare for the Easter Vigil</a></p>
     <p><a href="https://www.usccb.org/prayer-worship/liturgical-year/triduum">Read about the Triduum ↗</a></p>
    </>}
   </section>
  </div>
 </article>
}
