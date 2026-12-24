import {useLayoutEffect,useRef,useState} from 'react';

export function Reading({content}:{content:React.ReactNode}){
 const ref=useRef<HTMLDivElement>(null);
 const [pages,count]=useState(1);
 const [page,turn]=useState(0);
 useLayoutEffect(()=>{
  const el=ref.current!;
  function measure(){
   el.style.height="100%";
   el.style.removeProperty('font-size');
   let size=parseFloat(getComputedStyle(el).fontSize);
   while(el.scrollWidth>el.clientWidth+1 && size>16)el.style.fontSize=--size+'px';
   if(el.scrollWidth>el.clientWidth+1)el.style.height="calc(100% - 38px)";
   count(Math.max(1,Math.round(el.scrollWidth/el.clientWidth)));
   turn(0);
  }
  const observer=new ResizeObserver(measure);
  observer.observe(el.parentElement!);
  measure();
  return ()=>observer.disconnect();
 },[]);
 useLayoutEffect(()=>{const el=ref.current!;el.scrollLeft=page*el.clientWidth},[page]);
 return <div className="way-reading">
  <div ref={ref} aria-live="polite">{content}</div>
  {pages>1&&<div className="way-turn">
   <button disabled={!page} onClick={()=>turn(page-1)} aria-label="Previous text page">‹</button>
   {page+1} / {pages}
   <button disabled={page===pages-1} onClick={()=>turn(page+1)} aria-label="Next text page">›</button>
  </div>}
 </div>
}
