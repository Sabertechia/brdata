import test from 'node:test';
import assert from 'node:assert/strict';
import { pix } from '../dist/index.js';

const payload = pix.build({
  key: 'herbert@sabertechia.com.br',
  merchant: 'SaberTech',
  city: 'Rio de Janeiro',
  amount: 149.9,
  txid: 'PEDIDO123',
});

test('builds a payload with a valid CRC', () => {
  assert.equal(pix.isValid(payload), true);
  assert.equal(payload.slice(-4), pix.crc16(payload.slice(0, -4)));
});

test('round trips', () => {
  const parsed = pix.parse(payload);
  assert.equal(parsed.key, 'herbert@sabertechia.com.br');
  assert.equal(parsed.amount, 149.9);
  assert.equal(parsed.merchant, 'SABERTECH');
  assert.equal(parsed.txid, 'PEDIDO123');
});

test('rejects tampered payloads', () => {
  assert.equal(pix.isValid(payload.replace('149.90', '1.90')), false);
  assert.equal(pix.isValid('nope'), false);
});
