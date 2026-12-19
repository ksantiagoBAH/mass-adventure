import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const base = (process.env.TEST_URL || 'http://127.0.0.1:4197/at-the-table/').replace(/\/+$/, '') + '/';
const source = await readFile(new URL('../src/content.ts', import.meta.url), 'utf8');
const lessons = [...source.matchAll(/^\s*l\('([^']+)','([^']+)'/gm)].map(([,id,title]) => ({id,title}));
assert.equal(new Set(lessons.map(l => l.id)).size, 28);
const browser = await chromium.launch({channel: 'chrome'});
try {
  const page = await browser.newPage({reducedMotion:'reduce', locale:'en-US'});
  const heading = page.getByRole('heading', {level:1});
  const opener = page.locator('.glass-open');
  const gallery = page.locator('dialog.glass-gallery');
  async function image(locator) {
    await locator.waitFor();
    return locator.evaluate(async img => {
      await img.decode();
      if (!img.naturalWidth || !img.naturalHeight) throw Error('Empty window: '+img.src);
      return img.currentSrc;
    });
  }
  const artwork = {
    home: [['.folio-cover', 1, 'img'], ['.lesson-hub-card', 3], ['.prayer-hub-card', 2]],
    lessons: [['.lesson-hub-card', 3]],
    bible: [['.bible-hero', 1, '.lancet img', 3], ['.bible-shelf .bible-shelf-heading', 9]],
    journey: [['main']], visit: [['main']], resources: [['main']], prayers: [['main']],
    'prayer/rosary': [['.prayer-tabs button', 4]],
  };
  async function checkArtwork(width) {
    for (const [route, groups] of Object.entries(artwork)) {
      // Start fresh so shared selectors cannot match the preceding hash route.
      await page.goto('about:blank');
      await page.goto(base+'#'+route);
      await heading.first().waitFor();
      const label = '#'+route+' at '+width;
      for (const [selector, count, child = '.lancet img', total = count] of groups) {
        const containers = page.locator(selector);
        if (count) assert.equal(await containers.count(), count, label+' '+selector);
        const images = containers.locator(child);
        if (count) {
          if (child === '.lancet img') assert.equal(await images.count(), total, label+' '+selector+' windows');
          assert.equal(await containers.filter({has:page.locator(child)}).count(), count, label+' missing art in '+selector);
        } else {
          assert.ok(await images.count(), label+' missing art');
        }
        for (const img of await images.all()) {
          await img.scrollIntoViewIfNeeded();
          await image(img);
        }
      }
      await page.evaluate(() => document.fonts.ready);
      assert(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth), label+' overflow');
    }
    console.log('PASS',width,'cover, hubs, Bible shelves, guides and prayer tabs');
  }
  // Check the boundary between the phone list and tablet grid.
  await page.goto(base+'#map');
  await page.locator('.map-card img').nth(3).waitFor();
  for (const width of [650, 651]) {
    await page.setViewportSize({width, height:900});
    for (const img of await page.locator('.map-card img').all()) {
      const box = await img.boundingBox();
      assert(box && box.width > 80 && box.height > box.width, 'Window size at '+width);
    }
  }
  for (const width of [390, 1440]) {
    await page.setViewportSize({width, height:900});
    await checkArtwork(width);
    const cards = page.locator('button.map-card');
    const sections = [['entrance','entrance'], ['gospel','first'], ['consecration','gifts'], ['dismissal','blessing']];
    await page.goto(base+'#map');
    await cards.first().waitFor();
    assert.equal(await cards.count(), 4);
    assert.equal(await cards.locator('button, [role="button"]').count(), 0, 'No nested map buttons');
    for (const [i,[windowId,firstId]] of sections.entries()) {
      const card = cards.nth(i);
      const src = await image(card.locator('.lancet img'));
      assert(new URL(src).pathname.endsWith('/'+windowId+'.webp'), 'Map window '+windowId);
      await card.click();
      await page.waitForURL(base+'#mass/'+firstId);
      await heading.filter({hasText:lessons.find(l=>l.id===firstId).title}).waitFor();
      await page.locator('.back-map').click();
      const lastWindow = await image(page.locator('.resume-card .lancet img'));
      assert(new URL(lastWindow).pathname.endsWith('/'+firstId+'.webp'), 'Last lesson window '+firstId);
    }
    console.log('PASS',width,'4 Mass map windows, section links, and last lesson artwork');
    const sources = new Set();
    for (const {id,title} of lessons) {
      await page.goto(base+'#mass/'+id);
      await heading.filter({hasText:title}).waitFor();
      const src = await image(opener.locator('img'));
      assert(!sources.has(src), id+' repeats a window');
      sources.add(src);
      await page.evaluate(() => document.fonts.ready);
      const art = await opener.boundingBox();
      for (const other of [heading, page.locator('.journey-tracker')]) {
        const box = await other.boundingBox();
        assert(art.x+art.width<=box.x || box.x+box.width<=art.x ||
          art.y+art.height<=box.y || box.y+box.height<=art.y, id+' overlap at '+width);
      }
      assert(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth), id+' overflow at '+width);
    }

    await page.goto(base+'#mass/'+lessons[0].id);
    await heading.filter({hasText:lessons[0].title}).waitFor();
    const first = await image(opener.locator('img'));
    const original = page.url();
    async function checkSlide(index) {
      await gallery.locator('h2').filter({hasText:lessons[index].title}).waitFor();
      assert.equal(page.url(),original);
      return image(gallery.locator('img'));
    }
    async function checkReturn() {
      await gallery.waitFor({state:'hidden'});
      assert.equal(page.url(),original);
      assert.equal(await heading.textContent(),lessons[0].title);
      assert.equal(await image(opener.locator('img')),first);
    }
    await opener.click();
    const slides = [await checkSlide(0)];
    for (let i=1; i<lessons.length; i++) {
      await gallery.locator('.glass-next').click();
      slides.push(await checkSlide(i));
    }
    assert.equal(new Set(slides).size, 28);
    await gallery.locator('.glass-previous').click();
    assert.equal(await checkSlide(26),slides[26]);
    await page.keyboard.press('ArrowLeft');
    assert.equal(await checkSlide(25),slides[25]);
    await page.keyboard.press('ArrowRight');
    assert.equal(await checkSlide(26),slides[26]);
    await page.keyboard.press('Escape');
    await checkReturn();
    await opener.click();
    assert.equal(await checkSlide(0),slides[0]);
    await gallery.locator('.glass-next').click();
    await checkSlide(1);
    await gallery.locator('.glass-close').click();
    await checkReturn();
    console.log('PASS',width,'28 lesson windows, layout, gallery, keyboard, unchanged lesson');
  }
} finally {
  await browser.close();
}
