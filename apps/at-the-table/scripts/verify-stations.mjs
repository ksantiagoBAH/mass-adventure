import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
for(const width of [375,1280]){
 const browser=await (width===375?webkit:chromium).launch(width===375?{}:{channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width,height:850}});
  p.setDefaultTimeout(4000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto((process.env.TEST_URL||'http://127.0.0.1:5174/')+'#session/stations');
  await p.locator('.way-art img').evaluate(img=>img.decode());
  for(let i=1;i<=14;i++){
   await p.locator('.way-next').click();
   await p.locator(".way-bar label").filter({hasText:"Station "+i+" of 14"}).waitFor();
   await p.locator(".way-painting img").evaluate(async (img,n)=>{await img.decode();if(!img.src.endsWith("/stations/"+n+".webp"))throw Error(img.src)},i);
   const player=p.locator(".way-voice audio");
   assert(await player.evaluate((a,n)=>a.paused&&a.src.endsWith("/stations/"+n+".mp3"),i));
   await player.evaluate(async a=>{a.muted=true;await a.play()});
   await p.waitForFunction(()=>document.querySelector(".way-voice audio").currentTime>0);
   const parts=p.locator('.way-parts select');
   const art=p.locator('.way-painting img');
   const size=await art.boundingBox();
   await player.evaluate(a=>{a.currentTime=22});
   await p.waitForFunction(()=>document.querySelector('.way-parts select').value==='1');
   for(const part of ['2','3','4','5','0']){
    await parts.selectOption(part);
    assert.deepEqual(await art.boundingBox(),size);
    assert(await p.evaluate(()=>[...document.querySelectorAll('.way-session img,.way-session audio,.way-actions,.way-reading,.way-next')].every(el=>{
     const r=el.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight+1 && r.right<=innerWidth+1 && r.height>0;
    })));
   }
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
   if(i===5)await p.reload();
  }
  await p.locator('.way-next').click();
  await p.locator('.way button[aria-pressed]').click();
  await p.reload();
  await p.locator('.way button[aria-pressed=true]').waitFor();
  await p.locator('.way-next').click();
  await p.locator('.vigil h1').waitFor();
  assert.deepEqual(errors,[]);
  console.log(width,'passed');
 }finally{await browser.close()}
}
