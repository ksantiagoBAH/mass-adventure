import * as THREE from 'three';

import type {TourAction,TourState} from './tour';
type Target = 'ambo' | 'altar' | 'exit' | 'guide';
const eye = new THREE.Vector3(0, 1.5, 0);

// These surfaces stay in the chapel, independent of head movement. HTML buttons
// outside the XR layer are unavailable during an immersive-vr session.
export function addHeadsetUI(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  session: XRSession,
  labels: Record<Exclude<Target,'guide'>, string>,
  onPick: (target: Exclude<Target,'guide'>) => void,
  command:(action:TourAction)=>void,
  windowHit: (ray:THREE.Raycaster)=> string | null,
  playWindow: (id:string)=>void,
) {
  const controls=new THREE.Group();
  scene.add(controls);
  let state:TourState|null=null;
  let heading=0;
  function panel(x: number, y: number, z: number, width: number, height: number, resolution: number) {
    const canvas = document.createElement('canvas');
    canvas.width = resolution;
    canvas.height = Math.round(resolution * height / width);
    const ctx = canvas.getContext('2d')!;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.MeshBasicMaterial({
      map, transparent: true, depthWrite: false, toneMapped: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    mesh.position.set(x, y, z);
    mesh.lookAt(eye);
    mesh.updateMatrixWorld();
    controls.add(mesh);

    function draw(text: string, button?: Target) {
      mesh.visible = !!text;
      if (!text) return;
      const {width: w, height: h} = canvas;
      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();
      ctx.roundRect(4, 4, w - 8, h - 8, button ? h / 2 : h * .16);
      ctx.fillStyle = 'rgba(9,25,48,.94)';
      ctx.fill();
      ctx.strokeStyle = '#d9bc7c';
      ctx.lineWidth = button ? 4 : 3;
      ctx.stroke();
      ctx.fillStyle = '#fff6e2';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (button) {
        ctx.font = '600 ' + Math.round(h * .4) + 'px system-ui, sans-serif';
        ctx.fillText(text, w / 2, h / 2, w * .79);
      } else {
        let size = Math.floor(h * .255);
        let lines: string[];
        do {
          ctx.font = '500 ' + size + 'px system-ui, sans-serif';
          lines = [''];
          for (const word of text.split(/\s+/)) {
            const last = lines.length - 1;
            const line = (lines[last] + ' ' + word).trim();
            if (lines[last] && ctx.measureText(line).width > w * .91) lines.push(word);
            else lines[last] = line;
          }
          if (lines.length * size * 1.22 < h * .86) break;
          size -= 2;
        } while (size >= 16);
        lines.forEach((line, i) => {
          ctx.fillText(line, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.22, w * .91);
        });
      }
      map.needsUpdate = true;
    }

    return {mesh, draw, dispose() {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      material.dispose();
      map.dispose();
    }};
  }

  const buttons = {
    guide: panel(-.395,.49,-2.60,.79,.19,768),
    ambo: panel(-1.17, .49, -2.60, .68, .19, 640),
    altar: panel(.38, .49, -2.60, .68, .19, 640),
    exit: panel(1.47, .49, -2.60, .76, .19, 720),
  };
  const keys = Object.keys(buttons) as Target[];
  function renderButtons() {
    const names=state ? {
      ambo:'Previous',altar:'Next',exit:'End tour',
      guide:state.complete?'Replay':state.error?'Retry':state.playing?'Pause':'Resume',
    } : {...labels,guide:'Guided tour'};
    for (const key of keys) buttons[key].draw(names[key],key);
    buttons.altar.mesh.visible=!state || state.index<27;
    buttons.ambo.mesh.visible=!state || state.index>0;
  }
  renderButtons();
  const transcript = panel(0, .40, -1.87, 1.85, .35, 2048);
  transcript.mesh.visible = false;

  // The furniture consists of many thin, carved parts. Solid hit volumes
  // include the spaces between them and the book resting on the lectern.
  const ambo = new THREE.Box3(new THREE.Vector3(-2.20, .18, -4.26), new THREE.Vector3(-1.30, 1.62, -3.54));
  const altar = new THREE.Box3(new THREE.Vector3(-.54, .18, -5.05), new THREE.Vector3(1.84, 1.62, -3.95));
  const ray = new THREE.Raycaster();
  function hit(event: XRInputSourceEvent): Target | {id:string} | null {
    const space = renderer.xr.getReferenceSpace();
    const pose = space && event.frame.getPose(event.inputSource.targetRaySpace, space);
    if (!pose) return null;
    const matrix = new THREE.Matrix4().fromArray(pose.transform.matrix);
    ray.ray.origin.setFromMatrixPosition(matrix).add(eye);
    ray.ray.direction.set(0, 0, -1).transformDirection(matrix);
    for (const key of keys) if (buttons[key].mesh.visible && ray.intersectObject(buttons[key].mesh).length) return key;
    if (state) return null;
    if (ray.ray.intersectsBox(ambo)) return 'ambo';
    if (ray.ray.intersectsBox(altar)) return 'altar';
    const id=windowHit(ray);
    return id ? {id} : null;
  }

  // Safari's transient pointer starts at the gaze target and subsequently
  // follows the hand. Commit the initial target only on a completed pinch.
  const presses = new Map<XRInputSource, ReturnType<typeof hit>>();
  function start(event: XRInputSourceEvent) {
    const key = hit(event);
    presses.set(event.inputSource, key);
    if (typeof key==='string') buttons[key].mesh.scale.setScalar(1.06);
  }
  function select(event: XRInputSourceEvent) {
    const source = event.inputSource;
    const key = presses.has(source) ? presses.get(source) : hit(event);
    if (key==='guide') command(state?'toggle':'start');
    else if (typeof key==='string' && state) command(key==='exit'?'stop':key==='ambo'?'previous':'next');
    else if (typeof key==='string') onPick(key);
    else if (key) playWindow(key.id);
  }
  function end(event: XRInputSourceEvent) {
    const key = presses.get(event.inputSource);
    presses.delete(event.inputSource);
    if (typeof key==='string') buttons[key].mesh.scale.setScalar(1);
  }
  session.addEventListener('selectstart', start);
  session.addEventListener('select', select);
  session.addEventListener('selectend', end);

  return {
    tour(next:TourState|null,text:string) {
      state=next;renderButtons();transcript.draw(text);
      if(!state) {heading=0;controls.rotation.y=0;controls.updateMatrixWorld(true)}
    },
    // Keep the controls still during a pinch. Reposition them only after
    // the listener has turned away from them, never moving the XR camera.
    follow(yaw:number) {
      if(!state || presses.size || Math.cos(yaw-heading)>.85) return;
      heading=yaw;controls.rotation.y=yaw;controls.updateMatrixWorld(true);
    },
    caption: (text: string) => transcript.draw(text),
    dispose() {
      session.removeEventListener('selectstart', start);
      session.removeEventListener('select', select);
      session.removeEventListener('selectend', end);
      presses.clear();controls.removeFromParent();
      for (const key of keys) buttons[key].dispose();
      transcript.dispose();
    },
  };
}
