"""Paquete para definir, verificar y documentar cálculos de ingeniería reproducibles.
/ Package to define, verify, and document reproducible engineering calculations.
"""

__version__ = "1.3.0"

from .core.project import Project
from .core.models import Variable, EquationDef, Check, Assumption, Reference

__all__ = ["Project", "Variable", "EquationDef", "Check", "Assumption", "Reference"]
