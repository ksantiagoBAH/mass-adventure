import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
for(const engine of [chromium,webkit]){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{});
 try {
  const page=await browser.newPage();
  page.setDefaultTimeout(5000);
  for(const devotion of ['chaplet','rosary']){
   await page.goto((process.env.TEST_URL||'http://127.0.0.1:5174/')+'#prayer/'+devotion);
   const frame=page.frameLocator('.prayer-frame');
   await frame.getByRole('button',{name:/Start (Chaplet|Rosary)/}).click();
   await frame.locator('.reader').waitFor();
   for(const width of [658,320,390,850,960,1440]){
    await page.setViewportSize({width,height:970});
    const sizes=await frame.locator('.visual-panel').evaluate(async panel=>{
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     const media=panel.querySelector('video,img').getBoundingClientRect();
     const beads=panel.querySelector('.bead-panel').getBoundingClientRect();
     const reader=document.querySelector('.reader').getBoundingClientRect();
     return [innerWidth,media.width,media.height,reader.height,beads.top-media.bottom,innerHeight-reader.bottom];
    });
    console.log(engine.name(),devotion,width,sizes.map(Math.round));
    const [viewport,w,h,reader,gap,bottom]=sizes;
    assert(h>60 && w>0 && viewport===width);
    assert(reader>70 && gap>=0 && bottom>=-1);
   }
   await page.setViewportSize({width:390,height:844});
   await frame.locator('.reader').evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
   const media=frame.locator('.visual-panel :is(img,video)').first();
   const height=await media.evaluate(el=>el.clientHeight);
   await frame.getByRole('button',{name:'Next prayer',exact:true}).click();
   assert.equal(await media.evaluate(el=>el.clientHeight),height);
   if(devotion==='rosary'){
    await frame.getByLabel('Next text page').click();
    assert(await frame.locator('.prayer-text').evaluate(el=>el.scrollLeft>0));
    await frame.getByLabel('Previous text page').click();
    await frame.locator('audio').evaluate(a=>{a.muted=true});
    await frame.getByLabel('Play narration').click();
    await frame.locator('audio').evaluate(a=>{a.currentTime=a.duration-3});
    await frame.locator('.page-turn span').filter({hasText:/2 \/ 2/}).waitFor();
   }
   await frame.getByText('Save & exit').click();
   await page.locator('.prayer-frame.in-prayer').waitFor({state:'detached'});
  }
 }finally{await browser.close()}
}
