import * as T from 'three';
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
        player.hover(look);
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
  mount.append(canvas);
  function orient() {
    camera.rotation.set(.08+pitch,yaw,0,'YXZ');
    camera.updateWorldMatrix(true,false);
    look.setFromCamera(new T.Vector2(),camera);
    if(yaw || pitch) player.hover(look);
    else player.focus('');
    onTurn(Math.abs(yaw)>.015 || Math.abs(pitch)>.015);
    invalidate();
  }
  function resize() {
    if (renderer.xr.isPresenting || disposed) return;
    const w=Math.max(1,mount.clientWidth), h=Math.max(1,mount.clientHeight);
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.fov=T.MathUtils.clamp(60/Math.pow(camera.aspect/1.5,.65),48,95);
    camera.position.z=Math.min(1.12,Math.max(0,1-camera.aspect)*1.86);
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
    drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId,moved:false};
    canvas.setPointerCapture(e.pointerId);
  };
  function aim(e:PointerEvent) {
    const rect=canvas.getBoundingClientRect();
    cast.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera);
  }
  canvas.onpointerleave=()=>{if(!drag) player.focus('')};
  canvas.onpointermove=e=>{
    if(!drag && e.pointerType==='mouse'){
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
    if(!click) return;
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
      camera.position.set(0,0,0);camera.rotation.set(0,0,0);
      try {
        renderer.setAnimationLoop(draw);
        await renderer.xr.setSession(session);
        if (disposed) return;
        player.resize(1,true);
        headset=addHeadsetUI(scene,renderer,session,labels,place=>place==='exit'?exit():choose(place),player.hit,player.play);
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
    toggleWindow:player.toggle,
    reset() {yaw=pitch=0;orient()},
    highlight(target:Station,text:string) {
      player.focus('');player.stop();
      interior.focus(target==='ambo');
      headset?.caption(text);
    },
    dispose() {
      disposed=true;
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
      canvas.remove();
      if (!renderer.xr.isPresenting) renderer.forceContextLoss();
    },
  };
}
