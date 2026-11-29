import test from 'node:test';
import assert from 'node:assert/strict';
import { cep } from '../dist/index.js';

test('normalizes and formats', () => {
  assert.equal(cep.normalize('20.040-020'), '20040020');
  assert.equal(cep.format('20040020'), '20040-020');
});

test('validates', () => {
  assert.equal(cep.isValid('20040-020'), true);
  assert.equal(cep.isValid('00000000'), false);
  assert.equal(cep.isValid('123'), false);
});

test('looks up a real CEP', async () => {
  const address = await cep.lookup('01310-100');
  assert.equal(address.state, 'SP');
  assert.match(address.city, /Paulo/);
});
