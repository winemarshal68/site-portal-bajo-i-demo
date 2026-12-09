import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slotsFor } from '../js/slots.js';
const d = s => new Date(s + 'T10:00:00+01:00');

test('from Monday 2026-12-07 the first mercado slot is Tuesday 2026-12-08 20:00', () => {
  const [first] = slotsFor('mercado', d('2026-12-07'));
  assert.deepEqual([first.date, first.time], ['2026-12-08', '20:00']);
});
test('from Sunday 2026-12-13 the list is non-empty and starts on Tuesday 2026-12-15', () => {
  const s = slotsFor('mercado', d('2026-12-13'));
  assert.ok(s.length > 0); assert.equal(s[0].date, '2026-12-15');
});
test('mercado only Tuesday to Saturday, six evening times', () => {
  const s = slotsFor('mercado', d('2026-12-07'));
  for (const x of s) assert.ok([2,3,4,5,6].includes(new Date(x.date + 'T12:00:00Z').getUTCDay()), x.date);
  assert.deepEqual([...new Set(s.map(x => x.time))], ['20:00','20:30','21:00','21:30','22:00','22:30']);
});
test('barra never on Monday, Friday, Saturday or Sunday, always 13:30, 2-10 places', () => {
  const s = slotsFor('barra', d('2026-12-07'));
  assert.ok(s.length > 0);
  for (const x of s) {
    assert.ok([2,3,4].includes(new Date(x.date + 'T12:00:00Z').getUTCDay()), x.date);
    assert.equal(x.time, '13:30');
    if (!x.full) assert.ok(x.left >= 2 && x.left <= 10, String(x.left));
  }
});
test('exactly one full slot per experience in a 14-day window', () => {
  for (const e of ['mercado', 'barra']) {
    const full = slotsFor(e, d('2026-12-07')).filter(x => x.full);
    assert.equal(full.length, 1, e);
    assert.equal(full[0].left, 0);
  }
});
test('the full mercado slot is the first Friday 21:00, the full barra slot the first Wednesday', () => {
  const m = slotsFor('mercado', d('2026-12-07')).find(x => x.full);
  assert.deepEqual([m.date, m.time], ['2026-12-11', '21:00']);
  const b = slotsFor('barra', d('2026-12-07')).find(x => x.full);
  assert.equal(b.date, '2026-12-09');
});
test('same input gives the same output', () => {
  assert.deepEqual(slotsFor('barra', d('2026-12-07')), slotsFor('barra', d('2026-12-07')));
});
test('Madrid calendar date is used, not UTC (23:30 UTC Monday is already Tuesday in Madrid)', () => {
  const [first] = slotsFor('mercado', new Date('2026-12-07T23:30:00Z'));
  assert.equal(first.date, '2026-12-09');
});
