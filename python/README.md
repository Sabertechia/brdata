# brdata (Python)

Zero-dependency toolkit for Brazilian data. Same API as the npm package, snake_case.

```python
from brdata import cpf, cnpj, cep, phone, pix, boleto, holidays, money

cpf.is_valid("529.982.247-25")     # True
cnpj.is_valid("12.ABC.345/01DE-35")  # True
phone.to_e164("(11) 98765-4321")   # '+5511987654321'
pix.build(key="a@b.com", merchant="ACME", city="SAO PAULO", amount=10)
holidays.is_holiday("2026-04-03")  # True
money.format(1234.56)              # 'R$ 1.234,56'
```

Full docs: <https://sabertechia.github.io/brdata/>. License: MIT.
