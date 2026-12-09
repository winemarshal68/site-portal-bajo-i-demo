import assert from 'node:assert/strict';
import { BASE, DESKTOP, check, withPage, done } from './lib.mjs';

await check('every in-page link points at an element that exists', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/');
  const missing = await page.$$eval('a[href^="#"]', as => as.map(a => a.getAttribute('href'))
    .filter(h => h.length > 1 && !h.startsWith('#reservar') && !document.getElementById(h.slice(1))));
  assert.deepEqual(missing, []);
  for (const id of ['experiencia', 'barra', 'vinos', 'casa', 'tienda', 'visitanos'])
    assert.ok(await page.$('section#' + id), 'section #' + id);
}));

await check('every image declares alt text (empty only for decoration)', () => withPage({ viewport: DESKTOP }, async page => {
  for (const path of ['/', '/vinos/', '/en/']) {
    await page.goto(BASE + path);
    const bad = await page.$$eval('img', is => is.filter(i => !i.hasAttribute('alt')).map(i => i.src));
    assert.deepEqual(bad, [], path);
  }
}));

await check('shop shows all eight robots at 60 €, the mug and sweatshirts at 25 €', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/');
  const t = await page.textContent('#tienda');
  for (const r of ['RetroVolt', 'Max Headlift', 'RoboBarista', 'TeaTronic', 'BrewBorg', 'StereoVision', 'NeonNerd', 'Caffeinator']) assert.ok(t.includes(r), r);
  assert.equal(await page.locator('#tienda [data-live="robot"]').count(), 8);
  assert.ok((t.match(/60 €/g) || []).length >= 8); assert.ok((t.match(/25 €/g) || []).length >= 2);
}));

await check('Vente X 20 opens the walk with the bar preselected', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/'); await page.click('#barra a[href="#reservar"]');
  await page.waitForSelector('.reservar[data-ready="portal"]');
  assert.equal(await page.isChecked('input[name="experiencia"][value="barra"]'), true);
}));

await check('sample wine page lists the fixture wines and prices', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/vinos/');
  const t = await page.textContent('body');
  for (const s of ['7 €', '32 €', '34 €', 'Tinto de la casa A', 'Blanco de la casa B', 'Muestra']) assert.ok(t.includes(s), s);
}));

await check('English page is marked English and links to booking and wine', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/en/');
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.ok(await page.$('a[href="../#reservar"]')); assert.ok(await page.$('a[href="../vinos/"]'));
}));

await check('no sideways scroll at 320px on home, wine and English pages', () => withPage({ viewport: { width: 320, height: 640 } }, async page => {
  for (const path of ['/', '/vinos/', '/en/']) {
    await page.goto(BASE + path); await page.waitForLoadState('networkidle');
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(sw <= 320, `${path} scrollWidth ${sw}`);
  }
}));
done();
