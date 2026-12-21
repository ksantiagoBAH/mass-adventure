import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:4199/at-the-table/';
for(const mobile of [false,true]){
 const browser=await (mobile?webkit:chromium).launch(mobile?{}:{channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1370,height:920},hasTouch:mobile});
  page.setDefaultTimeout(4500);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  await page.goto(base+'#lessons');
  await page.locator('a.sc-card').click();
  const strip=page.locator('.sc-strip a');
  await strip.first().waitFor();
  assert.equal(await strip.count(),7);
  for(let i=0;i<7;i++){
   if(mobile)await strip.nth(i).tap();else await strip.nth(i).click();
   await page.getByRole('heading',{name:await strip.nth(i).getAttribute('aria-label'),exact:true}).waitFor();
   await page.locator('.sc-spread img').evaluate(img=>img.decode());
   assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
   if(mobile)assert(await page.evaluate(()=>document.querySelector('.sc-spread img').getBoundingClientRect().top>=document.querySelector('.sc-strip').getBoundingClientRect().bottom-1));
   if(!i)await page.screenshot({path:'/private/tmp/sac'+mobile+'.jpg'});
   await page.locator('.sc-copy summary').click();
   await page.locator('.sc-copy details p').waitFor();
   if(i===4)await page.screenshot({path:'/private/tmp/sacdetail'+mobile+'.jpg'});
  }
  await page.locator('.sc-nav button').click();
  for(const answer of [0,2,1]){
   const choices=page.locator('.sc-review button');
   await choices.nth((answer+1)%3).click();
   assert.match(await page.locator('.sc-review [role=status]').innerText(),/Try again/);
   await choices.nth(answer).click();
   await page.locator('.sc-next').click();
  }
  await page.locator('.find-trigger').click();
  await page.locator('.finder input').fill('confession');
  await page.locator('.finder input').press('Enter');
  await page.getByRole('heading',{name:'Reconciliation',exact:true}).waitFor();
  await page.reload();
  await page.getByRole('heading',{name:'Reconciliation',exact:true}).waitFor();
  await page.locator('.sc-nav a').first().click();
  await page.getByRole('heading',{name:'Eucharist',exact:true}).waitFor();
  await page.locator('.sc-nav a').last().click();
  await page.getByRole('heading',{name:'Reconciliation',exact:true}).waitFor();
  await page.locator('.sc-links a').last().click();
  await page.locator('.acts').waitFor();
  assert.deepEqual(errors,[]);
  console.log('PASS',mobile?'WebKit mobile':'Chrome desktop');
 }finally{await browser.close()}
}
