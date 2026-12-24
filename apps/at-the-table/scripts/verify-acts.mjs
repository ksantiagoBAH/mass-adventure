import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:4199/at-the-table/';
for (const mobile of [false,true]){
 const browser=await (mobile?webkit:chromium).launch(mobile?{}:{channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:mobile?{width:375,height:812}:{width:1320,height:880},hasTouch:mobile});
  p.setDefaultTimeout(4500);
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  await p.goto(base+'#advent');
  for(const [i,n] of ['Hope','Peace','Joy','Love'].entries()){
   await p.locator('.ad-gifts button').nth(i).click();
   assert.equal(await p.locator('.ad-copy h2').innerText(),n);
   assert.equal(await p.locator('.ad-fire').count(),i+1);
  }
  await p.locator('.advent [href="#acts"]').click();
  const next=()=>p.locator('.acts-controls button').last().click();
  for(const [i,s] of ['Adoration','Contrition','Thanksgiving','Supplication'].entries()){
    await p.locator('.acts-tabs button').nth(i).click();
    await p.locator('.acts-spread img').evaluate(img=>img.decode());
    assert((await p.locator('.acts-page small').innerText()).toLowerCase().includes(s.toLowerCase()));
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
    if(!i){await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'/private/tmp/acts'+mobile+'.jpg',fullPage:mobile})}
    await p.locator('.acts-links a').last().click();
    await p.waitForURL('**/#walk/*');
    await p.locator('.acts').waitFor({state:'detached'});await p.goto(base+'#acts');
  }
  await p.locator('.acts-controls button').first().click();
  for(let i=0;i<4;i++){console.log(await p.locator('.acts h1').innerText(),i);await p.locator('.acts-page h3').waitFor();await next()}
  await p.getByRole('heading',{name:'A moment of silence'}).waitFor();
  await next();
  await p.locator('.acts-controls button').first().click();
  await p.locator('.acts-more summary').last().click();
  await p.locator('.acts-more a[href="#prayer/rosary"]').click();
  await p.locator('.prayer-frame').waitFor();
  await p.locator('.acts-quick').click();
  await p.locator('.acts-bar a[href="#lessons"]').click();
  await p.locator('.acts-link').click();
  await p.goto(base+'#home');
  await p.locator('.find-trigger').click();
  await p.locator('.finder input').fill('ACTS');
  await p.locator('.finder input').press('Enter');
  await p.locator('.acts').waitFor();
  assert.deepEqual(errors,[]);
  console.log('PASS ACTS',mobile?'phone':'desktop');
 }finally{await browser.close()}
}
