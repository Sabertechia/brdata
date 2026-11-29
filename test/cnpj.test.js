import test from 'node:test';
import assert from 'node:assert/strict';
import { cnpj } from '../dist/index.js';

test('validates a known CNPJ', () => {
  assert.equal(cnpj.isValid('11.222.333/0001-81'), true);
});

test('validates an alphanumeric CNPJ', () => {
  assert.equal(cnpj.isValid('12.ABC.345/01DE-35'), true);
});

test('rejects invalid input', () => {
  assert.equal(cnpj.isValid('11.222.333/0001-80'), false);
  assert.equal(cnpj.isValid('00000000000000'), false);
});

test('generates valid CNPJs', () => {
  for (let i = 0; i < 50; i++) assert.equal(cnpj.isValid(cnpj.generate()), true);
});
