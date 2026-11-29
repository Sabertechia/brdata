"""brdata — utilitários zero-dependência para dados brasileiros."""

from . import boleto, cep, cnpj, cpf, holidays, money, phone, pix

__version__ = "1.0.0"
__all__ = ["boleto", "cep", "cnpj", "cpf", "holidays", "money", "phone", "pix"]
