"""Data sintetis perusahaan manufaktur (12 bulan) untuk demonstrasi. Bukan data perusahaan nyata."""
import numpy as np
import pandas as pd


def make_manufacturing_data(seed: int = 7, months: int = 12) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    t = np.arange(months)
    units = 20000 * (1 + 0.003 * t) * rng.normal(1, 0.015, months)
    price = 100_000 * (1 + 0.001 * t)
    material = units * 37_500 * (1 + 0.006 * t) * rng.normal(1, 0.01, months)
    energy = 200e6 * (1 + 0.01 * t) * rng.normal(1, 0.02, months)
    energy[months // 2] *= 1.35                       # lonjakan energi (anomali)
    labor = np.full(months, 350e6)
    overhead = 150e6 * rng.normal(1, 0.01, months)
    other = 50e6 * rng.normal(1, 0.03, months)
    prod = units * 1.02
    return pd.DataFrame({
        "month": pd.period_range("2025-12", periods=months, freq="M").astype(str),
        "units_sold": units.round(), "avg_price": price.round(), "revenue": (units.round() * price.round()),
        "material_cost": material.round(), "energy_cost": energy.round(), "labor_cost": labor,
        "overhead_cost": overhead.round(), "other_cost": other.round(),
        "production_units": prod.round(), "capacity_units": np.full(months, 24000),
        "inventory_units": (4000 + 250 * t).astype(float),
        "defect_rate": 0.018 + 0.0004 * t, "headcount": np.full(months, 420),
        "downtime_hours": 30 + 1.2 * t})
