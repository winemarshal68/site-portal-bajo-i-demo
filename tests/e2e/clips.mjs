import assert from 'node:assert/strict';
import { BASE, DESKTOP, PHONE, check, withPage, done } from './lib.mjs';
const countAudio = ctx => ctx.addInitScript(() => {
  window.__audioCtx = 0; const A = window.AudioContext;
  window.AudioContext = class extends A { constructor(...a) { super(...a); window.__audioCtx++; } };
});

await check('door clip is not fetched before the bell, plays after it', () => withPage({ viewport: DESKTOP }, async page => {
  const hits = []; page.on('request', r => { if (/\.(mp4|webm)$/.test(r.url())) hits.push(r.url()); });
  await page.goto(BASE + '/'); await page.waitForLoadState('networkidle');
  assert.ok(!hits.some(u => u.includes('door')), 'door clip not fetched on load');
  await page.click('#timbre'); await page.waitForTimeout(1500);
  assert.equal(await page.$eval('video[data-clip="door"]', v => !v.paused && v.currentTime > 0), true);
}));

await check('reduced motion: no clip plays, door opens at once', () => withPage({ viewport: DESKTOP, reducedMotion: 'reduce' }, async page => {
  await page.goto(BASE + '/'); await page.click('#timbre'); await page.waitForTimeout(600);
  assert.equal(await page.$$eval('video', vs => vs.some(v => !v.paused)), false);
  assert.ok(await page.$eval('#door', el => el.classList.contains('open')));
}));

await check('clip blocked by the network: the door still opens', () => withPage({ viewport: DESKTOP }, async (page, errors, ctx) => {
  await ctx.route(/\.(mp4|webm)$/, r => r.abort());
  await page.goto(BASE + '/'); await page.click('#timbre'); await page.waitForTimeout(7200);
  assert.ok(await page.$eval('#door', el => el.classList.contains('open')));
}));

await check('table clip scrubs with scroll in La casa on desktop', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/'); await page.waitForLoadState('networkidle');
  const { top, h } = await page.$eval('#casa .casa-track', el => ({ top: el.getBoundingClientRect().top + scrollY, h: el.offsetHeight }));
  const at = async f => { await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), top + (h - 900) * f); await page.waitForTimeout(900); return page.$eval('video[data-clip="table"]', v => v.currentTime); };
  const a = await at(.66), b = await at(.95);
  assert.ok(b > a + 0.5, `currentTime ${a} → ${b}`);
}));

await check('phone: no clip is loaded at all', () => withPage({ viewport: PHONE }, async page => {
  const hits = []; page.on('request', r => { if (/\.(mp4|webm)$/.test(r.url())) hits.push(r.url()); });
  await page.goto(BASE + '/'); await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })); await page.waitForTimeout(800);
  assert.deepEqual(hits, []);
}));

await check('sound is off until the visitor turns it on', () => withPage({ viewport: DESKTOP }, async (page, errors, ctx) => {
  await countAudio(ctx);
  await page.goto(BASE + '/');
  assert.equal(await page.getAttribute('#sonido', 'aria-pressed'), 'false');
  await page.click('#timbre'); await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => window.__audioCtx), 0, 'no audio before opt-in');
  await page.click('#sonido');
  assert.equal(await page.getAttribute('#sonido', 'aria-pressed'), 'true');
  assert.equal(await page.evaluate(() => window.__audioCtx), 1);
}));
done();
