# Security policy

## Supported versions

The latest minor of the current major receives fixes.

## Reporting

Mail <Mainoth@sabertechia.com.br> with the payload and the affected version. Do not open a public issue before a fix ships. Expect an answer within 72 hours.

## Notes

`brdata` does no I/O except `cep.lookup`, which calls ViaCEP over HTTPS. PIX payloads are strings; signing happens on the PSP side.
