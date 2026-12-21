import {useEffect,useRef,useState} from 'react';
import {useLanguage} from './Language';
import {WindowArt} from './WindowArt';
import {art,routes} from './gallery/stories';
import {items,still} from './sacraments/content';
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
  const clean=(value:string)=>value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
  const term=clean(query);
  const sacraments=visible&&term?items.filter(s=>clean('the seven sacraments '+s.title+' '+s.alias).includes(term)):[];
  function openSacrament(item:typeof items[number]){
    dialog.current?.close();
    location.hash='sacraments/'+item.id;
  }
  const acts=visible&&!!term&&'how to pray with acts prayer life adoration contrition thanksgiving supplication intercession'.includes(term);
  const openActs=()=>{dialog.current?.close();location.hash='acts'};
  const lent=visible&&!!term&&'what is lent ash wednesday ashes forty days desert prayer fasting almsgiving giving scrutiny scrutinies rite of election'.includes(term);
  const openLent=()=>{dialog.current?.close();location.hash='session/lent'};
  const advent=visible&&!!term&&'what is advent wreath gaudete sunday candles christmas hope peace joy love'.includes(term);
  const openAdvent=()=>{dialog.current?.close();location.hash='advent'};
  const matches=visible&&term?routes.filter(s=>clean([s.group,s.title,'theme' in s?s.theme:s.label].join(' ')).includes(term)):[];
  function openGallery(s:typeof routes[number]){
    dialog.current?.close();
    location.hash=s.page+'/'+s.id;
  }
  const results=visible?findLessons(units,locale,query):[];
  return <>
    <button className="find-trigger" aria-haspopup="dialog" aria-label={title} aria-keyshortcuts="Meta+k Control+k" title={title+' (⌘ K)'} onClick={open}>
      <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/></svg>
    </button>
    <dialog ref={dialog} className="finder" aria-labelledby="finder-title" onClose={()=>{setVisible(false);setQuery('')}} onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close()}}>
      <div className="finder-page">
        <div><h2 id="finder-title">{title}</h2><button aria-label={{en:'Close',es:'Cerrar',pl:'Zamknij',tl:'Isara'}[locale]} onClick={()=>dialog.current?.close()}>×</button></div>
        <input type="search" ref={field} value={query} aria-labelledby="finder-title" placeholder={t('Try “Communion”')} onChange={e=>setQuery(e.target.value)}
          onKeyDown={e=>{if(e.key==='Enter'&&lent)openLent();else if(e.key==='Enter'&&acts)openActs();else if(e.key==='Enter'&&advent)openAdvent();else if(e.key==='Enter'&&sacraments.length)openSacrament(sacraments[0]);else if(e.key==='Enter'&&matches.length) openGallery(matches[0]);else if(e.key==='Enter'&&results.length) {dialog.current?.close(); openLesson(results[0].ui,results[0].li)}}}/>
        <p role="status">{results.length+matches.length+sacraments.length+Number(lent)+Number(advent)+Number(acts)} {t('results')}</p>
        <ol>{lent&&<li><button lang="en" onClick={openLent}><img src={import.meta.env.BASE_URL+'lent/desert.webp'} width="44" height="44" alt=""/><small>Liturgical Year</small>What Is Lent?<span aria-hidden="true">↗</span></button></li>}{acts&&<li><button lang="en" onClick={openActs}><img src={import.meta.env.BASE_URL+'year/acts-3.webp'} width="44" height="44" alt=""/><small>Prayer life</small>How to pray with ACTS<span aria-hidden="true">↗</span></button></li>}{advent&&<li><button lang="en" onClick={openAdvent}><img src={import.meta.env.BASE_URL+'year/advent.webp'} width="44" height="44" alt=""/><small>Liturgical Year</small>What is Advent?<span aria-hidden="true">↗</span></button></li>}{sacraments.map(s=><li key={s.id}><button lang="en" onClick={()=>openSacrament(s)}><img src={still(items.indexOf(s))} width="44" height="44" alt=""/><small>The Seven Sacraments</small>{s.title}<span aria-hidden="true">↗</span></button></li>)}{matches.map(s=><li key={s.id}><button lang="en" onClick={()=>openGallery(s)}>
          <img src={art(s.image)} width="44" height="44" alt=""/><small>{s.group}</small>{s.title}<span aria-hidden="true">↗</span>
        </button></li>)}{results.map(({l,ui,li,unit})=><li key={l.id}>
          <button onClick={()=>{dialog.current?.close();openLesson(ui,li)}}>
            <WindowArt id={l.id} sizes="44px" decorative lazy/>
            <small>{unit}</small>{l.title}<span aria-hidden="true">↗</span>
          </button>
        </li>)}</ol>
        {!lent&&!acts&&!advent&&!sacraments.length&&!matches.length&&!results.length&&<p>{t('Try a shorter phrase, such as Amen, Communion, or Gloria.')}</p>}
      </div>
    </dialog>
  </>;
}
