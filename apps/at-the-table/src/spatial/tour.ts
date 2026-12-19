import parts from './tour.json';

export type TourState = {
  part:number; chapter:string; index:number; text:string; playing:boolean;
  complete:boolean; error:boolean; finale:boolean;
};
export type TourAction='start'|'toggle'|'previous'|'next'|'stop';

// The times follow the final audio masters, including the silence at window 19.
// Keep one media element across all four tracks so playback stays user-initiated.
export function createTour(update:(state:TourState|null)=>void) {
  const audio=new Audio();
  audio.preload='none';
  const windows=parts.flatMap((part,p)=>part.cues.map((start,i)=>({
    part:p,start,text:part.script[i],
  })));
  let active=false,part=-1,index=-1,playing=false,complete=false,error=false,finale=false;
  let version=0;
  function publish(){
    if(!active) return;
    update({part,chapter:parts[part].title,index,text:windows[index].text,playing,complete,error,finale});
  }
  function sync(){
    if(!active || complete || audio.readyState===0) return;
    let next=windows.findIndex(w=>w.part===part);
    while(windows[next+1]?.part===part && windows[next+1].start<=audio.currentTime) next++;
    // "As you look around this cathedral one final time..."
    const lightAll=part===3 && audio.currentTime>=84.9;
    if(next!==index || lightAll!==finale){index=next;finale=lightAll;publish()}
  }
  function pause(){
    version++;audio.pause();playing=false;publish();
  }
  function fail(){
    if(!active) return;
    error=true;playing=false;publish();
  }
  function play(){
    const token=++version;
    error=false;playing=true;publish();
    void audio.play().catch(()=>{if(token===version) fail()});
  }
  function go(target:number,run:boolean) {
    const cue=windows[target];
    if(!cue) return;
    version++;
    audio.pause();
    if(part!==cue.part || error) {
      part=cue.part;
      audio.src=import.meta.env.BASE_URL+'tour/'+parts[part].file;
      audio.load();
    }
    active=true;complete=false;error=false;finale=false;index=target;
    audio.currentTime=cue.start;
    if(run) play();else pause();
  }
  audio.ontimeupdate=sync;
  audio.onseeked=sync;
  audio.onerror=fail;
  audio.onended=()=>{
    if(!active) return;
    const next=windows.findIndex(w=>w.part===part+1);
    if(next>=0) go(next,true);
    else {playing=false;complete=true;finale=true;publish()}
  };
  function clear(){
    version++;active=false;part=-1;index=-1;playing=false;
    audio.pause();audio.removeAttribute('src');audio.load();
  }
  function action(command:TourAction) {
    if(command==='stop'){clear();update(null);return}
    if(command==='start' || !active){go(0,true);return}
    if(command==='previous'){go(Math.max(0,index-1),playing);return}
    if(command==='next'){go(index+1,playing);return}
    if(complete) go(0,true);
    else if(error) go(index,true);
    else if(playing) pause();
    else play();
  }
  return {action,dispose:clear};
}
