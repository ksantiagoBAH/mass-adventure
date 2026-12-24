import {chromium,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
const base = (process.env.TEST_URL || 'http://127.0.0.1:5174').replace(/\/$/, '') + '/';
for (const engine of [chromium,webkit]) {
  const browser = await engine.launch(engine===chromium?{channel:'chrome'}:{});
  try {
    const context = await browser.newContext({colorScheme:'light',reducedMotion:'reduce'});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'#home');
    await page.waitForSelector('.folio-cover');
    // Scroll each home window into range so the browser can start lazy requests.
    for (const img of await page.locator('main img').all()) {
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(el=>el.decode());
    }
    await page.locator('.folio-cover').scrollIntoViewIfNeeded();
    for (const width of [320,390,768,1024,1440]) {
      await page.setViewportSize({width,height:900});
      await page.evaluate(()=>document.fonts.ready);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+'px overflow');
      const heading=await page.locator('.brand').boundingBox();
      assert(heading.x<width*.10, 'Brand belongs at the starting edge');
    }
    const bells=page.locator('.peal');
    assert.equal(await bells.getAttribute('aria-pressed'),'false');
    await bells.click();
    assert.equal(await bells.getAttribute('aria-pressed'),'true');
    await bells.click();
    assert.equal(await bells.getAttribute('aria-pressed'),'false');
    await page.locator('.global-theme-toggle').click();
    assert.equal(await page.locator('.night-print').evaluate(el=>getComputedStyle(el).opacity),'1');
    await page.locator('.beyond').click();
    assert.equal(await page.evaluate(()=>document.activeElement.id),'paths');
    await page.keyboard.press('Control+k');
    await page.getByRole('searchbox').fill('glory to god');
    assert.equal(await page.locator('.finder li').count(),1);
    const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
    assert.deepEqual(axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),[]);
    await page.keyboard.press('Enter');
    await page.waitForURL('**/#walk/gloria');
    await page.locator('.way-bar a[href="#map"]').click();
    await page.locator('.brand').click();
    await page.locator('.saved-ribbon').click();
    await page.waitForURL('**/#walk/gloria');
    await page.locator('.way-bar a[href="#map"]').click();
    await page.locator('.find-trigger').click();
    await page.keyboard.press('Escape');
    assert(!await page.locator('.finder').isVisible());
    assert.deepEqual(errors,[]);
    console.log(engine.name(),'PASS cover, bells, keyboard finder, night print and resume');
  } finally { await browser.close(); }
}
