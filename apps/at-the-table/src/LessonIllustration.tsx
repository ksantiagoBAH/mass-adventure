import {useRef,useState} from 'react';
import {useLanguage} from './Language';
import {glassDescriptions} from './glassDescriptions';
import {WindowArt} from './WindowArt';

const labels={
  en:['View stained glass','Previous window','Next window','Close gallery','The Mass in stained glass'],
  es:['Ver la vidriera','Vidriera anterior','Vidriera siguiente','Cerrar la galería','La Misa en vidrieras'],
  pl:['Obejrzyj witraż','Poprzedni witraż','Następny witraż','Zamknij galerię','Msza Święta w witrażach'],
  tl:['Tingnan ang stained glass','Nakaraang larawan','Susunod na larawan','Isara ang galeriya','Ang Misa sa stained glass'],
};

export default function LessonIllustration({id}:{id:string}){
  const {locale,units,t}=useLanguage();
  const [open,previous,next,close,collection]=labels[locale];
  const lessons=units.flatMap(unit=>unit.lessons.map(lesson=>({...lesson,unit:unit.title})));
  const start=lessons.findIndex(lesson=>lesson.id===id);
  const [index,setIndex]=useState(start);
  const dialog=useRef<HTMLDialogElement>(null);
  const touch=useRef<{x:number;y:number}|null>(null);
  const current=lessons[index];
  const move=(step:number)=>setIndex(i=>(i+step+lessons.length)%lessons.length);
  return <>
    <button className="glass-open" aria-label={open+' · '+lessons[start].title+' · '+glassDescriptions[id][locale]}
      aria-haspopup="dialog" onClick={()=>{setIndex(start);dialog.current?.showModal()}}>
      <WindowArt id={id}/>
      <span className="glass-zoom" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M10 7v6M7 10h6"/>
        </svg>
      </span>
    </button>
    <dialog className="glass-gallery" ref={dialog} aria-label={collection}
      onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}
      onKeyDown={e=>{
        if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
          e.preventDefault();move(e.key==='ArrowRight'?1:-1);
        }
      }}>
      <div className="glass-exhibit">
        <button type="button" className="glass-close" aria-label={close} onClick={()=>dialog.current?.close()}>×</button>
        <div className="glass-display"
          onTouchStart={e=>{const point=e.touches[0];touch.current=e.touches.length===1?{x:point.clientX,y:point.clientY}:null}}
          onTouchCancel={()=>{touch.current=null}}
          onTouchEnd={e=>{
            const from=touch.current;
            touch.current=null;
            if(!from||e.touches.length||e.changedTouches.length!==1)return;
            const dx=e.changedTouches[0].clientX-from.x;
            if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-from.y)*1.6)move(dx<0?1:-1);
          }}>
          <WindowArt key={current.id} id={current.id}/>
        </div>
        <div className="glass-notes">
          <p className="collection-name">{collection}</p>
          <div aria-live="polite" aria-atomic="true">
            <p className="glass-unit">{current.unit}</p>
            <h2>{current.title}</h2>
            <p className="glass-summary">{current.summary}</p>
          </div>
          <div className="glass-controls">
            <button type="button" className="glass-previous" aria-label={previous} onClick={()=>move(-1)}>←</button>
            <span>{String(index+1).padStart(2,'0')} <i/> {lessons.length}</span>
            <button type="button" className="glass-next" aria-label={next} onClick={()=>move(1)}>→</button>
          </div>
          {index!==start && <a className="glass-link" href={'#walk/'+current.id}
            onClick={()=>dialog.current?.close()}>{t('Explore this lesson')} →</a>}
        </div>
      </div>
    </dialog>
  </>;
}
