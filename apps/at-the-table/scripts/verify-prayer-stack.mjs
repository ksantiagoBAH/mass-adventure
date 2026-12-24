import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const b=await chromium.launch({channel:'chrome'});
try{
 for(const [width,height] of [[1280,850],[390,844],[320,568]]){
 const p=await b.newPage({viewport:{width,height}});
 p.setDefaultTimeout(6500);
 await p.goto((process.env.TEST_URL||'http://127.0.0.1:5194/')+'#prayer');
 const f=p.frameLocator('.prayer-frame');
 await f.getByRole('button',{name:/Start Rosary/i}).click();
 await f.locator('.prayer-text').first().waitFor();
 await p.waitForTimeout(450);
 if(process.env.CAPTURE)await p.screenshot({path:'/tmp/player'+width+'.jpg'});
 const rect=async sel=>f.locator(sel).first().boundingBox();
 const video=await rect('.visual-panel :is(video,img)'),words=await rect('.prayer-text'),controls=await rect('.audio-controls');
 const gap=words.y-video.y-video.height;
 console.log(width,{video,words,gap,bottom:controls.y+controls.height});
 assert.ok(gap>=0&&gap<115&&words.height>24&&controls.y+controls.height<=height+1);
 await f.getByLabel("Next prayer",{exact:true}).click();
 await f.locator(".prayer-text").filter({hasText:/believe/i}).waitFor();
 assert.ok((await rect(".prayer-text")).height>48);
 const bar=await rect(".audio-controls");assert.ok(bar.y+bar.height<=height+1);
 await p.close();
 }
}finally{await b.close()}
