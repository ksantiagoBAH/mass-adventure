import {useStep} from '../preferences';
import {useRef,useState,type RefObject} from 'react';
import './lent.css';

const chapters=[
 {name:'Ashes',title:'A mark of mercy',verse:'Joel 2:12–13',url:'joel/2',
  text:'On Ash Wednesday, you may receive ashes in the shape of a cross on your forehead. The ashes remind us that life is fragile. The cross reminds us whose love we can trust. To repent means to turn back to God.',
  more:'Lent begins here and ends just before the evening Mass of the Lord’s Supper on Holy Thursday. The three sacred days of the Triduum then lead us through the death and Resurrection of Jesus.',
  prompt:'Where in my life would I like a fresh start?',icon:'M16 4v24M7 12h18M13 5h6M13 27h6'},
 {name:'Desert',title:'Why forty days?',verse:'Matthew 4:1–11',url:'matthew/4',
  text:'After his Baptism, Jesus spends forty days in the wilderness. Hungry and alone, he is tempted to turn stones into bread, to demand a miracle and to seize power. Each time, he chooses to trust his Father.',
  more:'The Church follows Jesus into the desert for Lent. Forty also recalls the years Israel walked through the wilderness. One traditional way to count forty days of fasting is to count from Ash Wednesday through Holy Saturday, skipping Sundays. That count extends into the Triduum. The Sundays of Lent still belong to Lent.',
  prompt:'What do I reach for first when I feel restless?',icon:'M3 24l10-15 6 10 4-5 6 10ZM18 8a4 4 0 1 1 8 0 4 4 0 1 1-8 0'},
 {name:'Prayer',title:'Make room to listen',verse:'Matthew 6:5–13',url:'matthew/6',
  text:'Jesus asks us to pray where no one needs to see us. Imagine closing a door on the noise of your day. Tell God what has stayed with you, even if all you have is a question.',
  more:'Try it now. Take a slow breath. Say, “Lord, here I am.” Name someone who needs help. Hold that person in silence for a moment, then entrust them to God.',
  prompt:'When could I give God a few undistracted minutes?',practice:'Before I check my phone in the morning, I’ll pray for someone by name.',icon:'M11 27V15h10v12M7 27h18M16 15v-3M16 12C8 11 16 4 17 2c0 5 7 8-1 10Z'},
 {name:'Fasting',title:'Notice the hunger',verse:'Isaiah 58:6–10',url:'isaiah/58',
  text:'Fasting is a way of praying with the body. Eating less can make us aware of our dependence on God. Isaiah asks what happens next. Will we share our bread with someone who is hungry?',
  more:'Fasting limits how much we eat. Abstinence means going without a particular food, such as meat. A voluntary sacrifice, like setting aside a screen, can also help us pay attention to someone else. Ask your parish which fasting practices apply to you.',
  prompt:'What habit takes time away from people I love?',practice:'I’ll put my phone away for one meal and give someone my full attention.',icon:'M3 20c0-12 26-15 26 0 0 6-26 6-26 0ZM9 12l3 5m3-7 3 6m3-5 3 5'},
 {name:'Giving',title:'Let love reach someone',verse:'Matthew 6:1–4',url:'matthew/6',
  text:'Almsgiving means sharing what we have with people in need. Jesus asks us to give quietly, without looking for praise. Start by asking what would actually help.',
  more:'Prayer, fasting and almsgiving can become a single act. Pray for a neighbor. Pass up a small purchase. Put the money toward groceries that your parish pantry has requested.',
  prompt:'Whose need could I notice this week?',practice:'I’ll ask the parish pantry what it needs and bring one requested item.',icon:'M16 28V12M16 21C7 21 4 17 4 10c8 0 12 4 12 11ZM16 15C24 15 28 10 28 4c-8 0-12 4-12 11Z'}
];
const storage='at-the-table-lent-practice';
type Props={heading:RefObject<HTMLHeadingElement|null>;complete:boolean;toggle:()=>void};
export function Lent({heading,complete,toggle}:Props){
 const [step,move]=useStep('lent',chapters.length);
 const [saved,setSaved]=useState(()=>{try{return localStorage.getItem(storage)||''}catch{return ''}});
 const [temporary,warn]=useState(false);
 const [answer,choose]=useState(-1);
 const path=useRef<HTMLDivElement>(null);
 function visit(i:number){
  move(i);
  path.current?.querySelectorAll('button')[i]?.focus({preventScroll:true});
  path.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 const item=chapters[step];
 const plan=chapters.find(c=>c.name===saved)?.practice;
 function save(){
  const name=saved===item.name?'':item.name;
  setSaved(name);
  try{localStorage.setItem(storage,name)}catch{warn(true)}
 }
 return <article className="lent" lang="en">
  <div className="ln-bar"><a href="#year/lent">← Liturgical Year</a><small>Lesson 11 · OCIA</small></div>
  <div className="ln-title"><h1 tabIndex={-1} ref={heading}>What is Lent?</h1>
   <p>Forty days to turn back to God and prepare for Easter through prayer, fasting and almsgiving.</p></div>
  <div className="ln-land">
   <img src={import.meta.env.BASE_URL+'lent/desert.webp'} alt="Jesus walks a winding path through the desert toward the rising sun."/>
   <div ref={path} className="ln-path" role="group" aria-label="Explore Lent">
    {chapters.map((c,i)=><button key={c.name} aria-pressed={step===i} onClick={()=>visit(i)}>
     <svg viewBox="0 0 32 32" aria-hidden="true"><path d={c.icon}/></svg>{c.name}
    </button>)}
   </div>
  </div>
  <div className="ln-reading" key={step} aria-live="polite">
   <div><small>0{step+1} / 05</small><h2>{item.title}</h2>
    <a href={'https://bible.usccb.org/bible/'+item.url} target="_blank" rel="noreferrer">{item.verse} ↗</a>
   </div>
   <div><p>{item.text}</p><p>{item.more}</p>
    <blockquote>{item.prompt}</blockquote>
    {item.practice&&<div className="ln-plan"><small>Try this week</small><p>{item.practice}</p>
     <button onClick={save} aria-pressed={saved===item.name}>{saved===item.name?'✓ Saved · Remove':plan?'Replace my practice':'Save this practice'}</button></div>}
    <div className="ln-nav">
     {step>0&&<button onClick={()=>visit(step-1)}>← {chapters[step-1].name}</button>}
     {step<4?<button onClick={()=>visit(step+1)}>Next · {chapters[step+1].name} →</button>:<a href="#session/stations">Stations of the Cross →</a>}
    </div>
   </div>
  </div>
  {plan&&<aside role="status"><small>My practice · {temporary?'This visit only':'Saved on this device'}</small><p>{plan}</p><button onClick={()=>visit(chapters.findIndex(c=>c.practice===plan))}>View practice ↑</button></aside>}
  <div className="ln-deeper">
   <div><small>At the parish</small><h2>Lent in OCIA</h2>
    <p>Listen for the silence where the Alleluia usually comes before the Gospel. Look for violet vestments. On Laetare Sunday, the fourth Sunday of Lent, you may see rose, a glimpse of Easter joy.</p>
    <details><summary>What is the Rite of Election?</summary><p>Usually near the beginning of Lent, the Church calls catechumens preparing for Baptism to the sacraments of initiation. Their names are entered in the Book of the Elect. The parish now calls them the elect.</p></details>
    <details><summary>What are the scrutinies?</summary><p>Usually on the third, fourth and fifth Sundays of Lent, the Church prays for the elect. These are prayers for healing and freedom from sin. The Gospel stories of the woman at the well, the man born blind and Lazarus reveal Christ as living water, light and life.</p></details>
    <details><summary>What if I’m already baptized?</summary><p>Candidates who are already baptized have a different path. Talk with your sponsor and parish team about Reconciliation and how you will prepare for reception into full communion or for the remaining sacraments of initiation.</p></details>
   </div>
   <div><small>Check your understanding</small><h2>One small choice</h2><p>You skip a treat and share the money with a shelter. Which practice is the gift itself?</p>
    {['Prayer','Fasting','Almsgiving'].map((a,i)=><button key={a} aria-pressed={answer===i} onClick={()=>choose(i)}>{a}</button>)}
    <p role="status">{['Prayer turns our attention to God. Which practice shares what we have?','Going without the treat is a sacrifice. What do we call giving the money away?','Yes. Giving to someone in need is almsgiving. Here a small sacrifice made the gift possible.'][answer]}</p>
    <button className="ln-finish" aria-pressed={complete} onClick={toggle}>{complete?'✓ Lesson complete · Undo':'Mark lesson complete'}</button>
   </div>
  </div>
  <div className="ln-bar"><a href="#lessons">← Your OCIA journey</a><a href="https://www.usccb.org/prayer-worship/liturgical-year/lent">USCCB · Lent ↗</a><a href="#session/stations">Stations of the Cross →</a></div>
 </article>
}
