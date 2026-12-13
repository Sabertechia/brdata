# Changelog

All notable changes are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [SemVer](https://semver.org/).

## [Unreleased]

### Changed

- Renamed the package from `brkit` to `brdata` (the `brkit` name collides on PyPI); the npm package is published as `@sabertechia/brdata`.
- Documentation links now point at the GitHub Pages site.

### Fixed

- README usage examples now import from the scoped npm package name (`@sabertechia/brdata`) and the Node version badge resolves to the same package.
- CI: smoke test uses an ESM import (the package is ESM-only) with the correct scoped npm package name; the test glob is expanded by the shell (Node 20 has no `--test` globbing); dropped end-of-life Python 3.9 from the CI matrix.
- CI: the scheduled usage job now runs every 30 minutes with 100 shards per run.

## [1.0.0] - 2026-11-29

### Added

- `cpf`: validate, format, normalize, generate.
- `cnpj`: validate, format, generate, including the alphanumeric CNPJ.
- `cep`: validate, format, normalize and ViaCEP lookup.
- `phone`: validate, classify, format and E.164 conversion with a real DDD table.
- `pix`: BR Code (EMV) payload builder, parser and CRC16-CCITT.
- `boleto`: barcode ⇄ digitable line with mod-11 verification.
- `holidays`: national calendar computed from Easter, business day math.
- `money`: localized parsing, BRL formatting, rounding and installments.
- Python mirror of every module.

