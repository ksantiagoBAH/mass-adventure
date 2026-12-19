import {useEffect,useRef,useState} from 'react';
import {useLanguage} from './Language';
import {WindowArt} from './WindowArt';
import {findLessons} from './study';
export function Finder({openLesson}:{openLesson:(u:number,i:number)=>void}){
  const {units,locale,t}=useLanguage();
  const title={en:'Search all lessons',es:'Buscar en todas las lecciones',pl:'Przeszukaj wszystkie lekcje',tl:'Maghanap sa lahat ng aralin'}[locale];
  const [visible,setVisible]=useState(false);
  const [query,setQuery]=useState('');
  const dialog=useRef<HTMLDialogElement>(null);
  const field=useRef<HTMLInputElement>(null);
  function open(){
    setVisible(true);
    dialog.current?.showModal();
    field.current?.focus();
  }
  useEffect(()=>{
    function shortcut(e:KeyboardEvent){
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){
        e.preventDefault();
        open();
      }
    }
    const close=()=>dialog.current?.close();
    window.addEventListener('keydown',shortcut);
    window.addEventListener('hashchange',close);
    return ()=>{window.removeEventListener('keydown',shortcut);window.removeEventListener('hashchange',close)};
  },[]);
  const results=visible?findLessons(units,locale,query):[];
  return <>
    <button className="find-trigger" aria-haspopup="dialog" aria-label={title} aria-keyshortcuts="Meta+k Control+k" title={title+' (⌘ K)'} onClick={open}>
      <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/></svg>
    </button>
    <dialog ref={dialog} className="finder" aria-labelledby="finder-title" onClose={()=>{setVisible(false);setQuery('')}} onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close()}}>
      <div className="finder-page">
        <div><h2 id="finder-title">{title}</h2><button aria-label={{en:'Close',es:'Cerrar',pl:'Zamknij',tl:'Isara'}[locale]} onClick={()=>dialog.current?.close()}>×</button></div>
        <input type="search" ref={field} value={query} aria-labelledby="finder-title" placeholder={t('Try “Communion”')} onChange={e=>setQuery(e.target.value)}
          onKeyDown={e=>{if(e.key==='Enter'&&results.length) {dialog.current?.close(); openLesson(results[0].ui,results[0].li)}}}/>
        <p role="status">{results.length} {t('results')}</p>
        <ol>{results.map(({l,ui,li,unit})=><li key={l.id}>
          <button onClick={()=>{dialog.current?.close();openLesson(ui,li)}}>
            <WindowArt id={l.id} sizes="44px" decorative lazy/>
            <small>{unit}</small>{l.title}<span aria-hidden="true">↗</span>
          </button>
        </li>)}</ol>
        {!results.length&&<p>{t('Try a shorter phrase, such as Amen, Communion, or Gloria.')}</p>}
      </div>
    </dialog>
  </>;
}
