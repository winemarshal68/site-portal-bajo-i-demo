// Cara A / Cara B: the menu played as a record.
import assert from 'node:assert/strict';
import { BASE, DESKTOP, PHONE, check, withPage, done } from './lib.mjs';
const cover = page => page.$eval('#sleeve img:not(.out)', i => i.getAttribute('src'));

await check('side A is the market menu: seven surprise passes, 48 €', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/');
  const t = await page.textContent('#side-a');
  for (const k of ['Menú de mercado', 'sorpresa', '48 €']) assert.ok(t.includes(k), k);
  assert.equal(await page.locator('#side-a ol li').count(), 7);
  assert.equal((await page.textContent('#tag')).trim(), '01 · Pase uno');
  assert.match(await cover(page), /\/b\d\.webp$/);
}));

await check('putting the needle down plays the record and moves the arm', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/');
  await page.click('#play');
  assert.equal(await page.$eval('#cara-a', d => d.classList.contains('on')), true);
  assert.match(await page.textContent('#play'), /Levantar/);
  assert.notEqual(await page.$eval('.arm', a => a.style.getPropertyValue('--arm')), '-24deg');
}));

await check('choosing a track changes the album cover', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/');
  const before = await cover(page);
  await page.click('#side-a li:nth-child(3) button'); await page.waitForTimeout(100);
  assert.notEqual(await cover(page), before);
  assert.equal(await page.getAttribute('#side-a li:nth-child(3)', 'aria-current'), 'true');
}));

await check('flipping shows side B: Vente X 20, five courses at 20 €', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/');
  await page.click('#side-a .flip'); await page.waitForTimeout(900);
  assert.equal(await page.isVisible('#side-b'), true);
  assert.equal(await page.isVisible('#side-a'), false);
  const t = await page.textContent('#side-b');
  for (const k of ['Vente X 20', 'Aperitivo', 'Postre', '20 €']) assert.ok(t.includes(k), k);
  assert.equal(await page.locator('#side-b ol li').count(), 5);
  assert.match(await cover(page), /\/a\d\.webp$/);
}));

await check('side B reservation opens the walk with the bar chosen', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/');
  await page.click('#side-a .flip'); await page.waitForTimeout(900);
  await page.click('#side-b a[data-exp="barra"]');
  await page.waitForSelector('.reservar[data-ready="portal"]');
  assert.equal(await page.isChecked('input[name="experiencia"][value="barra"]'), true);
}));

await check('without JavaScript both sides are readable', () => withPage({ viewport: PHONE, javaScriptEnabled: false }, async page => {
  await page.goto(BASE + '/');
  assert.equal(await page.isVisible('#side-a'), true);
  assert.equal(await page.isVisible('#side-b'), true);
}));

await check('no sound starts before the needle is put down', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/'); await page.waitForTimeout(500);
  assert.equal(await page.$$eval('audio', as => as.every(a => a.paused)), true);
}));
await check('one tap mutes the music while the record keeps turning', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/');
  await page.click('#play');
  assert.equal(await page.isVisible('#mute'), true);
  await page.click('#mute');
  assert.equal(await page.$eval('#cara-a', d => d.classList.contains('on')), true, 'still playing');
  assert.equal(await page.getAttribute('#snd', 'aria-pressed'), 'false');
  assert.equal(await page.$$eval('audio', as => as.every(a => a.paused)), true);
}));

await check('phone: the header sound switch is labelled, not just an icon', () => withPage({ viewport: PHONE }, async page => {
  await page.goto(BASE + '/');
  assert.match(await page.innerText('#snd'), /\S/);
}));
done();
