import {useEffect,useRef,useState} from 'react';
import parts from './spatial/tour.json';
import timing from './generated/walkTiming.json';
import {units} from './content';

// Use ranges in the original masters. No re-encoding, duplicate files or
// clipping between passages. The same cues drive the spatial tour.
const moments=units.flatMap((unit,p)=>unit.lessons.map((lesson,i)=>{
 const part=parts[p];
 const start=part.cues[i];
 const end=part.cues[i+1]??timing[p].duration;
 const {breaks,times}=timing[p].windows[i];
 const paragraphs=part.script[i].trim().split(/\n+/);
 const readings=breaks.map((j,k)=>paragraphs.slice(j,breaks[k+1]).join(' '));
 return {id:lesson.id,src:import.meta.env.BASE_URL+'tour/'+part.file,start,end,
  readings,wordTimes:timing[p].windows[i].words.map(t=>t-start),offsets:times.map(t=>t-start)};
}));

function read(key:string){
 try{return Number(localStorage.getItem(key))||0}catch{return 0}
}

export function useMassTour(index:number,enabled:boolean,notes:boolean){
 const {start,end,src,offsets,readings,wordTimes,id}=moments[index];
 const total=end-start;
 const key='mass-tour-v1-'+id;
 const [time,update]=useState(()=>{
  const saved=read(key);
  return saved>0&&saved<total?saved:0;
 });
 const [speed,setSpeed]=useState(()=>[.8,1,1.2,1.5].find(s=>s===read('mass-tour-speed'))??1);
 const [playing,setPlaying]=useState(false);
 const [message,report]=useState('');
 const player=useRef<HTMLAudioElement|null>(null);
 const cursor=useRef(time);
 const resumeAfterNotes=useRef(false);
 function move(seconds:number){
  cursor.current=seconds;
  update(seconds);
 }
 function pause(){
  resumeAfterNotes.current=false;
  player.current?.pause();
  setPlaying(false);
 }
 function seek(seconds:number){
  const value=Math.max(0,Math.min(total,seconds));
  move(value);
  if(value===total)pause();
  if(player.current)player.current.currentTime=start+value;
 }
 function play(){
  resumeAfterNotes.current=false;
  const el=player.current;
  if(!el)return;
  report('');
  if(cursor.current>=total)seek(0);
  el.playbackRate=speed;
  void el.play().catch(error=>{
   if(player.current===el&&error.name!=='AbortError')report('Unable to play this passage. Try again.');
  });
 }
 function changeSpeed(value:number){
  if(player.current)player.current.playbackRate=value;
  setSpeed(value);
  try{localStorage.setItem('mass-tour-speed',String(value))}catch{/* Session only. */}
 }
 useEffect(()=>{
  if(!enabled)return;
  const el=new Audio();
  player.current=el;
  el.preload='metadata';
  el.src=src;
  el.currentTime=start+cursor.current;
  let timer=0;
  function finish(){
   el.pause();
   move(total);
   setPlaying(false);
  }
  function sync(){
   if(el.seeking||el.readyState===0)return;
   if(el.currentTime>=end){finish();return}
   if(el.currentTime>=start)move(el.currentTime-start);
  }
  function schedule(){
   window.clearTimeout(timer);
   if(!el.paused&&!el.seeking&&el.readyState>=2){
    timer=window.setTimeout(()=>{sync();schedule()},Math.max(20,Math.min(50,(end-el.currentTime)*1000/el.playbackRate)));
   }
  }
  el.onplaying=()=>{setPlaying(true);schedule()};
  el.onpause=()=>{setPlaying(false);window.clearTimeout(timer)};
  el.onseeked=()=>{sync();schedule()};
  el.onended=finish;
  el.onerror=()=>report('The recording could not load. Try again.');
  function save(){
   try{localStorage.setItem(key,String(cursor.current))}catch{/* Session only. */}
  }
  window.addEventListener('pagehide',save);
  return ()=>{
   save();
   window.removeEventListener('pagehide',save);
   window.clearTimeout(timer);
   player.current=null;
   el.onended=el.onplaying=el.onpause=el.onseeked=el.onerror=null;
   el.pause();el.removeAttribute('src');el.load();
  };
 },[enabled,end,key,src,start,total]);
 useEffect(()=>{
  const el=player.current;
  if(!el)return;
  if(notes){
   resumeAfterNotes.current=!el.paused&&!el.ended&&el.currentTime<end;
   if(resumeAfterNotes.current)el.pause();
  }else if(resumeAfterNotes.current){
   resumeAfterNotes.current=false;
   void el.play().catch(error=>{
    if(player.current===el&&error.name!=='AbortError')report('Press play to resume the tour.');
   });
  }
 },[notes,end]);
 const position=offsets.reduce((i,t,j)=>t<=time+0.02?j:i,0);
 const word=wordTimes.reduce((i,t,j)=>t<=time?j:i,0);
 return {playing,play,pause,speed,changeSpeed,time,total,seek,offsets,position,word,readings,message};
}
