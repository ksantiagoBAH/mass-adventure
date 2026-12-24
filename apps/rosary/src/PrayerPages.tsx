import {useLayoutEffect, useRef, useState} from 'react';
import {wordAtTime, type NarrationTiming} from './domain/narration-progress';

type Props = {title:string; text:string; timing?:NarrationTiming; time:number; fontSize:number; playing:boolean};

export function PrayerPages({title,text,timing,time,fontSize,playing}:Props) {
  const book = useRef<HTMLDivElement>(null);
  const [pages,setPages] = useState(1);
  const [page,setPage] = useState(0);
  const current = timing ? wordAtTime(timing.words,time) : -1;
  useLayoutEffect(()=>{
    const el = book.current!;
    const measure = ()=>{
      if (!el.clientWidth) return;
      const count = Math.round(el.scrollWidth / el.clientWidth);
      setPages(count);
      setPage(index=>Math.min(index,count-1));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    void document.fonts.ready.then(measure);
    return ()=>observer.disconnect();
  },[fontSize,text,timing]);
  useLayoutEffect(()=>{
    const el = book.current!;
    const word = el.children[current];
    if (!playing || !word || !el.clientWidth) return;
    const x = word.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft;
    setPage(Math.max(0,Math.min(pages-1,Math.floor(x/el.clientWidth))));
  },[current,playing,pages,fontSize]);
  useLayoutEffect(()=>{
    const el = book.current!;
    const show = ()=>{el.scrollLeft = page * el.clientWidth;};
    const observer = new ResizeObserver(show);
    observer.observe(el);
    show();
    return ()=>observer.disconnect();
  },[page]);
  return <div className="reader prayer-pages" role="region" aria-label="Prayer text">
    <div className="page-heading-row">
      <h2>{title}</h2>
      {pages>1 && <div className="page-turn">
        <button aria-label="Previous text page" disabled={!page} onClick={()=>setPage(page-1)}>‹</button>
        <span>{page+1} / {pages}</span>
        <button aria-label="Next text page" disabled={page===pages-1} onClick={()=>setPage(page+1)}>›</button>
      </div>}
    </div>
    <div className="prayer-text" ref={book} style={{fontSize:fontSize/26+'em'}}>
      {timing?.words.length ? timing.words.map((word,i)=><span key={i} className={i===current?'spoken':''}>{timing.transcript.slice(i===0?0:word.offset,timing.words[i+1]?.offset)}</span>) : text}
    </div>
  </div>;
}
