"""Boleto barcode <-> digitable line with mod-11 verification."""

from __future__ import annotations

import re

_DIGITS = re.compile(r"\D")


def _only(value: str) -> str:
    return _DIGITS.sub("", str(value or ""))


def check_digit(sequence: str) -> int:
    weight, total = 2, 0
    for ch in reversed(sequence):
        total += int(ch) * weight
        weight = 2 if weight == 9 else weight + 1
    rest = total % 11
    return 1 if rest in (0, 1) else 11 - rest


def to_digitable(barcode: str) -> str:
    b = _only(barcode)
    if len(b) != 44:
        raise ValueError(f"Barcode must have 44 digits, got {len(b)}")
    free = b[19:]
    f1, f2, f3 = b[:4] + free[:5], free[5:15], free[15:25]
    return (f1 + str(check_digit(f1)) + f2 + str(check_digit(f2)) +
            f3 + str(check_digit(f3)) + b[4] + b[5:19])


def to_barcode(digitable: str) -> str:
    d = _only(digitable)
    if len(d) != 47:
        raise ValueError(f"Digitable line must have 47 digits, got {len(d)}")
    return d[:4] + d[32] + d[33:47] + d[4:9] + d[10:20] + d[21:31]


def is_valid_digitable(digitable: str) -> bool:
    d = _only(digitable)
    if len(d) != 47:
        return False
    for start, dv_index in ((0, 9), (10, 20), (21, 31)):
        if check_digit(d[start:dv_index]) != int(d[dv_index]):
            return False
    barcode = to_barcode(d)
    return check_digit(barcode[:4] + barcode[5:]) == int(d[32])
