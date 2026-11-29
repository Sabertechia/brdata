"""Brazilian phone numbers: validation, E.164 and formatting."""

from __future__ import annotations

import re

_DIGITS = re.compile(r"\D")
_AREA_CODES = {
    11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38,
    41, 42, 43, 44, 45, 46, 47, 48, 49, 51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68,
    69, 71, 73, 74, 75, 77, 79, 81, 82, 83, 84, 85, 86, 87, 88, 89, 91, 92, 93, 94, 95,
    96, 97, 98, 99,
}


def normalize(value: str) -> str:
    digits = _DIGITS.sub("", str(value or ""))
    if digits.startswith("0055"):
        digits = digits[4:]
    elif digits.startswith("55") and len(digits) > 11:
        digits = digits[2:]
    return digits[1:] if digits.startswith("0") else digits


def is_valid(value: str) -> bool:
    phone = normalize(value)
    if len(phone) not in (10, 11):
        return False
    if int(phone[:2]) not in _AREA_CODES:
        return False
    subscriber = phone[2:]
    if len(subscriber) == 9 and subscriber[0] != "9":
        return False
    return len(set(subscriber)) > 1


def kind(value: str) -> str | None:
    if not is_valid(value):
        return None
    return "mobile" if len(normalize(value)) == 11 else "landline"


def to_e164(value: str) -> str:
    if not is_valid(value):
        raise ValueError(f"Invalid phone: {value}")
    return f"+55{normalize(value)}"


def format(value: str) -> str:
    phone = normalize(value)
    if not is_valid(phone):
        raise ValueError(f"Invalid phone: {value}")
    ddd, rest = phone[:2], phone[2:]
    cut = 5 if len(rest) == 9 else 4
    return f"({ddd}) {rest[:cut]}-{rest[cut:]}"
