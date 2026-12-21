import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
for(const mobile of [false,true]){
 const b=await (mobile?webkit:chromium).launch(mobile?{}:{channel:'chrome'});
 try{
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:870},hasTouch:mobile});
 p.setDefaultTimeout(4000);
 await p.goto('http://127.0.0.1:4199/at-the-table/#lessons');
 await p.locator('.ly-card[href="#year"]').click();
 await p.locator('.ly-dial svg').waitFor();
 await p.evaluate(()=>document.fonts.ready);
 await p.waitForTimeout(550);
 await p.screenshot({path:'/private/tmp/yr'+mobile+'.jpg'});
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
 const title=()=>p.locator('.ly-details h2').innerText();
 await p.getByRole('button',{name:'Next season'}).click();
 await p.waitForTimeout(700);
 const box=await p.locator('.ly-dial svg').boundingBox();
 const x=box.x+box.width/2,y=box.y+box.height/2,r=box.width*.3;
 const hit=(n)=>[x+Math.sin(n*2*Math.PI/7)*r,y-Math.cos(n*2*Math.PI/7)*r];
 const initial=await title();
 if(mobile)await p.touchscreen.tap(...hit(1));else await p.mouse.click(...hit(1));
 assert.notEqual(initial,await title());
 await p.waitForTimeout(700);
 await p.mouse.move(...hit(0));await p.mouse.down();await p.mouse.move(...hit(1),{steps:10});await p.mouse.up();
 assert.equal(initial,await title());
 await p.locator('[data-season="5"]').press('Enter');
 assert.equal(await title(),'Easter');
 await p.locator('.ly-dates summary').click();
 await p.getByRole('button',{name:/Pentecost/}).click();
 assert(await p.getByText(/The Holy Spirit descends/).isVisible());
 await p.locator('[data-season="5"]').press('ArrowRight');
 assert.equal(await title(),'Ordinary Time II');
 await p.locator('.ly-dates summary').click();
 await p.getByRole('button',{name:/Christ the King/}).click();
 await p.waitForTimeout(700);
 await p.screenshot({path:'/private/tmp/yrend'+mobile+'.jpg'});
 await p.getByRole('button',{name:'Next season'}).click();
 assert.equal(await title(),'Advent');
 console.log('PASS',mobile?'WebKit phone':'Chrome desktop');
 }finally{await b.close()}
}
