import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const parts=JSON.parse(readFileSync('src/spatial/tour.json','utf8'));
const base=process.env.TEST_URL||'http://127.0.0.1:4199/at-the-table/';
for(const [engine,width,height] of [[chromium,1280,840],[webkit,390,844]]){
 const b=await engine.launch(engine===chromium?{channel:'chrome'}:{});
 try {
 const page=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
 page.setDefaultTimeout(8000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
     if(this.src.includes('/tour/'))window.clip=this;
     return play.call(this);
   };
 });
 await page.goto(base);
 const button=name=>page.getByRole('button',{name,exact:true});
 const start=page.locator('.home-tour');
 const spatial=await page.locator('.spatial-entry').boundingBox();
 const box=await start.boundingBox();
 assert(box.x>=spatial.x+spatial.width-1 && box.x+box.width<=width && Math.abs(box.y-spatial.y)<3);
 await start.click();
 const heading=page.locator('.tour-heading strong');
 const waitAudio=async n=>page.waitForFunction(n=>window.clip?.src.endsWith('part-'+n+'.mp3')&&clip.currentTime>.1&&!clip.paused&&clip.readyState>=2,n);
 await waitAudio(1);
 console.log(engine.name(),'started',await heading.innerText());
 await button('Pause').click();
 assert(await page.evaluate(()=>clip.paused));
 await button('Next window').click();
 await heading.filter({hasText:'02 / 28'}).waitFor();
 await button('Read along').click();
 await page.locator('.tour-script').filter({hasText:'Sign of the Cross'}).waitFor();
 await button('Hide script').click();
 await button('Previous window').click();
 await button('Resume').click();
 let i=0;
 for(const [p,part] of parts.entries()){
   await waitAudio(p+1);
   for(const start of part.cues){
     i++;
     if(start) await page.evaluate(t=>{clip.currentTime=t+.2},start);
     await heading.filter({hasText:String(i).padStart(2,'0')+' / 28'}).waitFor();
     if(i===14 || i===19){
       await page.waitForTimeout(350);
       await page.screenshot({path:'/private/tmp/tour-'+width+'-'+i+'.png'});
     }
   }
   console.log(engine.name(),part.title,await heading.innerText());
   await page.evaluate(()=>{clip.currentTime=clip.duration-.55});
 }
 await heading.filter({hasText:'Tour complete'}).waitFor();
 await button('Replay').click();await waitAudio(1);
 await button('End tour').click();
 assert(await page.evaluate(()=>clip.paused));
 await button('Ambo').click();
 await page.locator('.spatial-transcript').waitFor();
 await page.keyboard.press('Escape');
 await page.locator('.home-tour:focus').waitFor();
 await page.locator('.spatial-entry').click();
 await page.locator('.tour-entry').click();
 await waitAudio(1);
 await page.keyboard.press('Escape');
 assert.deepEqual(errors,[]);
 console.log('PASS',engine.name(),'all 28 cues, natural track ends, controls and cleanup');
 }catch(e){console.log(engine.name(),e.message.slice(0,360),await b.contexts()[0].pages()[0].evaluate(()=>[document.querySelector('.chapel-dock')?.innerText,window.clip?.error?.message,window.clip?.currentTime,window.clip?.readyState]));process.exitCode=1}
 finally{await b.close()}
}
