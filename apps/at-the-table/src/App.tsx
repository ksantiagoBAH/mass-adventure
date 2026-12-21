import Prayer from './prayer/Prayer';
import PrayerHub from './prayer/PrayerHub';
import type {Devotion} from './prayer/Prayer';
import BibleLesson from './bible/BibleLesson';
import {Acts} from './prayer/Acts';
import {Sacraments} from './sacraments/Sacraments';
import {Advent} from './year/Advent';
import {Year} from './year/Year';
import {Gallery} from './gallery/Gallery';
import LessonHub from './bible/LessonHub';
import {useEffect,useRef,useState} from 'react';
import {units as englishUnits} from './content';
import {useLanguage} from './Language';
import {WindowArt} from './WindowArt';
import LessonExperience,{PrayerCopyright,Icon} from './LessonExperience';
import {useAppTheme} from './useAppTheme';
import {readRoute,findLessons,type Page} from './study';
import QuickReference from './QuickReference';
import GuideHeading from './GuideHeading';
import BrandMark from './BrandMark';
import SiteFooter from './SiteFooter';
import {flushSync} from 'react-dom';
import {Lent} from './lent/Lent';
import {nextFeature} from './course/schedule';
import {Course,Guide,useProgress} from './course/Journey';
import {Frontispiece} from './Frontispiece';
import {Finder} from './Finder';
type Saved={done:string[];notes:Record<string,string>;lastLesson?:string};
const mapWindows:Record<string,string>={gather:'entrance',word:'gospel',table:'consecration',sent:'dismissal'};
const key='ocia-companion-v1';
const all=englishUnits.flatMap(u=>u.lessons);
function readSaved():Saved {try{const data=JSON.parse(localStorage.getItem(key)||'{}');return {lastLesson:typeof data.lastLesson==='string'&&all.some(l=>l.id===data.lastLesson)?data.lastLesson:undefined,done:Array.isArray(data.done)?data.done.filter((id:unknown)=>typeof id==='string'&&all.some(l=>l.id===id)):[],notes:data.notes&&typeof data.notes==='object'&&!Array.isArray(data.notes)?Object.fromEntries(Object.entries(data.notes).filter(([k,v])=>all.some(l=>l.id===k)&&typeof v==='string')) as Record<string,string>:{}};}catch{return {done:[],notes:{}};}}
export default function App(){
 const {theme,toggleTheme}=useAppTheme();
 const {locale,setLocale,t,units,sources,stages,glossary,questions}=useLanguage();
 const all=units.flatMap(u=>u.lessons);
 const initial=readRoute();
 const progress=useProgress();
 const feature=nextFeature(progress.done);
 const [page,setPage]=useState<Page>(initial.page);
 const [saved,setSaved]=useState(readSaved);const [storageWarning,setStorageWarning]=useState(false);
 const [unitIndex,setUnitIndex]=useState(initial.unitIndex);const [lessonIndex,setLessonIndex]=useState(initial.lessonIndex);const [query,setQuery]=useState('');
 const [quiz,setQuiz]=useState(initial.quiz);const [answers,setAnswers]=useState<Record<number,number>>({});const [notice,setNotice]=useState('');
 const heading=useRef<HTMLHeadingElement>(null);const first=useRef(true);
 const unit=units[unitIndex];const lesson=unit.lessons[lessonIndex];
 useEffect(()=>{if(page==='jesus'||page==='saints')return;document.title=page==='lent'?'What Is Lent? · At the Table':page==='session'?'OCIA guide · At the Table':page==='sacraments'?'The Seven Sacraments · At the Table':page==='acts'?'How to pray with ACTS · At the Table':page==='advent'?'What is Advent? · At the Table':page==='year'?'The Liturgical Year · At the Table':page==='mass'?`${quiz?t('Check your understanding'):lesson.title} · At the Table`:page==='prayer'?'Prayer · At the Table':page==='bible'?'Books of the Bible · At the Table':page==='lessons'?'OCIA lessons · At the Table':'At the Table: An OCIA Companion';},[page,quiz,lesson.title,t]);
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(saved));setStorageWarning(false)}catch{setStorageWarning(true)}},[saved]);
 useEffect(()=>{const handler=()=>{if(location.hash==='#main')return;const route=readRoute();setPage(route.page);setUnitIndex(route.unitIndex);setLessonIndex(route.lessonIndex);setQuiz(route.quiz);setAnswers({});};window.addEventListener('hashchange',handler);return()=>window.removeEventListener('hashchange',handler)},[]);
 useEffect(()=>{if(page==='mass'&&!quiz)setSaved(s=>s.lastLesson===lesson.id?s:{...s,lastLesson:lesson.id});},[page,quiz,lesson.id]);
 useEffect(()=>{window.speechSynthesis?.cancel();if(first.current){first.current=false;return;}window.scrollTo(0,0);heading.current?.focus({preventScroll:true});},[page,unitIndex,lessonIndex,quiz]);
 useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
 // A circular wipe travels from the sun in the print. Keep other routes instant
 // so a playing video or a reading cursor never becomes part of a snapshot.
 function changeLight(){
   if(page!=='home'||!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){
     toggleTheme();
     return;
   }
   document.startViewTransition(()=>flushSync(toggleTheme));
 }
 function go(next:Page){setPage(next);location.hash=next;setNotice('')}
 function openPrayer(devotion:Devotion){setPage('prayer');location.hash=`prayer/${devotion}`;setNotice('')}
 function openLesson(u:number,i=0){setUnitIndex(u);setLessonIndex(i);setQuiz(false);setAnswers({});setPage('mass');location.hash=`mass/${units[u].lessons[i].id}`;setNotice('')}
 function next(){if(lessonIndex<unit.lessons.length-1)openLesson(unitIndex,lessonIndex+1);else {setQuiz(true);setAnswers({});location.hash=`check/${unit.id}`}}
 function toggleDone(){setSaved(s=>({...s,done:s.done.includes(lesson.id)?s.done.filter(id=>id!==lesson.id):[...s.done,lesson.id]}))}
 const filtered=findLessons(units,locale,query);
 const nextUnread=all.find(l=>!saved.done.includes(l.id));
 const resume=all.find(l=>l.id===saved.lastLesson)||nextUnread||all[0];
 const resumeUnit=units.findIndex(u=>u.lessons.includes(resume));
 return <><a className="skip" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus()}}>{t("Skip to content")}</a><header><button className="brand" onClick={()=>go('home')} aria-label={t("At the Table home")}><BrandMark/><span>At the Table</span></button><nav aria-label={t("Main navigation")}>{(['home','lessons','prayer','map','journey'] as Page[]).map(p=><button key={p} aria-label={p==='journey'?t('OCIA & help'):undefined} aria-current={page===p||(page==='acts'&&p==='prayer')||(page==='mass'&&p==='map')||(['lent','session','bible','sacraments','advent','year','jesus','saints'].includes(page)&&p==='lessons')?'page':undefined} onClick={()=>go(p)}>{({lent:'What Is Lent?',session:'OCIA guide',sacraments:'The Seven Sacraments',acts:'How to pray with ACTS',advent:'What is Advent?',year:'The Liturgical Year',jesus:'Who is Jesus?',saints:'The Saints',home:t('Home'),prayer:t('Pray'),lessons:t('Lessons'),bible:t('Books of the Bible'),map:t('Mass map'),mass:t('Explore the Mass'),journey:t('OCIA & help'),resources:t('Resources'),visit:t('Your first Mass'),prayers:t('Prayer quick reference')})[p]}</button>)}</nav>
 <Finder openLesson={openLesson}/>
 <label className="language-picker"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/></svg><span className="sr-only">Language / Idioma</span><select aria-label="Language / Idioma" value={locale} onChange={e=>{setLocale(e.target.value as 'en'|'es'|'pl'|'tl');setQuery('')}}><option value="en" lang="en">English</option><option value="es" lang="es">Español</option><option value="pl" lang="pl">Polski</option><option value="tl" lang="tl">Tagalog</option></select></label><button className="global-theme-toggle" aria-label={theme==='light'?t('Use night prayer mode'):t('Use light reading mode')} onClick={changeLight}><Icon name={theme==='light'?'moon':'sun'}/><span>{theme==='light'?t('Night mode'):t('Light mode')}</span></button><span className="header-label">{t("FAITH SEEKING UNDERSTANDING")}</span></header>
 <main id="main" tabIndex={-1}>{storageWarning&&<p className="warning">{t("Browser storage is unavailable. Your lesson progress will last for this visit only.")}</p>}
 {page==='lent'&&<Lent heading={heading} complete={progress.done.includes('session/lent')} toggle={()=>progress.toggle('session/lent')}/>}
 {page==='session'&&<Guide heading={heading}/>}
 {page==='home'&&<><Frontispiece heading={heading} feature={feature} last={progress.last||(saved.lastLesson?'mass/'+resume.id:'')}/>
 <Course feature={feature} progress={progress} massCount={saved.done.length} total={all.length}/>
 <PrayerHub onOpen={openPrayer}/>
 <section className="home-shortcuts" aria-label={t('Quick guides')}><button onClick={()=>go('journey')}><WindowArt id="peace" sizes="74px" decorative lazy/><span>{t('About OCIA')}</span><small>{t('Learn about becoming Catholic')}</small><Icon name="arrow"/></button><button onClick={()=>go('prayers')}><WindowArt id="our-father" sizes="74px" decorative lazy/><span>{t('Prayer quick reference')}</span><small>{t('Find familiar prayers and responses')}</small><Icon name="arrow"/></button></section>
 </>}
 {(page==='jesus'||page==='saints')&&<Gallery page={page} heading={heading}/>}
 {page==='acts'&&<Acts heading={heading}/>}
 {page==='sacraments'&&<Sacraments heading={heading}/>}
 {page==='advent'&&<Advent heading={heading}/>}
 {page==='year'&&<Year heading={heading}/>}
 {page==='lessons'&&<LessonHub onNavigate={go} headingRef={heading}/>}
 {page==='prayer'&&<Prayer headingRef={heading}/>}
 {page==='bible'&&<BibleLesson headingRef={heading}/>}
 {page==='map'&&<section className="page mass-map"><div className="page-heading"><p className="eyebrow">{t("YOUR GUIDE TO THE MASS")}</p><h1 ref={heading} tabIndex={-1}>{t("Four parts. One celebration.")}</h1><p>{t("Choose a part to explore. Each lesson explains what happens, what it means, and how to participate.")}</p></div>{saved.lastLesson&&<section className="resume-card">
     <div className="resume-summary">
       <WindowArt id={resume.id} decorative sizes="82px"/>
       <div><p className="eyebrow">{t('YOUR LAST LESSON')}</p><h2>{resume.title}</h2><p>{units[resumeUnit].title} · {t('Lesson')} {units[resumeUnit].lessons.indexOf(resume)+1} {t('of')} {units[resumeUnit].lessons.length}</p></div>
     </div>
     <button className="primary" onClick={()=>openLesson(resumeUnit,units[resumeUnit].lessons.indexOf(resume))}>{t('Continue reading')} →</button>
   </section>}
   <div className="map-tools">
     <div className="map-progress"><span>{saved.done.length} {t("of")} {all.length} {t("lessons explored")}</span><progress value={saved.done.length} max={all.length} aria-label={t("Lessons reviewed")}/></div>
     <div className="map-search"><label htmlFor="search">{t("Find a lesson")}</label><input id="search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('Try “Communion”')}/>{query.trim()&&<div className="search-results"><p role="status">{filtered.length} {t("results")}</p>{filtered.map(({l,ui,li,unit})=><button key={l.id} onClick={()=>{openLesson(ui,li);setQuery('')}}><WindowArt id={l.id} sizes="44px" decorative lazy/><span>{l.title}</span><small>{unit}</small><Icon name="arrow"/></button>)}{!filtered.length&&<><p>{t('Try a shorter phrase, such as Amen, Communion, or Gloria.')}</p><button onClick={()=>setQuery('')}>{t('Clear search')}</button></>}</div>}</div>
   </div>
   <div className="map-grid">{units.map((u,i)=>
     <button className={`map-card map-${i}`} key={u.id} onClick={()=>openLesson(i)}>
       <span className="map-window"><WindowArt id={mapWindows[u.id]} decorative/></span>
       <span className="eyebrow"><span className="map-number">{i+1}</span>{u.verb}</span>
       <h2>{u.title}</h2>
       <p>{[t('We gather, pray, and prepare our hearts.'),t('We listen to Scripture and respond in faith.'),t('We give thanks and encounter Christ in the Eucharist.'),t('We go out to live the Gospel.')][i]}</p>
       <span className="map-bottom">
         <span>{locale==='pl'?`Liczba lekcji: ${u.lessons.length}`:<>{u.lessons.length} {t("lessons")}</>}</span>
         <span className="section-progress">{saved.done.filter(id=>u.lessons.some(l=>l.id===id)).length}/{u.lessons.length} {t('explored')}</span>
         <strong>{t("Explore →")}</strong>
       </span>
     </button>)}
   </div>
   <p className="map-hint">{t("No rush. You can revisit any lesson, anytime.")}</p></section>}
 {page==='mass'&&<section className="study page"><button className="text-button back-map" onClick={()=>go('map')}>{t("← Back to Mass map")}</button>{quiz&&<div className="page-heading"><p className="eyebrow">{t("PART")} {unitIndex+1} {t("OF 4 ·")} {unit.verb}</p><h1 ref={heading} tabIndex={-1}>{quiz?t('Check your understanding'):unit.title}</h1><p>{quiz?t('Take your time. You can try again.'):`${lessonIndex+1} / ${unit.lessons.length}`}</p></div>}<div className="study-layout">
 {quiz?<article className="lesson quiz"><div className="quiz-intro">
   <WindowArt id={mapWindows[unit.id]} sizes="96px" decorative/>
   <p className="eyebrow">{unit.title} {t("· KNOWLEDGE CHECK")}</p><h2>{t("See what you’ve learned.")}</h2><p>{t("Use these questions to check understanding. You can revisit the lessons and try again.")}</p>
 </div>{unit.quiz.map((q,i)=><fieldset key={q.question}><legend>{i+1}. {q.question}</legend>{q.options.map((option,oi)=><button key={option} className={`answer ${answers[i]===oi?(oi===q.answer?'correct':'incorrect'):''}`} aria-pressed={answers[i]===oi} onClick={()=>setAnswers(a=>({...a,[i]:oi}))}><span>{String.fromCharCode(65+oi)}</span>{option}</button>)}{answers[i]!==undefined&&<p className="feedback" role="status">{answers[i]===q.answer?t('Correct. '):t('Reconsider this answer. ')}{q.explanation}</p>}</fieldset>)}<div className="actions"><button className="secondary" onClick={()=>openLesson(unitIndex,lessonIndex)}>{t("Return to lesson")}</button>{unit.quiz.every((q,i)=>answers[i]===q.answer)&&<div className="section-recap" role="status"><h3>{t('Take this into your week')}</h3><p>{unit.intro}</p><p>{unit.lessons[unit.lessons.length-1].practice}</p><button className="primary" onClick={()=>unitIndex<units.length-1?openLesson(unitIndex+1):go('map')}>{unitIndex<units.length-1?t('Explore the next part →'):t('Return to Mass map →')}</button></div>}</div></article>:<LessonExperience key={`${locale}-${lesson.id}`} theme={theme} onTheme={toggleTheme} unit={unit} lesson={lesson} index={lessonIndex} done={saved.done} onSelect={i=>openLesson(unitIndex,i)} onComplete={toggleDone} onPrevious={()=>openLesson(unitIndex,lessonIndex-1)} onNext={next} onCompleteNext={()=>{if(!saved.done.includes(lesson.id))toggleDone();next()}} storageWarning={storageWarning}/>}</div></section>}
 {(page==='visit'||page==='prayers')&&<QuickReference mode={page} onOpen={openLesson} onMap={()=>go('map')}/>}
 {page==='journey'&&<section className="page narrow">
   <GuideHeading heading={heading} art="baptism" label={t("BECOMING. BELONGING. BELIEVING.")}
     title={t("The OCIA journey")}
     intro={t("The Order of Christian Initiation of Adults is a path into Christian life through conversion, formation, prayer, and the community of the Church.")}/>
   <div className="path-note"><h2>{t("Your story shapes your path.")}</h2><p>{t("The stages below describe the journey primarily for")} <strong>{t("unbaptized adults")}</strong>{t(". If you have already been baptized, your preparation and rites will be different. Your parish team will help discern the path that fits your circumstances.")}</p><a href={sources.ocia.url} target="_blank" rel="noreferrer">{t("Read the USCCB introduction to OCIA ↗")}</a></div><div className="timeline">{stages.map((s,i)=><article key={s.title}><span className="timeline-number">0{i+1}</span><p className="eyebrow">{s.subtitle}</p><h2>{s.title}</h2><p>{s.text}</p><p className="stage-milestone">{s.milestone}</p></article>)}</div><div className="path-note"><h2>{t("A next step you can take today")}</h2><p>{t("Contact your parish office or OCIA coordinator. Share your baptismal history, what brings you here, and any questions about preparation. Ask how to meet the team, attend a session, and connect with a sponsor.")}</p><button className="primary" onClick={()=>openLesson(0)}>{t("Begin with the Mass →")}</button></div><h2 className="faq-title">{t("Questions you may be carrying")}</h2><div className="faqs">{questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>}
 {page==='resources'&&<section className="page narrow">
   <GuideHeading heading={heading} art="second" label={t("KEEP ASKING. KEEP LEARNING.")}
     title={t("A foundation for your study")}
     intro={t("Use these primary sources and familiar terms alongside your parish formation. References support the themes of each lesson; Catechism paragraphs are not a substitute for liturgical rubrics.")}/>
   <h2>{t("Sources & further reading")}</h2><div className="source-list">{Object.values(sources).map((s,i)=><a key={s.url} href={s.url} target="_blank" rel="noreferrer"><span>0{i+1}</span><span>{s.title}<small>{new URL(s.url).hostname} {t("· opens in a new tab")}</small></span><span>↗</span></a>)}</div><h2 className="faq-title">{t("Words you will encounter")}</h2><dl className="glossary">{glossary.map(([term,definition])=><div key={term}><dt>{term}</dt><dd>{definition}</dd></div>)}</dl><div className="path-note"><h2>{t("Study in conversation with the Church")}</h2><p>{t("This companion uses original educational explanations and introduces a typical Roman Rite Sunday Mass. Seasons, celebrations, and local norms can change particular elements. Ask your priest or catechist about sacramental preparation and parish practice.")}</p><p>{t("Adult content has not yet received parish approval.")}</p><PrayerCopyright/><p className="prayer-guide-note">{locale==='tl'?'Tekstong Filipino: mula sa ibinigay na gabay na Ang Banal na Misa. Sinuri ang mga piling bahagi laban sa mga sanggunian ng CBCP.':locale==='pl'?'Polskie teksty modlitw odpowiadają polskiemu porządkowi Mszy; w USA obowiązują miejscowe normy liturgiczne.':locale==='es'?'Textos litúrgicos: Misal Romano, tercera edición para Estados Unidos.':'Spanish liturgical texts follow the U.S. Misal Romano, tercera edición.'} <a href={locale==='tl'?'https://cbcponline.net/wp-content/uploads/2021/10/Banal-na-Misa-at-Pagbubukas-ng-Sinodo-sa-Lokal-na-Simbahan.pdf':locale==='pl'?'https://ministranci.waw.pl/wp-content/uploads/docs/Mszal.pdf':'https://www.usccb.org/es/prayer-and-worship/the-mass/musica-para-el-misal-romano'} target="_blank" rel="noreferrer">{locale==='tl'?'Mga sanggunian sa Filipino · CBCP ↗':locale==='pl'?'Polski Mszał · Archidiecezja Warszawska ↗':locale==='es'?'Fuentes oficiales en español ↗':'Official Spanish sources ↗'}</a>{locale==='tl'&&<> · <a href="https://www.ourparishpriest.com/2026/03/holy-mass-in-filipino-tagalog/" target="_blank" rel="noreferrer">Karagdagang gabay · Our Parish Priest ↗</a></>}</p><p className="prayer-guide-note">{t("Prayer excerpts are provided for free, noncommercial study under")} <a href="https://www.icelweb.org/PubPolicy.PDF#page=26" target="_blank" rel="noreferrer">{t("ICEL’s website publication policy")}</a>{t(". This companion is not affiliated with, sponsored by, or endorsed by ICEL.")}</p></div></section>}
 <p className="notice" role="status">{notice}</p></main><SiteFooter onNavigate={go}/></>;
}
