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

export function Frontispiece({heading,learn,pray,visited,resume}:{
  heading:RefObject<HTMLHeadingElement|null>;learn:()=>void;pray:()=>void;visited?:string;resume:()=>void;
}){
  const {locale,t}=useLanguage();
  return <section className="hero folio-cover">
    <div className="panoramic-print" aria-hidden="true">
      <img className="day-print" src={day} alt="" fetchPriority="high"/>
      <img className="night-print" src={night} alt="" fetchPriority="high"/>
    </div>
    <div className="cover-type">
      <div className="rubric"><i/>{t('AN OCIA COMPANION')}</div>
      <h1 ref={heading} tabIndex={-1}>{t('A place to learn.')}<br/> <em>{t('A place to pray.')}</em></h1>
      <p>{copy[locale][0]}</p>
      <div className="cover-actions">
        <button className="primary" onClick={learn}>{t('Explore lessons')}
          <svg viewBox="0 0 26 16" aria-hidden="true"><path d="M1 8h23M17 1l7 7-7 7" /></svg>
        </button>
        <button className="text-button" onClick={pray}>
          <svg viewBox="0 0 24 25" aria-hidden="true"><path d="M9 21V11h6v10M5 22h14M12 8c-3-.5-2-4 0-6 0 2 4 5 0 6ZM5 6l1 1m12 0 1-1M3 11h2m14 0h2"/></svg>
          {t('Enter prayer')}
        </button>
      </div>
    </div>
    <div className="print-edge">
      <div className="cover-tools"><Peal/><SpatialEntry/></div>
      <button className="beyond" aria-label={copy[locale][3]} onClick={()=>{
        const section=document.getElementById('paths');
        section?.focus({preventScroll:true});
        section?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M12 3v17m-7-7 7 7 7-7"/></svg>
      </button>
      {visited && <button className="saved-ribbon" onClick={resume}><span>{t('Continue reading')}</span> {visited} →</button>}
    </div>
  </section>
}
