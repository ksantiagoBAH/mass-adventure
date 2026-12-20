import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import { chromium } from 'playwright';

const base = (process.env.TEST_URL || 'http://127.0.0.1:4197/at-the-table/').replace(/\/+$/, '') + '/';
const browser = await chromium.launch({ channel: 'chrome' });
try {
  let canRender = false;
  for (const immersive of [false, true]) {
    const page = await browser.newPage({ locale: 'en-US', reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(supported => {
      window.xrCalls = [];
      Object.defineProperty(navigator, 'xr', { configurable: true, value: supported ? {
        isSessionSupported: async mode => mode === 'immersive-vr',
        requestSession(mode) {
          window.xrCalls.push(mode);
          return Promise.reject(new DOMException('Headset access denied', 'NotAllowedError'));
        },
      } : undefined });
    }, immersive);
    await page.goto(base + '#home');
    const entry = page.locator('.spatial-entry');
    const chapel = page.locator('.spatial-chapel');
    await entry.waitFor();
    const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
    canRender = webgl;
    if (immersive) {
      await entry.focus();
      // Snapshot before the click stack unwinds, so an awaited request cannot pass.
      const immediate = await entry.evaluate(button => {
        button.click();
        return window.xrCalls.slice();
      });
      assert.deepEqual(immediate, ['immersive-vr']);
    } else {
      await entry.click();
    }
    await chapel.waitFor();
    if (webgl) await chapel.locator('canvas').first().waitFor();
    else console.log('WebGL2 unavailable. Checking the accessible chapel controls only.');
    for (const name of ['Ambo', 'Altar']) {
      await chapel.getByRole('button', { name, exact: true }).click();
      await chapel.locator('.spatial-transcript').getByRole('heading', { name, exact: true }).waitFor();
    }
    await page.keyboard.press('Escape');
    await chapel.waitFor({ state: 'hidden' });
    await page.locator('.spatial-entry:focus').waitFor();
    assert.deepEqual(await page.evaluate(() => window.xrCalls), immersive ? ['immersive-vr'] : []);
    assert.deepEqual(errors, []);
    await page.close();
    console.log('PASS', immersive ? 'Rejected XR request falls back to preview' : 'Chapel preview', 'and focus return');
  }
  if (canRender) await verifyHeadset(browser, base);
} finally {
  await browser.close();
}

// A minimal stereo session checks the actual Three.js render path, the
// head-relative pinch rays, and both ways of returning to the web page.
async function verifyHeadset(browser, base) {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    window.xrTest = {frames: 0, ends: 0};
    const startAudio=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      if(this.src.includes('/tour/')) window.xrTest.audio=this;
      return startAudio.call(this);
    };
    WebGL2RenderingContext.prototype.makeXRCompatible = async () => {};
    delete window.XRWebGLBinding;
    window.XRWebGLLayer = class {
      framebufferWidth = 1024;
      framebufferHeight = 512;
      framebuffer = null;
      getViewport(view) {
        return {x: view.eye === 'left' ? 0 : 512, y: 0, width: 512, height: 512};
      }
    };
    const views = ['left', 'right'].map((eye, i) => ({
      eye, transform: {matrix: new DOMMatrix().translate(i ? .032 : -.032, 0, 0).toFloat32Array()},
      projectionMatrix: Float32Array.from([1,0,0,0, 0,1,0,0, 0,0,-1.002,-1, 0,0,-.12,0]),
    }));
    class Session extends EventTarget {
      renderState = {};
      inputSources = [];
      enabledFeatures = [];
      environmentBlendMode = 'opaque';
      async requestReferenceSpace(space) { window.xrTest.space = space; return {}; }
      updateRenderState(state) { Object.assign(this.renderState, state); }
      requestAnimationFrame(fn) {
        return requestAnimationFrame(t => {
          window.xrTest.frames++;
          for(const [i,view] of views.entries()){
            const head=new DOMMatrix(window.xrTest.head || undefined);
            view.transform.matrix=head.translate(i ? .032 : -.032,0,0).toFloat32Array();
          }
          fn(t, {getViewerPose: () => ({views,transform:{matrix:window.xrTest.head || new DOMMatrix().toFloat32Array()}})});
          if(window.xrTest.capture){
            const canvas=document.querySelector('.chapel-surface canvas');
            window.xrTest.capture(canvas.toDataURL());
            window.xrTest.capture=null;
          }
        });
      }
      cancelAnimationFrame(id) { cancelAnimationFrame(id); }
      async end() { window.xrTest.ends++; this.dispatchEvent(new Event('end')); }
    }
    Object.defineProperty(navigator, 'xr', {configurable: true, value: {
      isSessionSupported: async () => true,
      requestSession: async () => (window.testSession = new Session()),
    }});
    window.pinch = ([x,y,z]) => {
      const transform = new DOMMatrix();
      transform.m31 = -x; transform.m32 = 1.5 - y; transform.m33 = -z;
      const matrix = transform.toFloat32Array();
      const inputSource = {targetRaySpace: {}, targetRayMode: 'transient-pointer'};
      for (const type of ['selectstart','select','selectend']) {
        window.testSession.dispatchEvent(Object.assign(new Event(type), {
          inputSource, frame: {getPose: () => ({transform: {matrix}})},
        }));
      }
    };
  });
  await page.goto(base + '#home');
  const entry = page.locator('.spatial-entry');
  await entry.click();
  await page.waitForFunction(() => window.xrTest.frames >= 2);
  assert.equal(await page.evaluate(() => window.xrTest.space), 'local');
  for (const [name,point] of [
    ['Ambo',[-1.75,1.03,-3.9]], ['Altar',[.65,.78,-4.5]],
    ['Ambo',[-1.17,.49,-2.6]], ['Altar',[.38,.49,-2.6]],
  ]) {
    await page.evaluate(p => window.pinch(p), point);
    await page.locator('.spatial-transcript').getByRole('heading', {name,exact:true}).waitFor();
  }
  // Use the in-world controls, including a pinch after turning to the side.
  const pinch=point=>page.evaluate(p=>window.pinch(p),point);
  const control=[-.395,.49,-2.60];
  await pinch(control);
  const tour=page.locator('.tour-console');
  await tour.getByText('Pause',{exact:true}).waitFor();
  await pinch(control);
  await tour.getByText('Resume',{exact:true}).waitFor();
  async function stereo(name){
    await page.waitForLoadState('networkidle');
    const data=await page.evaluate(()=>new Promise(resolve=>{window.xrTest.capture=resolve}));
    if(process.env.XR_CAPTURE) writeFileSync(process.env.XR_CAPTURE+'-'+name+'.png',Buffer.from(data.split(',')[1],'base64'));
    return data;
  }
  const first=await stereo('entrance');
  await pinch([.38,.49,-2.60]);
  await tour.getByText(/02 \/ 28/).waitFor();
  const second=await stereo('cross');
  assert.notEqual(first,second);
  await pinch([-1.17,.49,-2.60]);
  await tour.getByText(/01 \/ 28/).waitFor();
  const turned=await page.evaluate(()=>{
    window.xrTest.head=new DOMMatrix().rotate(0,90,0).toFloat32Array();
    return window.xrTest.frames;
  });
  await page.waitForFunction(n=>window.xrTest.frames>n+2,turned);
  await stereo('turned');
  await pinch([-2.60,.49,.395]);
  await tour.getByText('Pause',{exact:true}).waitFor();
  await page.waitForFunction(()=>window.xrTest.audio?.readyState>=2);
  await page.evaluate(()=>{window.xrTest.audio.currentTime=window.xrTest.audio.duration-1.5});
  await tour.getByText(/06 \/ 28/).waitFor();
  await stereo('automatic');
  await pinch([-2.60,.49,-1.47]);
  await tour.waitFor({state:'hidden'});
  console.log('PASS Guided tour pinch controls and head turn');
  // Looking without pinching must never start a lesson.
  await page.evaluate(() => {
    window.windowPlays = [];
    window.xrTest.head = new DOMMatrix().rotate(12,0,0).toFloat32Array();
    const original = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      window.windowPlays.push(this.src.split('/').pop());
      return original.call(this);
    };
  });
  await page.locator('.window-action').filter({hasText:'19 · Invocation'}).waitFor({state:'attached',timeout:5000});
  assert.deepEqual(await page.evaluate(() => window.windowPlays), []);
  await page.evaluate(() => { window.xrTest.head = null; });
  const path = Array.from({length:28},(_,i)=>{
    const a=(i-18)*Math.PI/14;
    return [10.67*Math.sin(a),3,-10.67*Math.cos(a)];
  });
  for (const [i, point] of path.entries()) {
    const title = String(i+1).padStart(2,'0')+' · '+(i===13?'Universal Prayer':'');
    await page.evaluate(p => window.pinch(p), point);
    await page.locator('.window-action').filter({hasText:title}).waitFor({state:'attached',timeout:5000});
  }
  assert.deepEqual(await page.evaluate(() => window.windowPlays.map(file=>file.split(/-\d+-/)[0])),
    ['entrance','cross','greeting','penitential','gloria','collect',
      'first','psalm','second','acclamation','gospel','homily','creed','intercessions',
      'gifts','offerings','eucharistic','sanctus','consecration','memorial','amen',
      'our-father','peace','lamb','communion','thanksgiving','blessing','dismissal']);
  // The number medallion above each arch must select the same window.
  for (const [i,[x,,z]] of path.entries()) {
    await page.evaluate(p => window.pinch(p), [x,4.91,z]);
    await page.locator('.window-action').filter({hasText:String(i+1).padStart(2,'0')+' · '}).waitFor({state:'attached',timeout:5000});
  }
  await page.evaluate(() => window.pinch([1.47,.49,-2.6]));
  await page.locator('.spatial-entry:focus').waitFor();
  const {ends,frames} = await page.evaluate(() => window.xrTest);
  assert.equal(ends, 1);
  await entry.click();
  await page.waitForFunction(previous => window.xrTest.frames > previous + 1, frames);
  await page.evaluate(() => window.testSession.end());
  await page.locator('.spatial-entry:focus').waitFor();
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS Simulated stereo session, object and label selection, Exit and system end');
}
