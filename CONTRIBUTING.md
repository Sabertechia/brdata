# Contributing to brdata

Thanks for helping. This project exists so that nobody has to copy CPF/CNPJ/PIX snippets from Stack Overflow again.

## Ground rules

- Zero runtime dependencies. A PR that adds one needs a very good reason.
- Public functions are typed, documented with JSDoc, and covered by a test.
- `isValid*` never throws. `format*` throws on bad input.
- English in code and comments. This file is the only exception.

## Workflow

1. Open an issue describing the bug or the module you want to add.
2. Fork, create a branch (`feat/cnh` or `fix/pix-crc`).
3. Run `npm test` (or `pytest`) and make sure everything passes.
4. Open a PR. One topic per PR.

## Adding a module

Every module is `src/<name>.ts` + `test/<name>.test.js` + one line in `src/index.ts`.
Mirror it in `python/brdata/<name>.py` with the same semantics.

## Checklist

- [ ] Tests cover the happy path, the edge cases and the invalid input
- [ ] No new dependency
- [ ] Docs updated (README table + JSDoc)
- [ ] `npm test` green

## Commit style

Conventional Commits: `feat: add cnh module`, `fix: honour 10/11 rule on boleto DV`.

By contributing you agree to the [Code of Conduct](CODE_OF_CONDUCT.md) and to license your work under MIT.
