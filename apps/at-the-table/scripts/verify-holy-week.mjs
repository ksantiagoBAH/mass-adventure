import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
for(const engine of [chromium,webkit]){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{});
 try{
  for(const [width,height] of [[390,844],[658,970],[1366,768],[320,568]]){
   const p=await browser.newPage({viewport:{width,height}});
   p.setDefaultTimeout(5000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.TEST_URL||'http://127.0.0.1:5174/')+'#session/holy-week');
   await p.locator('.week-days a').first().waitFor();
   assert.equal(await p.locator('.week-days a').count(),8);
   for(let n=1;n<=8;n++){
    await p.locator('.way-next').click();
    await p.locator('.scene-'+n).waitFor();
    await p.locator('.way-painting img').evaluate(img=>img.decode());
    await p.getByLabel('Next passage').click();
    await p.getByLabel('Previous passage').click();
    await p.locator('audio').evaluate(async a=>{a.muted=true;await a.play();a.currentTime=24});
    await p.locator('.way-parts span').filter({hasText:'2/2'}).waitFor();
    assert(await p.evaluate(()=>[...document.querySelectorAll('.way-session :is(img,audio,.way-reading,.way-next)')].every(el=>{
     const r=el.getBoundingClientRect();return r.height>0&&r.top>=0&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1;
    })));
   }
   await p.locator('.way-next').click();
   await p.getByText('Mark lesson complete',{exact:true}).click();
   await p.reload();
   await p.locator('.holy-week button[aria-pressed=true]').waitFor();
   await p.locator('.way-next').click();
   await p.locator('.course-guide h1').filter({hasText:'Reconciliation'}).waitFor();
   assert.deepEqual(errors,[]);
   await p.close();
   console.log(engine.name(),width,'passed');
  }
 }finally{await browser.close()}
}
