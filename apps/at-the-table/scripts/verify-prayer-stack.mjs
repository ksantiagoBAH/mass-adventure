import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const b=await chromium.launch({channel:'chrome'});
try{
 for(const devotion of ["rosary","chaplet"])for(const [width,height] of [[1280,850],[390,844],[320,568]]){
 const p=await b.newPage({viewport:{width,height}});
 p.setDefaultTimeout(6500);
 await p.goto((process.env.TEST_URL||'http://127.0.0.1:5194/')+'#prayer/'+devotion);
 const f=p.frameLocator('.prayer-frame');
 await f.getByRole('button',{name:/Start (Rosary|Chaplet)/i}).click();
 await f.locator('.prayer-text').first().waitFor();
 await p.waitForTimeout(450);
 if(process.env.CAPTURE)await p.screenshot({path:'/tmp/'+devotion+width+'.jpg'});
 const rect=async sel=>f.locator(sel).first().boundingBox();
 const video=await rect('.visual-panel :is(video,img)'),words=await rect('.prayer-text'),controls=await rect('.audio-controls');
 const gap=words.y-video.y-video.height;
 console.log(devotion,width,gap);
 if(width===1280){
  const art=await f.locator('.visual-panel .sacred-media').evaluate(el=>{
   const style=getComputedStyle(el,'::before');
   return [style.backgroundImage,parseFloat(style.width)];
  });
  assert.match(art[0],/angel.*webp/);
  assert.ok(art[1]>0);
 }
 assert.ok(gap>=0&&gap<115&&words.height>24&&controls.y+controls.height<=height+1);
 await f.getByLabel("Next prayer",{exact:true}).click();
 if(devotion==="rosary")await f.locator(".prayer-text").filter({hasText:/believe/i}).waitFor();
 assert.ok((await rect(".prayer-text")).height>48);
 if(devotion==='rosary'){
  const creed=f.locator('.prayer-text');
  await creed.hover();
  await p.mouse.wheel(0,4000);

  await p.waitForTimeout(350);
  assert.ok(await creed.evaluate(el=>el.scrollHeight<=el.clientHeight||el.scrollTop>0),'Wheel scrolls the prayer');
  await creed.focus();
  await creed.press('End');
  await p.waitForTimeout(400);
  assert.ok(await creed.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight-el.clientHeight-el.scrollTop<2&&el.lastElementChild.getBoundingClientRect().bottom<=el.getBoundingClientRect().bottom+1),'Creed ending visible');
  await creed.press('Home');
  await p.waitForTimeout(400);
  assert.ok(await creed.evaluate(el=>el.scrollTop===0));
  await f.locator('#audio-progress').press('End');
  await p.waitForTimeout(350);
  assert.ok(await creed.evaluate(el=>el.scrollHeight-el.clientHeight-el.scrollTop<3),'Recording cursor follows the final words');
 }
 const bar=await rect(".audio-controls");assert.ok(bar.y+bar.height<=height+1);
 await p.close();
 }
}finally{await b.close()}
