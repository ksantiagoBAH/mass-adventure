import {useEffect,useState} from 'react';
import {calendar,picture} from '../year/calendar';
import {useLanguage} from '../Language';
import {sessions} from './schedule';

const invitations=[
 [6,'What are you waiting for?','Lord, help me make room for you today.'],
 [1,'Who could use a welcome at your table?','Jesus, let me see you in the person at my door.'],
 [2,'Which words from Sunday’s readings stayed with you?','Speak, Lord. Help me listen.'],
 [10,'What could you give up to make time for someone?','God of mercy, turn my heart toward you.'],
 [13,'Where can you keep watch with someone who suffers?','Jesus, help me stay beside you.'],
 [15,'Where have you noticed new life this week?','Risen Christ, let me share your peace.'],
 [4,'Whose quiet example of faith could you follow?','Lord, teach me to love in small ways.']
] as const;

export function Season(){
 const [now,setNow]=useState(()=>new Date());
 useEffect(()=>{
  const timer=setInterval(()=>setNow(new Date()),60000);
  return ()=>clearInterval(timer);
 },[]);
 const {seasons,current}=calendar(now);
 const [lesson,question,prayer]=invitations[current];
 const item=sessions[lesson];
 return <section className="season-note" lang="en">
  <img src={picture(current)} alt=""/>
  <div><a href="#year">{seasons[current].name} · Church calendar ↗</a>
   <h2>{question}</h2><p>{prayer}</p>
   <a href={'#'+item.href}>{item.title} →</a>
  </div>
 </section>;
}

export function Milestones({done}:{done:string[]}){
 const {stages}=useLanguage();
 const [selected,show]=useState<number>();
 const starts=[0,2,10,15];
 return <section className="milestones" aria-label="Stages of OCIA">
  <div>{stages.map((stage,i)=>{
   const group=sessions.slice(starts[i],starts[i+1]);
   const count=group.filter(s=>done.includes(s.href)).length;
   return <button key={i} aria-expanded={selected===i} onClick={()=>show(i===selected?undefined:i)}>
    <span>{count===group.length?'✓':i+1}</span>{stage.title}<small>{count} / {group.length}</small>
   </button>
  })}</div>
  {selected!==undefined&&<div className="stage-note">
   <p>{stages[selected].text}</p><p>{stages[selected].milestone}</p>
   <a href={'#'+sessions[starts[selected]].href}>Explore these lessons →</a>
  </div>}
 </section>;
}

export function Celebration(){
 return <section className="season-note celebration" role="status" lang="en">
  <img src={import.meta.env.BASE_URL+'windows/thanksgiving.webp'} alt=""/>
  <div><small>16 of 16 lessons complete</small>
   <h2>Carry the journey into your parish</h2>
   <p>You’ve finished every lesson. Share one moment that changed you with your sponsor. Ask your parish team about the next gathering or a ministry you could visit together.</p>
   <a href="#session/mystagogy">Return to Mystagogy →</a>
   <a href="#prayer/prayers">Give thanks in prayer →</a>
  </div>
 </section>;
}
