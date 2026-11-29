/**
 * Brazilian money: parsing "R$ 1.234,56" style strings and formatting BRL.
 * @module brdata/money
 */

/** Parse a localized amount into a number. Accepts 1.234,56 and 1234.56. */
export function parse(value: string | number): number {
  if (typeof value === 'number') return value;
  let text = String(value ?? '').replace(/[R$\s]/gi, '').replace(/[^\d.,-]/g, '');
  if (!text) throw new Error('Empty amount');
  const negative = text.startsWith('-');
  text = text.replace('-', '');
  const lastComma = text.lastIndexOf(',');
  const lastDot = text.lastIndexOf('.');
  if (lastComma > lastDot) text = text.replace(/\./g, '').replace(',', '.');
  else if (lastDot > lastComma) text = text.replace(/,/g, '');
  const n = Number(text);
  if (!Number.isFinite(n)) throw new Error(`Invalid amount: ${value}`);
  return negative ? -n : n;
}

/** Format as R$ 1.234,56. */
export function format(value: number, options: { cents?: boolean } = {}): string {
  if (!Number.isFinite(value)) throw new Error('Invalid amount');
  const cents = options.cents !== false;
  const fixed = Math.abs(value).toFixed(cents ? 2 : 0);
  const [int, dec] = fixed.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${value < 0 ? '-' : ''}R$ ${grouped}${dec ? `,${dec}` : ''}`;
}

/** Round half away from zero to `places` decimals. */
export function round(value: number, places = 2): number {
  const factor = 10 ** places;
  return Math.sign(value) * Math.round(Math.abs(value) * factor) / factor;
}

/** Split an amount into installments, correcting the remainder on the first. */
export function installments(total: number, count: number): number[] {
  if (!Number.isInteger(count) || count < 1) throw new Error('count must be a positive integer');
  const cents = Math.round(total * 100);
  const base = Math.floor(cents / count);
  const rest = cents - base * count;
  return Array.from({ length: count }, (_, i) => (base + (i === 0 ? rest : 0)) / 100);
}
