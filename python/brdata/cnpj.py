"""CNPJ validation and formatting, numeric and alphanumeric."""

from __future__ import annotations

import random
import re

_W1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
_W2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
_ALNUM = re.compile(r"[^0-9A-Z]")


def normalize(value: str) -> str:
    return _ALNUM.sub("", str(value or "").upper())


def _digit(base: str, weights: list[int]) -> int:
    total = sum((ord(ch) - 48) * w for ch, w in zip(base, weights))
    rest = total % 11
    return 0 if rest < 2 else 11 - rest


def is_valid(value: str) -> bool:
    cnpj = normalize(value)
    if len(cnpj) != 14 or len(set(cnpj)) == 1:
        return False
    base = cnpj[:12]
    first = _digit(base, _W1)
    second = _digit(base + str(first), _W2)
    return cnpj[12] == str(first) and cnpj[13] == str(second)


def format(value: str) -> str:
    cnpj = normalize(value)
    if len(cnpj) != 14:
        raise ValueError(f"CNPJ must have 14 characters, got {len(cnpj)}")
    return f"{cnpj[:2]}.{cnpj[2:5]}.{cnpj[5:8]}/{cnpj[8:12]}-{cnpj[12:]}"


def generate(formatted: bool = False) -> str:
    base = "".join(str(random.randint(0, 9)) for _ in range(8)) + "0001"
    first = _digit(base, _W1)
    second = _digit(base + str(first), _W2)
    cnpj = f"{base}{first}{second}"
    return format(cnpj) if formatted else cnpj
