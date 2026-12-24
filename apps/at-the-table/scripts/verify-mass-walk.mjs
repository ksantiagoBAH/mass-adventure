import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const tour=JSON.parse(readFileSync('src/spatial/tour.json','utf8'));
const scripts=tour.flatMap(p=>p.script);
const normalize=text=>text.replace(/\s+/g,' ').trim();
const base=process.env.TEST_URL||'http://127.0.0.1:5174/';
for(const [engine,width,height] of [[chromium,1366,820],[webkit,390,844],[chromium,320,568]]){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{});
 try{
  const page=await browser.newPage({viewport:{width,height}});
  page.setDefaultTimeout(4000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  await page.addInitScript(()=>{
   const start=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    this.muted=true;
    window.currentClip=this;
    return start.call(this);
   };
  });
  await page.goto(base+'#map');
  const ids=await page.locator('.atlas-index a[href^="#walk/"]').evaluateAll(links=>links.map(a=>a.hash));
  assert.equal(ids.length,28);
  assert.equal(await page.locator('.atlas-chapter').count(),4);
  await page.screenshot({path:'/private/tmp/mass-map-'+width+'.jpg'});
  await page.locator('.atlas-begin').click();
  await page.waitForURL(base+'#chapter/gather');
  for(const [i,start] of [0,6,14,26].entries()){
   await page.goto(base+'#map');
   await page.locator('.atlas-chapter').nth(i).click();
   await page.locator('.intro-frame img').evaluate(img=>img.decode());
   assert.equal(await page.locator('.mass-intro nav [aria-current]').innerText(),String(i+1));
   assert(await page.locator('.intro-stage').evaluate(el=>el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1),'intro '+width+' '+i);
   if(i===1)await page.screenshot({path:'/private/tmp/chapter-'+width+'.jpg'});
   await page.locator('.mass-intro .way-next').click();
   await page.waitForURL(base+ids[start]);
   await page.locator('.mass-walk small a').click();
   await page.locator('.mass-intro').waitFor();
  }
  await page.goto(base+'#map');
  await page.locator('.atlas-index input').fill('entrance');
  await page.locator('.atlas-index a[href="#notes/entrance"]').click();
  await page.locator('.study-panel').waitFor();
  await page.reload();
  const backToTour=page.getByRole('link',{name:'Back to guided tour',exact:true});
  await backToTour.waitFor();
  assert(await backToTour.evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
  await backToTour.click();
  await page.locator('.way-bar a[href="#notes/entrance"]').click();
  await page.locator('.study-panel').waitFor();
  await page.goBack();
  await page.locator('.full-reading').waitFor();
  await page.goForward();
  await page.locator('.study-panel').waitFor();
  await page.locator('.way-bar a[href="#walk/entrance"]').click();
  await page.getByLabel('Listen to lesson').click();
  await page.locator('.walk-copy .lit').waitFor();
  await page.waitForFunction(()=>Number(document.querySelector('.walk-player input').value)>.3);
  const clip=await page.evaluateHandle(()=>window.currentClip);
  await page.locator('#notes-toggle').click();
  await page.locator('.study-panel').waitFor();
  await page.waitForFunction(el=>el.paused,clip);
  const pausedAt=await clip.evaluate(el=>el.currentTime);
  await page.locator('.study-panel summary').first().click();
  assert.equal(await clip.evaluate(el=>el.currentTime),pausedAt);
  await backToTour.click();
  await page.locator('.full-reading').waitFor();
  await page.waitForFunction(t=>window.currentClip.currentTime>t+.1,pausedAt);
  assert(await page.evaluate(el=>el===window.currentClip&&!el.paused,clip));
  await page.getByLabel('Pause lesson audio').click();
  await page.locator('#notes-toggle').click();
  await page.locator('.study-panel').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.full-reading').waitFor();
  assert(await clip.evaluate(el=>el.paused));
  await page.reload();
  await page.waitForFunction(()=>Number(document.querySelector('.walk-player input').value)>.1);
  await page.locator('.way-next').click();
  await page.waitForURL(base+ids[1]);
  for(const hash of ids){
   await page.goto(base+hash);
   await page.waitForFunction(id=>document.querySelector('.way-bar select')?.value===id,hash.split('/')[1]);
   await page.locator('.glass-open img').evaluate(img=>img.decode());
   assert(await page.locator('.walk-player input').evaluate(el=>Number(el.max)>1),hash);
   await page.getByLabel('Listen to lesson').click();
   await page.locator('.walk-copy .lit').waitFor();
   assert(await page.evaluate(()=>window.currentClip.src.includes('/tour/part-')));
   await page.getByLabel('Pause lesson audio').click();
   const copy=page.locator('.full-reading>div');
   assert.equal(normalize(await copy.textContent()),normalize(scripts[ids.indexOf(hash)]),hash);
   if(await copy.evaluate(el=>el.scrollHeight>el.clientHeight+1))console.log('Auto-follow',width,hash);
   if(hash.includes('greeting')){
    await copy.locator('button').nth(1).click();
    await page.waitForFunction(()=>Math.abs(window.currentClip.currentTime-87.21)<.1);
    await page.getByLabel('Listen to lesson').click();
    await page.waitForFunction(()=>document.querySelector('.lit')?.textContent.trim()==='We');
    await page.getByLabel('Pause lesson audio').click();
    await page.screenshot({path:'/private/tmp/mass-walk-'+width+'.jpg'});
   }
   const fit=await page.evaluate(()=>[...document.querySelectorAll('.glass-open img,.walk-copy>div:first-child,.walk-player,.way-next')].map(el=>el.getBoundingClientRect()).every(r=>r.width>0&&r.height>0&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1));
   if(!fit) console.log(hash,await page.evaluate(()=>[...document.querySelectorAll(".glass-open img,.walk-copy>div:first-child,.walk-player,.way-next")].map(el=>el.getBoundingClientRect().toJSON())));assert(fit,hash+' '+width);
  }
  await page.locator('.way-next').click();
  await page.locator('.quiz').waitFor();
  for(const hash of [ids[5],ids[13],ids[25],ids[27]]){
   await page.goto(base+hash);
   await page.locator('.way-next').click();
   await page.getByRole('button',{name:'Return to lesson'}).click();
   await page.waitForURL(base+hash);
   await page.locator('.mass-walk .walk-player').waitFor();
  }
  await page.goto(base+'#map');
  await page.locator('.atlas-index input').fill('Communion');
  await page.locator('.atlas-index a[href="#walk/communion"]').click();
  await page.locator('.way-bar a[href="#notes/communion"]').click();
  await page.locator('.study-panel').waitFor();
  for(const hash of ids){
   const id=hash.split('/')[1];
   await page.goto(base+'#notes/'+id);
   await page.waitForFunction(id=>document.querySelector('.mass-walk .way-bar select')?.value===id,id);
   await page.locator('.study-panel').waitFor();
   await page.locator('.glass-open img').evaluate(img=>img.decode());
   await page.locator('.walk-player input').waitFor();
   if(id==='collect') {
    await page.screenshot({path:'/private/tmp/study-'+width+'.jpg'});
    await page.locator('.glass-open').click();
    await page.locator('.glass-gallery[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.study-panel details').last().locator('summary').click();
    await page.locator('.study-panel a').first().waitFor();
   }
   const fit=await page.evaluate(()=>[...document.querySelectorAll('.glass-open img,.study-panel,.walk-player,.way-next')].every(el=>{
    const r=el.getBoundingClientRect();return r.height>20&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;
   }));
   assert(fit,id+' '+width);
  }
  await page.locator('.way-bar a[href="#walk/dismissal"]').click();
  await page.locator('.full-reading').waitFor();
  for(const hash of ids){
   await page.goto(base+hash.replace('#walk/','#mass/'));
   await page.waitForFunction(id=>document.querySelector('.mass-walk .way-bar select')?.value===id,hash.split('/')[1]);
  }
  await page.goto(base+'#map');
  await page.locator('.find-trigger').click();
  await page.locator('.finder input').fill('Gloria');
  await page.keyboard.press('Enter');
  await page.waitForURL(base+'#walk/gloria');
  await page.locator('.mass-walk').waitFor();
  for(const lang of ['es','pl','tl']){
   await page.goto(base+'#map');
   await page.locator('.language-picker select').selectOption(lang);
   await page.locator('.atlas-begin').click();
   await page.locator('.mass-walk').waitFor();
   assert.equal(await page.locator('.walk-player input').count(),0);
   assert(await page.locator('.walk-copy').innerText());
  }
  assert.deepEqual(errors,[]);
  console.log(engine.name(),width,'passed');
 }finally{await browser.close()}
}
