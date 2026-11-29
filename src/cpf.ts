/**
 * CPF — Cadastro de Pessoas Físicas.
 *
 * Validation, formatting, normalization and generation. Zero dependencies.
 * @module brdata/cpf
 */

const DIGITS = /\D/g;

/** Strip every non-digit from the input. */
export function normalize(value: string): string {
  return String(value ?? '').replace(DIGITS, '');
}

/** True when the value is a well formed, mod-11 valid CPF. */
export function isValid(value: string): boolean {
  const cpf = normalize(value);
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  return checkDigit(cpf.slice(0, 9)) === Number(cpf[9]) &&
    checkDigit(cpf.slice(0, 10)) === Number(cpf[10]);
}

/** Format as 000.000.000-00. Throws on invalid length. */
export function format(value: string): string {
  const cpf = normalize(value);
  if (cpf.length !== 11) throw new Error(`CPF must have 11 digits, got ${cpf.length}`);
  return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9)}`;
}

/** Format if valid, otherwise return the normalized input. */
export function formatSafe(value: string): string {
  const cpf = normalize(value);
  return isValid(cpf) ? format(cpf) : cpf;
}

/** Two mod-11 check digits for a 9 or 10 digit base. */
export function checkDigit(base: string): number {
  const digits = normalize(base);
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    sum += Number(digits[i]) * (digits.length + 1 - i);
  }
  const rest = (sum * 10) % 11;
  return rest === 10 ? 0 : rest;
}

/** Generate a random, valid CPF. `formatted` returns 000.000.000-00. */
export function generate(formatted = false): string {
  let base = '';
  for (let i = 0; i < 9; i++) base += Math.floor(Math.random() * 10);
  const first = checkDigit(base);
  const second = checkDigit(base + first);
  const cpf = `${base}${first}${second}`;
  return formatted ? format(cpf) : cpf;
}
