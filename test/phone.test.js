import test from 'node:test';
import assert from 'node:assert/strict';
import { phone } from '../dist/index.js';

test('normalizes country code and leading zero', () => {
  assert.equal(phone.normalize('+55 (11) 98765-4321'), '11987654321');
  assert.equal(phone.normalize('011 3456-7890'), '1134567890');
});

test('validates DDD and mobile prefix', () => {
  assert.equal(phone.isValid('(11) 98765-4321'), true);
  assert.equal(phone.isValid('(11) 88765-4321'), false);
  assert.equal(phone.isValid('(10) 3456-7890'), false);
});

test('classifies and converts to E.164', () => {
  assert.equal(phone.kind('11987654321'), 'mobile');
  assert.equal(phone.kind('1134567890'), 'landline');
  assert.equal(phone.toE164('11987654321'), '+5511987654321');
});
