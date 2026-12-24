import {webkit} from 'playwright';
import assert from 'node:assert/strict';
const browser=await webkit.launch();
const base=process.env.TEST_URL||'http://127.0.0.1:5194/';
const sizes=[[382,580],[669,825],[951,543],[678,340],[390,844],[626,890],[890,626],[466,678]];
const errors=[];
try{
 const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:382,height:580}});
 p.setDefaultTimeout(6000);
 p.on('pageerror',e=>errors.push(e.message));
 async function check(route){
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height});
   await p.waitForTimeout(230);
   if(process.env.CAPTURE)await p.screenshot({path:'/tmp/duo-'+route+width+'.jpg'});
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))errors.push(route+' '+width+' overflow');
   if(route==='home'||route==='lessons'||route==='prayer')continue;
   const f=p.frameLocator('.prayer-frame');
   const rect=async selector=>f.locator(selector).first().boundingBox();
   const text=await rect('.prayer-text'),media=await rect('.visual-panel :is(video,img)'),controls=await rect('.audio-controls');
   const bottom=controls.y+controls.height;
   console.log(route,width,Math.round(media.height),Math.round(text.height),Math.round(height-bottom));
   if(text.height<23||bottom>height+2||media.height<60||controls.x+controls.width>width+1)errors.push(route+' '+width+' clipping');
  }
 }
 for(const route of ['home','lessons','prayer']){
  await p.goto(base+'#'+route);
  await check(route);
 }
 const frame=p.frameLocator('.prayer-frame');
 await frame.getByRole('button',{name:/Start Rosary/i}).click();
 await frame.locator('.prayer-text').first().waitFor();
 await check('short');
 await frame.getByLabel('Next prayer',{exact:true}).click();
 await check('creed');
 await p.goto(base+'#lessons');
 const routes=await p.locator('.course li>a').evaluateAll(links=>links.map(link=>link.hash));
 assert.equal(routes.length,16);
 for(const [width,height] of sizes.slice(0,4)){
  await p.setViewportSize({width,height});
  for(const hash of routes){
   await p.goto(base+hash,{waitUntil:'domcontentloaded'});
   await p.locator('.lesson-end').waitFor();
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))errors.push(hash+' '+width+' overflow');
  }
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
