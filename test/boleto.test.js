import test from 'node:test';
import assert from 'node:assert/strict';
import { boleto } from '../dist/index.js';

const barcode = '34199790010104351004791020150008291070026000';

test('converts barcode to digitable line and back', () => {
  const digitable = boleto.toDigitable(barcode);
  assert.equal(digitable.length, 47);
  assert.equal(boleto.toBarcode(digitable), barcode);
  assert.equal(boleto.isValidDigitable(digitable), true);
});

test('rejects invalid input', () => {
  assert.throws(() => boleto.toDigitable('123'));
  assert.equal(boleto.isValidDigitable('0'.repeat(47)), false);
});
