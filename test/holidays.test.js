import test from 'node:test';
import assert from 'node:assert/strict';
import { holidays } from '../dist/index.js';

test('computes easter', () => {
  assert.equal(holidays.easter(2026).toISOString().slice(0, 10), '2026-04-05');
});

test('lists fixed and movable holidays', () => {
  const list = holidays.list(2026).map((h) => h.date);
  assert.ok(list.includes('2026-01-01'));
  assert.ok(list.includes('2026-02-16'));
  assert.ok(list.includes('2026-04-03'));
});

test('skips weekends and holidays when adding business days', () => {
  assert.equal(holidays.addBusinessDays('2026-04-02', 1), '2026-04-06');
  assert.equal(holidays.isWeekend('2026-11-29'), true);
});
