import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {LivingArt} from './LivingArt';

// Name a silent clip after its scene ID, e.g. clips/storm.mp4.
// Only the current scene mounts a decoder. Missing clips use the painted effects.
const clips=import.meta.glob<string>('./clips/*.mp4',{eager:true,query:'?url',import:'default'});

export function StoryMotion(props:Parameters<typeof LivingArt>[0]&{active:boolean;seekId:number}){
  const still=useRef<HTMLCanvasElement>(null);
  // Keep the departing shot in the dissolve without playing two clips.
  useLayoutEffect(()=>{
    const frame=still.current;
    if(!frame||props.active)return;
    const release=setTimeout(()=>{frame.width=0;frame.height=0},950);
    return ()=>clearTimeout(release);
  },[props.active]);
  return <>
    <canvas ref={still} width="0" height="0" hidden={props.active} aria-hidden="true"/>
    {props.active&&<Clip {...props} still={still}/>}
  </>;
}

function Clip(props:Parameters<typeof LivingArt>[0]&{seekId:number;still:React.RefObject<HTMLCanvasElement|null>}){
  const {id,time,playing,duration,still,seekId}=props;
  const appliedSeek=useRef<number|null>(null);
  const src=clips['./clips/'+id+'.mp4'];
  const video=useRef<HTMLVideoElement>(null);
  useLayoutEffect(()=>{
    const el=video.current;
    const frame=still.current;
    if(!el||!frame)return;
    return ()=>{
      if(el.readyState<2)return;
      frame.width=el.videoWidth;frame.height=el.videoHeight;
      frame.getContext('2d')?.drawImage(el,0,0);
    };
  },[still]);
  const [failed,setFailed]=useState(false);
  const [ready,setReady]=useState(false);
  const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(()=>{
    const query=matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>{appliedSeek.current=null;setReady(false);setReduced(query.matches)};
    query.addEventListener('change',change);
    return ()=>query.removeEventListener('change',change);
  },[]);
  useEffect(()=>{
    const el=video.current;
    if(!el||!ready||reduced||failed||!Number.isFinite(el.duration)||el.duration<=0)return;
    // Clips are rendered to the reading time at 60 fps. Never seek during
    // ordinary playback, even if a browser temporarily drops frames.
    if(appliedSeek.current===seekId)return;
    appliedSeek.current=seekId;
    const target=Math.min(el.duration-.01,Math.max(0,time/duration*el.duration));
    if(Math.abs(el.currentTime-target)>.015)el.currentTime=target;
  },[ready,time,reduced,failed,duration,seekId]);
  useEffect(()=>{
    const el=video.current;
    if(!el||!ready||failed||reduced)return;
    let active=true;
    if(playing) void el.play().catch(()=>{if(active)setFailed(true)});
    else el.pause();
    return ()=>{active=false;el.pause()};
  },[ready,playing,failed,reduced]);
  if(!src||failed)return <LivingArt {...props}/>;
  if(reduced)return null;
  return <video ref={video} muted playsInline preload="auto" aria-hidden="true" src={src}
    onLoadedData={()=>setReady(true)} onError={()=>setFailed(true)} style={{opacity:ready?1:0}}/>;
}
