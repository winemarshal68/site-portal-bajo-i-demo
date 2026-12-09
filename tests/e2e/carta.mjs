// /vinos/: the full sample carta as a list, the same feed as the home crate.
import assert from 'node:assert/strict';
import { BASE, DESKTOP, PHONE, check, withPage, done } from './lib.mjs';
const FEED = '**/menu/la-higuera-demo/all';
const item = (name, p, extra = {}) => ({ name, producer: 'Bodega', vintage: 2021, grape: 'Uva', appellation: { name: 'DO' }, price_bottle_eur: p, price_glass_eur: null, in_stock: true, ...extra });
const feed = { wine_categories: [
  { name: 'Tintos', items: [item('Tinto caro', 90), item('Tinto barato', 12, { price_glass_eur: 4 }), item('Agotado', 20, { in_stock: false })] },
  { name: 'Espumosos', items: [item('Cava <i>x</i>', 25)] },
] };

await check('live: every in-stock bottle, styles in carta order, cheapest first, names escaped', () => withPage({ viewport: DESKTOP }, async page => {
  await page.route(FEED, r => r.fulfill({ json: feed, headers: { 'access-control-allow-origin': '*' } }));
  await page.goto(BASE + '/vinos/'); await page.waitForSelector('main[data-src="live"]');
  assert.deepEqual(await page.$$eval('.estilo h2', hs => hs.map(h => h.firstChild.textContent.trim())), ['Espumosos', 'Tintos']);
  const names = await page.$$eval('.estilo[data-cat="Tintos"] .nm', n => n.map(x => x.textContent));
  assert.deepEqual(names, ['Tinto barato', 'Tinto caro']);
  const t = await page.textContent('main');
  assert.ok(t.includes('Cava <i>x</i>')); assert.ok(t.includes('copa 4 €')); assert.ok(!t.includes('Agotado'));
  assert.match(t, /muestra/i);
}));

await check('feed down: the embedded sample still lists wines', () => withPage({ viewport: DESKTOP }, async page => {
  await page.route(FEED, r => r.abort());
  await page.goto(BASE + '/vinos/'); await page.waitForSelector('main[data-src="fallback"]');
  assert.ok(await page.locator('.estilo li').count() >= 20);
}));

await check('style index jumps to each style; Reservar and print are there', () => withPage({ viewport: PHONE }, async page => {
  await page.route(FEED, r => r.abort());
  await page.goto(BASE + '/vinos/'); await page.waitForSelector('main[data-src="fallback"]');
  const links = await page.$$eval('.idx a', as => as.map(a => a.getAttribute('href')));
  assert.ok(links.length >= 5);
  for (const h of links) assert.ok(await page.$(h), h);
  assert.ok(await page.$('a[href="../#reservar"]')); assert.ok(await page.$('button.print'));
}));

await check('English page shares the new look: same font and wordmark', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/en/');
  assert.match(await page.$eval('body', b => getComputedStyle(b).fontFamily), /Questrial/);
  assert.ok(await page.$('header img[src$="portal-bajo-i.svg"]'));
  for (const s of ['Side A', 'Side B', '20 €', '48 €']) assert.ok((await page.textContent('main')).includes(s), s);
  assert.match(await page.textContent('.side:first-of-type'), /Side A[\s\S]*Market menu[\s\S]*48 €/);
}));
done();
