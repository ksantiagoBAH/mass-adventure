import {useEffect,useState,useRef} from 'react';
import {useStep,useStored} from './preferences';
import {sessions,sessionFor,numberFor} from './course/schedule';
import {useLanguage} from './Language';

const bool=(v:unknown)=>typeof v==='boolean';
export function ReaderTools(){
 const {t}=useLanguage();
 const [focus,setFocus]=useState(false);
 const [size,resize]=useStep('size',3);
 const [contrast,change]=useStored('contrast',false,bool);
 const [still,reduce]=useStored('still',false,bool);
 const dialog=useRef<HTMLDialogElement>(null);
 const index=sessionFor(location.hash);
 useEffect(()=>{
  const root=document.documentElement;
  root.dataset.size=String(size);
  root.classList.toggle('more-contrast',contrast);
  root.classList.toggle('still',still);
  root.classList.toggle('reading-only',focus);
 },[size,contrast,still,focus]);
 useEffect(()=>{
  function escape(event:KeyboardEvent){
   if(event.key==='Escape'&&!document.querySelector('dialog[open]'))setFocus(false);
  }
  window.addEventListener('keydown',escape);
  return ()=>window.removeEventListener('keydown',escape);
 },[]);
 function toggle(){
  setFocus(!focus);
  window.scrollTo(0,0);
 }
 return <div className="companion-bar">
  {index>=0?<a href="#lessons">{numberFor(index)} / 16 · {t(sessions[index].title)}</a>:location.hash==='#lessons'?<a href="#home">← {t('Home')}</a>:<a href="#lessons">{t('All lessons')}</a>}
  <div lang="en">
   <button onClick={()=>dialog.current?.showModal()}>Aa · Reading</button>
   <button aria-pressed={focus} onClick={toggle}>{focus?'Exit focus':'Focus'}</button>
  </div>
  <dialog ref={dialog} className="tools-panel" lang="en" aria-label="Reading preferences">
   <h2>Reading preferences</h2>
   <label>Text size <select value={size} onChange={e=>resize(Number(e.target.value))}>
    <option value={0}>Standard</option><option value={1}>Large</option><option value={2}>Larger</option>
   </select></label>
   <label><input type="checkbox" checked={contrast} onChange={()=>change(!contrast)}/> Stronger contrast</label>
   <label><input type="checkbox" checked={still} onChange={()=>reduce(!still)}/> Reduce motion</label>
   <button onClick={()=>dialog.current?.close()}>Done</button>
  </dialog>
 </div>
}
