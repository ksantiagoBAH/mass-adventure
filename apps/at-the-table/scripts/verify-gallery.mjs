import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:4201/at-the-table/';
for(const [engine,width,height] of [[chromium,1320,850],[webkit,390,844]]){
  const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{});
  try{
    const page=await browser.newPage({viewport:{width,height}});
    page.setDefaultTimeout(6500);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    const click=selector=>page.locator(selector).click();
    const shot=async name=>{
      await page.evaluate(()=>document.fonts.ready);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow');
      if(process.env.GALLERY_SHOTS)await page.screenshot({path:process.env.GALLERY_SHOTS+'-'+width+name+'.png'});
    };
    await page.goto(base+'#home');
    await click('.gallery-links a[href="#jesus"]');
    await page.getByRole('heading',{name:'Who is Jesus?'}).waitFor();
    await shot('jesus');
    for(const [id,n] of [['jesus',7],['saints',6]]){
      if(id==='saints'){
        await page.goto(base+'#lessons');
        await click('.gallery-links a[href="#saints"]');
        await page.locator('.g-saints').waitFor();
        await shot('saints');
      }
      await click('.g-watch');
      const caption=page.locator('.g-filmfoot p');
      const line=await caption.innerText();
      await page.waitForFunction(text=>document.querySelector('.g-filmfoot p')?.textContent!==text,line);
      await click('.g-filmfoot button:not([aria-label])');
      const slider=page.locator('.g-filmfoot input');
      const paused=await slider.inputValue();
      await page.waitForTimeout(250);
      assert.equal(await slider.inputValue(),paused);
      for(let i=1;i<n;i++){
        await click('[aria-label="Next scene"]');
        await page.locator('.g-filmtop span').filter({hasText:(i+1)+' / '+n}).waitFor();
        assert(await caption.innerText());
        if(i===1){await page.waitForTimeout(950);await shot(id+'film')}
      }
      await click('[aria-label="Previous scene"]');
      await slider.press('End');
      await page.getByRole('button',{name:'Replay'}).click();
      await page.locator('.g-filmtop span').filter({hasText:'1 / '+n}).waitFor();
      await click('[aria-label="Close story"]');
      if(id==='saints'){
        await click('.g-intro .g-pill');
        await click('.g-choose a[href="#saints/martin"]');
        await page.getByRole('heading',{name:'St. Martin de Porres'}).waitFor();
        await shot('profile');
      }
      assert.equal(await page.locator('.g-strip a').count(),n);
      for(let j=0;j<n;j++){
        await page.locator('.g-strip a').nth(j).click();
        await page.locator('.g-strip a').nth(j).filter({has:page.locator('img')}).waitFor();
        await page.waitForFunction(j=>document.querySelectorAll('.g-strip a')[j].hasAttribute('aria-current'),j);
        await click('.g-spread summary');
        await page.locator('.g-spread details p').last().waitFor();
        await click('.g-picture');await click('.g-enlarge button');
      }
    }
    await click('.find-trigger');await page.locator('.finder input').fill('therese');
    await page.locator('.finder input').press('Enter');
    await page.getByRole('heading',{name:'St. Thérèse of Lisieux'}).waitFor();
    assert.deepEqual(errors,[]);
    console.log('PASS',engine.name(),width,'both stories, timed captions, pause, navigation, seek, replay, 13 readings, prayer, enlargement, search');
  }finally{await browser.close()}
}
