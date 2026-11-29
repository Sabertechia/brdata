/**
 * Brazilian national holidays, including the movable ones derived from Easter.
 * @module brdata/holidays
 */

const FIXED: ReadonlyArray<[number, number, string]> = [
  [1, 1, 'Confraternização Universal'],
  [4, 21, 'Tiradentes'],
  [5, 1, 'Dia do Trabalho'],
  [9, 7, 'Independência do Brasil'],
  [10, 12, 'Nossa Senhora Aparecida'],
  [11, 2, 'Finados'],
  [11, 15, 'Proclamação da República'],
  [11, 20, 'Dia Nacional de Zumbi e da Consciência Negra'],
  [12, 25, 'Natal'],
];

/** Gregorian Easter Sunday (Meeus/Jones/Butcher). */
export function easter(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Every national holiday of a year, as YYYY-MM-DD. */
export function list(year: number): Array<{ date: string; name: string }> {
  const out = FIXED.map(([m, d, name]) => ({ date: `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, name }));
  const e = easter(year);
  const shift = (days: number, name: string) => {
    const d = new Date(e.getTime() + days * 86400000);
    out.push({ date: iso(d), name });
  };
  shift(-48, 'Carnaval (segunda)');
  shift(-47, 'Carnaval (terça)');
  shift(-2, 'Sexta-feira Santa');
  shift(60, 'Corpus Christi');
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

/** True when the given date is a national holiday. */
export function isHoliday(date: Date | string): boolean {
  const value = typeof date === 'string' ? date : iso(date);
  return list(Number(value.slice(0, 4))).some((h) => h.date === value);
}

/** True for Saturday or Sunday. */
export function isWeekend(date: Date | string): boolean {
  const d = typeof date === 'string' ? new Date(`${date}T12:00:00Z`) : date;
  return d.getUTCDay() === 0 || d.getUTCDay() === 6;
}

/** Add business days, skipping weekends and national holidays. */
export function addBusinessDays(date: Date | string, days: number): string {
  const d = typeof date === 'string' ? new Date(`${date}T12:00:00Z`) : new Date(date);
  let left = Math.abs(days);
  const step = days >= 0 ? 1 : -1;
  while (left > 0) {
    d.setUTCDate(d.getUTCDate() + step);
    if (!isWeekend(d) && !isHoliday(iso(d))) left--;
  }
  return iso(d);
}
