import * as T from 'three';
import type {TourState} from './tour';
import {windowPlayer,type WindowOptions} from './windowPlayer';
import {buildChapel} from './architecture';
import {addHeadsetUI} from './headset';

export type Station = 'ambo' | 'altar';
export type Chapel = ReturnType<typeof createChapel>;

export function createChapel(mount:HTMLElement, choose:(place:Station)=>void, onTurn:(turned:boolean)=>void, options:WindowOptions) {
  const renderer = new T.WebGLRenderer({antialias:true,alpha:false});
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
  renderer.xr.enabled=true;
  // Local space is relative to the viewer's initial head position. Apply
  // the same eye-level translation to the camera and incoming pinch rays.
  renderer.xr.setReferenceSpaceType('local');
  const scene=new T.Scene();
  scene.background=new T.Color(0x10182a);
  const camera=new T.PerspectiveCamera(57,1,.06,45);
  const observer=new T.Group();
  observer.position.y=1.5;
  observer.add(camera);
  scene.add(observer);
  let disposed=false, frame=0;
  let headset:ReturnType<typeof addHeadsetUI>|undefined;
  let yaw=0,pitch=0;
  let guided:TourState|null=null;
  let lastDirection='',aimYaw=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let turnFrame=0, lightFrame=0;
  const angleBetween=(a:number,b:number)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  const look=new T.Raycaster();
  const poseMatrix=new T.Matrix4();
  function draw(_time?:number,xrFrame?:XRFrame) {
    if(disposed) return;
    const space=renderer.xr.getReferenceSpace();
    if (xrFrame && space) {
      // WebXR exposes head direction between pinches, never continuous eye gaze.
      const pose=xrFrame.getViewerPose(space);
      if (pose) {
        poseMatrix.fromArray(pose.transform?.matrix ?? pose.views[0].transform.matrix);
        look.ray.origin.setFromMatrixPosition(poseMatrix).add(observer.position);
        look.ray.direction.set(0,0,-1).transformDirection(poseMatrix);
        if(guided) {
          const facing=Math.atan2(-look.ray.direction.x,-look.ray.direction.z);
          headset?.follow(facing);
          const diff=angleBetween(aimYaw,facing);
          const direction=guided.finale || Math.abs(diff)<.12?'':diff>0?'← Turn left':'Turn right →';
          if(direction!==lastDirection){lastDirection=direction;updateHeadset()}
        } else player.hover(look);
      }
    }
    renderer.render(scene,camera);
  }
  function invalidate() {
    if (!disposed && !renderer.xr.isPresenting && !frame) {
      frame=requestAnimationFrame(()=>{frame=0;if (!renderer.xr.isPresenting) draw()});
    }
  }
  const interior=buildChapel(scene,invalidate,options.sections);
  const player=windowPlayer(scene,interior.windows,{
    ...options,start(){options.start();headset?.caption('');interior.focus(null)},
  },invalidate);
  function updateHeadset(){
    if(!guided){headset?.tour(null,'');return}
    const title=options.titles[interior.windows[guided.index].name];
    const text=guided.error?'Audio unavailable. Select Retry.':guided.complete?'Through Sacred Light · Tour complete':
      [guided.chapter,String(guided.index+1).padStart(2,'0')+' · '+title,lastDirection].filter(Boolean).join('   ');
    headset?.tour(guided,text);
  }
  // Keep the low-resolution glass visible until its detailed replacement is ready.
  const loader=new T.TextureLoader();
  function sharpen(index:number){
    const panes=interior.windows;
    for(const offset of [0,-1,1]){
      const i=(index+offset+panes.length)%panes.length;
      const pane=panes[i];
      if(pane.userData.fullResolution) continue;
      pane.userData.fullResolution=true;
      loader.load(import.meta.env.BASE_URL+'windows/'+pane.name+'.webp',map=>{
        if(disposed){map.dispose();return}
        map.colorSpace=T.SRGBColorSpace;
        pane.material.map?.dispose();
        pane.material.map=map;
        invalidate();
      },undefined,()=>{pane.userData.fullResolution=false});
    }
  }
  function illuminate(index:number,all:boolean) {
    cancelAnimationFrame(lightFrame);
    const before=interior.windows.map(w=>w.material.color.r);
    const started=performance.now();
    function fade(now:number){
      if(disposed) return;
      const t=reduced.matches?1:Math.min(1,(now-started)/(all?2400:900));
      interior.windows.forEach((pane,i)=>{
        const gap=Math.abs(i-index);
        const neighbor=gap===1 || gap===interior.windows.length-1;
        const target=all?1.48:i===index?1.24:neighbor ? .14 : .12;
        pane.material.color.setScalar(T.MathUtils.lerp(before[i],target,t*t*(3-2*t)));
      });
      invalidate();
      if(t<1) lightFrame=requestAnimationFrame(fade);
    }
    lightFrame=requestAnimationFrame(fade);
  }
  function faceWindow(initial:boolean) {
    cancelAnimationFrame(turnFrame);
    if(renderer.xr.isPresenting) return;
    const start=yaw,delta=angleBetween(aimYaw,yaw);
    const at=performance.now();
    function turn(now:number){
      if(disposed || renderer.xr.isPresenting) return;
      const t=initial || reduced.matches?1:Math.min(1,(now-at)/950);
      yaw=start+delta*t*t*(3-2*t);pitch=0;orient();
      if(t<1) turnFrame=requestAnimationFrame(turn);
    }
    turnFrame=requestAnimationFrame(turn);
  }
  function syncTour(next:TourState|null){
    const previous=guided;
    guided=next;
    if(!renderer.xr.isPresenting && (!!previous!==!!next || previous?.finale!==next?.finale)){
      pitch=0;
      resize();
    }
    if(!next){
      cancelAnimationFrame(turnFrame);cancelAnimationFrame(lightFrame);
      interior.focus(null);player.focus('');
    } else {
      if(!previous){
        options.start();player.focus('');player.stop();interior.focus(null);
      }
      if(previous?.index!==next.index || previous.finale!==next.finale){
        const pos=interior.windows[next.index].position;
        aimYaw=Math.atan2(-pos.x,-pos.z);lastDirection='';
        sharpen(next.index);
        illuminate(next.index,next.finale);
        if(!next.finale) faceWindow(!previous);
      }
    }
    updateHeadset();invalidate();
  }
  mount.append(canvas);
  function orient() {
    camera.rotation.set((guided && !guided.finale?0:.08)+pitch,yaw,0,'YXZ');
    camera.updateWorldMatrix(true,false);
    look.setFromCamera(new T.Vector2(),camera);
    if(!guided && (yaw || pitch)) player.hover(look);
    else player.focus('');
    onTurn(Math.abs(yaw)>.015 || Math.abs(pitch)>.015);
    invalidate();
  }
  function resize() {
    if (renderer.xr.isPresenting || disposed) return;
    const w=Math.max(1,mount.clientWidth), h=Math.max(1,mount.clientHeight);
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.clearViewOffset();
    if(guided && !guided.finale){
      // Clip foreground furniture that would cover the sanctuary panes.
      camera.near=6.2;
      // Aim squarely at the glass from the rotunda axis. Shift the optical
      // center above the player without tilting the vertical stonework.
      const pane=interior.windows[guided.index];
      const distance=Math.hypot(pane.position.x,pane.position.z);
      const room=Math.max(h*.48,h-238);
      const scale=Math.min(w/T.MathUtils.clamp(4.45+(camera.aspect-.55)*3.3,4.45,7.48),room/3.92);
      camera.position.set(0,3.32-observer.position.y,0);
      camera.fov=T.MathUtils.radToDeg(2*Math.atan(h/(2*scale*distance)));
      camera.setViewOffset(w,h,0,Math.min(87,h*.1),w,h);
      mount.style.setProperty('--bay',scale*2.44+'px');
    } else {
      mount.style.removeProperty('--bay');
      camera.near=.06;
      camera.fov=T.MathUtils.clamp(60/Math.pow(camera.aspect/1.5,.65),48,95);
      camera.position.set(0,0,Math.min(1.12,Math.max(0,1-camera.aspect)*1.86));
    }
    camera.updateProjectionMatrix();
    player.resize(camera.aspect,false);
    orient();
  }
  resize();
  const size=new ResizeObserver(resize);
  size.observe(mount);
  const cast=new T.Raycaster();
  let drag:{x:number;y:number;yaw:number;pitch:number;id:number;moved:boolean}|null=null;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0) return;
    cancelAnimationFrame(turnFrame);
    drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId,moved:false};
    canvas.setPointerCapture(e.pointerId);
  };
  function aim(e:PointerEvent) {
    const rect=canvas.getBoundingClientRect();
    cast.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera);
  }
  canvas.onpointerleave=()=>{if(!drag) player.focus('')};
  canvas.onpointermove=e=>{
    if(!guided && !drag && e.pointerType==='mouse'){
      aim(e);player.hover(cast);
      canvas.style.cursor=player.hit(cast)?'pointer':'grab';
    }
    if (!drag || e.pointerId!==drag.id) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if (Math.hypot(dx,dy)<5 && !drag.moved) return;
    drag.moved=true;
    const scale=T.MathUtils.degToRad(camera.fov)/canvas.clientHeight;
    yaw=drag.yaw+dx*scale;
    pitch=T.MathUtils.clamp(drag.pitch+dy*scale,-1.48,1.44);
    orient();
  };
  canvas.onpointerup=e=>{
    if (!drag || drag.id!==e.pointerId) return;
    const click=!drag.moved;
    drag=null;
    if(!click || guided) return;
    aim(e);
    for(const target of ['ambo','altar'] as const) {
      if(cast.intersectObject(interior.furniture[target],true).length) {choose(target);return}
    }
    const id=player.hit(cast);
    if (id) player.play(id);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null};
  return {
    async enter(session:XRSession,labels:Record<Station|'exit',string>,exit:()=>void) {
      cancelAnimationFrame(turnFrame);
      camera.near=.06;
      camera.clearViewOffset();
      camera.position.set(0,0,0);camera.rotation.set(0,0,0);
      try {
        renderer.setAnimationLoop(draw);
        await renderer.xr.setSession(session);
        if (disposed) return;
        player.resize(1,true);
        headset=addHeadsetUI(scene,renderer,session,labels,place=>place==='exit'?exit():choose(place),options.command,player.hit,player.play);
        if(guided) updateHeadset();
      } catch(err) {
        renderer.setAnimationLoop(null);
        if(!disposed) resize();
        throw err;
      }
    },
    key(key:string) {
      switch(key) {
        case 'ArrowUp': pitch=Math.min(1.44,pitch+.12);break;
        case 'ArrowDown': pitch=Math.max(-1.48,pitch-.12);break;
        case 'ArrowLeft': yaw+=.15;break;
        case 'ArrowRight': yaw-=.15;break;
        default: return false;
      }
      orient();return true;
    },
    syncTour,
    recenter:()=>faceWindow(true),
    toggleWindow:player.toggle,
    reset() {yaw=pitch=0;orient()},
    highlight(target:Station,text:string) {
      player.focus('');player.stop();
      interior.focus(target==='ambo');
      headset?.caption(text);
    },
    dispose() {
      disposed=true;
      cancelAnimationFrame(turnFrame);cancelAnimationFrame(lightFrame);
      size.disconnect();cancelAnimationFrame(frame);
      renderer.setAnimationLoop(null);
      player.dispose();
      headset?.dispose();
      const maps=new Set<T.Texture>();
      const materials=new Set<T.Material>();
      scene.traverse(object=>{
        if (object instanceof T.Mesh || object instanceof T.Sprite) {
          object.geometry.dispose();
          materials.add(object.material);
          if (object.material.map) maps.add(object.material.map);
        }
      });
      maps.forEach(map=>map.dispose());
      materials.forEach(m=>m.dispose());
      renderer.dispose();
      mount.style.removeProperty('--bay');
      canvas.remove();
      if (!renderer.xr.isPresenting) renderer.forceContextLoss();
    },
  };
}
