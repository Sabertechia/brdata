/**
 * CEP — Código de Endereçamento Postal.
 * @module brdata/cep
 */

export interface Address {
  cep: string;
  street: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  ibge?: string;
}

/** Strip everything but digits and cap at 8. */
export function normalize(value: string): string {
  return String(value ?? '').replace(/\D/g, '').slice(0, 8);
}

/** True for an 8 digit CEP that is not all zeros. */
export function isValid(value: string): boolean {
  const cep = normalize(value);
  return cep.length === 8 && !/^0{8}$/.test(cep);
}

/** Format as 00000-000. */
export function format(value: string): string {
  const cep = normalize(value);
  if (cep.length !== 8) throw new Error(`CEP must have 8 digits, got ${cep.length}`);
  return `${cep.slice(0, 5)}-${cep.slice(5)}`;
}

/**
 * Look a CEP up on ViaCEP.
 * @param value CEP with or without mask.
 * @param options.signal AbortSignal for cancellation.
 */
export async function lookup(value: string, options: { signal?: AbortSignal } = {}): Promise<Address | null> {
  const cep = normalize(value);
  if (!isValid(cep)) throw new Error('Invalid CEP');
  const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: options.signal });
  if (!res.ok) throw new Error(`ViaCEP responded ${res.status}`);
  const data = (await res.json()) as Record<string, string> & { erro?: boolean | string };
  if (data.erro) return null;
  return {
    cep: data.cep ?? format(cep),
    street: data.logradouro ?? '',
    complement: data.complemento ?? '',
    district: data.bairro ?? '',
    city: data.localidade ?? '',
    state: data.uf ?? '',
    ibge: data.ibge,
  };
}
