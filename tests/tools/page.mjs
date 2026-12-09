// Visual captures of the whole page (not a test).
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const OUT = '/w/shots'; mkdirSync(OUT, { recursive: true });
const B = 'http://localhost:8080';
const browser = await chromium.launch();
for (const [tag, viewport] of [['d', { width: 1440, height: 900 }], ['p', { width: 390, height: 844 }]]) {
  const page = await (await browser.newContext({ viewport })).newPage();
  await page.goto(B + '/'); await page.waitForLoadState('networkidle');
  for (const id of ['experiencia', 'barra', 'vinos', 'tienda', 'visitanos']) {
    await page.locator('#' + id).scrollIntoViewIfNeeded(); await page.evaluate(i => document.getElementById(i).scrollIntoView(), id); await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/sec-${id}-${tag}.png` });
  }
  if (tag === 'd') {
    const { top, h } = await page.$eval('#casa .casa-track', el => ({ top: el.getBoundingClientRect().top + scrollY, h: el.offsetHeight }));
    for (const [n, f] of [[1, .12], [2, .42], [3, .85]]) { await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), top + (h - 900) * f); await page.waitForTimeout(400); await page.screenshot({ path: `${OUT}/casa-${n}-d.png` }); }
  } else { await page.evaluate(() => document.getElementById('casa').scrollIntoView()); await page.waitForTimeout(400); await page.screenshot({ path: `${OUT}/casa-p.png`, fullPage: false }); }
}
for (const path of ['vinos', 'en']) { const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); await page.goto(`${B}/${path}/`); await page.waitForLoadState('networkidle'); await page.screenshot({ path: `${OUT}/page-${path}.png` }); }
await browser.close(); console.log('page shots done');
