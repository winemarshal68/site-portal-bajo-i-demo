import assert from 'node:assert/strict';
import { BASE, DESKTOP, PHONE, check, withPage, done } from './lib.mjs';

await check('La casa: no dead scroll across 10 positions, each chapter reaches full opacity', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/'); await page.waitForLoadState('networkidle');
  const { top, h } = await page.$eval('#casa .casa-track', el => ({ top: el.getBoundingClientRect().top + scrollY, h: el.offsetHeight }));
  assert.ok(h > 2 * 900, 'track is pinned and tall: ' + h);
  const range = h - 900; let prev = null; const maxOp = [0, 0, 0];
  for (let k = 0; k < 10; k++) {
    await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), top + range * (k / 9)); await page.waitForTimeout(250);
    const shot = await page.locator('#casa .casa-stage').screenshot();
    if (prev) assert.ok(!shot.equals(prev), `frame ${k} same as frame ${k - 1}`);
    prev = shot;
    const ops = await page.$$eval('#casa .ch .txt', ts => ts.map(t => +getComputedStyle(t).opacity));
    ops.forEach((o, i) => { maxOp[i] = Math.max(maxOp[i], o); });
  }
  maxOp.forEach((o, i) => assert.ok(o > 0.99, `chapter ${i} max opacity ${o}`));
}));

await check('phone: La casa is three stacked chapters, nothing pinned', () => withPage({ viewport: PHONE }, async page => {
  await page.goto(BASE + '/');
  assert.equal(await page.$eval('#casa .casa-stage', el => getComputedStyle(el).position), 'static');
  const ops = await page.$$eval('#casa .ch .txt', ts => ts.map(t => +getComputedStyle(t).opacity));
  assert.deepEqual(ops, [1, 1, 1]);
}));

await check('reduced motion on desktop: stacked, nothing pinned', () => withPage({ viewport: DESKTOP, reducedMotion: 'reduce' }, async page => {
  await page.goto(BASE + '/');
  assert.equal(await page.$eval('#casa .casa-stage', el => getComputedStyle(el).position), 'static');
}));
done();
