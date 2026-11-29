import test from 'node:test';
import assert from 'node:assert/strict';
import { money } from '../dist/index.js';

test('parses localized amounts', () => {
  assert.equal(money.parse('R$ 1.234,56'), 1234.56);
  assert.equal(money.parse('1234.56'), 1234.56);
  assert.equal(money.parse('-10,50'), -10.5);
});

test('formats BRL', () => {
  assert.equal(money.format(1234.56), 'R$ 1.234,56');
  assert.equal(money.format(-10, { cents: false }), '-R$ 10');
  assert.throws(() => money.format(Number.NaN));
});

test('splits installments without losing cents', () => {
  const parts = money.installments(100, 3);
  assert.deepEqual(parts, [33.34, 33.33, 33.33]);
  assert.equal(parts.reduce((a, b) => a + b, 0), 100);
});
