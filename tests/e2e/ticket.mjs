// The "Tu reserva" ticket beside the walk: it fills in as the guest chooses.
import assert from 'node:assert/strict';
import { BASE, DESKTOP, PHONE, check, withPage, done } from './lib.mjs';
const ready = (page, s) => page.waitForSelector(`.reservar[data-ready="${s}"]`);

await check('ticket follows the choices: menu, guests, estimate, then day and time', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/#reservar/portal'); await ready(page, 'portal');
  let t = await page.textContent('#ticket');
  assert.match(t, /Menú de mercado/); assert.match(t, /2 personas/); assert.match(t, /96 €/);
  await page.check('input[name="experiencia"][value="barra"]', { force: true });
  await page.check('input[name="personas"][value="3"]', { force: true });
  t = await page.textContent('#ticket');
  assert.match(t, /Vente X 20/); assert.match(t, /3 personas/); assert.match(t, /60 €/);
  await page.click('[data-stage="portal"] button.next'); await ready(page, 'escalera');
  await page.locator('.times input[name="hora"]:not(:disabled)').first().check({ force: true });
  const hora = await page.$eval('.times input[name="hora"]:checked', i => i.value);
  assert.ok((await page.textContent('#ticket')).includes(hora), 'time shown');
}));

await check('ticket is hidden on the place card; the two step buttons line up', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/#reservar/portal'); await ready(page, 'portal');
  await page.click('[data-stage="portal"] button.next'); await ready(page, 'escalera');
  const [a, b] = await page.$$eval('fieldset[data-stage="escalera"] .acts > *', els => els.map(e => e.getBoundingClientRect().toJSON()));
  assert.ok(Math.abs(a.height - b.height) < 2 && Math.abs(a.top - b.top) < 2, JSON.stringify([a, b]));
  await page.locator('.times input[name="hora"]:not(:disabled)').first().check({ force: true });
  await page.fill('#res-nombre', 'Invitada Demo'); await page.fill('#res-tel', '600111222');
  await page.click('[data-stage="escalera"] button[type="submit"]'); await ready(page, 'mesa');
  assert.equal(await page.isVisible('#ticket'), false);
}));

await check('phone: no sideways scroll with the ticket', () => withPage({ viewport: { width: 320, height: 640 } }, async page => {
  await page.goto(BASE + '/#reservar/portal'); await ready(page, 'portal');
  assert.ok(await page.isVisible('#ticket'));
  assert.ok(await page.$eval('.reservar', r => r.scrollWidth <= r.clientWidth));
}));
done();
