"""PIX BR Code (EMV) payload builder and parser with CRC16-CCITT."""

from __future__ import annotations

from dataclasses import dataclass


def _tlv(tag: str, value: str) -> str:
    if len(value) > 99:
        raise ValueError(f"Field {tag} is too long")
    return f"{tag}{len(value):02d}{value}"


def crc16(payload: str) -> str:
    crc = 0xFFFF
    for ch in payload:
        crc ^= ord(ch) << 8
        for _ in range(8):
            crc = ((crc << 1) ^ 0x1021) & 0xFFFF if crc & 0x8000 else (crc << 1) & 0xFFFF
    return f"{crc:04X}"


def build(*, key: str, merchant: str, city: str, amount: float | None = None,
          txid: str | None = None, description: str | None = None) -> str:
    key = key.strip()
    merchant = merchant.strip()[:25].upper()
    city = city.strip()[:15].upper()
    if not key or not merchant or not city:
        raise ValueError("key, merchant and city are required")
    if amount is not None and amount <= 0:
        raise ValueError("Invalid amount")

    account = _tlv("00", "br.gov.bcb.pix") + _tlv("01", key)
    if description:
        account += _tlv("02", description[:72])

    txid = "".join(c for c in (txid or "***") if c.isalnum())[:25] or "***"
    payload = "".join([
        _tlv("00", "01"),
        _tlv("01", "12"),
        _tlv("26", account),
        _tlv("52", "0000"),
        _tlv("53", "986"),
        _tlv("54", f"{amount:.2f}") if amount is not None else "",
        _tlv("58", "BR"),
        _tlv("59", merchant),
        _tlv("60", city),
        _tlv("62", _tlv("05", txid)),
        "6304",
    ])
    return payload + crc16(payload)


def _read(payload: str) -> dict[str, str]:
    out: dict[str, str] = {}
    i = 0
    while i + 4 <= len(payload):
        tag, size = payload[i:i + 2], int(payload[i + 2:i + 4])
        out[tag] = payload[i + 4:i + 4 + size]
        i += 4 + size
    return out


@dataclass
class Parsed:
    key: str
    merchant: str
    city: str
    amount: float | None = None
    txid: str | None = None
    description: str | None = None


def parse(payload: str) -> Parsed:
    clean = payload.strip()
    if len(clean) < 30:
        raise ValueError("Payload too short")
    if crc16(clean[:-4]) != clean[-4:].upper():
        raise ValueError("CRC mismatch")
    root = _read(clean[:-4])
    account = _read(root.get("26", ""))
    extra = _read(root.get("62", ""))
    amount = float(root["54"]) if "54" in root else None
    return Parsed(
        key=account.get("01", ""),
        merchant=root.get("59", ""),
        city=root.get("60", ""),
        amount=amount,
        txid=extra.get("05"),
        description=account.get("02"),
    )


def is_valid(payload: str) -> bool:
    try:
        parse(payload)
        return True
    except ValueError:
        return False
