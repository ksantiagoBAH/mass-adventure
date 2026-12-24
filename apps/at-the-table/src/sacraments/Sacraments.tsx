import {useLayoutEffect,useRef,useState,useSyncExternalStore,type RefObject} from 'react';
import {categories,items,still} from './content';
import './sacraments.css';

const subscribe=(fn:()=>void)=>{
 window.addEventListener('hashchange',fn);
 return ()=>window.removeEventListener('hashchange',fn);
};
const route=(i:number)=>'#sacraments/'+items[i].id;
const source='https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_en.html';
const questions=[
 {ask:'Which three sacraments together bring us into the fullness of Christian initiation?',answers:['Baptism, Confirmation and Eucharist','Baptism, Reconciliation and Eucharist','Confirmation, Holy Orders and Matrimony'],correct:0,why:'Baptism gives new life, Confirmation strengthens it, and the Eucharist nourishes it.'},
 {ask:'A parishioner has become seriously ill. Which sacrament can the family ask a priest to celebrate now?',answers:['Confirmation','Holy Orders','Anointing of the Sick'],correct:2,why:'Anointing offers the strength of Christ during serious illness. The family can call the parish before the final hours of life.'},
 {ask:'Which two sacraments give a particular mission of service to others?',answers:['Baptism and Confirmation','Holy Orders and Matrimony','Reconciliation and Anointing of the Sick'],correct:1,why:'Ordained ministers serve the Church. Spouses serve each other, their family and the community.'}
];
function Review(){
 const [index,setIndex]=useState(0);
 const [answer,choose]=useState<number>();
 const q=questions[index];
 return <section className="sc-review" aria-label="Review">
  <small>Check your understanding · {index+1} of 3</small>
  <h2 tabIndex={-1} aria-live="polite">{q.ask}</h2>
  {q.answers.map((a,i)=><button key={a} aria-pressed={answer===i} onClick={()=>choose(i)}>{a}<span aria-hidden="true">{answer===i?(i===q.correct?'✓':'↺'):'○'}</span></button>)}
  <p role="status">{answer===undefined?'':answer===q.correct?q.why:'Try again. '+['Look for the three sacraments of initiation.','Think of the oil used for healing.','Think of ordination and marriage.'][index]}</p>
  {answer===q.correct&&<button className="sc-next" onClick={()=>{choose(undefined);setIndex((index+1)%3)}}>{index===2?'Review again':'Next question'} →</button>}
 </section>;
}
export function Sacraments({heading}:{heading:RefObject<HTMLHeadingElement|null>}){
 const hash=useSyncExternalStore(subscribe,()=>location.hash);
 const i=Math.max(0,items.findIndex(item=>hash.split('/')[1]===item.id));
 const item=items[i];
 const strip=useRef<HTMLDivElement>(null);
 const previous=useRef(i);
 useLayoutEffect(()=>{
  const row=strip.current;
  if(previous.current!==i&&row&&row.getBoundingClientRect().top<=0){
   row.nextElementSibling?.scrollIntoView({block:'start',behavior:'instant'});
  }
  previous.current=i;
 },[i]);
 return <article className="sc" lang="en">
  <div className="sc-top"><a href="#lessons">← All lessons</a><span>OCIA · Sacramental life</span></div>
  <h1 tabIndex={-1} ref={heading}>The Seven Sacraments</h1>
  <p className="sc-intro">A sacrament is a visible sign, given by Christ to the Church, through which he gives us grace. Choose an image to discover what happens and what it means.</p>
  <div ref={strip} className="sc-strip" role="group" aria-label="Choose a sacrament">
   {items.map((s,j)=><a key={s.id} href={route(j)} aria-current={i===j?'step':undefined} aria-label={s.title}>
    <img src={still(j)} alt=""/><span>{s.title}</span>
   </a>)}
  </div>
  <div className="sc-spread">
   <img src={still(i)} alt={item.alt}/>
   <div className="sc-copy">
    <div aria-live="polite">
     <small>0{i+1}  /  07 · {categories[item.group]}</small>
     <h2>{item.title}</h2>
     <h3>{item.line}</h3>
     <p>{item.gift}</p><p>{item.rite}</p>
    </div>
    {item.id==='reconciliation'&&<p><a href="#session/practice/confession">Confession guide &amp; Act of Contrition →</a></p>}
    <details key={item.id}><summary>{item.ask}</summary><p>{item.answer}</p></details>
    <div className="sc-links"><a href={'https://bible.usccb.org/bible/'+item.path} target="_blank" rel="noreferrer">{item.reading} ↗</a><a href={item.link}>{item.more} →</a></div>
    <div className="sc-nav">
     {i>0?<a href={route(i-1)}>← Previous</a>:<span/>}
     {i<6?<a href={route(i+1)}>{items[i+1].title} →</a>:<button onClick={()=>document.querySelector<HTMLElement>('.sc-review h2')?.focus()}>Review the seven ↓</button>}
    </div>
   </div>
  </div>
  <div className="sc-bottom">
   <section><small>For your OCIA journey</small><h2>Where do I fit in?</h2>
    <p>If you are preparing for Baptism as an adult, you will ordinarily receive Baptism, Confirmation and the Eucharist together, often at the Easter Vigil.</p>
    <p>If you are already baptized, your path depends on the sacraments you have received. Ask your parish team which celebrations you will take part in.</p>
    <h3>Three ways the Church groups the sacraments</h3>
    {categories.map((label,n)=><p key={label}><strong>{label}</strong><br/>{items.map((s,j)=>s.group===n?<a className="sc-jump" key={s.id} href={route(j)} onClick={()=>strip.current?.nextElementSibling?.scrollIntoView({block:'start',behavior:'instant'})}>{s.title}</a>:null)}</p>)}
    <a href={source} target="_blank" rel="noreferrer">Compendium of the Catechism · {item.ccc} ↗</a>
   </section>
   <Review/>
  </div>
 </article>;
}
