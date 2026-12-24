import {useStep} from '../preferences';
import {ConfessionGuide} from './ConfessionGuide';
import {useEffect,useState,type RefObject} from 'react';
import {sessions} from './schedule';
import './stations.css';
import './closing.css';

type Step={
 art:string;
 title:string;
 story:string;
 prompt:string;
 choices:[string,string][];
};
const practice:Step[]=[
 {
  art:'sacraments/3',title:'Where do I begin?',
  story:'Baptism washes away sin. In Reconciliation, Christ forgives sins committed after Baptism.',
  prompt:'Which path fits you?',
  choices:[
   ['Preparing for Baptism','You do not go to Confession before Baptism. Ask your godparent to walk with you to the font and show you where to stand.'],
   ['Already baptized','A valid Baptism is celebrated only once. Ask the priest when to celebrate Reconciliation and what your reception or Confirmation will look like. Your celebration may be on a different day.'],
   ['Unsure about Baptism','Tell the parish team what you know. They can help you contact the church where you may have been baptized and look for a record.']
  ]
 },{
  art:'windows/mercy',title:'Confession guide',
  story:'If you’re preparing for Baptism, you won’t need Confession beforehand. If you’re already baptized and in OCIA, check with your priest about when to go. You can bring this guide with you.',
  prompt:'',choices:[]
 },{
  art:'vigil/4',title:'Vigil rehearsal',
  story:'Picture arriving at the church together. The lights are low and the aisle looks different from your usual seat. Choose one question to practice aloud with your sponsor or godparent.',
  prompt:'What would you like to rehearse?',
  choices:[
   ['Finding our places','“Where do we meet, and who will signal when it’s time to move?” Walk the route together and find a landmark you can see from your seat.'],
   ['Speaking my response','“What will the priest ask me?” Have your sponsor read the question from the parish worship aid. Practice your response together.'],
   ['Getting support','“Could we try the route without stairs?” Ask the team about seating, hearing assistance or any other support you need.']
  ]
 }
];
const mystagogy:Step[]=[
 {
  art:'windows/gospel',title:'On the road to Emmaus',
  story:'Two disciples leave Jerusalem grieving. A stranger walks beside them and listens. He opens the Scriptures to them. At supper he takes bread, blesses it, breaks it and gives it to them. Suddenly they recognize Jesus.',
  prompt:'Where in the story would you like to pause?',
  choices:[
   ['Walking together','Jesus asks what they are talking about and lets them tell their story. Who gave you room to speak honestly during OCIA?'],
   ['Hearing Scripture','Only later do they recall how their hearts burned as Jesus spoke. What word from a reading has stayed with you?'],
   ['Breaking bread','They recognize Jesus in a familiar gesture. At Mass, watch the priest break the host during the Lamb of God. What do you notice?']
  ]
 },{
  art:'vigil/1',title:'Remember Easter',
  story:'Mystagogy means entering more deeply into the mysteries we have celebrated. Start with one detail you remember from Easter, or imagine standing beside someone at the Vigil.',
  prompt:'Which sign draws your attention?',
  choices:[
   ['Light','One flame passes from candle to candle. The light of the risen Christ spreads through the church. Who helped you see hope in a difficult season?'],
   ['Water','In Baptism we share in Christ’s death and Resurrection. The next time you touch holy water, pause and give thanks for the gift of new life.'],
   ['Bread','In the Eucharist we receive Christ himself. Around the altar he gathers many people into one body. Whose face do you remember from the assembly?']
  ]
 },{
  art:'windows/dismissal',title:'Back to Jerusalem',
  story:'The disciples set out that very hour to tell the others. Their road home becomes a road back to the community. Your parish is still part of your story after OCIA.',
  prompt:'Choose one thing you can do this week.',
  choices:[
   ['Make room for someone','After Sunday Mass, introduce yourself to someone standing alone. Ask how long they’ve been coming to the parish.'],
   ['Read with my sponsor','Invite your sponsor to read Luke 24:13–35 with you this week. Each of you can share one moment when you recognized Christ.'],
   ['Serve a neighbor','Ask the parish office what the local food pantry needs this week. Bring one item or offer an hour of your time.']
  ]
 }
];

