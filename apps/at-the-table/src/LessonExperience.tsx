import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {catechismReferences,massReference,type Lesson} from './content';
import practiceStepsByLocale from './practiceSteps.json';
import {wordsFor} from './study';
import {useLanguage} from './Language';

import {useRecordedNarration,audioTime} from './useRecordedNarration';


const walk=(id:string)=>'#walk/'+id;
const study=(id:string)=>'#notes/'+id;
type IconName='play'|'pause'|'moon'|'sun'|'arrow'|'back'|'check'|'list'|'close'|'sound';
export function Icon({name}:{name:IconName}){const paths:Record<IconName,string>={play:'m9 5 10 7-10 7Z',pause:'M8 5v14M16 5v14',moon:'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z',sun:'M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M5.6 18.4 7 17m10-10 1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',arrow:'M5 12h14m-6-6 6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',check:'m5 12 4 4L19 6',list:'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',close:'m6 6 12 12M6 18 18 6',sound:'m11 5-6 4H2v6h3l6 4ZM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14'};return <svg className="line-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>}
export function PrayerCopyright(){const {locale}=useLanguage();if(locale==='tl')return <p className="prayer-credit">Tekstong Filipino mula sa ibinigay na gabay na <cite>Ang Banal na Misa</cite> (Our Parish Priest).</p>;if(locale==='pl')return <p className="prayer-credit">Fragmenty <cite>Mszału rzymskiego dla diecezji polskich</cite> © 1986 Konferencja Episkopatu Polski.</p>;if(locale==='es')return <p className="prayer-credit">Texto del <cite>Misal Romano</cite>, tercera edición © 2014 United States Conference of Catholic Bishops – Conferencia Episcopal Mexicana. Se reservan todos los derechos.</p>;return <p className="prayer-credit">Excerpts from the English translation of <cite>The Roman Missal</cite> © 2010, International Commission on English in the Liturgy Corporation. All rights reserved.</p>}

type Playback=Pick<ReturnType<typeof useRecordedNarration>,'playing'|'play'|'pause'|'total'|'time'|'seek'|'speed'|'changeSpeed'>;
export function MassPlayer({audio}:{audio:Playback}){
 return <div>
      <button aria-label={audio.playing?'Pause lesson audio':'Listen to lesson'} onClick={audio.playing?audio.pause:audio.play}><Icon name={audio.playing?'pause':'play'}/></button>
      <input type="range" aria-label="Audio position" step=".1" min="0" max={audio.total||1} value={audio.time} onChange={e=>audio.seek(Number(e.target.value))}/>
      <span>{audioTime(audio.time)} / {audioTime(audio.total)}</span>
      <select aria-label="Playback speed" value={audio.speed} onChange={e=>audio.changeSpeed(Number(e.target.value))}>{[.8,1,1.2,1.5].map(s=><option key={s} value={s}>{s}×</option>)}</select>
     </div>
}

export function MassBar({lesson,notes=false}:{lesson:Lesson;notes?:boolean}){
 const {units,t}=useLanguage();
 const all=units.flatMap(u=>u.lessons);
 const index=all.findIndex(l=>l.id===lesson.id);
 return <div className="way-bar">
   <a href="#map">← {t('Mass map')}</a>
   <label>{t('Lesson')} {index+1} / {all.length}
    <select aria-label={t('Lessons')} value={lesson.id} onChange={e=>location.hash=walk(e.target.value)}>
     {units.map(u=><optgroup key={u.id} label={u.title}>{u.lessons.map(l=><option key={l.id} value={l.id}>{l.title}</option>)}</optgroup>)}
    </select>
   </label>
   <a id="notes-toggle" href={(notes?walk:study)(lesson.id)} aria-expanded={notes} aria-controls="study-panel">{notes?t('Back to guided tour'):t('Study notes')+' +'}</a>
  </div>
}

export function StudyPanel({lesson,explored,toggle}:{lesson:Lesson;explored:boolean;toggle:()=>void}){
 const {locale,t,glossary}=useLanguage();
 const panel=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  panel.current?.focus({preventScroll:true});
  function close(e:KeyboardEvent){
   if(e.key==='Escape'&&!document.querySelector('dialog[open]'))location.hash=walk(lesson.id);
  }
  window.addEventListener('keydown',close);
  return ()=>window.removeEventListener('keydown',close);
 },[lesson.id]);
 const termGlosses=locale==='tl'?[['Pagsisisi','Pagkilala sa kasalanan at paghingi ng awa sa simula ng Misa.'],['Kyrie','Mga salitang Griyego para sa paghingi ng awa ng Panginoon.'],...glossary]:locale==='pl'?[['Akt pokuty','Uznanie grzechów i prośba o Boże miłosierdzie na początku Mszy.'],['Kyrie','Po grecku: Panie, zmiłuj się nad nami.'],...glossary]:locale==='en'?[['Penitential Act','A moment at the start of Mass to acknowledge sin and ask God for mercy.'],['Kyrie','Greek for “Lord, have mercy.”'],...glossary]:[['Acto penitencial','Momento al comienzo de la Misa para reconocer el pecado y pedir misericordia.'],['Kyrie','En griego: Señor, ten piedad.'],...glossary];
 const words=wordsFor(locale,lesson.id);
 const [textSize,setTextSize]=useState(()=>{try{const n=Number(localStorage.getItem('at-table-text-size'));return n>=.9&&n<=1.4?n:1}catch{return 1}});
 const practiceSteps=(practiceStepsByLocale[locale] as Record<string,string[]>)[lesson.id]||[lesson.practice];
 useEffect(()=>{try{localStorage.setItem('at-table-text-size',String(textSize))}catch{/* Preferences remain usable for this lesson. */}},[textSize]);
 const terms=termGlosses.filter(([term])=>`${lesson.title} ${lesson.summary} ${lesson.meaning} ${lesson.practice} ${lesson.note||''}`.toLowerCase().includes(term.toLowerCase())).slice(0,4);
 return <div className="study-panel" id="study-panel" role="region" aria-label={t('Study notes')} ref={panel} tabIndex={0} style={{'--note-size':textSize} as CSSProperties}>
  <div className="note-heading">
   <strong>{t('Why does it matter?')}</strong>
   <button disabled={textSize<=.9} aria-label={t('Decrease reading text size')} onClick={()=>setTextSize(n=>Math.max(.9,n-.1))}>A−</button>
   <button disabled={textSize>=1.4} aria-label={t('Increase reading text size')} onClick={()=>setTextSize(n=>Math.min(1.4,n+.1))}>A+</button>
  </div>
  <p>{lesson.meaning}</p>
  <details><summary>{t('What happens?')}</summary><p>{lesson.summary}</p></details>
  <details><summary>{t('What do I do?')}</summary>
   <p>{lesson.practice}</p>
   {practiceSteps.some(step=>step!==lesson.practice)&&<ul>{practiceSteps.filter(step=>step!==lesson.practice).map(step=><li key={step}>{step}</li>)}</ul>}
  </details>
  <details><summary>{t('Prayers & responses')}</summary>
   {words.intro&&<p>{words.intro}</p>}
   {words.lines.map((line,i)=><div key={i}><strong>{line.speaker}</strong><p>{line.text}</p>
    {line.link&&<a href={line.link.url} target="_blank" rel="noreferrer">{line.link.label} ↗</a>}</div>)}
   {words.note&&<p>{words.note}</p>}
   {words.lines.some(l=>l.exact)&&<PrayerCopyright/>}
  </details>
  {terms.length>0&&<details><summary>{t('Key terms')}</summary>{terms.map(([term,definition])=><div key={term}><strong>{term}</strong><p>{definition}</p></div>)}</details>}
  <details><summary>{t('Notes & further reading')}</summary>
   {lesson.note&&<p>{lesson.note}</p>}
   <a href={lesson.scriptureUrl} target="_blank" rel="noreferrer">{t('Read')} {lesson.scripture} ↗</a>
   {[...catechismReferences(lesson,locale),massReference(lesson,locale)].map(r=><a key={r.url} href={r.url} target="_blank" rel="noreferrer">{r.label} ↗</a>)}
  </details>
  <button aria-pressed={explored} onClick={toggle}>{explored?'✓ '+t('Explored'):t('Mark as explored')}</button>
 </div>
}
