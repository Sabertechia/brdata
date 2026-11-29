/**
 * CNPJ — Cadastro Nacional da Pessoa Jurídica.
 *
 * Supports the classic 14 digit format and the alphanumeric CNPJ
 * (12 alphanumeric characters + 2 numeric check digits) used from 2026 on.
 * @module brdata/cnpj
 */

const WEIGHTS_1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const WEIGHTS_2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

/** Keep only 0-9, A-Z. */
export function normalize(value: string): string {
  return String(value ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '');
}

function charValue(ch: string): number {
  return ch.charCodeAt(0) - 48; // '0'..'9' => 0..9, 'A'..'Z' => 17..42
}

function checkDigit(base: string, weights: number[]): number {
  let sum = 0;
  for (let i = 0; i < weights.length; i++) sum += charValue(base[i]) * weights[i];
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

/** True when the value is a valid CNPJ (numeric or alphanumeric). */
export function isValid(value: string): boolean {
  const cnpj = normalize(value);
  if (cnpj.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(cnpj)) return false;
  const base = cnpj.slice(0, 12);
  const first = checkDigit(base, WEIGHTS_1);
  const second = checkDigit(base + first, WEIGHTS_2);
  return cnpj[12] === String(first) && cnpj[13] === String(second);
}

/** Format as 00.000.000/0000-00. Throws on invalid length. */
export function format(value: string): string {
  const cnpj = normalize(value);
  if (cnpj.length !== 14) throw new Error(`CNPJ must have 14 characters, got ${cnpj.length}`);
  return `${cnpj.slice(0, 2)}.${cnpj.slice(2, 5)}.${cnpj.slice(5, 8)}/${cnpj.slice(8, 12)}-${cnpj.slice(12)}`;
}

/** Generate a random valid CNPJ (numeric). */
export function generate(formatted = false): string {
  let base = '';
  for (let i = 0; i < 8; i++) base += Math.floor(Math.random() * 10);
  base += '0001';
  const first = checkDigit(base, WEIGHTS_1);
  const second = checkDigit(base + first, WEIGHTS_2);
  const cnpj = `${base}${first}${second}`;
  return formatted ? format(cnpj) : cnpj;
}
