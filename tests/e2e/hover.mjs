import assert from 'node:assert/strict';
import { BASE, DESKTOP, check, withPage, done } from './lib.mjs';
const ty = (page, sel) => page.$eval(sel, el => new DOMMatrix(getComputedStyle(el).transform).m42);

await check('hover and keyboard focus both press the nameplate knob', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/');
  const plate = '.plates a.plate[href="#experiencia"]';
  await page.hover(plate); await page.waitForTimeout(300);
  assert.ok(await ty(page, plate + ' .knob') >= 1, 'hover presses');
  await page.mouse.move(5, 5); await page.waitForTimeout(300);
  await page.focus(plate); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab'); await page.waitForTimeout(300);
  assert.ok(await ty(page, plate + ' .knob') >= 1, 'focus presses');
}));

await check('pointer movement over the hero sets --px/--py', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/');
  await page.mouse.move(1300, 200); await page.waitForTimeout(200);
  const px = await page.$eval('.hero', el => parseFloat(getComputedStyle(el).getPropertyValue('--px')));
  assert.ok(px > 0.5, `--px was ${px}`);
}));

await check('rapid repeat clicks while ringing are ignored, dialogue keeps its pace', () => withPage({ viewport: DESKTOP }, async page => {
  await page.goto(BASE + '/');
  for (let i = 0; i < 3; i++) { await page.click('#timbre'); await page.waitForTimeout(100); }
  await page.waitForTimeout(1350);
  assert.match(await page.textContent('#screen'), /Soy yo/);
  await page.waitForTimeout(6500);
  assert.equal(await page.$eval('#portero', el => el.classList.contains('speaking')), false);
  const pressed = await page.getAttribute('#timbre', 'aria-pressed');
  const open = await page.$eval('#door', el => el.classList.contains('open'));
  assert.equal(pressed === 'true', open);
}));

await check('reduced motion: one click shows the open door at once', () => withPage({ viewport: DESKTOP, reducedMotion: 'reduce' }, async page => {
  await page.goto(BASE + '/'); await page.click('#timbre'); await page.waitForTimeout(100);
  assert.ok(await page.$eval('#door', el => el.classList.contains('open')));
}));

await check('without JavaScript the story text is visible', () => withPage({ viewport: DESKTOP, javaScriptEnabled: false }, async page => {
  await page.goto(BASE + '/'); await page.waitForTimeout(1500);
  const op = await page.$eval('#historia-texto', el => +getComputedStyle(el).opacity);
  assert.ok(op > 0.9, `opacity ${op}`);
}));
done();
