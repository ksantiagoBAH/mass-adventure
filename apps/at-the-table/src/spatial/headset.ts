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
  panes: THREE.Mesh<THREE.ShapeGeometry,THREE.MeshBasicMaterial>[],
) {
  const controls=new THREE.Group();
  scene.add(controls);
  let state:TourState|null=null;
  let heading=0, anchorPending=false;
  // A stationary triptych at reading distance. Share the chapel's geometry
  // and textures, including replacements that finish loading after a cue.
  const glass=new THREE.Group();
  // Render the guided view after chapel furniture so nearby pews cannot
  // hide artwork or pinch controls when the visitor turns around.
  const shade=new THREE.Mesh(new THREE.SphereGeometry(3.5,24,16),
    new THREE.MeshBasicMaterial({color:0x03091b,side:THREE.BackSide,transparent:true,
      opacity:.62,depthTest:false,depthWrite:false}));
  shade.position.copy(eye);
  shade.renderOrder=100;
  glass.add(shade);
  glass.visible=false;
  controls.add(glass);
  const shape=panes[0].geometry;
  shape.computeBoundingBox();
  const bounds=shape.boundingBox!;
  const height=bounds.max.y-bounds.min.y;
  const frames=[-1,0,1].map(side=>{
    const arch=new THREE.Group();
    const scale=side ? .49 : .68;
    arch.position.set(side*1.24,1.64-height*scale/2,side ? -2.39 : -2.28);
    arch.rotation.y=-side*.44;
    arch.scale.setScalar(scale);
    glass.add(arch);
    function layer(color:number,expand:number,z:number){
      const material=new THREE.MeshBasicMaterial({color,toneMapped:false,transparent:true,depthTest:false,depthWrite:false});
      const mesh=new THREE.Mesh(shape,material);
      mesh.renderOrder=101+arch.children.length;
      mesh.scale.set(1+expand,1+expand*.72,1);
      mesh.position.set(0,-expand*.36*height,z);
      arch.add(mesh);
      return material;
    }
    const outer=layer(0x091325,.103,-.035);
    const rim=layer(side ? 0x91734a : 0xf2cb78,.077,-.023);
    const inner=layer(0x12182c,.048,-.012);
    const art=layer(0xffffff,0,0);
    art.color.setScalar(side ? .14 : 1.18);
    return {side,art,dispose(){for(const m of [outer,rim,inner,art]) m.dispose()}};
  });
  function panel(x: number, y: number, z: number, width: number, height: number, resolution: number) {
    const canvas = document.createElement('canvas');
    canvas.width = resolution;
    canvas.height = Math.round(resolution * height / width);
    const ctx = canvas.getContext('2d')!;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.MeshBasicMaterial({
      map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    mesh.renderOrder=110;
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
      if(next && next.index!==state?.index) anchorPending=true;
      state=next;renderButtons();transcript.draw(text);
      glass.visible=!!state && !state.finale;
      if(!state) {
        heading=0;anchorPending=false;
        controls.position.set(0,0,0);controls.rotation.y=0;controls.updateMatrixWorld(true);
      }
    },
    // Place the glass once per cue. Keep it fixed in space during natural
    // head movements and avoid shifting pinch targets under the user's hand.
    follow(origin:THREE.Vector3,direction:THREE.Vector3) {
      if(!state) return;
      if(glass.visible) for(const {side,art} of frames){
        const source=panes[(state.index+side+panes.length)%panes.length];
        art.map=source.material.map;
      }
      if(presses.size || Math.hypot(direction.x,direction.z)<.1) return;
      const yaw=Math.atan2(-direction.x,-direction.z);
      if(!anchorPending && Math.cos(yaw-heading)>.85) return;
      anchorPending=false;
      heading=yaw;
      controls.position.copy(origin).sub(eye);
      controls.rotation.y=yaw;
      controls.updateMatrixWorld(true);
    },
    caption: (text: string) => transcript.draw(text),
    dispose() {
      session.removeEventListener('selectstart', start);
      session.removeEventListener('select', select);
      session.removeEventListener('selectend', end);
      presses.clear();controls.removeFromParent();
      for (const key of keys) buttons[key].dispose();
      shade.geometry.dispose();shade.material.dispose();
      for(const frame of frames) frame.dispose();
      transcript.dispose();
    },
  };
}
