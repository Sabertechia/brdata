/**
 * PIX — BR Code (EMV QRCPS-MPM) payload building and parsing.
 *
 * The payload follows the Banco Central do Brasil BR Code spec: TLV fields,
 * CRC16-CCITT (0x1021) checksum and an EMV merchant account template.
 * @module brdata/pix
 */

export interface PixOptions {
  /** PIX key: CPF/CNPJ, email, phone (+5511...) or random UUID. */
  key: string;
  /** Merchant name, max 25 chars. */
  merchant: string;
  /** Merchant city, max 15 chars. */
  city: string;
  /** Amount in BRL. Omit for an open amount. */
  amount?: number;
  /** Transaction id (txid), max 25 alphanumeric chars. Defaults to `***`. */
  txid?: string;
  /** Description, max 72 chars. */
  description?: string;
}

export interface PixParsed {
  key: string;
  merchant: string;
  city: string;
  amount?: number;
  txid?: string;
  description?: string;
}

function tlv(id: string, value: string): string {
  const size = value.length.toString().padStart(2, '0');
  if (value.length > 99) throw new Error(`Field ${id} is too long (${value.length} > 99)`);
  return `${id}${size}${value}`;
}

/** EMV CRC16-CCITT, polynomial 0x1021, initial value 0xFFFF. */
export function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Build a static PIX payload (BR Code). */
export function build(options: PixOptions): string {
  const key = options.key.trim();
  const merchant = options.merchant.trim().slice(0, 25).toUpperCase();
  const city = options.city.trim().slice(0, 15).toUpperCase();
  if (!key) throw new Error('PIX key is required');
  if (!merchant) throw new Error('Merchant name is required');
  if (!city) throw new Error('Merchant city is required');

  let amount = '';
  if (options.amount !== undefined) {
    if (!Number.isFinite(options.amount) || options.amount <= 0) throw new Error('Invalid amount');
    amount = options.amount.toFixed(2);
  }

  const account = tlv('00', 'br.gov.bcb.pix') + tlv('01', key) +
    (options.description ? tlv('02', options.description.slice(0, 72)) : '');

  const payload = [
    tlv('00', '01'),
    tlv('01', '12'),
    tlv('26', account),
    tlv('52', '0000'),
    tlv('53', '986'),
    amount ? tlv('54', amount) : '',
    tlv('58', 'BR'),
    tlv('59', merchant),
    tlv('60', city),
    tlv('62', tlv('05', options.txid?.replace(/[^0-9A-Za-z]/g, '').slice(0, 25) || '***')),
    '6304',
  ].join('');

  return payload + crc16(payload);
}

function readTlv(payload: string): Record<string, string> {
  const out: Record<string, string> = {};
  let i = 0;
  while (i + 4 <= payload.length) {
    const id = payload.slice(i, i + 2);
    const size = Number(payload.slice(i + 2, i + 4));
    if (Number.isNaN(size)) break;
    out[id] = payload.slice(i + 4, i + 4 + size);
    i += 4 + size;
  }
  return out;
}

/** Parse and verify a PIX payload. Throws when the CRC fails. */
export function parse(payload: string): PixParsed {
  const clean = payload.trim();
  if (clean.length < 30) throw new Error('Payload too short');
  const body = clean.slice(0, -4);
  const expected = clean.slice(-4).toUpperCase();
  if (crc16(body) !== expected) throw new Error('CRC mismatch');

  const root = readTlv(body);
  const account = readTlv(root['26'] ?? '');
  const extra = readTlv(root['62'] ?? '');
  const amount = root['54'] ? Number(root['54']) : undefined;

  return {
    key: account['01'] ?? '',
    merchant: root['59'] ?? '',
    city: root['60'] ?? '',
    ...(amount !== undefined && Number.isFinite(amount) ? { amount } : {}),
    ...(extra['05'] ? { txid: extra['05'] } : {}),
    ...(account['02'] ? { description: account['02'] } : {}),
  };
}

/** True when the payload parses and the checksum matches. */
export function isValid(payload: string): boolean {
  try {
    parse(payload);
    return true;
  } catch {
    return false;
  }
}
