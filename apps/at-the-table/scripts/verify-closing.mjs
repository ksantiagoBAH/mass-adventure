import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const browser=await chromium.launch({channel:'chrome'});
try{
 for(const width of [375,1280]){
  const page=await browser.newPage({viewport:{width,height:800}});
  page.setDefaultTimeout(3500);
  page.on('pageerror',console.error);
  await page.goto((process.env.TEST_URL||'http://127.0.0.1:5174/')+'#session/practice');
  const lesson=page.locator('.closing');
  for(const name of ['Reconciliation','Mystagogy']){
   await lesson.locator('h1').filter({hasText:name}).waitFor();
   for(let step=0;step<3;step++){
    const options=lesson.locator('fieldset button');
    assert.ok(await options.count()>=2);
    for(const choice of await options.all()){
     await choice.click();
     assert.equal(await choice.getAttribute('aria-pressed'),'true');
     assert.ok(await lesson.locator('.way-response').innerText());
    }
    await lesson.locator('img').evaluate(img=>img.decode());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(step===1){
     await lesson.getByText('← Back').click();
     await lesson.locator('.advance').click();
     assert.equal(await options.last().getAttribute('aria-pressed'),'true');
    }
    if(step<2)await lesson.locator('.advance').click();
   }
   await lesson.getByText('Mark lesson complete').click();
   await lesson.getByText('✓ Lesson complete').waitFor();
   await lesson.locator('.way-next').click();
  }
  await page.waitForURL('**/#home');
  await page.reload();
  const {done}=await page.evaluate(()=>JSON.parse(localStorage.getItem('at-the-table-journey')));
  assert.deepEqual(done,['session/practice','session/mystagogy']);
  console.log(width,'passed');
  await page.close();
 }
}finally{await browser.close()}
