import {useEffect,useRef,useState,type RefObject} from 'react';

const prompts=[
 'Where have I made room for God in my day, and when have I pushed him aside?',
 'Have I deliberately missed Sunday Mass when I was obliged and able to go?',
 'When have my words hurt someone or damaged their reputation?',
 'Have I been honest about what belongs to someone else?',
 'Have I respected the dignity of others in my relationships and sexual choices?',
 'Whose need did I see but choose to ignore?',
 'What can I put right with God’s help?'
];

function Spoken({children}:{children:string}){
 return <blockquote className="spoken"><small>You can say</small>{children}</blockquote>
}

const pages=[
 {title:'Examine your conscience',body:<>
  <p>First time here, or coming back after years away? You don’t need to know every word. Tell the priest you’re nervous and ask him to guide you.</p>
  <p>Ask the Holy Spirit to help you look back since your last Confession, or since Baptism if this is your first.</p>
 </>},
 {title:'Begin with the priest',body:<>
  <p>Greet the priest and make the Sign of the Cross together. He may read a short passage of Scripture. You can begin like this.</p>
  <Spoken>Bless me, Father, for I have sinned. This is my first Confession. Would you please guide me?</Spoken>
  <p>Returning after some time? You can say, “Father, it’s been about … since my last Confession.” It’s fine to say you don’t remember.</p>
 </>},
 {title:'Confess your sins',body:<>
  <p>Speak plainly about your own choices. Confess every serious sin you remember that you haven’t yet confessed. Say what you did and how many times. If you’re unsure, give your best estimate. You can also bring smaller, everyday sins.</p>
  <p>If you get stuck, ask the priest for help. When you’re finished, you can close with these words.</p>
  <Spoken>These are the sins I remember. I’m sorry for all my sins.</Spoken>
  <details><summary>What if I honestly forget a sin?</summary>
   <p>Trust in God’s forgiveness. If you later remember a serious sin you forgot, mention it at your next Confession.</p>
  </details>
 </>},
 {title:'Listen and accept your penance',body:<>
  <p>The priest may offer advice. He will give you a penance, perhaps a prayer or an act of kindness. If you don’t understand it or can’t do it, tell him now.</p>
  <Spoken>Father, could you repeat my penance?</Spoken>
 </>},
 {title:'Act of Contrition',body:<div className="contrition">
   <p>When the priest invites you to pray, you can read these words aloud.</p>
   <p className="words">O my God, I am heartily sorry for having offended Thee, and I detest all my sins because of Thy just punishments, but most of all because they offend Thee, my God, who art all good and deserving of all my love.</p>
   <p className="words">I firmly resolve, with the help of Thy grace, to confess my sins, to do penance, and to amend my life. Amen.</p>
  </div>},
 {title:'Receive absolution',body:<>
  <p>Listen as the priest prays the words of absolution. Through this prayer Christ forgives your sins. Make the Sign of the Cross and answer the priest.</p><Spoken>Amen.</Spoken><p>After the priest dismisses you, you can thank him and leave in peace.</p>
 </>},
 {title:'Go in peace',body:<>
  <img className="peace-window" src={import.meta.env.BASE_URL+'windows/thanksgiving.webp'} alt=""/>
  <p className="words">Merciful Father, thank you for welcoming me home. Help me carry your kindness to the people I meet today. Amen.</p>
  <p>Do your penance as soon as you can. Take a first step toward repairing any harm, such as returning what you took or correcting a lie.</p>
 </>},
];
const prayer=4;

export function ConfessionGuide({heading}:{heading:RefObject<HTMLHeadingElement|null>}){
 const [index,setIndex]=useState(0);
 const [question,ask]=useState(0);
 const [size,resize]=useState(0);
 const [quiet,focusMode]=useState(false);
 const [shortcut,showPrayer]=useState(false);
 const modal=useRef<HTMLDialogElement>(null);
 const title=useRef<HTMLHeadingElement>(null);
 const full=quiet||shortcut;
 const current=shortcut?prayer:index;
 useEffect(()=>{
  const panel=modal.current!;
  if(full){
   if(!panel.open)panel.showModal();
   panel.scrollTop=0;
   title.current?.focus({preventScroll:true});
  }else{
   panel.close();
   window.scrollTo(0,0);
   heading.current?.focus({preventScroll:true});
  }
 },[full,current,heading]);
 function leave(){
  if(shortcut)showPrayer(false);
  else focusMode(false);
 }
 const reader=<>
  <div className="way-top">
   {full?<button onClick={leave}>{shortcut?'← Return to step '+(index+1):'Exit focus'}</button>:<a href="#session/practice">← Reconciliation</a>}
   {!full&&<button onClick={()=>focusMode(true)}>{index===prayer?'Full-screen prayer':'Confession mode'}</button>}
   <div className="read-size">
    <button disabled={size===0} aria-label="Decrease text size" onClick={()=>resize(size-1)}>A−</button>
    <button disabled={size===2} aria-label="Increase text size" onClick={()=>resize(size+1)}>A+</button>
   </div>
  </div>
  <section style={{fontSize:18+size*3}}>
   {current!==prayer&&<button className="quick-prayer" onClick={()=>showPrayer(true)}>Act of Contrition</button>}
   {!shortcut&&<><small>Confession · {index+1} of {pages.length}</small>
   <progress value={index+1} max={pages.length} aria-label="Confession guide progress"/></>}
   <div className="confession-page" key={current}>
    <h1 tabIndex={-1} ref={full?title:heading}>{pages[current].title}</h1>
    {pages[current].body}
    {current===0&&<div className="examine">
     <small>Reflect privately · {question+1} of {prompts.length}</small>
     <p aria-live="polite">{prompts[question]}</p>
     <div>
      <button disabled={!question} onClick={()=>ask(question-1)}>Earlier question</button>
      {question<prompts.length-1?<button onClick={()=>ask(question+1)}>Next question →</button>:<button onClick={()=>ask(0)}>Start again</button>}
     </div>
    </div>}
   </div>
   {!shortcut&&<>
    <div className="way-actions">
     {index>0&&<button onClick={()=>setIndex(index-1)}>← Previous</button>}
     {index===pages.length-1?<a className="way-next" href="#session/practice">Finish →</a>:<button className="advance" onClick={()=>setIndex(index+1)}>{index===0?'Begin Confession →':'Next →'}</button>}
    </div>
    {index===0&&!full&&<details><summary>Preparing for Baptism?</summary><p>You won’t need Confession before Baptism. If you’re already baptized and in OCIA, ask your priest when to go.</p></details>}
    {index===pages.length-1&&!full&&<a href="https://www.usccb.org/resources/Bulletin-Insert-Penance-ENG.pdf" target="_blank" rel="noreferrer">U.S. bishops’ guide to Confession (PDF) ↗</a>}
   </>}
  </section>
 </>;
 return <article className="way closing confession" lang="en">
  {!full&&reader}
  <dialog className="confession-panel" ref={modal} aria-label="Confession mode" onCancel={e=>{e.preventDefault();leave()}}>
   {full&&reader}
  </dialog>
 </article>
}
