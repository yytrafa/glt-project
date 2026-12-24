// Opens the built page on a phone-size screen and uses the main features.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { ROOT, buildPage } from '../scripts/build.mjs';

const shots = join(ROOT, 'test-results');
mkdirSync(shots, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.route('**/*', r => r.request().url() === 'http://glt.test/'
  ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: buildPage().html })
  : r.abort());
const go = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(150); };

async function step(name, fn) { await fn(); console.log('ok  ' + name); }
try {
  await page.addInitScript(() => localStorage.setItem('tour-v1', '1'));
  await page.goto('http://glt.test/');

  await step('log a make and a miss', async () => {
    await page.locator('.spot[data-id="ft"]').click();
    await page.locator('#hit').click();
    await page.locator('#miss').click();
    assert.equal(await page.locator('#spct').textContent(), '50%');
    assert.equal(await page.locator('#sfrac').textContent(), '1 of 2');
  });
  await step('without Claude, says shots stay in this browser', async () => {
    const note = await page.locator('#cloudnote').textContent();
    assert.match(note, /only in this browser/);
    assert.doesNotMatch(note, /Claude/);
  });
  await step('undo', async () => {
    await page.locator('#undo').click();
    assert.equal(await page.locator('#sfrac').textContent(), '1 of 1');
  });
  await step('add a set', async () => {
    await page.locator('#addset').click();
    assert.equal(await page.locator('#sfrac').textContent(), '6 of 11');
  });
  await step('shots survive a reload', async () => {
    await page.reload();
    await page.locator('.spot[data-id="ft"]').click();
    assert.equal(await page.locator('#sfrac').textContent(), '6 of 11');
    await page.screenshot({ path: join(shots, 'shots.png') });
  });
  await step('every workout opens', async () => {
    await go('#workouts');
    const ids = new Set();
    for (const cat of await page.locator('.cats [data-cat]').evaluateAll(b => b.map(x => x.dataset.cat))) {
      await page.locator(`.cats [data-cat="${cat}"]`).click();
      for (const h of await page.locator('#menu a[href^="#w-"]').evaluateAll(a => a.map(x => x.getAttribute('href')))) ids.add(h);
    }
    assert.ok(ids.size > 10, `only ${ids.size} workouts found`);
    for (const h of ids) { await go(h); assert.ok(await page.locator('#prog .ex').count() > 0, `${h} is empty`); }
    await page.screenshot({ path: join(shots, 'workout.png') });
  });
  await step('timer starts and stops', async () => {
    await page.locator('#prog [data-timer]').first().click();
    await page.locator('#tbar').waitFor({ state: 'visible' });
    await page.locator('#tstop').click();
    await page.locator('#tbar').waitFor({ state: 'hidden' });
  });
  await step('timer Skip moves on without ticking the exercise', async () => {
    const ticked = () => page.locator('#prog [data-ex]:checked').count();
    const before = await ticked();
    await page.locator('#prog [data-timer]').first().click();
    assert.equal(await page.locator('#tword').textContent(), 'Get ready');
    await page.locator('#tbskip').click();
    assert.equal(await page.locator('#tword').textContent(), 'Work');
    for (let i = 0; i < 300 && await page.locator('#tword').textContent() !== 'Done'; i++) await page.locator('#tbskip').click();
    assert.equal(await page.locator('#tword').textContent(), 'Done');
    await page.locator('#tstop').click();
    assert.equal(await ticked(), before);
  });
  await step('build a workout', async () => {
    await go('#build');
    for (let i = 0; i < 10 && !(await page.evaluate(() => location.hash)).startsWith('#w-'); i++) {
      await page.locator('.wizopts button').first().click();
      await page.waitForTimeout(150);
    }
    assert.ok(await page.locator('#prog .ex').count() > 0);
  });
  await step('badges and settings', async () => {
    await go('#badges');
    assert.ok((await page.locator('#badgebox').textContent()).length > 50);
    await go('#settings');
    await page.locator('[data-skin-set="arena"]').click();
    assert.equal(await page.locator('html').getAttribute('data-skin'), 'arena');
    await page.screenshot({ path: join(shots, 'settings.png') });
  });
  await step('new visitors get their own name, known players keep theirs', async () => {
    const nameWith = async stored => {
      const ctx = await browser.newContext();
      const p = await ctx.newPage();
      await p.route('**/*', r => r.request().url() === 'http://glt.test/'
        ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: buildPage().html })
        : r.abort());
      await p.addInitScript(s => { if (!localStorage.getItem('seeded')) { localStorage.setItem('seeded', '1'); for (const k in s) localStorage.setItem(k, s[k]); } }, stored);
      await p.goto('http://glt.test/');
      const first = await p.locator('#pname').textContent();
      await p.reload();
      assert.equal(await p.locator('#pname').textContent(), first, 'name changed on reload');
      await ctx.close();
      return first;
    };
    const a = await nameWith({}), b = await nameWith({});
    assert.match(a, /^guest-[a-z0-9]{8}$/);
    assert.notEqual(a, b);
    assert.equal(await nameWith({ 'player-v1': 'Rafa11' }), 'Rafa11');
    assert.equal(await nameWith({ 'shot-tracker-v1': '{}' }), 'Rafa11');
  });
  await step('no sideways scrolling, no page errors', async () => {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'page is wider than the screen');
    assert.deepEqual(errors, []);
  });
} finally { await browser.close(); }
