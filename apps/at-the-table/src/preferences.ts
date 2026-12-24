import {useState,useEffect} from 'react';

export function useStored<T>(key:string,initial:T,valid:(value:unknown)=>boolean){
 const [value,set]=useState<T>(()=>{
  try{
   const raw=localStorage.getItem('table:'+key);
   if(raw!==null){
    const parsed=JSON.parse(raw);
    if(valid(parsed))return parsed;
   }
  }catch{/* Storage can be disabled in private browsing. */}
  return initial;
 });
 useEffect(()=>{
  try{localStorage.setItem('table:'+key,JSON.stringify(value))}catch{/* Keep session state. */}
 },[key,value]);
 return [value,set] as const;
}
export function useStep(key:string,count:number){
 return useStored(key,0,v=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<count);
}
