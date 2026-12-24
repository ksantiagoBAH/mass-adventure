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
    if(name==='Reconciliation'&&step===1){
     await lesson.getByText('Confession mode',{exact:true}).click();
     await lesson.locator('dialog[open]').waitFor();
     await lesson.getByLabel('Increase text size').click();
     await lesson.getByLabel('Increase text size').click();
     await lesson.getByText('Next question →').click();
     const prompt=await lesson.locator('.examine p').innerText();
     await lesson.getByRole('button',{name:'Act of Contrition'}).click();
     assert.ok(await lesson.locator('h1').evaluate(el=>el===document.activeElement));
     assert.match(await lesson.locator('.contrition').innerText(),/amend my life. Amen/);
     await lesson.getByText('← Return to step 1').click();
     assert.equal(await lesson.locator('.examine p').innerText(),prompt);
     await page.keyboard.press('Escape');
     await lesson.locator('dialog').waitFor({state:'hidden'});
     assert.equal(await lesson.locator('.examine p').innerText(),prompt);
     await lesson.getByText('Confession mode',{exact:true}).click();
     for(let n=1;n<=7;n++){
      assert.equal(await lesson.locator('progress').getAttribute('value'),String(n));
      for(const summary of await lesson.locator('summary').all())await summary.click();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      assert.ok(await lesson.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth));
      if(n<7)await lesson.getByText(n===1?'Begin Confession →':'Next →',{exact:true}).click();
     }
     await lesson.locator('.peace-window').evaluate(img=>img.decode());
     await lesson.getByText('Finish →').click();
     await lesson.getByText('Vigil rehearsal →').click();
     continue;
    }
    const options=lesson.locator('fieldset button');
    await options.first().waitFor();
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
  await page.goto((process.env.TEST_URL||'http://127.0.0.1:5174/')+'#sacraments/reconciliation');
  await page.getByText('Confession guide & Act of Contrition →').click();
  await lesson.locator('progress').waitFor();
  await page.reload();
  await lesson.locator('progress').waitFor();
  console.log(width,'passed');
  await page.close();
 }
}finally{await browser.close()}
