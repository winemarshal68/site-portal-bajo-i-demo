import assert from 'node:assert/strict';
import { BASE, DESKTOP, PHONE, check, withPage, done } from './lib.mjs';
for (const [label, viewport] of [['desktop', DESKTOP], ['phone', PHONE]]) {
  await check(`${label}: record, Reservar and Vinos in first viewport, no console errors`, () =>
    withPage({ viewport }, async (page, errors) => {
      await page.goto(BASE + '/'); await page.waitForLoadState('networkidle');
      assert.ok(await page.locator('#rec').isVisible(), 'record visible');
      for (const sel of ['header a.res[href="#reservar"]', 'header a[href="#vinos"]']) {
        const b = await page.locator(sel).first().boundingBox();
        assert.ok(b && b.y + b.height <= viewport.height, `${sel} above the fold`);
      }
      assert.deepEqual(errors, []);
    }));
}
done();
