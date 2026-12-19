import * as THREE from 'three';

type Target = 'ambo' | 'altar' | 'exit';
const eye = new THREE.Vector3(0, 1.5, 0);

// These surfaces stay in the chapel, independent of head movement. HTML buttons
// outside the XR layer are unavailable during an immersive-vr session.
export function addHeadsetUI(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  session: XRSession,
  labels: Record<Target, string>,
  onPick: (target: Target) => void,
  windowHit: (ray:THREE.Raycaster)=> string | null,
  playWindow: (id:string)=>void,
) {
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
    scene.add(mesh);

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
    ambo: panel(-1.17, .49, -2.60, .68, .19, 640),
    altar: panel(.38, .49, -2.60, .68, .19, 640),
    exit: panel(1.47, .49, -2.60, .76, .19, 720),
  };
  const keys = Object.keys(buttons) as Target[];
  for (const key of keys) buttons[key].draw(labels[key], key);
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
    for (const key of keys) if (ray.intersectObject(buttons[key].mesh).length) return key;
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
    if (typeof key==='string') onPick(key);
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
    caption: (text: string) => transcript.draw(text),
    dispose() {
      session.removeEventListener('selectstart', start);
      session.removeEventListener('select', select);
      session.removeEventListener('selectend', end);
      presses.clear();
      for (const key of keys) buttons[key].dispose();
      transcript.dispose();
    },
  };
}
