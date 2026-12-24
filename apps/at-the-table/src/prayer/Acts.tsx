import {useStep,useStored} from '../preferences';
import {type RefObject} from 'react';

const steps=[
 {
  title:'Adoration',alt:'Sunrise over a hillside church and cypress trees.',
  focus:'Who are you, Lord?',
  lesson:'Begin by giving God your attention. Adoration is love and reverence for God because of who he is. Think of a quality of God you have come to trust, perhaps his patience or his faithfulness.',
  example:'God, you are faithful. You were here before I woke this morning, and you will be here when the day ends.',
  scripture:'Psalm 95:1–7',chapter:'psalms/95',mass:'Holy, Holy, Holy',id:'sanctus',
  connection:'When we sing the Sanctus, we join the angels in praising God’s holiness.',
  prompt:'Breathe slowly. Choose one word for what you love about God. Rest with that word for a moment.',
  start:'Lord, I praise you because…'
 },
 {
  title:'Contrition',alt:'Light falling through an open chapel door beside a crucifix.',
  focus:'Where do I need mercy?',
  lesson:'Contrition means sorrow for sin and a desire to change. Think of a specific choice you regret or a kindness you withheld. Tell God the truth about it and trust his mercy. Consider one way to make amends.',
  example:'Merciful Father, I spoke sharply to someone who needed my patience. I am sorry. Give me the courage to apologize and listen.',
  scripture:'Psalm 51:3–12',chapter:'psalms/51',mass:'Penitential Act',id:'penitential',
  connection:'Near the beginning of Mass we acknowledge our sins and ask for mercy. Personal prayer can also help you prepare for the sacrament of Reconciliation.',
  prompt:'Recall one moment you wish you had handled differently. Ask for forgiveness and name one small change you can make.',
  start:'Father, I am sorry for…'
 },
 {
  title:'Thanksgiving',alt:'Bread, grapes and flowers on a sunlit table.',
  focus:'What have I received?',
  lesson:'In adoration we praise God for who he is. In thanksgiving we notice what he has given us. Walk back through your day until you find one gift you almost missed. Tell God why it mattered.',
  example:'Thank you, Lord, for the friend who saved me a seat. I walked in feeling like a stranger, and that small gesture helped me stay.',
  scripture:'Luke 17:11–19',chapter:'luke/17',mass:'Eucharistic Prayer',id:'eucharistic',
  connection:'The priest invites us to give thanks to the Lord our God. Together we give thanks for all God has done, especially through Jesus.',
  prompt:'Picture a person, a meal or a moment of relief. Recall one detail and thank God for it.',
  start:'God, today I want to thank you for…'
 },
 {
  title:'Supplication',alt:'A votive candle overlooking a village at dusk.',
  focus:'What do I need to ask?',
  lesson:'Supplication means asking God for help. You can bring your own needs and pray for someone else. That second kind of asking is called intercession. Be specific about what you hope for and leave room for God’s answer.',
  example:'Jesus, stay close to my neighbor who is grieving. Help me find the right time to visit and the grace to sit quietly with her.',
  scripture:'Philippians 4:6–7',chapter:'philippians/4',mass:'Universal Prayer',id:'intercessions',
  connection:'In the Prayer of the Faithful, the whole assembly brings the needs of the Church, the world and the local community to God.',
  prompt:'Name someone who needs care. Then bring one need of your own to God. Pause and listen.',
  start:'Lord, please help…'
 }
];
const art=(n:number)=>import.meta.env.BASE_URL+'year/acts-'+n+'.webp';

