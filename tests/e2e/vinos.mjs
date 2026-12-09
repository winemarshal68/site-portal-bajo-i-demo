// La caja de vinos: La Higuera sample carta, live from TablaVista with an embedded fallback.
import assert from 'node:assert/strict';
import { BASE, DESKTOP, check, withPage, done } from './lib.mjs';
const FEED = '**/menu/la-higuera-demo/all';
const feed = { wine_categories: [
  { name: 'Tintos', items: Array.from({ length: 12 }, (_, i) => ({ name: `Tinto ${i} <b>`, producer: 'Bodega X', vintage: 2020, grape: 'Tempranillo',
    appellation: { name: 'Rioja' }, price_bottle_eur: 10 + i, price_glass_eur: i === 0 ? 4 : null, in_stock: i !== 5, cuerpo: 3, acidez: 2, tanino: 4 })) },
  { name: 'Raros', items: [{ name: 'Solo', price_bottle_eur: 9, in_stock: true }] },
] };

await check('live carta: a crate LP per style with 5+ wines, bottles priced, names escaped', () => withPage({ viewport: DESKTOP }, async page => {
  await page.route(FEED, r => r.fulfill({ json: feed, headers: { 'access-control-allow-origin': '*' } }));
  await page.goto(BASE + '/'); await page.waitForSelector('#vinos[data-src="live"]');
  assert.equal(await page.locator('#crate .lp').count(), 1);
  await page.click('#crate .lp');
  const t = await page.textContent('#back');
  assert.ok(t.includes('Tinto 0 <b>'), 'name shown as text');
  assert.ok(t.includes('10 €') && t.includes('copa 4 €'));
  assert.ok(!t.includes('Tinto 5 '), 'out-of-stock bottle hidden');
  assert.equal(await page.locator('#back li').count(), 10);
  assert.match(await page.textContent('#vinos'), /muestra/i);
}));

await check('feed down: the embedded sample carta still fills the crate', () => withPage({ viewport: DESKTOP }, async (page, errors) => {
  await page.route(FEED, r => r.abort());
  await page.goto(BASE + '/'); await page.waitForSelector('#vinos[data-src="fallback"]');
  assert.ok(await page.locator('#crate .lp').count() >= 5);
  await page.click('#crate .lp >> nth=0');
  assert.ok(await page.locator('#back li').count() >= 5);
}));

await check('opening a second LP closes the first; clicking it again closes it', () => withPage({ viewport: DESKTOP }, async page => {
  await page.route(FEED, r => r.abort());
  await page.goto(BASE + '/'); await page.waitForSelector('#vinos[data-src="fallback"]');
  await page.click('#crate .lp >> nth=0'); await page.click('#crate .lp >> nth=1');
  assert.equal(await page.locator('#crate .lp[aria-expanded="true"]').count(), 1);
  await page.click('#crate .lp >> nth=1');
  assert.equal(await page.isVisible('#back'), false);
}));
await check('styles run like a Spanish carta: sparkling, white, rosé, red, fortified, sweet', () => withPage({ viewport: DESKTOP }, async page => {
  await page.route(FEED, r => r.abort());
  await page.goto(BASE + '/'); await page.waitForSelector('#vinos[data-src="fallback"]');
  const names = await page.$$eval('#crate .lp .w', ws => ws.map(w => w.textContent));
  const want = ['espumosos', 'blancos', 'rosados', 'tintos', 'generosos', 'dulces'].filter(n => names.includes(n));
  assert.deepEqual(names.filter(n => want.includes(n)), want);
}));

await check('each LP name sits above the crate front, readable without hovering', () => withPage({ viewport: DESKTOP }, async page => {
  await page.route(FEED, r => r.abort());
  await page.goto(BASE + '/'); await page.waitForSelector('#vinos[data-src="fallback"]');
  const front = await page.$eval('#crate', c => c.getBoundingClientRect().bottom - 120);
  const bottoms = await page.$$eval('#crate .lp .w', ws => ws.map(w => w.getBoundingClientRect().bottom));
  for (const b of bottoms) assert.ok(b <= front, `name bottom ${b} hidden behind crate front at ${front}`);
}));
done();
