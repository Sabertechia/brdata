<div align="center">

# brdata

**Zero-dependency toolkit for Brazilian data: CPF, CNPJ, CEP, phone numbers, PIX BR Code, boleto and holidays.**

[![CI](https://github.com/Sabertechia/brdata/actions/workflows/ci.yml/badge.svg)](https://github.com/Sabertechia/brdata/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@sabertechia/brdata.svg)](https://www.npmjs.com/package/@sabertechia/brdata)
[![PyPI](https://img.shields.io/pypi/v/brdata.svg)](https://pypi.org/project/brdata/)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![node](https://img.shields.io/node/v/@sabertechia/brdata.svg)](package.json)

[Documentation](https://sabertechia.github.io/brdata/) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

</div>

---

Every Brazilian product re-implements the same boring, error-prone primitives: CPF check digits, CNPJ validation, CEP masks, DDD tables, PIX payloads, boleto check digits, holiday calendars. Usually copied from a five-year-old Stack Overflow answer, usually wrong on the edge cases.

`brdata` is that layer, done once, tested, typed, and free of dependencies — no `left-pad`, no `moment`, no runtime coupling. Ship the same behaviour on Node and Python.

## Install

```bash
npm install @sabertechia/brdata
# or
pip install brdata
```

Requires Node 18+ (uses the built-in `fetch`) or Python 3.10+.

## Why

| | Copy & paste | `brdata` |
|---|---|---|
| CPF/CNPJ check digits | wrong on repeated digits, no alphanumeric CNPJ | mod-11 verified, both formats |
| Alphanumeric CNPJ (2026) | not supported anywhere | `cnpj.isValid('12.ABC.345/01DE-35')` |
| PIX payloads | hand-built string, broken CRC | EMV TLV builder + CRC16 + parser |
| Boleto | DV bugs that cost money | mod-11 on every field, both directions |
| Holidays | hardcoded list that rots | computed from Easter, every year |
| Bundle size | varies | zero dependencies |

## Usage

### CPF

```ts
import { cpf } from '@sabertechia/brdata';

cpf.isValid('529.982.247-25');   // true
cpf.format('52998224725');       // '529.982.247-25'
cpf.generate();                  // '714.235.908-05'
```

### CNPJ (numeric and alphanumeric)

```ts
import { cnpj } from '@sabertechia/brdata';

cnpj.isValid('11.222.333/0001-81');  // true
cnpj.isValid('12.ABC.345/01DE-35');  // true — alphanumeric CNPJ
cnpj.format('11222333000181');       // '11.222.333/0001-81'
```

### CEP

```ts
import { cep } from '@sabertechia/brdata';

cep.isValid('20040-020');            // true
cep.format('20040020');              // '20040-020'
const address = await cep.lookup('01310-100');
// { city: 'São Paulo', state: 'SP', ... } via ViaCEP
```

### Phone numbers

```ts
import { phone } from '@sabertechia/brdata';

phone.isValid('(11) 98765-4321');   // true — checks the DDD table and the 9 prefix
phone.toE164('(11) 98765-4321');    // '+5511987654321'
phone.kind('1134567890');           // 'landline'
```

### PIX (BR Code)

```ts
import { pix } from '@sabertechia/brdata';

const payload = pix.build({
  key: 'billing@example.com',
  merchant: 'ACME LTDA',
  city: 'SAO PAULO',
  amount: 149.9,
  txid: 'ORDER-42',
});

pix.isValid(payload);  // true
pix.parse(payload);    // { key, merchant, city, amount, txid }
```

### Boleto

```ts
import { boleto } from '@sabertechia/brdata';

boleto.toDigitable(barcode44);   // 47 digit line with field check digits
boleto.toBarcode(digitable47);   // back to the 44 digit barcode
boleto.isValidDigitable(line);   // verifies all four check digits
```

### Holidays

```ts
import { holidays } from '@sabertechia/brdata';

holidays.isHoliday('2026-04-03');        // true — Sexta-feira Santa
holidays.addBusinessDays('2026-04-02', 1); // '2026-04-06'
holidays.list(2026);                     // all national holidays, computed
```

### Money

```ts
import { money } from '@sabertechia/brdata';

money.parse('R$ 1.234,56');   // 1234.56
money.format(1234.56);        // 'R$ 1.234,56'
money.installments(100, 3);   // [33.34, 33.33, 33.33]
```

## Python

The same API, snake_case:

```python
from brdata import cpf, pix

cpf.is_valid("529.982.247-25")   # True
pix.build(key="billing@example.com", merchant="ACME LTDA", city="SAO PAULO", amount=149.9)
```

## Design rules

1. **Zero runtime dependencies.** Nothing to audit, nothing to break.
2. **Validation never throws, formatting does.** `isValid` returns a boolean; `format` throws on bad input so bugs surface early.
3. **Normalize before compare.** Masks, spaces and country codes never change the result.
4. **No network by default.** Only `cep.lookup` touches the network, and it accepts an `AbortSignal`.
5. **Everything typed.** TypeScript types ship with the package; Python ships `.pyi` stubs.

## Scope

In scope: document, address, phone, payment and calendar primitives for Brazil.

Out of scope: HTTP clients, UI components, state management, anything that needs a dependency.

## Contributing

Good first issues are labelled [`good first issue`](https://github.com/Sabertechia/brdata/labels/good%20first%20issue). Each module is a single file plus a test file — a new module is a ~30 line diff. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a PR.

## License

MIT © [Herbert Blay Mainoth](https://github.com/Sabertechia) and contributors.