export function ActsLink(){
 return <a className="acts-link" href="#acts" lang="en"><img src={art(3)} alt="" loading="lazy"/><span>Prayer life <strong>How to pray with ACTS</strong></span><b aria-hidden="true">→</b></a>;
}
export function Acts({heading}:{heading:RefObject<HTMLHeadingElement|null>}){
 const [index,setIndex]=useStep('acts',steps.length);
 const [mode,setMode]=useStored<'learn'|'pray'|'close'>('acts-mode','learn',v=>v==='learn'||v==='pray'||v==='close');
 const step=steps[index];
 const learning=mode==='learn';
 function change(next:typeof mode){
  setMode(next);setIndex(next==='close'?3:0);
  heading.current?.focus({preventScroll:true});
  window.scrollTo(0,0);
 }
 return <article className="acts" lang="en">
  <div className="acts-bar"><a href="#prayer">← Prayer</a><span>Prayer life</span><a href="#lessons">All lessons →</a></div>
  <h1 ref={heading} tabIndex={-1}>{learning?'How to pray with ACTS':mode==='pray'?'Pray at your own pace':'A moment of silence'}</h1>
  <p className="acts-intro">{learning?'Prayer is a conversation with God. When words are hard to find, these four letters can help you begin. Choose a letter to explore it.':mode==='pray'?'Begin with the Sign of the Cross. Read the prayer slowly, then speak to God in your own words. Stay as long as you like.':'Let your words settle. Listen for a moment before returning to your day.'}</p>
  {mode!=='close'&&<div className="acts-tabs" role="group" aria-label="Parts of ACTS">
   {steps.map((s,i)=><button key={s.title} aria-pressed={index===i} onClick={()=>setIndex(i)}><span aria-hidden="true">{s.title[0]}</span>{s.title}</button>)}
  </div>}
  <div className="acts-spread">
   <img src={art(index)} alt={step.alt}/>
   <div className="acts-page">
    <div aria-live="polite">
    {mode==='close'?<>
     <small>Closing prayer</small><blockquote>Father, I place this day in your hands. Help me carry the love I have received to the next person I meet. Through Christ our Lord. Amen.</blockquote>
     <p>Finish with the Sign of the Cross. Choose one small way to put your prayer into practice today.</p>
    </>:<>
     <small>{index+1} of 4 · {step.title}</small>
     <h2>{step.focus}</h2>
     {learning&&<p>{step.lesson}</p>}
     <blockquote>{step.example}</blockquote>
     {learning?<><p><strong>At Mass</strong> · {step.connection}</p>
      <div className="acts-links"><a href={'https://bible.usccb.org/bible/'+step.chapter} target="_blank" rel="noreferrer">{step.scripture} ↗</a>
       <a href={'#walk/'+step.id}>{step.mass} →</a></div></>:<><p>{step.prompt}</p><h3>{step.start}</h3></>}
    </>}
    </div>
    <div className="acts-controls">
      {mode==='close'?<><button onClick={()=>change('learn')}>Back to lesson</button><button onClick={()=>change('pray')}>Pray again</button></>:<>
       {learning?(index===3?<button onClick={()=>setIndex(0)}>Start over</button>:<button onClick={()=>change('pray')}>Pray all four</button>):<button onClick={()=>change('learn')}>Back to lesson</button>}
       {index<3?<button onClick={()=>setIndex(index+1)}>{steps[index+1].title} →</button>:<button onClick={()=>change(learning?'pray':'close')}>{learning?'Begin prayer':'Closing prayer'} →</button>}
      </>}
    </div>
   </div>
  </div>
  <section className="acts-more">
   <h2>Making time for prayer</h2>
   <details><summary>How do I start a daily habit?</summary><p>Choose one familiar moment, like sitting down with your morning coffee. Put your phone aside. Begin with the Sign of the Cross, say one sentence for each letter and leave a little silence before you finish. Try the same time tomorrow.</p></details>
   <details><summary>What if I get distracted or have no words?</summary><p>Gently return to the last word you remember. If a worry keeps coming back, bring it to God as a request. You can also sit quietly or borrow the words of the <a href="#walk/our-father">Our Father</a>.</p></details>
   <details><summary>Do I have to follow the letters in order?</summary><p>No. ACTS is a memory aid. If someone you love needs help, begin there. You can spend your whole prayer giving thanks or simply listening. For a more structured prayer, try the <a href="#prayer/rosary">Rosary</a> or the <a href="#prayer/chaplet">Divine Mercy Chaplet</a>.</p></details>
   <a href="https://stannbb.org/our-faith/prayer/types-of-prayer/" target="_blank" rel="noreferrer">Further reading · Parish of St. Ann ↗</a>
  </section>
 </article>;
}
