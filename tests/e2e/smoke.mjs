import assert from 'node:assert/strict';
import { BASE, DESKTOP, PHONE, check, withPage, done } from './lib.mjs';
for (const [label, viewport] of [['desktop', DESKTOP], ['phone', PHONE]]) {
  await check(`${label}: timbre, Reservar and Vinos in first viewport, no console errors`, () =>
    withPage({ viewport }, async (page, errors) => {
      await page.goto(BASE + '/'); await page.waitForLoadState('networkidle');
      assert.ok(await page.locator('#timbre').isVisible(), 'timbre visible');
      for (const sel of ['.hero a[href="#reservar"]', '.hero a[href="#vinos"]']) {
        const b = await page.locator(sel).first().boundingBox();
        assert.ok(b && b.y + b.height <= viewport.height, `${sel} above the fold`);
      }
      assert.deepEqual(errors, []);
    }));
}
done();
