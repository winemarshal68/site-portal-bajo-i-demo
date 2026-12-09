import { chromium } from 'playwright';
export const BASE = 'http://localhost:8080';
export const DESKTOP = { width: 1440, height: 900 };
export const PHONE = { width: 390, height: 844 };
let failures = 0;
export async function check(name, fn) {
  try { await fn(); console.log('  ok   ' + name); }
  catch (e) { failures++; console.log('  FAIL ' + name + '\n       ' + (e.message || e).split('\n')[0]); }
}
export async function withPage(opts, fn) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  try { return await fn(page, errors, ctx); } finally { await browser.close(); }
}
export function done() { if (failures) { console.log(`${failures} failed`); process.exit(1); } console.log('all passed'); }
