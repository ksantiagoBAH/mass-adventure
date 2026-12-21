import {dateFor,numberFor,sessionFor,sessions} from './course/schedule';
import type {Feature} from './course/Journey';
import {useEffect, useRef, useState, type RefObject} from 'react';
import {useLanguage} from './Language';
import {SpatialEntry} from './spatial/SpatialEntry';
import day from './assets/church/glass-day.webp';
import night from './assets/church/glass-night.webp';

const copy={
  en:['A Catholic companion for exploring the Mass, Scripture, and the life of prayer.', 'Ring the bells', 'Silence the bells', 'Explore below'],
  es:['Una guía católica para explorar la Misa, la Escritura y la vida de oración.', 'Tocar las campanas', 'Silenciar las campanas', 'Explorar más'],
  pl:['Katolicki przewodnik po Mszy Świętej, Piśmie Świętym i życiu modlitwy.', 'Zadzwoń dzwonami', 'Wycisz dzwony', 'Odkrywaj dalej'],
  tl:['Isang gabay Katoliko sa Misa, Banal na Kasulatan, at buhay-panalangin.', 'Patunugin ang kampana', 'Patahimikin ang kampana', 'Tuklasin pa'],
};

// Strike inharmonic partials with independent decays, like a bronze bell.
// Nothing is downloaded or started before the listener presses the button.
function Peal() {
  const {locale}=useLanguage();
  const [ringing,setRinging]=useState(false);
  const active=useRef<AudioContext|null>(null);
  useEffect(()=>()=>{void active.current?.close(); active.current=null},[]);
  if (!window.AudioContext) return null;
  function play(){
    if (active.current) {
      void active.current.close();
      active.current=null;
      setRinging(false);
      return;
    }
    const ctx=new AudioContext();
    active.current=ctx;
    void ctx.resume();
    setRinging(true);
    const strikes=[[0,293.66],[1.25,369.99],[2.15,440],[3.65,293.66],[4.94,220]];
    const partials=[[.499,.07,5],[1,.095,4.25],[1.196,.04,3.5],[1.505,.03,2.5],[2.01,.058,3.4],[2.54,.022,1.1],[3.012,.012,1.7],[4.17,.01,.55]];
    strikes.forEach(([delay,hz],i)=>{
      partials.forEach(([ratio,volume,decay],j)=>{
        const osc=ctx.createOscillator(), gain=ctx.createGain();
        const t=ctx.currentTime+delay+.025;
        osc.frequency.value=hz*ratio;
        gain.gain.setValueAtTime(0,t);
        gain.gain.linearRampToValueAtTime(volume,t+.012);
        gain.gain.exponentialRampToValueAtTime(.00001,t+decay);
        osc.connect(gain).connect(ctx.destination);
        if(i===strikes.length-1 && j===0) osc.onended=()=>{
          if(active.current!==ctx) return;
          active.current=null;
          void ctx.close();
          setRinging(false);
        };
        osc.start(t); osc.stop(t+decay);
      });
    });
  }
  return <button className="peal" aria-pressed={ringing} onClick={play}>
    <svg viewBox="0 0 26 26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round">
      <path d="M5 19h16c-2.3-3-2.6-5.5-2.6-9a5.4 5.4 0 0 0-10.8 0c0 3.5-.3 6-2.6 9ZM11 22q2 3 4 0M13 2v2M3 6q-2 3-1 6M23 6q2 3 1 6"/>
    </svg>
    {copy[locale][ringing?2:1]}
  </button>
}

export function Frontispiece({heading,feature,last}:{heading:RefObject<HTMLHeadingElement|null>;feature:Feature;last:string}){
 const {locale,t}=useLanguage();
 const s=sessions[feature.index];
 const recent=sessions[sessionFor(last)];
 function browse(){
   const section=document.getElementById('paths');
   section?.focus({preventScroll:true});
   section?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 return <section className="folio-cover course-cover">
   <div className="panoramic-print" aria-hidden="true">
    <img className="day-print" src={day} alt="" fetchPriority="high"/>
    <img className="night-print" src={night} alt="" fetchPriority="high"/>
   </div>
   <div className="course-lead">
    <div className="rubric"><i/>{t(feature.label)} · {dateFor(s,locale)} · {t('Lesson')} {numberFor(feature.index)}</div>
    <h1 ref={heading} tabIndex={-1}>{t(s.title)}</h1>
    <p>{locale==='en'?s.intro:copy[locale][0]}</p>
    <div className="course-actions">
     <a href={'#'+s.href}>{t(s.guide?'Open guide':'Open lesson')} <span>→</span></a>
     <button onClick={browse}>{t('Your OCIA journey')} ↓</button>
    </div>
   </div>
   <div className="print-edge">
    <div className="cover-tools"><Peal/><SpatialEntry/></div>
    {recent&&<button className="saved-ribbon" onClick={()=>{location.hash=last}}><span>{t('Continue learning')}</span>{t(recent.title)} →</button>}
   </div>
 </section>
}
