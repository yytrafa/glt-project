// Opens the built page on a phone-size screen and uses the main features.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { ROOT, buildPage } from '../scripts/build.mjs';

const shots = join(ROOT, 'test-results');
mkdirSync(shots, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const html = buildPage().html.replace(/apiKey:'[^']*'/, "apiKey:'test'"), fake = readFileSync(join(ROOT, 'tests/fake-firebase.js'), 'utf8');
const serve = p => p.route('**/*', r => {
  const url = r.request().url();
  if (url.startsWith('https://firestore.googleapis.com/')) return r.fallback();
  if (url === 'http://glt.test/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
  if (url.startsWith('https://www.gstatic.com/firebasejs/')) return r.fulfill({ contentType: 'text/javascript', body: fake });
  return r.abort();
});
await serve(page);
const go = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(150); };

async function step(name, fn) { await fn(); console.log('ok  ' + name); }
try {
  await page.addInitScript(() => localStorage.setItem('tour-v1', '1'));
  await page.goto('http://glt.test/');

  await step('join as a guest, asked only once', async () => {
    await page.locator('#gmailbox').waitFor();
    await page.screenshot({ path: join(shots, 'sign-in.png') });
    await page.locator('#gguest').click();
    await page.reload();
    await page.waitForTimeout(200);
    assert.ok(await page.locator('#gate').isHidden());
  });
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
  await step('timer runs every drill of a series, and supersets back to back', async () => {
    const steps = async (prog, from, stop) => {
      await go('#w-' + prog); await page.locator(`#prog [data-timer="${from}"]`).click(); await page.locator('#tbskip').click(); const out = [];
      for (let i = 0; i < 60 && out.length < stop; i++) { if (await page.locator('#tword').textContent() === 'Work') out.push(`${await page.locator('#tname').textContent()} | ${await page.locator('#tphase').textContent()}`); await page.locator('#tbskip').click(); }
      await page.locator('#tstop').click(); return out;
    };
    assert.deepEqual((await steps('bhtwo', 'bhtwo.2.0', 6)).map(x => x.split(' · ')[1]), ['Pound', 'In-and-out', 'V-dribble', 'Pound', 'In-and-out', 'V-dribble']);
    assert.deepEqual((await steps('full', 'full.5.0', 4)).map(x => x.split(' · ')[1]), ['Right hip', 'Left hip', 'Right calf', 'Left calf']);
    const names = (await steps('full', 'full.1.0', 6)).map(x => x.split(' | ')[0]);
    assert.notEqual(names[0], names[1]); assert.deepEqual(names, [names[0], names[1], names[0], names[1], names[0], names[1]]);
  });
  await step('the jump program runs one stage at a time', async () => {
    await go('#w-plyo'); const names = await page.locator('#prog .grp .nm').allTextContents(); assert.equal(names.length, 10);
    for (const [k, own] of [[0, names.slice(0, 5)], [1, names.slice(5)]]) {
      await page.locator('#prog .startall').nth(k).click(); const seen = new Set();
      for (let i = 0; i < 80 && await page.locator('#tword').textContent() !== 'Done'; i++) { seen.add(await page.locator('#tname').textContent()); await page.locator('#tbskip').click(); }
      assert.equal(await page.locator('#tword').textContent(), 'Done'); await page.locator('#tstop').click();
      assert.deepEqual([...seen], own);
    }
  });
  await step('a double tap on Done does not pause the rest', async () => {
    await go('#w-agility');
    await page.locator('#prog .tbtn[data-timer="agility.0.0"]').click();
    await page.locator('#tbskip').click();
    assert.equal(await page.locator('#tpause').textContent(), 'Done');
    await page.locator('#tpause').dblclick();
    assert.equal(await page.locator('#tword').textContent(), 'Rest');
    assert.equal(await page.locator('#tpause').textContent(), 'Pause');
    await page.waitForTimeout(550);
    await page.locator('#tpause').click();
    assert.equal(await page.locator('#tpause').textContent(), 'Resume');
    await page.locator('#tstop').click();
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
  await step('a double tap in the workout builder does not answer the next question', async () => {
    await go('#build');
    const o = await page.locator('[data-wv="shooting"]').boundingBox(), x = o.x + 150, y = o.y + o.height / 2;
    await page.mouse.click(x, y); await page.waitForTimeout(80); await page.mouse.click(x, y);
    assert.match(await page.locator('.wizstep').textContent(), /Question 2 of 4/);
    await page.waitForTimeout(400); await page.mouse.click(x, y);
    assert.match(await page.locator('.wizstep').textContent(), /Question 3 of 4/);
    await page.locator('[data-wiz="back"]').click(); await page.waitForTimeout(400); await page.locator('[data-wiz="back"]').click();
  });
  await step('settings', async () => {
    await go('#settings');
    await page.locator('[data-skin-set="arena"]').click();
    assert.equal(await page.locator('html').getAttribute('data-skin'), 'arena');
    await page.screenshot({ path: join(shots, 'settings.png') });
  });
  await step('voice box understands misheard words', async () => {
    await go('#shots');
    await page.locator('#vclear').evaluate((b) => b.click());
    await page.locator('#vtext').fill('left quarter inout in');
    await page.waitForFunction(() => /2 made, 1 missed/.test(document.getElementById('vhint').textContent), null, { timeout: 4000 });
    assert.match(await page.locator('#sname').textContent(), /^Left corner/);
  });
  await step('hands-free listening starts again by itself on iPhone', async () => {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' });
    const p = await c.newPage();
    p.on('pageerror', e => errors.push(e.message));
    await serve(p);
    await p.addInitScript(() => {
      localStorage.setItem('tour-v1', '1'); localStorage.setItem('gate-v1', '{"uid":null,"name":"Test"}'); localStorage.setItem('player-v1', 'Test');
      window.recs = [];
      Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' } });
      window.SpeechRecognition = window.webkitSpeechRecognition = class {
        constructor() { window.recs.push(this); }
        start() { setTimeout(() => this.onstart && this.onstart(), 5); }
        abort() { this.dead = true; }
        say(...parts) { this.onresult && this.onresult({ results: parts.map(([t, f]) => Object.assign([].concat(t).map(transcript => ({ transcript })), { isFinal: f })) }); }
        end(error) { if (error && this.onerror) this.onerror({ error }); if (this.onend) this.onend(); }
      };
    });
    await p.goto('http://glt.test/');
    const last = (fn, ...a) => p.evaluate(([f, x]) => window.recs.at(-1)[f](...x), [fn, a]);
    const rounds = n => p.waitForFunction(k => window.recs.length === k, n, { timeout: 5000 });
    const frac = t => p.waitForFunction(x => document.getElementById('sfrac').textContent === x, t, { timeout: 4000 });
    await p.locator('#voice').click();
    await rounds(1);
    assert.ok(await p.locator('#vkb').isHidden(), 'the keyboard box shows next to the listen button');
    assert.equal(await p.evaluate(() => navigator.audioSession.type), 'play-and-record', 'a sound mode without a microphone while listening');
    await p.locator('.entry').screenshot({ path: join(shots, 'hands-free-on.png') });
    await last('say', ['left corner in', false]);                          // still being heard: counted once
    await frac('1 of 1');
    await last('say', ['left corner in', true]);
    await last('say', ['left corner in', true], [' out', true]);
    await frac('1 of 2');
    await last('end');                                                     // the phone ends the round
    await rounds(2);
    await last('say', ['in', true]);                                       // the spot is remembered
    await frac('2 of 3');
    await last('say', ['in in', false]);
    await last('end', 'no-speech');                                        // words still waiting are not lost
    await rounds(3);
    await frac('3 of 4');
    const talk = [["I'm in the gym and nice pass he was running today", 'in'], true], guess = [['hello', 'in'], true];
    await last('say', ['in', false]);                                      // heard wrong at first: the shot is corrected, not added
    await frac('4 of 5');
    await last('say', ['out', true]);
    await frac('3 of 5');
    await last('say', ['out', true], talk);                                // talk is not a shot
    await last('say', ['out', true], talk, guess);                         // the phone's second guess is
    await frac('4 of 6');
    await last('say', ['out', true], talk, guess, ['and', true]);          // and so is a lone sound-alike
    await frac('5 of 7');
    await p.locator('.spot[data-id="ft"]').click();                        // a tap on another spot: what was said before stays there
    await last('say', ['out', true], talk, guess, ['and', true], ['in out', true]);
    await frac('1 of 2');
    await p.locator('.spot[data-id="c3l"]').click();
    await frac('5 of 7');
    await last('end', 'audio-capture');                                    // a call took the microphone: listen again
    await rounds(4);
    await p.locator('#voice').click();
    await p.waitForTimeout(400);
    assert.equal(await p.evaluate(() => window.recs.length), 4, 'kept listening after stop');
    assert.equal(await p.evaluate(() => navigator.audioSession.type), 'ambient');
    assert.equal(await p.locator('#voice').getAttribute('aria-pressed'), 'false');
    await p.locator('#voice').click();
    await rounds(5);
    await last('end', 'not-allowed');
    assert.equal(await p.locator('#voice').getAttribute('aria-pressed'), 'false');
    await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => window.recs.length), 5, 'kept asking for a refused microphone');
    assert.ok(await p.locator('#vtext').isVisible(), 'no keyboard box after listening failed');
    assert.ok(await p.locator('#vhint').isVisible(), 'does not say why listening stopped');
    await p.locator('#voice').scrollIntoViewIfNeeded();
    await p.screenshot({ path: join(shots, 'hands-free.png') });
    await c.close();
  });
  await step('every screen opens at the top', async () => {
    const top = () => page.evaluate(() => Math.round(scrollY));
    for (const [from, to] of [['#settings', '#player'], ['#workouts', '#shots'], ['#player', '#settings']]) {
      await go(from);
      await page.evaluate(() => scrollTo(0, 500));
      assert.ok(await top() > 0, `${from} did not scroll`);
      await go(to);
      assert.equal(await top(), 0, `${to} opened scrolled down`);
    }
  });
  await step('new visitors get their own name, known players keep theirs', async () => {
    const nameWith = async stored => {
      const ctx = await browser.newContext();
      const p = await ctx.newPage();
      await serve(p);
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
  await step('email account: sign up, bring guest shots, sign out, log in', async () => {
    const sfrac = async () => { await go('#shots'); await page.locator('.spot[data-id="ft"]').click(); return page.locator('#sfrac').textContent(); };
    const said = text => page.waitForFunction(t => document.querySelector('#gemsg').textContent.includes(t), text);
    const synced = () => page.waitForFunction(() => document.querySelector('#sync').textContent.startsWith('Saved to your account'));
    await go('#settings');
    await page.locator('#asignin').click();
    await page.locator('#gnick').fill('<b>Dana</b>');
    await page.locator('#gemail').fill('dana@example.com');
    await page.locator('#gpass').fill('123');
    await page.locator('#gsubmit').click();
    await said('at least 6');
    await page.locator('#gpass').fill('123456');
    await page.locator('#gsubmit').click();
    await page.locator('#gcarry').click();
    await synced();
    assert.equal(await page.locator('#pname').textContent(), '<b>Dana</b>');
    assert.equal(await sfrac(), '6 of 11');
    await page.reload();
    await synced();
    await go('#settings');
    await page.screenshot({ path: join(shots, 'account.png') });
    await page.locator('#asignout').click();
    await page.locator('#gguest').click();
    assert.match(await page.locator('#pname').textContent(), /^guest-/);
    assert.notEqual(await sfrac(), '6 of 11', 'account shots still on screen after signing out');
    await go('#settings');
    await page.locator('#asignin').click();
    await page.locator('[data-gmode="login"]').click();
    await page.locator('#gemail').fill('dana@example.com');
    await page.locator('#gpass').fill('wrong-one');
    await page.locator('#gsubmit').click();
    await said('Wrong email or password');
    await page.locator('#gpass').fill('123456');
    await page.locator('#gsubmit').click();
    await synced();
    assert.equal(await sfrac(), '6 of 11');
  });
  await step('makes pay, clothes cost, and the balance is always right', async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(e.message)); await serve(p);
    // 100 threes, 50 midrange, 30 free throws, 20 in the paint: 500 + 150 + 60 + 20
    await p.addInitScript(() => { window.osc = 0; const o = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { window.osc++; return o.call(this); };
      if (!localStorage.getItem('player-v1')) for (const [k, v] of Object.entries({ 'tour-v1': '1', 'gate-v1': '{"uid":null,"name":"demo"}', 'player-v1': 'demo', 'shot-tracker-v1:demo': JSON.stringify({ '2026-01-02': { shots: { t3: { m: 100, a: 150 }, wml: { m: 50, a: 90 }, ft: { m: 30, a: 40 }, pl: { m: 20, a: 25 } } } }) })) localStorage.setItem(k, v); });
    const cash = async () => { await p.waitForTimeout(40); return Number((await p.locator('#wallet b').textContent()).replace(/\D/g, '')); }, show = async h => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(120); };
    await p.goto('http://glt.test/'); await p.waitForTimeout(200);
    assert.equal(await cash(), 730);
    for (const [spot, pay] of [['c3l', 5], ['tm', 3], ['ft', 2], ['pr', 1]]) {
      const before = await cash(); await p.locator(`.spot[data-id="${spot}"]`).click(); await p.locator('#hit').click();
      assert.equal(await cash() - before, pay, spot); assert.equal(await p.locator('#payfly').textContent(), '+$' + pay);
      await p.locator('#miss').click(); assert.equal(await cash() - before, pay, 'a miss changed the money');
      await p.locator('#undo').click(); await p.locator('#undo').click(); assert.equal(await cash(), before, 'undo kept the money');
    }
    assert.ok(await p.evaluate(() => window.osc) > 0, 'no sound');
    await show('#settings'); await p.locator('[data-set="shot"][data-v="0"]').click(); await show('#shots');
    const n = await p.evaluate(() => window.osc); await p.locator('#hit').click(); await p.locator('#undo').click(); assert.equal(await p.evaluate(() => window.osc), n, 'sound is off but played');
    await show('#badges'); assert.ok(await p.locator('#playerbox').isVisible(), 'the old badges link is dead');
    await p.locator('[data-item="top-galaxy"]').click(); assert.ok(await p.locator('[data-pdo="buy"]').isDisabled(), 'can buy without money');
    await p.locator('[data-item="top-green"]').click(); await p.locator('[data-pdo="buy"]').click();
    assert.equal(await p.locator('#pmoney').textContent(), '$380'); await p.waitForTimeout(200);
    await p.locator('[data-pcat="look"]').click(); await p.locator('[data-look="hair"][data-v="afro"]').click();
    await p.locator('#pnum').fill('7'); await p.locator('#pnum').blur();
    await p.reload(); await p.waitForTimeout(200);
    const saved = () => p.evaluate(() => { const k = Object.keys(localStorage).filter(x => x.startsWith('avatar-v1:acct')).concat('avatar-v1:demo')[0], v = JSON.parse(localStorage.getItem(k)); return [k.includes('acct'), v.own, v.wear, v.look.hair, v.look.num]; });
    assert.deepEqual(await saved(), [false, { 'top-green': 350 }, { top: 'top-green' }, 'afro', 7]); assert.equal(await p.locator('#pmoney').textContent(), '$380');
    for (const c of ['tops', 'bottoms', 'shoes', 'head', 'extras', 'balls', 'look']) { await p.locator(`[data-pcat="${c}"]`).click(); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), c); assert.ok(await p.locator('#pshop img').count() > 3, c); }
    await p.locator('[data-pcat="tops"]').click(); await p.waitForTimeout(100); await p.screenshot({ path: join(shots, 'player.png') });
    // into an email account, then the same account on an empty device
    await show('#settings'); await p.locator('#asignin').click(); await p.locator('#gnick').fill('Dana'); await p.locator('#gemail').fill('dana@example.com'); await p.locator('#gpass').fill('123456');
    await p.locator('#gsubmit').click(); await p.locator('#gcarry').click();
    await p.waitForFunction(() => { const k = Object.keys(JSON.parse(localStorage.getItem('fake-fb')).docs).join(); return k.includes('/meta/avatar') && k.includes('/sessions/'); });
    assert.deepEqual(await saved(), [true, { 'top-green': 350 }, { top: 'top-green' }, 'afro', 7]); assert.equal(await cash(), 380);
    await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (/^(avatar|shot-tracker)-v1:/.test(k)) localStorage.removeItem(k); });
    await p.reload(); await p.waitForFunction(() => document.querySelector('#wallet b').textContent === '$380');
    assert.deepEqual(await saved(), [true, { 'top-green': 350 }, { top: 'top-green' }, 'afro', 7]);
    // the shots that paid for it are deleted: the clothes stay, the balance stops at zero
    await show('#shots'); for (let i = 0; i < 2; i++) { await p.locator('#hist [data-del]').first().click(); await p.waitForTimeout(450); }
    assert.equal(await cash(), 0); await show('#player'); assert.match(await p.locator('[data-item="top-green"]').textContent(), /Wearing/);
    await ctx.close();
  });
  await step('midrange spots by voice, also when the phone hears the words one by one', async () => {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); await serve(p);
    await p.addInitScript(() => { localStorage.setItem('tour-v1', '1'); localStorage.setItem('gate-v1', '{"uid":null,"name":"Test"}'); localStorage.setItem('player-v1', 'Test');
      Object.defineProperty(navigator, 'userAgent', { value: 'iPhone Safari/604.1' });
      window.SpeechRecognition = window.webkitSpeechRecognition = class { constructor() { window.rec = this; } start() { setTimeout(() => this.onstart?.(), 5); } abort() {} }; });
    await p.goto('http://glt.test/'); await p.locator('#voice').click();
    const said = [], spots = () => p.evaluate(() => Object.fromEntries(Object.values(JSON.parse(localStorage.getItem('shot-tracker-v1:Test') || '{}')).flatMap(d => Object.entries(d.shots).map(([k, v]) => [k, v.a]))));
    const say = (t, more) => { if (more) said.pop(); said.push(t); return p.evaluate(t => window.rec.onresult({ results: [Object.assign([{ transcript: t }], { isFinal: true })] }), said.join(' ')); };
    await say('left wing'); await say('left wing midrange in', true); assert.deepEqual(await spots(), { wml: 1 });
    await say('top in'); assert.deepEqual(await spots(), { wml: 1, t3: 1 }, 'the "midrange" of the last spot was used again');
    await say('top of the key midrange out'); assert.deepEqual(await spots(), { wml: 1, t3: 1, tm: 1 });
    await c.close();
  });
  await step('a fast double tap on Buy wears the clothes, a hidden chain says so', async () => {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); await serve(p);
    await p.addInitScript(() => { for (const [k, v] of Object.entries({ 'tour-v1': '1', 'gate-v1': '{"uid":null,"name":"demo"}', 'player-v1': 'demo', 'shot-tracker-v1:demo': '{"2026-01-02":{"shots":{"t3":{"m":190,"a":200}}}}' })) localStorage.setItem(k, v); });
    await p.goto('http://glt.test/#player');
    await p.locator('[data-item="top-puffer"]').click(); await p.locator('[data-pdo="buy"]').dblclick();
    assert.equal(await p.locator('#pmoney').textContent(), '$0', 'exactly enough money was not enough');
    assert.match(await p.locator('[data-item="top-puffer"]').textContent(), /Wearing/);
    await p.locator('[data-pcat="extras"]').click(); await p.locator('[data-item="neck-gold"]').click();
    assert.match(await p.locator('#pact').textContent(), /Hidden under your puffer jacket/);
    await c.close();
  });
  await step('a fast double tap on Delete does not delete the session', async () => {
    await go('#shots'); const rows = await page.locator('#hist [data-del]').count(), b = page.locator('#hist [data-del]').first(); assert.ok(rows > 0);
    await b.dblclick(); assert.equal(await page.locator('#hist [data-del]').count(), rows); assert.equal(await b.textContent(), 'Sure?');
  });
  await step('the screen stays on after coming back to a running timer', async () => {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); await serve(p);
    await p.addInitScript(() => { for (const [k, v] of Object.entries({ 'tour-v1': '1', 'gate-v1': '{"uid":null,"name":"demo"}', 'player-v1': 'demo' })) localStorage.setItem(k, v); window.on = 0;
      Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { const l = new EventTarget(); let held = true; window.on++; l.release = async () => { if (held) { held = false; window.on--; l.dispatchEvent(new Event('release')); } }; window.lock = l; return l; } } }); });
    await p.goto('http://glt.test/#w-agility'); await p.locator('.startall').click(); await p.waitForTimeout(50); assert.equal(await p.evaluate(() => window.on), 1);
    await p.evaluate(() => window.lock.release()); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(50); assert.equal(await p.evaluate(() => window.on), 1, 'the screen can go dark');
    await p.locator('#tstop').click(); await p.waitForTimeout(50); assert.equal(await p.evaluate(() => window.on), 0);
    await c.close();
  });
  await step('two devices on one account: what is taken back stays gone, nothing else is lost', async () => {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 } });
    // two pages of one browser: what each shows lives in its own memory, the account is shared
    await c.addInitScript(() => { if (!localStorage.getItem('fake-fb')) for (const [k, v] of Object.entries({ 'tour-v1': '1', 'player-v1': 'demo', 'gate-v1': '{"fb":"uid-0","name":"Dana","email":"d@example.com"}', 'level-seen-v1:acct-uid-0': '99', 'shot-tracker-v1:acct-uid-0': JSON.stringify(Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(d => ['2026-01-0' + d, { shots: { pl: { m: 1, a: 1 } } }]))), 'fake-fb': '{"users":{"d@example.com":{"uid":"uid-0","pass":"123456","name":"Dana"}},"docs":{},"me":"d@example.com"}' })) localStorage.setItem(k, v); });
    const device = async () => { const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errors.push(e.message)); await serve(p); await p.goto('http://glt.test/'); await p.waitForFunction(() => document.querySelector('#sync').textContent.startsWith('Saved to your account')); return p; };
    const A = await device(), B = await device(), both = [A, B];
    const today = t => Promise.all(both.map(p => p.waitForFunction(x => document.querySelector('#hist tbody td:nth-child(2)')?.textContent === x, t)));
    const cloud = k => A.evaluate(k => Object.entries(JSON.parse(localStorage.getItem('fake-fb')).docs).find(([p]) => p.includes(k))?.[1], k);
    // days saved only on the device go up together, not one after the other
    await A.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem('fake-fb')).docs).filter(k => k.includes('/sessions/')).length === 8, null, { timeout: 4000 });
    await A.locator('.spot[data-id="t3"]').click(); for (let i = 0; i < 3; i++) await A.locator('#hit').click();
    await today('3/3');
    await A.locator('#undo').click(); await today('2/2');
    await A.waitForTimeout(1700); await today('2/2');                      // the other device does not bring it back
    // both log at the same moment, before hearing from each other
    await B.locator('.spot[data-id="ft"]').click(); await Promise.all(both.map(p => p.locator('#hit').click()));
    await today('4/4');
    for (const p of both) await p.evaluate(() => { location.hash = '#w-agility'; });
    const ticks = n => Promise.all(both.map(p => p.waitForFunction(n => document.querySelectorAll('#prog [data-ex]:checked').length === n, n)));
    await A.locator('#prog [data-ex]').first().click(); await ticks(1);
    await A.locator('#prog [data-ex]').first().click(); await ticks(0);
    await A.waitForTimeout(1700); await ticks(0);
    // an older record never replaces a better one, and clothes bought on one device are paid for on the other
    for (const p of both) await p.evaluate(() => { location.hash = '#shots'; });
    for (let i = 0; i < 8; i++) await B.locator('#hit').click(); await A.waitForFunction(() => /"best":9/.test(localStorage.getItem('fake-fb')));
    await A.locator('#hit').click(); await A.waitForTimeout(1000); assert.equal((await cloud('streaks')).best, 9, 'the record was lost');
    await B.evaluate(() => { location.hash = '#player'; }); await B.locator('[data-item="top-black"]').click(); await B.locator('[data-pdo="buy"]').click(); await B.waitForFunction(() => localStorage.getItem('fake-fb').includes('top-black'));
    const left = await B.locator('#pmoney').textContent(); await A.evaluate(() => { location.hash = '#player'; }); await A.waitForFunction(x => document.querySelector('#pmoney')?.textContent === x, left);
    await c.close();
  });
  await step('inside Claude: Claude sign-in or guest, no email form', async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(e.message));
    await serve(p);
    await p.addInitScript(() => {
      localStorage.setItem('tour-v1', '1');
      window.claude = { use: async k => k === 'user' ? { id: async () => 'u1', profiles: async () => ({ u1: { name: 'Dana', email: 'dana@example.com' } }) } : null };
    });
    await p.goto('http://glt.test/');
    await p.locator('#gcont:enabled').waitFor();
    assert.ok(await p.locator('#gmailbox').isHidden());
    await p.screenshot({ path: join(shots, 'sign-in-claude.png') });
    await p.locator('#gguest').click();
    await p.evaluate(() => { location.hash = '#settings'; });
    await p.locator('#asignin').click();
    await p.locator('#gcont:enabled').waitFor();
    await ctx.close();
  });
  await step('website counts opens anonymously, once a day per device', async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage(), sent = [], seconds = [];
    p.on('pageerror', e => errors.push(e.message));
    await serve(p);
    await p.route('https://yytrafa.github.io/glt-project/', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }));
    await ctx.route('https://firestore.googleapis.com/**', r => {
      const { update, updateTransforms } = JSON.parse(r.request().postData()).writes[0];
      assert.match(update.name, /\/stats\/\d{4}-\d\d-\d\d$/);
      assert.deepEqual(update.fields, {});
      sent.push(...updateTransforms.map(t => t.fieldPath));
      for (const t of updateTransforms) if (t.fieldPath === 'seconds') seconds.push(Number(t.increment.integerValue));
      return r.fulfill({ json: {} });
    });
    await p.addInitScript(() => localStorage.setItem('tour-v1', '1'));
    const settle = () => p.waitForTimeout(400), counts = () => sent.filter(x => x !== 'seconds');
    await p.goto('https://yytrafa.github.io/glt-project/'); await settle();
    assert.deepEqual(counts(), ['device', 'newdevice', 'open']);
    await p.locator('#gguest').click(); await settle();
    assert.deepEqual(counts(), ['device', 'newdevice', 'open', 'guest', 'newguest']);
    await p.reload(); await settle();
    assert.equal(counts().length, 5, 'counted twice on the same day');
    await p.evaluate(() => { location.hash = '#settings'; });
    await p.locator('#asignin').click();
    await p.locator('#gnick').fill('Dana'); await p.locator('#gemail').fill('dana@example.com'); await p.locator('#gpass').fill('123456');
    await p.locator('#gsubmit').click();
    await p.waitForFunction(() => document.querySelector('#gate').hidden); await settle();
    assert.deepEqual(counts(), ['device', 'newdevice', 'open', 'guest', 'newguest', 'signup', 'email']);
    // time on screen is sent when the app is hidden, and only once. What a reload sends does not reach these routes
    seconds.length = 0;
    await p.waitForTimeout(700);
    await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); dispatchEvent(new Event('pagehide')); });
    await settle();
    assert.equal(seconds.length, 1);
    assert.ok(seconds.every(s => s >= 1 && s < 60), String(seconds));
    await ctx.close();
  });
  await step('every device is counted once ever, also when the first try is refused', async () => {
    const visit = async (seed, standalone) => {
      const ctx = await browser.newContext(); const p = await ctx.newPage(), ok = []; let refuse = true;
      await serve(p);
      await p.route('https://yytrafa.github.io/glt-project/', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }));
      await ctx.route('https://firestore.googleapis.com/**', r => {
        const f = JSON.parse(r.request().postData()).writes[0].updateTransforms.map(t => t.fieldPath);
        if (refuse && (f.includes('newdevice') || f.includes('device'))) return r.fulfill({ status: 403, json: {} });
        ok.push(...f); return r.fulfill({ json: {} });
      });
      await p.addInitScript(([seed, standalone]) => { if (standalone) Object.defineProperty(navigator, 'standalone', { value: true }); if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const k in seed) localStorage.setItem(k, seed[k]); } }, [seed, standalone]);
      const n = () => ['device', 'newdevice'].map(k => ok.filter(x => x === k).length).join();
      await p.goto('https://yytrafa.github.io/glt-project/'); await p.waitForTimeout(400);
      assert.ok(ok.includes('open'), 'a refused count held back the others'); assert.equal(n(), '0,0');
      refuse = false; await p.reload(); await p.waitForTimeout(400); const first = n();
      await p.reload(); await p.waitForTimeout(400); assert.equal(n(), first, 'counted twice'); await ctx.close(); return first;
    };
    assert.deepEqual(await Promise.all([visit({}), visit({ 'gate-v1': '{"uid":null,"name":"guest-abc"}' }), visit({ 'counted-v1': '{"day":"2026-01-02","today":["open"],"ever":[]}' }), visit({}, true)]), ['1,1', '1,0', '1,0', '0,0']);
  });
  await step('dates under the trend never print over each other', async () => {
    const dates = async n => {
      const c = await browser.newContext({ viewport: { width: 320, height: 640 } }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); await serve(p);
      const days = Object.fromEntries(Array.from({ length: n }, (_, i) => ['2025-12-' + String(i + 1).padStart(2, '0'), { shots: { t3: { m: 5, a: 10 } } }]));
      await p.addInitScript(d => { for (const [k, v] of Object.entries({ 'tour-v1': '1', 'gate-v1': '{"uid":null,"name":"demo"}', 'player-v1': 'demo', 'shot-tracker-v1:demo': d })) localStorage.setItem(k, v); }, JSON.stringify(days));
      await p.goto('http://glt.test/');
      const t = await p.locator('#trend text').evaluateAll(a => a.filter(x => x.textContent.includes('/')).map(x => { const r = x.getBoundingClientRect(); return { t: x.textContent, l: r.left, r: r.right }; }));
      await c.close();
      assert.ok(t.length > 1, `${n} sessions: dates are missing`); assert.equal(t.at(-1).t, String(n).padStart(2, '0') + '/12', 'the newest session has no date');
      t.forEach((x, i) => assert.ok(!i || x.l - t[i - 1].r >= 2, `${n} sessions: ${i && t[i - 1].t} and ${x.t} overlap`));
    };
    await Promise.all([2, 8, 14, 18, 20].map(dates));
  });
  await step('a day with hundreds of shots fits a small phone', async () => {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 740 } });
    const p = await ctx.newPage(); await serve(p);
    await p.addInitScript(() => { for (const [k, v] of Object.entries({ 'tour-v1': '1', 'player-v1': 'demo', 'shot-tracker-v1:demo': JSON.stringify({ '2026-01-02': { shots: { ft: { m: 100, a: 100 }, c3l: { m: 145, a: 210 } } } }) })) localStorage.setItem(k, v); });
    await p.goto('http://glt.test/'); await p.waitForTimeout(200);
    if (await p.locator('#gguest').isVisible()) await p.locator('#gguest').click();
    assert.match(await p.locator('#hist tbody').textContent(), /245\/310/);
    const r = await p.evaluate(() => { const right = q => document.querySelector(q).getBoundingClientRect().right; return { page: document.documentElement.scrollWidth - innerWidth, del: right('#hist .del button') - right('.scroll') }; });
    assert.ok(r.page <= 0 && r.del <= 1, JSON.stringify(r));
    await p.locator('#hist').scrollIntoViewIfNeeded();
    await p.screenshot({ path: join(shots, 'history.png') });
    await ctx.close();
  });
  await step('phones not running from the home screen get the Open as an app guide', async () => {
    const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
    const open = async (userAgent, skin, installed) => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent });
      const p = await ctx.newPage(); p.bad = []; p.on('pageerror', e => p.bad.push(e.message)); await serve(p);
      await p.route('http://glt.test/home/*', r => r.fulfill({ path: join(ROOT, 'site/home', r.request().url().split('/').pop()), contentType: 'image/webp' }));
      await p.addInitScript(([skin, installed]) => { localStorage.setItem('tour-v1', '1'); localStorage.setItem('minimal-v1', '1'); localStorage.setItem('arena-v1', '1'); localStorage.setItem('skin-v1', skin); if (installed) Object.defineProperty(navigator, 'standalone', { value: true }); }, [skin, installed]);
      await p.goto('http://glt.test/'); await p.locator('#gguest').waitFor(); return p;
    };
    const run = async (name, ua, skin, steps, pics) => {
      const p = await open(ua, skin);
      const y = async q => (await p.locator(q).boundingBox()).y;
      assert.ok(await y('#hsgate') < await y('#gmailbox'), 'the button is not above the email form');
      await p.screenshot({ path: join(shots, `home-gate-${name}.png`) });
      await p.locator('#hsgate').click();
      assert.equal(await p.locator('.hsteps li').count(), steps);
      assert.equal(await p.locator('.hsteps img').count(), pics);
      await p.waitForFunction(() => [...document.querySelectorAll('.hsteps img')].every(i => i.complete && i.naturalWidth));
      await p.locator('#hsheet').screenshot({ path: join(shots, `home-guide-${name}.png`) });
      await p.locator('#hsx').click();
      assert.ok(await p.locator('#gate').isVisible());
      await p.locator('#gguest').click();
      await p.screenshot({ path: join(shots, `home-main-${name}.png`) });
      await p.locator('.spot[data-id="ft"]').click(); await p.locator('#hit').click();
      await p.locator('#hsmain').click();
      assert.equal(await p.locator('.hskeep').count(), pics ? 1 : 0);
      await p.locator('#hsdone').click();
      assert.ok(await p.locator('#hsmain').isHidden());
      assert.ok(await p.evaluate(() => !document.body.classList.contains('gated')));
      await p.reload(); await p.waitForTimeout(200);
      assert.ok(await p.locator('#hsmain').isHidden());
      assert.deepEqual(p.bad, []); await p.context().close();
    };
    const installed = async () => { const p = await open(IOS + ' Mobile/15E148', 'minimal', true); assert.ok(await p.locator('#hsgate').isHidden()); await p.context().close(); };
    const android = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
    await Promise.all([run('instagram', IOS + ' Mobile/15E148 Instagram 400.0', 'minimal', 5, 5), run('safari', IOS + ' Version/26.0 Mobile/15E148 Safari/604.1', 'arena', 3, 3), run('android', android, 'minimal', 3, 0), installed()]);
    assert.ok(await page.locator('#hsmain').isHidden(), 'shown on a computer');
  });
  await step('no sideways scrolling, no page errors', async () => {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'page is wider than the screen');
    assert.deepEqual(errors, []);
  });
} finally { await browser.close(); }
