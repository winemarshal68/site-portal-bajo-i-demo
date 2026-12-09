// Visual captures (not a test). Usage: tests/run-e2e.sh tests/tools/shots.mjs ; files land in $E2E_CACHE/shots
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const OUT = '/w/shots'; mkdirSync(OUT, { recursive: true });
const B = 'http://localhost:8080';
const browser = await chromium.launch();
for (const [tag, viewport] of [['d', { width: 1440, height: 900 }], ['p', { width: 390, height: 844 }]]) {
  const page = await (await browser.newContext({ viewport, deviceScaleFactor: 1 })).newPage();
  await page.goto(B + '/'); await page.waitForLoadState('networkidle');
  await page.click('.hero a.pill.solid[href="#reservar"]'); await page.waitForSelector('.reservar[data-ready="portal"]');
  await page.screenshot({ path: `${OUT}/res-portal-${tag}.png` });
  await page.click('[data-stage="portal"] button.next'); await page.waitForSelector('.reservar[data-ready="escalera"]');
  await page.screenshot({ path: `${OUT}/res-escalera-${tag}.png` });
  await page.locator('.times input[name="hora"]:not(:disabled)').nth(1).check({ force: true });
  await page.fill('#res-nota', 'sésamo'); await page.fill('#res-nombre', 'Invitada Demo'); await page.fill('#res-tel', '600111222');
  await page.click('[data-stage="escalera"] button[type="submit"]'); await page.waitForSelector('.reservar[data-ready="mesa"]');
  await page.screenshot({ path: `${OUT}/res-mesa-${tag}.png` });
}
await browser.close(); console.log('shots done');
