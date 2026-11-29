/**
 * Brazilian phone numbers: validation, E.164 normalization and formatting.
 * @module brdata/phone
 */

/** DDDs in use. */
const AREA_CODES = new Set([
  11,12,13,14,15,16,17,18,19,21,22,24,27,28,31,32,33,34,35,37,38,
  41,42,43,44,45,46,47,48,49,51,53,54,55,61,62,63,64,65,66,67,68,69,
  71,73,74,75,77,79,81,82,83,84,85,86,87,88,89,91,92,93,94,95,96,97,98,99,
]);

export type PhoneKind = 'mobile' | 'landline';

/** Digits only, country code 55 stripped, leading zero stripped. */
export function normalize(value: string): string {
  let digits = String(value ?? '').replace(/\D/g, '');
  if (digits.startsWith('0055')) digits = digits.slice(4);
  else if (digits.startsWith('55') && digits.length > 11) digits = digits.slice(2);
  return digits.replace(/^0/, '');
}

/** True for a 10/11 digit number with a valid DDD. */
export function isValid(value: string): boolean {
  const phone = normalize(value);
  if (phone.length !== 10 && phone.length !== 11) return false;
  if (!AREA_CODES.has(Number(phone.slice(0, 2)))) return false;
  const subscriber = phone.slice(2);
  if (subscriber.length === 9 && subscriber[0] !== '9') return false;
  return !/^(\d)\1+$/.test(subscriber);
}

/** 'mobile' when the subscriber starts with 9, otherwise 'landline'. */
export function kind(value: string): PhoneKind | null {
  if (!isValid(value)) return null;
  return normalize(value).length === 11 ? 'mobile' : 'landline';
}

/** Normalize to E.164 (+5511987654321). Throws when invalid. */
export function toE164(value: string): string {
  if (!isValid(value)) throw new Error(`Invalid phone: ${value}`);
  return `+55${normalize(value)}`;
}

/** Format as (11) 98765-4321 or (11) 3456-7890. */
export function format(value: string): string {
  const phone = normalize(value);
  if (!isValid(phone)) throw new Error(`Invalid phone: ${value}`);
  const ddd = phone.slice(0, 2);
  const rest = phone.slice(2);
  const cut = rest.length === 9 ? 5 : 4;
  return `(${ddd}) ${rest.slice(0, cut)}-${rest.slice(cut)}`;
}

/** Format for display, or the raw input when it is not a valid number. */
export function formatSafe(value: string): string {
  return isValid(value) ? format(value) : String(value ?? '');
}
