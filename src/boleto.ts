/**
 * Boleto — conversion between the 44 digit barcode and the 47 digit
 * digitable line, with mod-11 check digit verification.
 * @module brdata/boleto
 */

const onlyDigits = (v: string) => String(v ?? '').replace(/\D/g, '');

/** mod-11 check digit; results 10 and 11 collapse to 1. */
export function checkDigit(sequence: string): number {
  let weight = 2;
  let sum = 0;
  for (let i = sequence.length - 1; i >= 0; i--) {
    sum += Number(sequence[i]) * weight;
    weight = weight === 9 ? 2 : weight + 1;
  }
  const rest = sum % 11;
  return rest === 0 || rest === 1 ? 1 : 11 - rest;
}

/** mod-11 general check digit for the barcode without its own digit. */
export function generalDigit(barcodeWithoutDigit: string): number {
  return checkDigit(barcodeWithoutDigit);
}

/** Turn a 44 digit barcode into the 47 digit digitable line. */
export function toDigitable(barcode: string): string {
  const b = onlyDigits(barcode);
  if (b.length !== 44) throw new Error(`Barcode must have 44 digits, got ${b.length}`);
  const free = b.slice(19);
  const field1 = b.slice(0, 4) + free.slice(0, 5);
  const field2 = free.slice(5, 15);
  const field3 = free.slice(15, 25);
  return (
    field1 + checkDigit(field1) +
    field2 + checkDigit(field2) +
    field3 + checkDigit(field3) +
    b[4] +
    b.slice(5, 19)
  );
}

/** Turn a 47 digit digitable line into the 44 digit barcode. */
export function toBarcode(digitable: string): string {
  const d = onlyDigits(digitable);
  if (d.length !== 47) throw new Error(`Digitable line must have 47 digits, got ${d.length}`);
  return d.slice(0, 4) + d[32] + d.slice(33, 47) + d.slice(4, 9) + d.slice(10, 20) + d.slice(21, 31);
}

/** True when every field check digit and the general digit match. */
export function isValidDigitable(digitable: string): boolean {
  const d = onlyDigits(digitable);
  if (d.length !== 47) return false;
  const fields = [d.slice(0, 9), d.slice(10, 20), d.slice(21, 31)];
  if (fields.some((f) => checkDigit(f) !== Number(d[d.indexOf(f) + f.length]))) return false;
  const barcode = toBarcode(d);
  return generalDigit(barcode.slice(0, 4) + barcode.slice(5)) === Number(d[32]);
}
