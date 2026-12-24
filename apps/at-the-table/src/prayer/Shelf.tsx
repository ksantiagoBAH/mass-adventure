import {useState} from 'react';
import {prayers,prayerIds,isPrayerId,type PrayerId} from '../../../rosary/src/data/prayers';
import {useStored} from '../preferences';

const valid=(v:unknown)=>Array.isArray(v)&&v.every(isPrayerId);
export function Shelf(){
 const [favorites,save]=useStored<PrayerId[]>('favorites',[],valid);
 const [recent,record]=useStored<PrayerId[]>('recent',[],valid);
 const [filter,choose]=useState('All');
 const [active,open]=useState<PrayerId>();
 const ids=filter==='Favorites'?favorites:filter==='Recent'?recent:prayerIds.filter(id=>filter==='All'||prayers[id].category===filter);
 function read(id:PrayerId){
  open(id);
  record([id,...recent.filter(i=>i!==id)].slice(0,6));
 }
 return <section className="shelf" lang="en" aria-label="Prayer library">
  <div className="companion-row">
   {['All','Favorites','Recent',...new Set(prayerIds.map(id=>prayers[id].category))].map(item=>
    <button key={item} aria-pressed={filter===item} onClick={()=>{choose(item);open(undefined)}}>{item}</button>)}
  </div>
  {active?<article key={active}>
   <div className="companion-row">
    <button onClick={()=>open(undefined)}>← Library</button>
    <button aria-pressed={favorites.includes(active)} onClick={()=>save(favorites.includes(active)?favorites.filter(i=>i!==active):[active,...favorites])}>{favorites.includes(active)?'★ Saved':'☆ Favorite'}</button>
   </div>
   <h2 aria-live="polite">{prayers[active].title}</h2>
   <p>{prayers[active].text}</p>
  </article>:<>
   {!ids.length&&<p role="status">{filter==='Recent'?'Prayers you open will appear here.':'Open a prayer and choose Favorite to save it here.'}</p>}
   {ids.map(id=><div className="companion-row" key={id}><button onClick={()=>read(id)}>{favorites.includes(id)?'★ ':''}{prayers[id].title} →</button></div>)}
   {filter==='Recent'&&ids.length>0&&<div className="companion-row"><button onClick={()=>record([])}>Clear recent prayers</button></div>}
  </>}
  <a href="#prayers">Mass prayers and responses →</a>
 </section>
}
