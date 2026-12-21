import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:4199/at-the-table/';
await Promise.all([chromium,webkit].map(async engine=>{
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{});
 try{
  const p=await browser.newPage({viewport:engine===chromium?{width:1366,height:820}:{width:390,height:844}});
  for(const [scene,next] of [['nativity','At the Jordan'],['jordan','In the storm']]){
  await p.goto(base+'#jesus/'+scene);
  await p.locator('.g-watch').click();
  const data=await p.locator('.showing video').evaluate(async video=>{
   const times=[],seen=new Set();
   let seeks=0, first;
   video.addEventListener('seeking',()=>seeks++);
   await new Promise((resolve,reject)=>{
     const timeout=setTimeout(()=>reject(Error('Video stalled')),18000);
     function frame(now,meta){
       if(!times.length)first=now;
       times.push(meta.mediaTime);
       seen.add(document.querySelector('.g-filmfoot p').textContent);
       if(meta.mediaTime>video.duration-.45){clearTimeout(timeout);resolve()}
       else video.requestVideoFrameCallback(frame);
     }
     video.requestVideoFrameCallback(frame);
     video.addEventListener('ended',()=>{clearTimeout(timeout);resolve()},{once:true});
   });
   const elapsed=(performance.now()-first)/1000;
   return {frames:times.length,fps:((times.length-1)/elapsed).toFixed(1),rate:video.playbackRate,seeks,captions:[...seen],duration:video.duration};
  });
  console.log(engine.name(),data);
  assert.equal(data.rate,1);
  assert(data.seeks<=1);
  assert.equal(data.captions.length,3);
  assert(Number(data.fps)>45);
  await p.locator('.g-filmtop span').filter({hasText:next}).waitFor({timeout:3000});
  await p.getByRole('button',{name:'Close story'}).click();
  }
 }finally{await browser.close()}
}));
