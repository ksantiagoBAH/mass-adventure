import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:4199/at-the-table/';
for(const mobile of [false,true]){
 const browser=await (mobile?webkit:chromium).launch(mobile?{}:{channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:960},hasTouch:mobile});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  p.setDefaultTimeout(5000);
  await p.goto(base+'#session/lent');
  await p.locator('.ln-land img').evaluate(el=>el.decode());
  await p.evaluate(()=>document.fonts.ready);
  await p.waitForTimeout(600);
  if(process.env.SHOTS)await p.screenshot({path:'/private/tmp/lent'+mobile+'.jpg'});
  const buttons=p.locator('.ln-path button');
  for(let i=0;i<5;i++){
   await buttons.nth(i).click();
   assert.equal(await buttons.nth(i).getAttribute('aria-pressed'),'true');
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
   if(i>1)await p.locator('.ln-plan button').click();
  }
  await p.reload();
  assert.match(await p.locator('.lent aside').innerText(),/pantry/);
  await p.locator('.lent aside button').click();
  await p.locator('.ln-plan button').click();
  assert.equal(await p.locator('.lent aside').count(),0);
  await p.locator('.ln-deeper summary').first().click();
  await p.getByRole('button',{name:'Almsgiving',exact:true}).click();
  assert.match(await p.locator('.ln-deeper [role=status]').innerText(),/Yes/);
  await p.locator('.ln-finish').click();
  await p.locator('.lent a[href="#lessons"]').click();
  assert.equal(await p.locator('.course-mark').nth(10).getAttribute('aria-pressed'),'true');
  await p.locator('header .brand').click();
  await p.locator('.saved-ribbon').click();
  await p.locator('.lent a[href="#year/lent"]').click();
  assert.equal(await p.locator('.ly-details h2').innerText(),'Lent');
  await p.locator('.ly-details a[href="#session/lent"]').click();
  await p.locator('.ln-bar a[href="#session/stations"]').click();
  assert.equal(await p.locator('.way h1').innerText(),'Stations of the Cross');
  await p.locator('.find-trigger').click();
  await p.locator('.finder input').fill('ash wednesday');
  await p.locator('.finder input').press('Enter');
  await p.locator('.ln-path').waitFor();
  await buttons.nth(0).click();
  await p.locator('.ln-nav button').click();
  await p.locator('.ln-reading h2').filter({hasText:'forty'}).waitFor();
  await p.goto(base+'#year');
  for(const [date,season] of [['2027-02-10','Lent'],['2027-03-28','Easter'],['2028-02-10','Ordinary Time I'],['2028-03-01','Lent'],['2028-04-15','Sacred Triduum'],['2028-04-16','Easter'],['2029-12-02','Advent'],['2030-01-01','Christmas']]){
   await p.clock.setFixedTime(new Date(date+'T12:00:00'));
   await p.reload();
   await p.waitForFunction(expected=>new Date().toDateString()===new Date(expected+'T12:00:00').toDateString(),date);
   assert.equal(await p.locator('.ly-details h2').innerText(),season,date);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS Lent, practice, completion, routes and calendar',mobile?'phone':'desktop');
 }finally{await browser.close()}
}
