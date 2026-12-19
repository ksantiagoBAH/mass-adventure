import * as T from 'three';
import recordings from '../generated/narration.json';

type Pane=T.Mesh<T.ShapeGeometry,T.MeshBasicMaterial>;
export type WindowOptions={
  command:(action:import('./tour').TourAction)=>void;
  sections:{title:string;ids:string[]}[];
  titles:Record<string,string>;
  start:()=>void;
  status:(title:string,playing:boolean)=>void;
  error:()=>void;
};

export function windowPlayer(scene:T.Scene,windows:Pane[],options:WindowOptions,invalidate:()=>void) {
  // Use the lesson sequence, independent of Three's mesh creation order.
  const order=Object.keys(options.titles).filter(id=>windows.some(p=>p.name===id));
  const number=(id:string)=>String(order.indexOf(id)+1).padStart(2,'0');
  const markers:T.Mesh[]=[];
  for(const pane of windows) {
    const dial=document.createElement('canvas');
    dial.width=dial.height=256;
    const ink=dial.getContext('2d')!;
    ink.beginPath();ink.arc(128,128,123,0,Math.PI*2);
    ink.fillStyle='#111d34';ink.fill();ink.strokeStyle='#f7ce7c';ink.lineWidth=9;ink.stroke();
    ink.beginPath();ink.arc(128,128,104,0,Math.PI*2);
    ink.lineWidth=2;ink.strokeStyle='#c79c5d';ink.stroke();
    ink.fillStyle='#fff1ca';ink.font='bold 133px Georgia,serif';
    ink.textAlign='center';ink.textBaseline='middle';
    ink.fillText(number(pane.name),128,135);
    const texture=new T.CanvasTexture(dial);
    texture.colorSpace=T.SRGBColorSpace;
    const marker=new T.Mesh(new T.PlaneGeometry(.57,.57),
      new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
    marker.position.copy(pane.position);
    marker.position.y=4.91;
    marker.position.lerp(new T.Vector3(0,1.5,0),.09);
    marker.lookAt(0,1.5,0);marker.updateMatrixWorld();
    marker.name=pane.name;
    scene.add(marker);markers.push(marker);
  }
  const targets=[...windows,...markers];
  const canvas=document.createElement('canvas');
  canvas.width=1024; canvas.height=296;
  const c=canvas.getContext('2d')!;
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const plaque=new T.Mesh(new T.PlaneGeometry(1,296/1024),
    new T.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
  plaque.visible=false;
  plaque.renderOrder=5;
  scene.add(plaque);
  const eye=new T.Vector3(0,1.5,0);
  const center=new T.Vector3();
  let focused='', current='', index=0, playing=false, disposed=false;
  const audio=new Audio();
  const tracks=(id:string)=>recordings[id as keyof typeof recordings].segments;
  const shown=()=>focused||current;
  function align(id:string,aspect:number,xr:boolean) {
    const pane=windows.find(w=>w.name===id)!;
    center.copy(pane.position);
    center.y+=.53;
    const distance=center.distanceTo(eye);
    // Keep the label world-anchored, just in front of the glass.
    plaque.position.copy(center).lerp(eye,.26);
    plaque.lookAt(eye);
    const width=xr ? .285 : Math.min(.62,Math.max(.32,.34/aspect));
    plaque.scale.setScalar(distance*.74*width);
    plaque.updateMatrixWorld();
  }
  let aspect=1, immersive=false;
  function paint() {
    if (disposed) return;
    const id=shown();
    plaque.visible=!!id;
    const active=playing && current===id;
    options.status(id ? number(id)+' · '+options.titles[id] : '',active);
    invalidate();
    if (!id) return;
    align(id,aspect,immersive);
    c.clearRect(0,0,1024,296);
    const fill=c.createLinearGradient(0,0,70,296);
    fill.addColorStop(0,'rgba(39,53,78,.98)');fill.addColorStop(1,'rgba(7,16,34,.97)');
    c.beginPath();c.roundRect(6,6,1012,284,79);c.fillStyle=fill;c.fill();
    c.strokeStyle='#eed59b';c.lineWidth=5;c.stroke();
    c.fillStyle='#ffe4a7';c.beginPath();c.arc(146,148,94,0,Math.PI*2);c.fill();
    c.fillStyle='#15233d';
    if(active){c.fillRect(114,108,22,80);c.fillRect(156,108,22,80)}
    else {c.beginPath();c.moveTo(124,100);c.lineTo(194,148);c.lineTo(124,196);c.closePath();c.fill()}
    const seconds=Math.round(tracks(id).reduce((sum,t)=>sum+t.duration,0));
    c.fillStyle='#f2ce8b';c.font='600 36px system-ui';
    c.fillText(number(id)+' / '+order.length+'     ·     EN     ·     '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'),284,80);
    c.fillStyle='#fff6de';c.font='bold 64px Georgia, serif';
    const title=options.titles[id];
    if(c.measureText(title).width<820) {
      c.fillText(title,282,202,685);
      map.needsUpdate=true;
      return;
    }
    const lines=[''];
    for (const word of options.titles[id].split(' ')) {
      const line=lines.length-1;
      if (line===0 && lines[0] && c.measureText(lines[0]+' '+word).width>680) lines.push(word);
      else lines[line]=(lines[line]+' '+word).trim();
    }
    lines.forEach((line,i)=>c.fillText(line,282,(lines.length>1?161:202)+i*68,685));
    map.needsUpdate=true;
  }
  function focus(id:string) {
    if (focused===id) return;
    focused=id;paint();
  }
  function hit(ray:T.Raycaster,hover=false) {
    // The plaque can extend past the glass. A pinch on its visible play
    // icon belongs to this lesson, even over the next pane.
    const onPlaque=plaque.visible && ray.intersectObject(plaque,false).length>0;
    if(!hover && onPlaque) return shown();
    return ray.intersectObjects(targets,false)[0]?.object.name || (onPlaque ? shown() : null);
  }
  function stop() {
    current='';playing=false;index=0;
    audio.pause();audio.removeAttribute('src');audio.load();paint();
  }
  function resume() {
    const file=tracks(current)[index].file;
    if(audio.getAttribute('src')!==import.meta.env.BASE_URL+file)
      audio.src=import.meta.env.BASE_URL+file;
    playing=true;paint();
    const id=current;
    void audio.play().catch(err=>{
      if(disposed || id!==current || err.name==='AbortError') return;
      playing=false;paint();options.error();
    });
  }
  audio.onended=()=>{
    if (!current || !playing) return;
    if (++index<tracks(current).length) resume();
    else stop();
  };
  function play(id:string) {
    options.start();
    focused=id;
    if(current===id && playing) {audio.pause();playing=false;paint();return}
    if(current!==id) {index=0;current=id}
    resume();
  }
  return {hit,play,stop,focus,
    hover(ray:T.Raycaster){focus(hit(ray,true)||'')},
    resize(ratio:number,xr:boolean) {
      aspect=ratio; immersive=xr;
      if (shown()) align(shown(),ratio,xr);
    },
    toggle(){if(!shown()) return false;play(shown());return true},
    dispose(){disposed=true;audio.onended=null;stop()},
  };
}
