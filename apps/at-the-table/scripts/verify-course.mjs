import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:4199/at-the-table/';
for(const mobile of [false,true]){
 const b=await (mobile?webkit:chromium).launch(mobile?{}:{channel:'chrome'});
 try{
  const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:950},hasTouch:mobile});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  p.setDefaultTimeout(4500);
  await p.clock.setFixedTime(new Date('2026-12-20T12:00:00'));
  await p.goto(base+'#home');
  const paths=['journey','jesus','bible','prayer/rosary','saints','year','advent','acts','map','sacraments','session/lent','session/stations','session/vigil','session/holy-week','session/practice','session/mystagogy'];
  const cards=p.locator('.course li a');
  await cards.first().waitFor();
  assert.deepEqual(await cards.evaluateAll(a=>a.map(el=>el.hash.slice(1))),paths);
  await p.evaluate(()=>document.fonts.ready);
  const hero=p.locator('.course-actions a');
  assert.equal(await hero.getAttribute('href'),'#acts');
  const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:'/private/tmp/home'+name+mobile+'.jpg'})};
  await p.waitForTimeout(800);
  await shot('top');
  await p.locator('.course-actions button').click();
  await p.waitForTimeout(750);
  await shot('grid');
  const mark=p.locator('.course-mark').first();
  await mark.click();
  await p.getByRole('button',{name:'List view'}).click();
  await p.locator('.course-list').waitFor();
  await cards.nth(9).click();
  await p.locator('.sc-strip a').nth(2).click();
  await p.locator('.sc-copy h2').filter({hasText:'Eucharist'}).waitFor();
  await p.locator('header .brand').click();
  await p.locator('.saved-ribbon').waitFor();
  await p.reload();
  await p.locator('.saved-ribbon').waitFor();
  await shot('resume');
  assert.equal(await mark.getAttribute('aria-pressed'),'true');
  await p.locator('.saved-ribbon').click();
  await p.waitForURL('**/#sacraments/eucharist');
  for(const [i,path] of paths.entries()){
   await p.goto(base+'#home');
   await cards.nth(i).click();
   await p.waitForURL(base+'#'+path);
   await p.locator('.course').waitFor({state:'detached'});
   if(i===10){
    await p.locator('.course-guide > a:last-child').click();
    await p.locator('.course-guide h1').filter({hasText:'Stations'}).waitFor();
    await p.waitForFunction(()=>scrollY===0);
   }
   if(i>=10)await p.locator('.course-guide img').evaluate(img=>img.decode());
  }
  await p.goto(base+'#home');
  for(const [day,label,path] of [['2026-12-22','Up next','map'],['2027-01-05','This week','map'],['2027-03-25','This week','session/practice'],['2027-04-16','Review','session/mystagogy'],['2026-09-01','Up next','journey']]){
   await p.clock.setFixedTime(new Date(day+'T12:00:00'));
   await p.reload();
   assert.equal(await hero.getAttribute('href'),'#'+path);
   assert((await p.locator('.course-lead .rubric').textContent()).includes(label));
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
  }
  await p.locator('.global-theme-toggle').click();
  await p.waitForTimeout(1100);
  await shot('night');
  for(const lang of ['es','pl','tl']){
   await p.locator('.language-picker select').selectOption(lang);
   await p.waitForFunction(l=>document.documentElement.lang===l,lang);
   assert.notEqual(await hero.textContent(),'Open lesson →');
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
  }
  assert.deepEqual(errors,[]);
  console.log('PASS order, routes, progress, resume, dates, theme',mobile?'phone':'desktop');
 }finally{await b.close()}
}
