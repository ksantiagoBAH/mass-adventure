import LessonIllustration from './LessonIllustration';
import {useStep} from './preferences';
import {useLayoutEffect,useRef,useState,type RefObject} from 'react';
import {useLanguage} from './Language';
import {findLessons,wordsFor} from './study';
import {useMassTour} from './useMassTour';

import {PrayerCopyright,MassPlayer,MassBar,StudyPanel} from './LessonExperience';
import type {Lesson,Unit} from './content';

import './MassWalk.css';

type Heading=RefObject<HTMLHeadingElement|null>;
const walk=(id:string)=>'#walk/'+id;
const study=(id:string)=>'#notes/'+id;
const chapters=['We gather','We listen','We celebrate','We are sent'];

const chapter=(id:string)=>'#chapter/'+id;

export function MassChapter({heading,index}:{heading:Heading;index:number}){
 const {units,t}=useLanguage();
 const unit=units[index];
 const first=unit.lessons[0];
 return <article className={'way way-session mass-walk mass-intro walk-'+unit.id}>
  <div className="way-bar">
   <a href="#map">← {t('Mass map')}</a>
   <nav aria-label={t('Guided Mass')}>{units.map((u,i)=>
    <a key={u.id} href={chapter(u.id)} aria-current={i===index?'step':undefined} aria-label={u.title} title={u.title}>{i+1}</a>
   )}</nav>
  </div>
  <div className="intro-stage">
   <div className="intro-frame"><div><img src={import.meta.env.BASE_URL+'mass/'+index+'.webp'} alt=""/></div></div>
   <div className="intro-copy">
    <small>{t('PART')} {index+1} {t('OF 4 ·')} {t(chapters[index])}</small>
    <h1 ref={heading} tabIndex={-1}>{unit.title}</h1>
    <p>{unit.intro}</p>
    <a className="way-next" href={walk(first.id)}>{first.title} →</a>
   </div>
  </div>
 </article>
}

export function MassMap({heading,done,resume}:{heading:Heading;done:string[];resume?:string}){
 const {units,t,locale}=useLanguage();
 const [query,search]=useState('');
 const all=units.flatMap(u=>u.lessons);
 const last=all.find(l=>l.id===resume);
 const matches=findLessons(units,locale,query);
 return <article className="mass-atlas">
  <div className="atlas-head">
   <div><small>{t('YOUR GUIDE TO THE MASS')}</small>
    <h1 ref={heading} tabIndex={-1}>{t('Walk through the Mass')}</h1>
    <p>{locale==='en'?'Follow the original VR narration through 28 stained-glass windows. Choose a chapter or find a single moment below.':t('Choose a part to explore. Each lesson explains what happens, what it means, and how to participate.')}</p>
   </div>
   <div className="atlas-start">
    <a className="atlas-begin" href={last?walk(last.id):chapter(units[0].id)}>{last?(locale==='en'?'Resume tour':t('Continue reading')):t('Guided Mass')} →</a>
    {last&&<a href={chapter(units[0].id)} onClick={()=>{
     if(locale==='en')try{localStorage.removeItem('mass-tour-v1-'+all[0].id)}catch{/* Storage unavailable. */}
    }}>{t('Start from the beginning')}</a>}
    <span>{last?.title}{last?' · ':''}{done.length}/{all.length} {t('explored')}</span>
    <progress value={done.length} max={all.length} aria-label={t('Lessons reviewed')}/>
   </div>
  </div>
  <div className="atlas-grid">
   {units.map((u,i)=><a className="atlas-chapter" key={u.id} href={chapter(u.id)}>
    <img src={import.meta.env.BASE_URL+'mass/'+i+'.webp'} alt=""/>
    <small>0{i+1} · {t(chapters[i])}</small>
    <h2>{u.title}</h2>
    <span>{u.lessons.filter(l=>done.includes(l.id)).length} / {u.lessons.length} {t('explored')} <b>→</b></span>
   </a>)}
  </div>
  <section className="atlas-index">
   <div><h2>{t('Explore by moment')}</h2>
    <input type="search" aria-label={t('Find a lesson')} placeholder={t('Try “Communion”')} value={query} onChange={e=>search(e.target.value)}/>
   </div>
   {query.trim()&&<p role="status">{matches.length} {t('results')}</p>}
   {units.map((u,i)=>{
    const list=u.lessons.filter(l=>!query.trim()||matches.some(m=>m.l.id===l.id));
    return list.length>0&&<details key={u.id+!!query.trim()} open={!!query.trim()}>
     <summary>0{i+1} · {u.title}</summary>
     {list.map(l=><div key={l.id}><a href={walk(l.id)}>{done.includes(l.id)?'✓ ':''}{l.title}</a><a href={study(l.id)}>{t('Study notes')} ↗</a></div>)}
     <a href={'#check/'+u.id}>{t('Knowledge check')} →</a>
    </details>;
   })}
   <footer><a href="#visit">{t('Your first Mass')}</a><a href="#prayers">{t('Prayer quick reference')}</a></footer>
  </section>
 </article>
}

