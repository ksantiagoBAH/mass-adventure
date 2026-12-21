import {Film} from './Film';
import {useEffect,useRef,useState,useSyncExternalStore,type RefObject} from 'react';
import {art,scenes,saints} from './stories';
import {useLanguage} from '../Language';
import {Icon} from '../LessonExperience';

export function GalleryLinks(){
  const {locale}=useLanguage();
  return <div className="gallery-links" lang="en">
    <a href="#jesus"><img src={art('christ')} alt="" loading="lazy"/>
      <span><small>Gospel journey{locale!=='en'?' · EN':''}</small><strong>Who is Jesus?</strong>Walk through his life <Icon name="arrow"/></span>
    </a>
    <a href="#saints"><img src={art('icons-0')} alt="" loading="lazy"/>
      <span><small>Gallery of witnesses{locale!=='en'?' · EN':''}</small><strong>The Saints</strong>Meet the saints <Icon name="arrow"/></span>
    </a>
  </div>;
}

function subscribe(fn:()=>void){
  window.addEventListener('hashchange',fn);
  return ()=>window.removeEventListener('hashchange',fn);
}
type Heading=RefObject<HTMLHeadingElement|null>;
type Story=typeof scenes[number]|typeof saints[number];

function SaintIndex({heading}:{heading:Heading}){
  const [choose,setChoose]=useState(false);
  return <section className="g-index" lang="en">
    <a className="g-back" href="#lessons">← All lessons</a>
    <div className="g-intro">
      <small>A gallery of witnesses</small>
      <h1 tabIndex={-1} ref={heading}>The Saints</h1>
      <p>Saints are people who share in God’s life in heaven. Catholics worship God alone. We ask the saints to pray for us, much as we ask a friend here on earth.</p>
      <Film kind="saints"/>
      <button onClick={()=>setChoose(!choose)} aria-expanded={choose} className="g-pill">{choose?'Show all portraits':'Find a saint to pray with'} <span aria-hidden="true">{choose?'−':'+'}</span></button>
    </div>
    {choose&&<div className="g-choose"><h2>What’s on your heart?</h2>
      {saints.map(s=><a key={s.id} href={'#saints/'+s.id}>{s.theme} ↗</a>)}</div>}
    <div className="g-saints">{saints.map(s=><a key={s.id} href={'#saints/'+s.id}>
      <div><img src={art(s.image)} alt={s.alt}/></div>
      <small>{s.theme}</small><strong>St. {s.title}</strong>
    </a>)}</div>
    <p className="g-note">For further reading · Catechism of the Catholic Church, 946–962 and 2683</p>
    <a className="g-cross" href="#jesus">Explore the life of Jesus →</a>
  </section>
}

function StoryView({item,heading,index}:{item:Story;heading:Heading;index:number}){
  const jesus='reading' in item;
  const list=jesus?scenes:saints;
  const base=jesus?'#jesus':'#saints';
  const dialog=useRef<HTMLDialogElement>(null);
  const next=list[index+1];
  const prefix=jesus?'':'St. ';
  return <section lang="en" className={'g-view '+(jesus?'g-christ':'g-saint')}>
    <div className="g-bar"><a href={jesus?'#lessons':'#saints'} className="g-back">← {jesus?'All lessons':'All saints'}</a>
      <small>{jesus?'Life of Jesus':'The Saints'} · {index+1} / {list.length}</small>
    </div>
    <div className="g-spread">
      <button className={'g-picture '+(index===0&&jesus?'g-cover':'')} onClick={()=>dialog.current?.showModal()} aria-label="Enlarge artwork">
        <img src={art(item.image)} alt={item.alt}/>
        <span aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg></span>
      </button>
      <article>
        <small>{jesus?item.label:item.theme}</small>
        <h1 ref={heading} tabIndex={-1}>{prefix}{item.title}</h1>
        <div className="g-meta">{jesus?<a href={'https://bible.usccb.org/bible/'+item.passage} target="_blank" rel="noreferrer">{item.reading} ↗</a>:<span>{item.place} · {item.day}</span>}
          </div>
        <Film kind={jesus?'jesus':'saints'} from={index}/>
        <p>{item.story}</p><p>{item.meaning}</p>
        <details><summary>Reflect & pray</summary><p>{item.reflect}</p><p><em>{item.prayer}</em></p></details>
        <div className="g-move">
          {index>0&&<a aria-label="Previous" href={base+'/'+list[index-1].id}>←</a>}
          <a className="g-pill" href={next?base+'/'+next.id:'#saints'}>{next?jesus?index===0?'Begin the journey':scenes[index+1].label:'St. '+next.title:jesus?'Meet the saints':'Back to the gallery'} <Icon name="arrow"/></a>
        </div>
      </article>
    </div>
    <div className="g-strip" aria-label={jesus?'Scenes':'Portraits'}>{list.map((s,i)=><a key={s.id} href={base+'/'+s.id} aria-current={i===index?'step':undefined} aria-label={s.title} title={s.title}><img src={art(s.image)} alt=""/></a>)}</div>
    <dialog className="g-enlarge" ref={dialog} aria-label={item.title} onClick={()=>dialog.current?.close()}>
      <img src={art(item.image)} alt={item.alt}/><button autoFocus aria-label="Close artwork">×</button>
    </dialog>
  </section>
}

export function Gallery({page,heading}:{page:'jesus'|'saints';heading:Heading}){
  const hash=useSyncExternalStore(subscribe,()=>location.hash);
  const id=hash.split('/')[1];
  const list=page==='jesus'?scenes:saints;
  const index=list.findIndex(s=>s.id===id);
  const item=list[index]??(page==='jesus'?scenes[0]:null);
  useEffect(()=>{
    document.title=(item?.title??'The Saints')+' · At the Table';
    window.scrollTo(0,0);heading.current?.focus({preventScroll:true});
  },[item,heading]);
  return item?<StoryView key={item.id} item={item} index={Math.max(0,index)} heading={heading}/>:<SaintIndex heading={heading}/>;
}
