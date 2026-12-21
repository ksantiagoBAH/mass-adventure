import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:4199/at-the-table/';
for(const mobile of [false,true]){
 const browser=await (mobile?webkit:chromium).launch(mobile?{}:{channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1320,height:900},hasTouch:mobile});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(4000);
  await page.goto(base+'#home');
  await page.locator('.course a[href="#advent"]').click();
  await page.locator('.ad-wreath img').evaluate(img=>img.decode());
  await page.evaluate(()=>document.fonts.ready);
  for(let i=0;i<4;i++){
   const button=page.locator('.ad-wreath button').nth(i);
   if(mobile)await button.tap();else await button.click();
   assert.equal(await page.locator('.ad-fire').count(),i+1);
   assert.equal(await page.locator('.ad-copy h2').innerText(),['Hope','Peace','Joy','Love'][i]);
   assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
   if(i===2)await page.screenshot({path:'/private/tmp/ad'+mobile+'.jpg',fullPage:mobile});
   await page.locator('.ad-copy summary').click();
   assert(await page.locator('.ad-copy details p').isVisible());
  }
  await page.locator('.ad-notes button').first().click();
  assert.match(await page.locator('.ad-notes [role=status]').innerText(),/birth/);
  await page.locator('.ad-notes button').nth(1).click();
  assert.match(await page.locator('.ad-notes [role=status]').innerText(),/Yes/);
  await page.locator('.ad-steps a').click();
  await page.waitForURL('**/#jesus/nativity');
  await page.goto(base+'#year/advent');
  await page.locator('.ad-open').click();
  await page.locator('.ad-steps button').last().click();
  assert.equal(await page.locator('.ad-fire').count(),2);
  await page.locator('.ad-top a').click();
  await page.locator('.ad-open').waitFor();
  await page.locator('.find-trigger').click();
  await page.locator('.finder input').fill('Advent');
  await page.locator('.finder input').press('Enter');
  await page.locator('.advent').waitFor();
  assert.deepEqual(errors,[]);
  console.log('PASS',mobile?'phone':'desktop');
 }finally{await browser.close()}
}
