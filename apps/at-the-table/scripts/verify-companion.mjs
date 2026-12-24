import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import AxeBuilder from '@axe-core/playwright';
const base=process.env.TEST_URL||'http://127.0.0.1:5194/';
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const width of [320,375,1280]){
  const context=await browser.newContext({viewport:{width,height:850}});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5000);
  const go=async hash=>{
   await page.goto(base+'#'+hash,{waitUntil:'domcontentloaded'});
   await page.waitForTimeout(180);
  };
  const click=async text=>page.getByText(text,{exact:true}).first().click();
  async function inspect(label){
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   if(overflow>1)errors.push(label+' overflow '+overflow);
   if(process.env.CAPTURE)await page.screenshot({path:'/tmp/att-'+width+'-'+label+'.png'});
  }
  if(width===320)await context.addInitScript(()=>{
   if(!localStorage.getItem('table:size'))localStorage.setItem('table:size','2');
   localStorage.setItem('ocia-reading-theme','dark');
  });
  await go('lessons');
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:20000});
  await go('home');
  await page.locator('.season-note').waitFor();
  await inspect('home');
  await go('lessons');
  const routes=await page.locator('.course li>a').evaluateAll(list=>list.map(a=>a.hash.slice(1)));
  assert.equal(routes.length,16);
  await inspect('lessons');
  await page.locator('.milestones button').first().click();
  await page.locator('.stage-note').waitFor();
  for(const [i,hash] of routes.entries()){
   await go(hash);
   await page.locator('.lesson-end').waitFor();
   await inspect('lesson'+i);
  }
  await go('advent');
  await page.locator('.ad-gifts button').nth(2).click();
  await go('home');
  await page.locator('.saved-ribbon').click();
  await page.locator('.ad-gifts button[aria-pressed=true]').nth(0).waitFor();
  assert.equal(await page.locator('.ad-gifts button').nth(2).getAttribute('aria-pressed'),'true');
  await go('prayer/prayers');
  await click('Our Father →');await click('☆ Favorite');
  await click('Focus');assert.equal(await page.locator('header').first().isVisible(),false);
  await page.keyboard.press('Escape');
  await click('Aa · Reading');
  await page.locator('.tools-panel select').selectOption('1');
  await click('Reduce motion');await click('Stronger contrast');await click('Done');
  await page.reload();
  await click('Favorites');await click('★ Our Father →');
  assert.equal(await page.locator('html').getAttribute('data-size'),'1');
  await inspect('prayers');
  await click('Recent');await click('★ Our Father →');
  if(width===375){
   const result=await new AxeBuilder({page}).include('.companion-bar').include('.shelf').analyze();
   assert.deepEqual(result.violations.map(v=>[v.id,v.nodes[0].target]),[]);
  }
  await go('lessons');
  for(const button of await page.locator('.course-mark').all())await button.click();
  await page.locator('.celebration').waitFor();
  await go('home');
  await page.locator('.offline summary').click();
  await page.locator('.offline [role=status]').filter({hasText:'ready offline'}).waitFor({timeout:20000});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);

  await context.setOffline(true);
  await page.reload();
  await page.locator('.celebration').waitFor();
  await go('prayer/prayers');await click('Favorites');await click('★ Our Father →');
  await go('session/practice/confession');await page.locator('progress').waitFor();
  await context.close();
  console.log(width,errors);
  assert.deepEqual(errors,[]);
 }
}finally{await browser.close()}
