// Findings from the final whole-branch review (2026-12-09), one test each.
import assert from 'node:assert/strict';
import { BASE, DESKTOP, check, withPage, done } from './lib.mjs';
const ready = (page, s) => page.waitForSelector(`.reservar[data-ready="${s}"]`);
const heroBtn = 'header a.pill[href="#reservar"]';

await check('entering escalera puts focus on the chosen day', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/'); await page.click(heroBtn); await ready(page, 'portal');
  await page.click('[data-stage="portal"] .next'); await ready(page, 'escalera'); await page.waitForTimeout(150);
  assert.equal(await page.evaluate(() => document.activeElement.matches('input[name=fecha]')), true);
}));

await check('after closing, Back does not reopen the walk', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/'); await page.evaluate(() => { location.hash = '#casa'; });
  await page.click(heroBtn); await ready(page, 'portal');
  await page.click('[data-stage="portal"] .next'); await ready(page, 'escalera');
  await page.click('.reservar .close'); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => location.hash), '#casa');
  await page.goBack(); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('res-open') || location.hash.startsWith('#reservar')), false);
}));

await check('closing with browser Back returns focus to the opener', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/'); await page.click(heroBtn); await ready(page, 'portal');
  await page.goBack(); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(sel => document.activeElement === document.querySelector(sel), heroBtn), true);
}));

await check('"Reservar en la barra" hides 5–8 guests from the start', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/'); await page.click('a[data-exp="barra"]'); await ready(page, 'portal');
  assert.equal(await page.isVisible('input[name=personas][value="6"] + span'), false);
}));

await check('"Volver al portal" stays on the site when opened directly', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/#reservar/escalera'); await ready(page, 'escalera');
  await page.click('[data-stage="escalera"] .back'); await ready(page, 'portal');
  assert.ok(page.url().startsWith(BASE) && page.url().endsWith('#reservar/portal'), page.url());
}));

await check('La casa: an unlit chapter cannot take keyboard focus', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/');
  const top = await page.$eval('#casa .casa-track', el => el.getBoundingClientRect().top + scrollY);
  await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), top); await page.waitForTimeout(400);
  assert.equal(await page.$eval('#casa .ch:last-of-type', el => el.inert), true);
}));
done();
