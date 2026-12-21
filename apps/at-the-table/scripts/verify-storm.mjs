import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:4199/at-the-table/';
await Promise.all([chromium,webkit].map(async engine=>{
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{});
 try {
  const page=await browser.newPage({viewport:engine===chromium?{width:1280,height:840}:{width:390,height:844}});
  page.setDefaultTimeout(8500);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'#jesus/storm');
  await page.locator('.g-watch').click();
  const video=page.locator('.showing video');
  await page.waitForFunction(()=>document.querySelector('.showing video')?.currentTime>.35);
  const check=()=>video.evaluate(v=>({time:v.currentTime,duration:v.duration,muted:v.muted,paused:v.paused,loop:v.loop,width:v.videoWidth}));
  const first=await check();
  assert(first.muted&&!first.loop&&first.width>0);
  await page.getByRole('button',{name:'Pause'}).click();
  await page.waitForFunction(()=>document.querySelector('.showing video').paused);
  await page.waitForTimeout(180);
  const stopped=await check();
  await page.waitForTimeout(300);
  assert(Math.abs((await check()).time-stopped.time)<.08);
  const slider=page.locator('.g-filmfoot input');
  await slider.press('ArrowRight');
  await page.waitForFunction(t=>document.querySelector('.showing video').currentTime>t+.2,stopped.time);
  await page.getByRole('button',{name:'Play',exact:true}).click();
  const captions=new Set();
  let last=0;
  for(let i=0;i<85;i++){
   const sample=await page.evaluate(()=>({time:document.querySelector('.showing video[src*=storm]')?.currentTime,caption:document.querySelector('.g-filmfoot p')?.textContent}));
   if(sample.time===undefined)break;
   assert(sample.time>=last-.08,'clip restarted');
   last=sample.time;captions.add(sample.caption);
   await page.waitForTimeout(220);
  }
  assert(last>first.duration*.94);
  assert.equal(captions.size,4);
  await page.locator('.g-filmtop span').filter({hasText:'Last Supper'}).or(page.locator('.g-filmtop span').filter({hasText:'Bread for the journey'})).waitFor();
  await page.getByRole('button',{name:'Previous scene'}).click();
  await page.waitForFunction(()=>document.querySelector('.showing video')?.currentTime>.1);
  await page.emulateMedia({reducedMotion:'reduce'});
  await video.waitFor({state:'detached'});
  await page.getByRole('button',{name:'Close story'}).click();
  assert.deepEqual(errors,[]);
  console.log('PASS',engine.name(),first.duration,'seconds, four captions, pause, seek, no loop, scene change, reduced motion');
 }finally{await browser.close()}
}));
