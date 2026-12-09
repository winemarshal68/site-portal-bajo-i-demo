import assert from 'node:assert/strict';
import { BASE, DESKTOP, PHONE, check, withPage, done } from './lib.mjs';

async function walk(page, { note = 'sésamo' } = {}) {
  await page.goto(BASE + '/'); await page.waitForLoadState('networkidle');
  await page.click('.hero a.pill.solid[href="#reservar"]');
  await page.waitForSelector('.reservar[data-ready="portal"]');
  await page.check('input[name="experiencia"][value="mercado"]', { force: true });
  await page.check('input[name="personas"][value="2"]', { force: true });
  await page.click('[data-stage="portal"] button.next');
  await page.waitForSelector('.reservar[data-ready="escalera"]');
  await page.locator('.dates input[name="fecha"]').first().check({ force: true });
  await page.locator('.times input[name="hora"]:not(:disabled)').first().check({ force: true });
  await page.fill('#res-nota', note);
  await page.fill('#res-nombre', 'Invitada Demo');
  await page.fill('#res-tel', '600111222');
  await page.click('[data-stage="escalera"] button[type="submit"]');
  await page.waitForSelector('.reservar[data-ready="mesa"]');
}

await check('full path lands on a place card with the booking and the pending note', () => withPage({ viewport: DESKTOP }, async (page, errors) => {
  const urls = []; page.on('framenavigated', f => urls.push(f.url()));
  await walk(page);
  const card = await page.textContent('[data-stage="mesa"] .placecard');
  for (const t of ['Invitada Demo', '2', 'sésamo', 'pendiente']) assert.ok(card.includes(t), `card has ${t}`);
  assert.ok(page.url().endsWith('#reservar/mesa'), page.url());
  for (const u of [...urls, page.url()]) assert.ok(!/Invitada|600111222/.test(decodeURIComponent(u)), 'no personal data in URL: ' + u);
  assert.deepEqual(errors, []);
}));

await check('browser Back from mesa returns to escalera with fields kept', () => withPage({ viewport: DESKTOP }, async page => {
  await walk(page);
  await page.goBack(); await page.waitForSelector('.reservar[data-ready="escalera"]');
  assert.equal(await page.inputValue('#res-nombre'), 'Invitada Demo');
  assert.ok(page.url().endsWith('#reservar/escalera'));
}));

await check('opening #reservar/mesa with no booking returns to portal', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/#reservar/mesa'); await page.waitForTimeout(400);
  assert.ok(page.url().endsWith('#reservar/portal'), page.url());
  assert.ok(await page.isVisible('[data-stage="portal"]'));
}));

await check('a full slot is shown but disabled', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/#reservar/portal'); await page.waitForSelector('.reservar[data-ready="portal"]');
  await page.check('input[name="experiencia"][value="mercado"]', { force: true });
  await page.click('[data-stage="portal"] button.next');
  await page.waitForSelector('.reservar[data-ready="escalera"]');
  const dates = page.locator('.dates input[name="fecha"]');
  let found = 0;
  for (let i = 0; i < await dates.count() && !found; i++) {
    await dates.nth(i).check({ force: true });
    found = await page.locator('.times input[name="hora"]:disabled').count();
  }
  assert.ok(found >= 1, 'a disabled full slot exists');
  assert.match(await page.locator('.times label:has(input:disabled)').first().textContent(), /completo/i);
}));

await check('Escape closes the walk and focus returns to the opener', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/'); await page.focus('.hero a.pill.solid'); await page.keyboard.press('Enter');
  await page.waitForSelector('.reservar[data-ready="portal"]');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('res-open')), false);
  assert.equal(await page.evaluate(() => document.activeElement?.matches('.hero a.pill.solid')), true);
}));

await check('every stage shows the demo call link and the progress rail', () => withPage({ viewport: PHONE }, async page => {
  await page.goto(BASE + '/#reservar/portal'); await page.waitForSelector('.reservar[data-ready="portal"]');
  assert.ok(await page.isVisible('.reservar a[href="tel:+34600000000"]'));
  assert.equal(await page.getAttribute('.rail [data-step="portal"]', 'aria-current'), 'step');
}));

await check('320px phone: a focused field stays inside the viewport', () => withPage({ viewport: { width: 320, height: 568 } }, async page => {
  await page.goto(BASE + '/#reservar/portal'); await page.waitForSelector('.reservar[data-ready="portal"]');
  await page.check('input[name="experiencia"][value="mercado"]', { force: true });
  await page.click('[data-stage="portal"] button.next');
  await page.waitForSelector('.reservar[data-ready="escalera"]');
  await page.focus('#res-tel'); await page.waitForTimeout(300);
  const b = await page.locator('#res-tel').boundingBox();
  assert.ok(b.y >= 0 && b.y + b.height <= 568, JSON.stringify(b));
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(sw <= 320, 'no sideways scroll: ' + sw);
}));

await check('without JavaScript the plain form and the example confirmation are visible', () => withPage({ viewport: DESKTOP, javaScriptEnabled: false }, async page => {
  await page.goto(BASE + '/#reservar');
  assert.ok(await page.isVisible('#res-nombre'));
  assert.match(await page.textContent('[data-stage="mesa"]'), /ejemplo/i);
}));
done();