export function MassWalk({notes,heading,unit,lesson,explored,toggle}:{notes:boolean;heading:Heading;unit:Unit;lesson:Lesson;explored:boolean;toggle:()=>void}){
 const {units,locale,t}=useLanguage();
 const all=units.flatMap(u=>u.lessons);
 const index=all.findIndex(l=>l.id===lesson.id);
 const last=unit.lessons.at(-1)?.id===lesson.id;
 const words=wordsFor(locale,lesson.id);
 const english=locale==='en';
 const audio=useMassTour(index,english,notes);
 const items=english?audio.readings.map((text,i)=>[`Passage ${i+1} of ${audio.readings.length}`,text]):[
  [t('What happens?'),lesson.summary],
  [t('Why does it matter?'),lesson.meaning],
  [t('What do I do?'),lesson.practice],
  [t('What we say'),words.intro||t('Prayers & responses')],
  ...words.lines.map(line=>[line.speaker,line.text]),
  ...(words.note?[[t('Notes & further reading'),words.note]]:[])
 ];
 const [manual,setManual]=useStep('mass-'+locale+'-'+lesson.id,items.length);
 const part=english?audio.position:manual;
 function select(i:number){
  if(english)audio.seek(audio.offsets[i]);
  else setManual(i);
 }
 const next=last?'#check/'+unit.id:walk(all[index+1].id);
 const row=english?undefined:words.lines[part-4];
 return <article className={'way way-session mass-walk walk-'+unit.id}>
  <MassBar lesson={lesson} notes={notes}/>
  <div className="way-stage">
   <div className="walk-glass"><LessonIllustration id={lesson.id}/></div>
   <section>
    <div><small><a href={chapter(unit.id)}>{t('PART')} {units.indexOf(unit)+1} {t('OF 4 ·')} {unit.title}</a></small><h1 ref={heading} tabIndex={-1}>{lesson.title}</h1></div>
    {notes&&<StudyPanel lesson={lesson} explored={explored} toggle={toggle}/>}
    <div className="lesson-reading" hidden={notes}>
    {!english&&<div className="way-parts">
     <button disabled={!part} aria-label={t('Previous passage')} onClick={()=>select(part-1)}>‹</button>
     <select aria-label={t('Reading')} value={part} onChange={e=>select(Number(e.target.value))}>
      {items.map(([name],i)=><option key={i} value={i}>{english?'':(i+1)+'. '}{name}</option>)}
     </select>
     <button disabled={part===items.length-1} aria-label={t('Next passage')} onClick={()=>select(part+1)}>›</button>
    </div>}
    {english?<Transcript readings={audio.readings} active={audio.word} playing={audio.playing} jump={select}/>:<Passage key={part} text={items[part][1]}/>}
    </div>
    <div className="walk-player">
     {!notes&&row?.exact&&<PrayerCopyright/>}
     {!notes&&row?.link&&<a href={row.link.url} target="_blank" rel="noreferrer">{row.link.label} ↗</a>}
     {english&&<MassPlayer audio={audio}/>}
     {audio.message&&<span role="status">{audio.message}</span>}
    </div>
    <div className="way-actions">
     <a href={index?walk(all[index-1].id):'#map'}>← {t('Previous')}</a>
     <a className="way-next" href={next} onClick={()=>{if(!explored)toggle()}}>{last?t('Explore & check'):explored?t('Continue'):t('Mark explored & next')} →</a>
    </div>
   </section>
  </div>
 </article>
}

function Transcript({readings,active,playing,jump}:{readings:string[];active:number;playing:boolean;jump:(i:number)=>void}){
 const ref=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
  const el=ref.current!;
  function fit(){
   let size=Math.min(32,Math.max(20,Math.round(el.clientWidth/19)));
   const min=el.clientWidth<440?17:19;
   el.style.fontSize=size+'px';
   while(el.scrollHeight>el.clientHeight+1&&size>min)el.style.fontSize=--size+'px';
   follow(el);
  }
  const observer=new ResizeObserver(fit);
  observer.observe(el);
  fit();
  return ()=>observer.disconnect();
 },[readings]);
 useLayoutEffect(()=>follow(ref.current!),[active,playing]);
 let index=0;
 return <div className="walk-copy full-reading">
  <div ref={ref} tabIndex={0} aria-label="Mass transcript">
   {readings.map((text,i)=><button key={i} onClick={()=>jump(i)} title="Jump to this passage">
    {text.split(/\s+/).map(word=>{
     const current=index===active;
     return <span key={index++} data-current={current||undefined} className={current&&playing?'lit':''}>{word} </span>;
    })}
   </button>)}
  </div>
 </div>
}

function follow(el:HTMLDivElement){
 const word=el.querySelector('[data-current]');
 if(!word)return;
 const box=el.getBoundingClientRect(),r=word.getBoundingClientRect();
 if(r.top<box.top||r.bottom>box.bottom)el.scrollTop+=r.top-box.top-box.height*.3;
}

function Passage({text}:{text:string}){
 const ref=useRef<HTMLDivElement>(null);
 const [page,turn]=useState(0);
 const [pages,count]=useState(1);
 const {t}=useLanguage();
 useLayoutEffect(()=>{
  const el=ref.current!;
  function measure(){
   if(!el.clientWidth)return;
   const total=Math.round(el.scrollWidth/el.clientWidth);
   count(total);
   turn(p=>Math.min(p,total-1));
  }
  const observer=new ResizeObserver(measure);
  observer.observe(el);
  measure();
  return ()=>observer.disconnect();
 },[]);
 useLayoutEffect(()=>{const el=ref.current!;el.scrollLeft=page*el.clientWidth},[page,pages]);
 return <div className="walk-copy">
  <div ref={ref}>{text}</div>
  {pages>1&&<div className="way-turn">
   <button disabled={!page} aria-label={t('Previous text page')} onClick={()=>turn(page-1)}>‹</button>
   {page+1} / {pages}
   <button disabled={page===pages-1} aria-label={t('Next text page')} onClick={()=>turn(page+1)}>›</button>
  </div>}
 </div>
}
