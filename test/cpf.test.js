import test from 'node:test';
import assert from 'node:assert/strict';
import { cpf } from '../dist/index.js';

test('validates a known CPF', () => {
  assert.equal(cpf.isValid('529.982.247-25'), true);
});

test('rejects repeated digits and wrong check digits', () => {
  assert.equal(cpf.isValid('111.111.111-11'), false);
  assert.equal(cpf.isValid('529.982.247-24'), false);
  assert.equal(cpf.isValid('123'), false);
});

test('formats and normalizes', () => {
  assert.equal(cpf.format('52998224725'), '529.982.247-25');
  assert.equal(cpf.normalize('529.982.247-25'), '52998224725');
  assert.throws(() => cpf.format('123'));
});

test('generates valid CPFs', () => {
  for (let i = 0; i < 50; i++) assert.equal(cpf.isValid(cpf.generate()), true);
});
