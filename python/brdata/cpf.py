"""CPF validation, formatting and generation."""

from __future__ import annotations

import random
import re

_DIGITS = re.compile(r"\D")


def normalize(value: str) -> str:
    return _DIGITS.sub("", str(value or ""))


def check_digit(base: str) -> int:
    digits = normalize(base)
    total = sum(int(d) * (len(digits) + 1 - i) for i, d in enumerate(digits))
    rest = (total * 10) % 11
    return 0 if rest == 10 else rest


def is_valid(value: str) -> bool:
    cpf = normalize(value)
    if len(cpf) != 11 or len(set(cpf)) == 1:
        return False
    return check_digit(cpf[:9]) == int(cpf[9]) and check_digit(cpf[:10]) == int(cpf[10])


def format(value: str) -> str:
    cpf = normalize(value)
    if len(cpf) != 11:
        raise ValueError(f"CPF must have 11 digits, got {len(cpf)}")
    return f"{cpf[:3]}.{cpf[3:6]}.{cpf[6:9]}-{cpf[9:]}"


def format_safe(value: str) -> str:
    cpf = normalize(value)
    return format(cpf) if is_valid(cpf) else cpf


def generate(formatted: bool = False) -> str:
    base = "".join(str(random.randint(0, 9)) for _ in range(9))
    first = check_digit(base)
    second = check_digit(base + str(first))
    cpf = f"{base}{first}{second}"
    return format(cpf) if formatted else cpf
