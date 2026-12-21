import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:4199/at-the-table/';
const scenes={
  jesus:['invitation','nativity','jordan','storm','supper','cross','easter'],
  saints:['francis','teresa','martin','monica','peter','therese']
};
await Promise.all([chromium,webkit].map(async engine=>{
  const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{});
  try{
    const page=await browser.newPage({viewport:engine===chromium?{width:1280,height:840}:{width:390,height:844}});
    page.setDefaultTimeout(10000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    const current=page.locator('.showing video');
    for(const [story,ids] of Object.entries(scenes)){
      await page.goto(base+'#'+story);
      await page.locator('.g-watch').click();
      const voice=page.locator('audio[src*="'+story+'"]');
      await voice.evaluate(a=>a.played.length);
      await page.waitForFunction(()=>[...document.querySelectorAll('audio')].some(a=>!a.paused&&!a.muted&&a.currentTime>0));
      await page.getByRole('button',{name:'Mute narration',exact:true}).click();
      assert(await voice.evaluate(a=>a.muted&&!a.paused));
      await page.getByRole('button',{name:'Unmute narration'}).click();
      for(const [i,id] of ids.entries()){
        if(i)await page.getByRole('button',{name:'Next scene'}).click();
        await page.waitForFunction(id=>{
          const video=document.querySelector('.showing video');
          return video?.src.includes('/'+id)&&video.currentTime>.25&&!video.paused&&video.readyState>=2;
        },id);
        assert.equal(await page.locator('.g-film video').count(),1);
        const read=()=>current.evaluate(v=>({time:v.currentTime,rate:v.playbackRate,width:v.videoWidth,muted:v.muted,loop:v.loop}));
        const info=await read();
        const audioTime=await voice.evaluate(a=>a.currentTime);
        const sliderTime=Number(await page.locator('.g-filmfoot input').inputValue());
        assert(Math.abs(audioTime-sliderTime)<.25,id+' voice out of sync');
        assert(info.width>=500&&info.muted&&!info.loop&&info.rate===1);
        assert(await page.locator('.g-filmfoot p').innerText());
        await page.waitForTimeout(380);
        assert((await read()).time>info.time,id+' did not advance');
        if(process.env.STORY_SHOTS)await page.screenshot({path:process.env.STORY_SHOTS+'-'+engine.name()+'-'+id+'.png'});
        await page.getByRole('button',{name:'Pause'}).click();
        await page.waitForFunction(()=>document.querySelector('.showing video').paused);
        await page.waitForTimeout(150);
        assert(await voice.evaluate(a=>a.paused));
        const paused=await read();
        await page.waitForTimeout(150);
        assert(Math.abs((await read()).time-paused.time)<.06);
        await page.locator('.g-filmfoot input').press('ArrowRight');
        await page.waitForFunction(t=>document.querySelector('.showing video').currentTime>t+.15,paused.time);
        await page.getByRole('button',{name:'Play',exact:true}).click();
        await page.waitForFunction(()=>!document.querySelector('.showing video').paused);
      }
      await page.locator('.g-filmfoot input').press('End');
      await page.getByRole('button',{name:'Replay'}).click();
      await page.waitForFunction(id=>document.querySelector('.showing video')?.src.includes('/'+id)&&document.querySelector('.showing video').currentTime>.15,ids[0]);
      await page.emulateMedia({reducedMotion:'reduce'});
      assert(await voice.evaluate(a=>!a.paused));
      await current.waitFor({state:'detached'});
      await page.emulateMedia({reducedMotion:'no-preference'});
      await page.waitForFunction(()=>document.querySelector('.showing video')?.currentTime>.1);
      await page.getByRole('button',{name:'Close story'}).click();
      await page.locator('.g-film video').waitFor({state:'detached'});
      assert(await voice.evaluate(a=>a.paused));
      console.log('PASS',engine.name(),story,ids.length,'clips, captions, pause, seek, resume, replay and reduced motion');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}));