type Props={session:typeof sessions[number];heading:RefObject<HTMLHeadingElement|null>;complete:boolean;toggle:()=>void};
export function ClosingLesson({session,heading,complete,toggle}:Props){
 const rehearsal=session?.href==='session/practice';
 const [reflection,turn]=useStep('mystagogy',mystagogy.length);
 const routes=['#session/practice','#session/practice/confession','#session/practice/rehearsal'];
 const index=rehearsal?Math.max(0,routes.indexOf(location.hash)):reflection;
 function move(to:number){
  if(rehearsal)location.hash=routes[to];
  else turn(to);
 }
 const guide=rehearsal&&index===1;
 const [answers,setAnswers]=useState<number[]>([]);
 useEffect(()=>{
  window.scrollTo(0,0);
  heading.current?.focus({preventScroll:true});
 },[index,heading]);
 if(guide)return <ConfessionGuide heading={heading}/>;
 if(!rehearsal&&session?.href!=='session/mystagogy')return <p className="page"><a href="#lessons">Return to lessons</a></p>;
 const steps=rehearsal?practice:mystagogy;
 const step=steps[index];
 const selected=answers[index];
 const last=index===steps.length-1;
 return <article lang="en" className="way closing">
  <div className="way-top"><a href="#lessons">← OCIA lessons</a>
   <a href={rehearsal?'#sacraments/reconciliation':'https://bible.usccb.org/bible/luke/24'}>{rehearsal?'Explore Reconciliation':'Read Luke 24:13–35'} ↗</a>
  </div>
  <div className="way-layout">
   <aside><div className="way-art"><img src={import.meta.env.BASE_URL+step.art+'.webp'} alt=""/></div></aside>
   <section>
    <small>OCIA · Lesson {rehearsal?15:16}{!rehearsal&&' · Step '+(index+1)+' of '+steps.length}</small>
    <h1 ref={heading} tabIndex={-1}>{rehearsal?(index===0?'Reconciliation':step.title):<>{session.title}<span className="closing-step"> {step.title}</span></>}</h1>
    <p>{step.story}</p>
    {rehearsal&&index===0&&selected===undefined&&<p><a href={routes[1]}>Confession guide &amp; Act of Contrition →</a></p>}
    <fieldset><legend>{step.prompt}</legend>
     {step.choices.map(([label],i)=><button key={label} aria-pressed={selected===i} onClick={()=>{
      const next=[...answers];next[index]=i;setAnswers(next);
     }}>{label}</button>)}
    </fieldset>
    <div aria-live="polite">{selected!==undefined&&<p className="way-response">{step.choices[selected][1]}</p>}</div>
    {last&&selected!==undefined&&<>
     <h2>{rehearsal?'Before rehearsal':'My week ahead'}</h2>
     <p>{rehearsal?'Ask your sponsor to meet you a few minutes early.':'Pick a day and tell someone your plan.'} <strong>{step.choices[selected][0]}</strong></p>
     <h2>Let us pray</h2>
     <p>{rehearsal?'Jesus, give me courage to speak honestly and trust in your mercy. Walk with me as I prepare. Amen.':'Risen Lord, stay with us. Open my eyes to your presence at the altar and in the neighbor I meet today. Amen.'}</p>
     <button aria-pressed={complete} onClick={toggle}>{complete?'✓ Lesson complete':'Mark lesson complete'}</button>
    </>}
    <div className="way-actions">
     {!rehearsal&&index>0&&<button onClick={()=>move(index-1)}>← Back</button>}
     {selected!==undefined&&(last?<a className="way-next" href={rehearsal?'#session/mystagogy':'#home'}>{rehearsal?'Mystagogy':'Return home'} →</a>:<button className="advance" onClick={()=>move(index+1)}>{steps[index+1].title} →</button>)}
     {rehearsal&&<a href={index===0?routes[2]:routes[0]}>{index===0?'Vigil rehearsal →':'← Reconciliation'}</a>}
    </div>
   </section>
  </div>
 </article>
}
