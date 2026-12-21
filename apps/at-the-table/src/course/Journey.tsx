import {useEffect,useState,type RefObject} from 'react';
import {useLanguage} from '../Language';
import {dateFor,featureAt,imageFor,numberFor,sessionFor,sessions} from './schedule';

const storage='at-the-table-journey-2026';
type Progress={last:string;done:string[]};
function readProgress():Progress {
 try{
  const p=JSON.parse(localStorage.getItem(storage)||'{}');
  return {last:typeof p.last==='string'&&sessionFor(p.last)>=0?p.last:'',
   done:sessions.filter(s=>Array.isArray(p.done)&&p.done.includes(s.href)).map(s=>s.href)};
 }catch{return {last:'',done:[]}}
}
export function useProgress(){
 const [progress,set]=useState(readProgress);
 const [temporary,warn]=useState(false);
 useEffect(()=>{
  function remember(){
   const last=location.hash.slice(1);
   if(sessionFor(last)>=0)set(p=>last===p.last?p:{...p,last});
  }
  remember();
  window.addEventListener('hashchange',remember);
  return ()=>window.removeEventListener('hashchange',remember);
 },[]);
 useEffect(()=>{
  try{localStorage.setItem(storage,JSON.stringify(progress))}catch{warn(true)}
 },[progress]);
 function toggle(id:string){
  set(p=>({...p,done:p.done.includes(id)?p.done.filter(d=>d!==id):[...p.done,id]}));
 }
 return {...progress,toggle,temporary};
}

export function useFeature(){
 const [now,set]=useState(()=>new Date());
 useEffect(()=>{
  const refresh=()=>set(new Date());
  const timer=setInterval(refresh,60000);
  document.addEventListener('visibilitychange',refresh);
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',refresh)};
 },[]);
 return featureAt(now);
}
export type Feature=ReturnType<typeof featureAt>;

export function Course({feature,progress,massCount,total}:{feature:Feature;progress:ReturnType<typeof useProgress>;massCount:number;total:number}){
 const {locale,t}=useLanguage();
 const [list,setList]=useState(false);
 const {done,toggle,temporary}=progress;
 const count=done.length;
 return <section id="paths" className="course" tabIndex={-1} aria-labelledby="course-title">
  <div className="course-heading">
   <div><small>2026 – 2027 · OCIA</small><h2 id="course-title">{t('Your OCIA journey')}</h2></div>
   <div className="course-options">
    <div><span aria-live="polite">{count} / 16 {t('complete')}</span><progress value={count} max={16} aria-label={t('Lesson progress')}/></div>
    <button aria-label={t('Gallery view')} aria-pressed={!list} onClick={()=>setList(false)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM12 12h6v6h-6z"/></svg></button>
    <button aria-label={t('List view')} aria-pressed={list} onClick={()=>setList(true)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 4h2m3 0h11M2 10h2m3 0h11M2 16h2m3 0h11"/></svg></button>
   </div>
  </div>
  <p className="course-hint">{temporary?t('Progress is available for this visit only.'):t('Use the circles to mark lessons complete on this device.')}</p>
  <ol className={list?'course-list':'course-gallery'}>
   {sessions.map((s,i)=>{
    const checked=done.includes(s.href);
    return <li key={s.href} className={feature.index===i?'featured':''}>
     <a href={'#'+s.href} aria-current={feature.index===i?'step':undefined}>
      <div className="course-picture"><img src={imageFor(s)} loading={i<4?'eager':'lazy'} alt=""/></div>
      <span className="course-index">{numberFor(i)}</span>
      <div className="course-text"><small><time dateTime={s.date}>{dateFor(s,locale)}</time>{feature.index===i?' · '+t(feature.label):''}{s.guide?' · '+t('Guide'):''}</small>
       <h3>{t(s.title)}</h3>{i===8&&massCount>0&&<span>{massCount} / {total} {t('complete')}</span>}
      </div>
     </a>
     <button className="course-mark" aria-label={t('Mark complete')+' · '+t(s.title)} aria-pressed={checked} onClick={()=>toggle(s.href)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/>{checked&&<path d="m7 12 3.5 3.5L17 9"/>}</svg>
     </button>
    </li>;
   })}
  </ol>
 </section>;
}

export function Guide({heading}:{heading:RefObject<HTMLHeadingElement|null>}){
 const i=sessionFor(location.hash);
 useEffect(()=>{
  window.scrollTo(0,0);
  heading.current?.focus({preventScroll:true});
 },[i,heading]);
 const s=sessions[i];
 if(!s?.guide)return <p className="page"><a href="#home">Return home</a></p>;
 return <article className="course-guide" lang="en">
  <a href="#home">← Your OCIA journey</a>
  <div><img src={imageFor(s)} alt=""/><div>
   <small>Guide {numberFor(i)} · {dateFor(s,'en')}, 2027</small>
   <h1 ref={heading} tabIndex={-1}>{s.title}</h1>
   <p>{s.guide[0]}</p><h2>With your sponsor</h2><p>{s.guide[1]}</p>
   <a href={'#'+s.guide[3]}>{s.guide[2]} →</a>
  </div></div>
  <a href={i<15?'#'+sessions[i+1].href:'#home'}>{i<15?'Next · '+sessions[i+1].title:'Back to your journey'} →</a>
 </article>;
}
