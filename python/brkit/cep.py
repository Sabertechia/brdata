"""CEP validation, formatting and ViaCEP lookup."""

from __future__ import annotations

import json
import re
import urllib.request

_DIGITS = re.compile(r"\D")


def normalize(value: str) -> str:
    return _DIGITS.sub("", str(value or ""))[:8]


def is_valid(value: str) -> bool:
    cep = normalize(value)
    return len(cep) == 8 and cep != "00000000"


def format(value: str) -> str:
    cep = normalize(value)
    if len(cep) != 8:
        raise ValueError(f"CEP must have 8 digits, got {len(cep)}")
    return f"{cep[:5]}-{cep[5:]}"


def lookup(value: str, timeout: float = 5.0) -> dict | None:
    cep = normalize(value)
    if not is_valid(cep):
        raise ValueError("Invalid CEP")
    url = f"https://viacep.com.br/ws/{cep}/json/"
    with urllib.request.urlopen(url, timeout=timeout) as res:  # noqa: S310
        data = json.loads(res.read().decode())
    if data.get("erro"):
        return None
    return {
        "cep": data.get("cep", format(cep)),
        "street": data.get("logradouro", ""),
        "complement": data.get("complemento", ""),
        "district": data.get("bairro", ""),
        "city": data.get("localidade", ""),
        "state": data.get("uf", ""),
        "ibge": data.get("ibge"),
    }
