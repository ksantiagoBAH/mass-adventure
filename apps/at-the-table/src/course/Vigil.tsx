import {useEffect,useSyncExternalStore,type RefObject} from 'react';
import {NarratedScene} from './NarratedScene';
import {scenes} from './vigilScenes';
import './stations.css';
import './vigil.css';

const root='#session/vigil';
const link=(n:number)=>n?root+'/'+n:root;
function subscribe(update:()=>void){
 window.addEventListener('hashchange',update);
 return ()=>window.removeEventListener('hashchange',update);
}
function current(){
 const n=Number(location.hash.split('/')[2]);
 return Number.isInteger(n)&&n>0&&n<=7?n:0;
}
type Heading=RefObject<HTMLHeadingElement|null>;
const images=[
 'The Paschal candle surrounded by the lights of the assembly',
 'Moses leads the Israelites through the sea',
 'Two women discover the empty tomb',
 'An adult bows over the font as the priest pours water',
 'The priest anoints a newly baptized woman with chrism',
 'The priest raises the host above the chalice'
];
const path=[1,2,4,6];
const questions=[
 ['Where do we begin?','Confirm the arrival time and meeting place with your sponsor or godparent. Ask where the parish gathers for the fire and where your family can sit.'],
 ['What should I bring?','Ask about clothing and footwear. If you will be baptized by immersion, check whether the parish provides towels, a robe and a place to change.'],
 ['What will I say?','At rehearsal, practice where to stand, when to come forward and how to respond. Tell the team if you need an accessible route or a seat during the readings.'],
 ['How do I receive Communion?','If you are preparing for First Communion, practice with your parish team. When the minister presents the host and says “The Body of Christ,” answer “Amen.” If you are unsure whether to receive, speak with the priest beforehand.']
];
export function Vigil({heading,complete,toggle}:{heading:Heading;complete:boolean;toggle:()=>void}){
 const n=useSyncExternalStore(subscribe,current);
 useEffect(()=>{
  window.scrollTo(0,0);
  heading.current?.focus({preventScroll:true});
 },[n,heading]);
 if(n && n<=6)return <NarratedScene key={n} n={n} heading={heading}
  scenes={scenes} link={link} folder="vigil" alt={images[n-1]} candle={n===1}
  extra={<a href={link(7)}>Night guide ↗</a>} lastLabel="What to expect"/>;
 return <article lang="en" className="way vigil">
  <div className="way-top"><a href="#lessons">← OCIA journey</a><a href={n?root:link(7)}>{n?'Vigil overview':'What to expect →'}</a></div>
  <div className="way-layout">
   <aside><div className="way-art"><img alt={images[n?5:0]} src={import.meta.env.BASE_URL+'vigil/'+(n?6:1)+'.webp'}/></div></aside>
   <section>
    <small>OCIA · Lesson 13</small>
    <h1 ref={heading} tabIndex={-1}>{n?'What to expect on the night':'Preparing for the Easter Vigil'}</h1>
    {!n?<><p>On Holy Saturday, we gather after dark. Follow the light of one candle from the church door to the altar in six narrated scenes.</p>
     <div className="way-actions"><a className="way-next" href={link(1)}>Begin in darkness →</a></div>
     <h2>The four parts of the Vigil</h2>
     {path.map((start,i)=><a className="vigil-part" href={link(start)} key={start}><small>0{i+1}</small>{scenes[start-1][0]} →</a>)}
    </>:<>
     <p>The Vigil is longer than a usual Sunday Mass. Ask your parish how long to plan for. Your sponsor or godparent can help you follow each step.</p>
     <h2>Your path to the Vigil</h2>
     <p><strong>Preparing for Baptism?</strong> If you are among the elect, you will normally celebrate Baptism, Confirmation and First Communion together that night.</p>
     <p><strong>Already baptized?</strong> A valid Baptism is never repeated. If you are entering full communion, your parish will explain your profession of faith and when you will celebrate the sacraments. Your date may differ from the Vigil.</p>
     <h2>Questions for rehearsal</h2>
     {questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
     <h2>A prayer for the night</h2>
     <p>Risen Jesus, when I feel uncertain, help me see the people walking beside me. Give me the courage to answer you with an open heart. Amen.</p>
     <p><a href="https://www.usccb.org/prayer-and-worship/liturgical-year-and-calendar/triduum/roman-missal-and-the-easter-vigil">Explore the Vigil with the U.S. bishops ↗</a></p>
     <button type="button" aria-pressed={complete} onClick={toggle}>{complete?'✓ Lesson complete':'Mark lesson complete'}</button>
     <div className="way-actions"><a href={link(6)}>← Eucharist</a><a className="way-next" href="#session/holy-week">Holy Week →</a></div>
    </>}
   </section>
  </div>
 </article>
}
