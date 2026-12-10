// The big wordmark drops in above the turntable; covers dissolve instead of sliding.
import assert from 'node:assert/strict';
import { BASE, DESKTOP, PHONE, check, withPage, done } from './lib.mjs';

const box = (page, sel) => page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height }; });

for (const vp of [DESKTOP, { width: 1280, height: 720 }, PHONE]) {
  await check(`wordmark: seven pieces land above the sleeve at ${vp.width}x${vp.height}`, () => withPage({ viewport: vp }, async page => {
    await page.goto(BASE + '/'); await page.waitForTimeout(2600);
    assert.equal(await page.locator('#cara-a .drop .pc').count(), 7);
    const tf = await page.$$eval('#cara-a .drop .pc', ps => ps.map(p => getComputedStyle(p).transform));
    for (const t of tf) assert.ok(t === 'none' || /^matrix\(1, 0, 0, 1, 0, 0\)$/.test(t), t);
    const w = await box(page, '#cara-a .drop svg'), s = await box(page, '#sleeve');
    assert.ok(w.h >= (vp.width < 760 ? 60 : 64), `wordmark height ${w.h}`);
    assert.ok(w.top >= 60, `below the header: ${w.top}`);
    assert.ok(w.bottom <= s.top - 8, `wordmark ${w.bottom} vs sleeve ${s.top}`);
    assert.ok(Math.abs((w.left + w.right) / 2 - vp.width / 2) < 4, 'centred');
  }));
}

await check('wordmark pieces start above their place (they drop in)', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/');
  const ty = await page.$eval('#cara-a .drop .pc:last-child', p => new DOMMatrix(getComputedStyle(p).transform).m42);
  assert.ok(ty < -10, `translateY at load ${ty}`);
}));

await check('header mark hides while the big wordmark is on screen, returns after scrolling', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/'); await page.waitForTimeout(800);
  assert.equal(await page.$eval('header .mark', e => getComputedStyle(e).opacity), '0');
  await page.mouse.wheel(0, 900); await page.waitForTimeout(800);
  assert.equal(await page.$eval('header .mark', e => getComputedStyle(e).opacity), '1');
}));

await check('changing track dissolves the cover in place (no sideways slide)', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/'); await page.waitForTimeout(400);
  await page.click('#side-a li:nth-child(2) button'); await page.waitForTimeout(120);
  const tx = await page.$$eval('#sleeve img', is => is.map(i => new DOMMatrix(getComputedStyle(i).transform).m41));
  for (const x of tx) assert.equal(Math.round(x), 0, `cover moved sideways: ${tx}`);
}));
for (const vp of [{ width: 1280, height: 720 }, { width: 1366, height: 768 }, DESKTOP]) {
  await check(`the heading clears the cover at ${vp.width}x${vp.height}`, () => withPage({ viewport: vp }, async page => {
    await page.goto(BASE + '/');
    const s = await box(page, '#sleeve'), h = await box(page, '#cara-a .cue');
    assert.ok(h.top >= s.bottom + 8, `cue ${h.top} vs sleeve ${s.bottom}`);
  }));
}
done();
