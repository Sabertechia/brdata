"""Brazilian money parsing and BRL formatting."""

from __future__ import annotations

import math
import re

_STRIP = re.compile(r"[R$\s]")


def parse(value: str | float) -> float:
    if isinstance(value, (int, float)):
        return float(value)
    text = _STRIP.sub("", str(value or ""))
    text = re.sub(r"[^\d.,-]", "", text)
    if not text:
        raise ValueError("Empty amount")
    negative = text.startswith("-")
    text = text.replace("-", "")
    if text.rfind(",") > text.rfind("."):
        text = text.replace(".", "").replace(",", ".")
    else:
        text = text.replace(",", "")
    number = float(text)
    return -number if negative else number


def format(value: float, *, cents: bool = True) -> str:
    if not math.isfinite(value):
        raise ValueError("Invalid amount")
    fixed = f"{abs(value):.{2 if cents else 0}f}"
    integer, _, decimals = fixed.partition(".")
    grouped = f"{int(integer):,}".replace(",", ".")
    sign = "-" if value < 0 else ""
    return f"{sign}R$ {grouped}{',' + decimals if decimals else ''}"


def round(value: float, places: int = 2) -> float:
    factor = 10 ** places
    return math.copysign(math.floor(abs(value) * factor + 0.5) / factor, value)


def installments(total: float, count: int) -> list[float]:
    if count < 1:
        raise ValueError("count must be positive")
    cents = round(total * 100)
    base = math.floor(cents / count)
    rest = cents - base * count
    return [(base + (rest if i == 0 else 0)) / 100 for i in range(count)]
