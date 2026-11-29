"""Brazilian national holidays computed from Easter."""

from __future__ import annotations

from datetime import date, timedelta

_FIXED = [
    (1, 1, "Confraternização Universal"),
    (4, 21, "Tiradentes"),
    (5, 1, "Dia do Trabalho"),
    (9, 7, "Independência do Brasil"),
    (10, 12, "Nossa Senhora Aparecida"),
    (11, 2, "Finados"),
    (11, 15, "Proclamação da República"),
    (11, 20, "Dia Nacional de Zumbi e da Consciência Negra"),
    (12, 25, "Natal"),
]


def easter(year: int) -> date:
    a, b, c = year % 19, year // 100, year % 100
    d, e = b // 4, b % 4
    f = (b + 8) // 25
    g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30
    i, k = c // 4, c % 4
    l = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * l) // 451
    month = (h + l - 7 * m + 114) // 31
    day = ((h + l - 7 * m + 114) % 31) + 1
    return date(year, month, day)


def list(year: int) -> list[dict[str, str]]:
    out = [{"date": date(year, m, d).isoformat(), "name": name} for m, d, name in _FIXED]
    e = easter(year)
    for offset, name in ((-48, "Carnaval (segunda)"), (-47, "Carnaval (terça)"),
                         (-2, "Sexta-feira Santa"), (60, "Corpus Christi")):
        out.append({"date": (e + timedelta(days=offset)).isoformat(), "name": name})
    return sorted(out, key=lambda h: h["date"])


def _as_date(value: date | str) -> date:
    return value if isinstance(value, date) else date.fromisoformat(value)


def is_holiday(value: date | str) -> bool:
    day = _as_date(value)
    return any(h["date"] == day.isoformat() for h in list(day.year))


def is_weekend(value: date | str) -> bool:
    return _as_date(value).weekday() >= 5


def add_business_days(value: date | str, days: int) -> str:
    day = _as_date(value)
    step = 1 if days >= 0 else -1
    left = abs(days)
    while left:
        day += timedelta(days=step)
        if not is_weekend(day) and not is_holiday(day):
            left -= 1
    return day.isoformat()
