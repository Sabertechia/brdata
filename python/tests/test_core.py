import pytest

from brdata import boleto, cnpj, cpf, holidays, money, phone, pix


def test_cpf():
    assert cpf.is_valid("529.982.247-25")
    assert not cpf.is_valid("111.111.111-11")
    assert cpf.format("52998224725") == "529.982.247-25"
    assert cpf.is_valid(cpf.generate())


def test_cnpj():
    assert cnpj.is_valid("11.222.333/0001-81")
    assert cnpj.is_valid("12.ABC.345/01DE-35")
    assert not cnpj.is_valid("11.222.333/0001-80")


def test_phone():
    assert phone.to_e164("(11) 98765-4321") == "+5511987654321"
    assert phone.kind("1134567890") == "landline"
    assert not phone.is_valid("(10) 3456-7890")


def test_pix_roundtrip():
    payload = pix.build(key="a@b.com", merchant="ACME", city="RIO", amount=10.5, txid="X1")
    assert pix.is_valid(payload)
    parsed = pix.parse(payload)
    assert parsed.amount == 10.5 and parsed.txid == "X1"
    with pytest.raises(ValueError):
        pix.parse(payload.replace("10.50", "1.50"))


def test_boleto():
    barcode = "34199790010104351004791020150008291070026000"
    line = boleto.to_digitable(barcode)
    assert len(line) == 47
    assert boleto.to_barcode(line) == barcode
    assert boleto.is_valid_digitable(line)


def test_holidays():
    assert holidays.easter(2026).isoformat() == "2026-04-05"
    assert holidays.is_holiday("2026-04-03")
    assert holidays.add_business_days("2026-04-02", 1) == "2026-04-06"


def test_money():
    assert money.parse("R$ 1.234,56") == 1234.56
    assert money.format(1234.56) == "R$ 1.234,56"
    assert money.installments(100, 3) == [33.34, 33.33, 33.33]
