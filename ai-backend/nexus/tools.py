"""Fungsi analitik deterministik. Semua angka berasal dari sini, bukan dari LLM."""
from __future__ import annotations

import numpy as np
import pandas as pd

COST_COLS = ["material_cost", "energy_cost", "labor_cost", "overhead_cost", "other_cost"]
REQUIRED_COLS = ["month", "units_sold", "avg_price", "revenue", *COST_COLS,
                 "production_units", "capacity_units", "inventory_units",
                 "defect_rate", "headcount", "downtime_hours"]


# ---------- validasi & ringkasan ----------
def validate_data(df: pd.DataFrame) -> dict:
    missing = [c for c in REQUIRED_COLS if c not in df.columns]
    issues: list[str] = []
    if missing:
        issues.append(f"Kolom hilang: {missing}")
    else:
        if df[REQUIRED_COLS].isna().any().any():
            issues.append("Ada nilai kosong")
        num = df.drop(columns=["month"])
        if (num < 0).any().any():
            issues.append("Ada nilai negatif")
        if len(df) < 6:
            issues.append("Data kurang dari 6 bulan; prediksi kurang andal")
    return {"valid": not missing and not any("kosong" in i or "negatif" in i for i in issues),
            "issues": issues, "n_rows": len(df)}


def _with_profit(df: pd.DataFrame) -> pd.DataFrame:
    d = df.copy()
    d["total_cost"] = d[COST_COLS].sum(axis=1)
    d["profit"] = d["revenue"] - d["total_cost"]
    return d


def financial_summary(df: pd.DataFrame, target_uplift_pct: float = 10.0) -> dict:
    d = _with_profit(df)
    first, last = d.head(3), d.tail(3)
    cur_profit = float(last["profit"].mean())
    cur_rev = float(last["revenue"].mean())
    drivers = []
    for c in COST_COLS:
        u0 = float((first[c] / first["units_sold"]).mean())
        u1 = float((last[c] / last["units_sold"]).mean())
        drivers.append({"cost": c, "share_pct": round(float(last[c].mean() / last["total_cost"].mean() * 100), 1),
                        "per_unit_growth_pct": round((u1 / u0 - 1) * 100, 2),
                        "avg_monthly": float(last[c].mean())})
    drivers.sort(key=lambda x: x["per_unit_growth_pct"] * x["share_pct"], reverse=True)
    return {
        "avg_monthly_revenue": cur_rev,
        "avg_monthly_cost": float(last["total_cost"].mean()),
        "avg_monthly_profit": cur_profit,
        "margin_pct": round(cur_profit / cur_rev * 100, 2),
        "margin_first3_pct": round(float(first["profit"].mean() / first["revenue"].mean() * 100), 2),
        "target_monthly_profit": cur_profit * (1 + target_uplift_pct / 100),
        "target_gap": cur_profit * target_uplift_pct / 100,
        "cost_drivers": drivers,
    }


def detect_anomalies(values, z: float = 2.5) -> list[int]:
    """Indeks anomali: residual terhadap tren linear dengan |z| > z."""
    y = np.asarray(values, float)
    if len(y) < 6:
        return []
    x = np.arange(len(y))
    b, a = np.polyfit(x, y, 1)
    r = y - (a + b * x)
    s = r.std(ddof=1)
    return [] if s == 0 else [int(i) for i in np.where(np.abs(r / s) > z)[0]]


# ---------- prediksi ----------
def _mae_mape(actual, pred) -> tuple[float, float]:
    actual, pred = np.asarray(actual, float), np.asarray(pred, float)
    return float(np.mean(np.abs(actual - pred))), float(np.mean(np.abs((actual - pred) / actual)) * 100)


def _fit_forecast(model: str, train: np.ndarray, h: int) -> np.ndarray:
    if model == "linear":
        b, a = np.polyfit(np.arange(len(train)), train, 1)
        return a + b * np.arange(len(train), len(train) + h)
    return np.full(h, train[-3:].mean())  # moving_average (baseline)


def forecast_series(values, horizon: int = 6, holdout: int = 3) -> dict:
    """Moving average vs regresi linear; pilih lewat holdout berbasis waktu (tanpa kebocoran data)."""
    y = np.asarray(values, float)
    n = len(y)
    holdout = min(holdout, max(n // 4, 0))
    scores: dict[str, dict] = {}
    if holdout >= 2 and n - holdout >= 4:
        train, test = y[:-holdout], y[-holdout:]
        for m in ("moving_average", "linear"):
            mae, mape = _mae_mape(test, _fit_forecast(m, train, holdout))
            scores[m] = {"mae": mae, "mape_pct": mape}
        best = min(scores, key=lambda k: scores[k]["mape_pct"])
    else:
        best = "moving_average"
    fc = _fit_forecast(best, y, horizon)
    if best == "linear":
        b, a = np.polyfit(np.arange(n), y, 1)
        resid = y - (a + b * np.arange(n))
        sd = float(resid.std(ddof=2)) if n > 2 else float(y.std())
    else:
        sd = float(np.diff(y).std(ddof=1)) if n > 2 else float(y.std())
    band = 1.96 * sd * np.sqrt(1 + np.arange(1, horizon + 1) / max(n, 1))
    return {"model": best, "forecast": fc.tolist(), "lower": (fc - band).tolist(), "upper": (fc + band).tolist(),
            "holdout_scores": scores, "n_obs": n, "holdout_months": holdout if scores else 0,
            "trend_pct_per_month": float(np.polyfit(np.arange(n), y, 1)[0] / y.mean() * 100) if n > 2 else 0.0}


def estimate_elasticity(df: pd.DataFrame) -> dict:
    """Elastisitas harga permintaan via regresi log-log; fallback ke asumsi jika harga hampir konstan."""
    lp, lu = np.log(df["avg_price"].astype(float)), np.log(df["units_sold"].astype(float))
    if lp.std() < 0.005 or len(df) < 8:
        return {"elasticity": -1.2, "source": "asumsi (variasi harga historis terlalu kecil)"}
    e = float(np.polyfit(lp, lu, 1)[0])
    return {"elasticity": float(np.clip(e, -3.0, -0.2)), "source": "estimasi regresi log-log (dibatasi -3..-0.2)"}


# ---------- operasional ----------
def operations_analysis(df: pd.DataFrame) -> dict:
    d = df.copy()
    d["utilization"] = d["production_units"] / d["capacity_units"]
    d["units_per_head"] = d["units_sold"] / d["headcount"]
    first, last = d.head(3), d.tail(3)
    flags = []
    util = float(last["utilization"].mean())
    if util > 0.9:
        flags.append(f"Utilisasi kapasitas tinggi ({util:.0%}); risiko bottleneck")
    dr0, dr1 = float(first["defect_rate"].mean()), float(last["defect_rate"].mean())
    if dr1 > dr0 * 1.1:
        flags.append(f"Defect rate naik dari {dr0:.2%} ke {dr1:.2%}")
    dt0, dt1 = float(first["downtime_hours"].mean()), float(last["downtime_hours"].mean())
    if dt1 > dt0 * 1.15:
        flags.append(f"Downtime naik dari {dt0:.0f} ke {dt1:.0f} jam/bulan")
    inv_cover = float(last["inventory_units"].iloc[-1] / last["units_sold"].mean())
    if inv_cover > 1.5:
        flags.append(f"Stok menumpuk ({inv_cover:.1f} bulan penjualan)")
    return {"utilization_pct": round(util * 100, 1), "defect_rate_pct": round(dr1 * 100, 2),
            "defect_rate_first3_pct": round(dr0 * 100, 2), "downtime_hours": dt1,
            "units_per_head": round(float(last["units_per_head"].mean()), 2),
            "inventory_cover_months": round(inv_cover, 2), "flags": flags}


# ---------- baseline & simulasi ----------
def build_baseline(df: pd.DataFrame, organic_growth_pct: float = 0.0, cost_inflation_pct: float = 0.0) -> dict:
    l = df.tail(3)
    u = float(l["units_sold"].mean())
    return {"units": u, "price": float(l["avg_price"].mean()),
            "material_per_unit": float(l["material_cost"].mean() / u),
            "energy": float(l["energy_cost"].mean()), "labor": float(l["labor_cost"].mean()),
            "overhead": float(l["overhead_cost"].mean()), "other": float(l["other_cost"].mean()),
            "capacity": float(l["capacity_units"].mean()), "defect_rate": float(l["defect_rate"].mean()),
            "organic_growth": organic_growth_pct / 100, "cost_inflation": cost_inflation_pct / 100,
            "energy_variable_share": 0.7, "max_utilization": 0.95,
            "demand_vol": float(np.clip(df["units_sold"].pct_change().std(), 0.02, 0.15))}


SCENARIO_DEFAULTS = {"price_change": 0.0, "volume_change": 0.0, "elasticity": -1.2,
                     "material_saving": 0.0, "energy_saving": 0.0, "overhead_saving": 0.0,
                     "one_off_cost": 0.0, "ramp_months": 3}
QUALITY_MAX_MATERIAL_SAVING = 0.08   # batas agar standar kualitas tidak diturunkan


def simulate_scenario(baseline: dict, params: dict, horizon: int = 6, shocks: dict | None = None) -> dict:
    p = {**SCENARIO_DEFAULTS, **params}
    s = {"demand": 1.0, "material_price": 1.0, "energy_price": 1.0, **(shocks or {})}
    b = baseline
    rows, cap_hit = [], False
    for m in range(1, horizon + 1):
        ramp = min(1.0, m / max(p["ramp_months"], 1))
        price = b["price"] * (1 + p["price_change"] * ramp)
        demand = (b["units"] * (1 + b["organic_growth"]) ** m * (1 + p["volume_change"] * ramp)
                  * (1 + p["price_change"] * ramp) ** p["elasticity"] * s["demand"])
        cap = b["capacity"] * b["max_utilization"]
        sold = min(demand, cap)
        cap_hit |= demand > cap
        infl = (1 + b["cost_inflation"]) ** m
        material = b["material_per_unit"] * infl * s["material_price"] * (1 - p["material_saving"] * ramp) * sold
        vs = b["energy_variable_share"]
        energy = (b["energy"] * infl * s["energy_price"] * (vs * sold / b["units"] + (1 - vs))
                  * (1 - p["energy_saving"] * ramp))
        overhead = b["overhead"] * infl * (1 - p["overhead_saving"] * ramp)
        labor, other = b["labor"], b["other"]               # tidak ada PHK: biaya tenaga kerja tidak dikurangi
        impl = p["one_off_cost"] / horizon
        rev = price * sold
        cost = material + energy + labor + overhead + other + impl
        rows.append({"month": m, "units": sold, "revenue": rev, "cost": cost, "profit": rev - cost,
                     "utilization": sold / b["capacity"]})
    rev_t, cost_t = sum(r["revenue"] for r in rows), sum(r["cost"] for r in rows)
    return {"monthly": rows, "avg_monthly_revenue": rev_t / horizon, "avg_monthly_cost": cost_t / horizon,
            "avg_monthly_profit": (rev_t - cost_t) / horizon, "margin_pct": (rev_t - cost_t) / rev_t * 100,
            "peak_utilization": max(r["utilization"] for r in rows),
            "constraints": {"no_layoff": True,
                            "quality_ok": p["material_saving"] <= QUALITY_MAX_MATERIAL_SAVING,
                            "capacity_ok": not cap_hit},
            "params": p}


def monte_carlo(baseline: dict, params: dict, horizon: int, target_profit: float,
                n: int = 1000, seed: int = 42) -> dict:
    rng = np.random.default_rng(seed)
    out = np.empty(n)
    for i in range(n):
        shocks = {"demand": rng.normal(1, baseline["demand_vol"]),
                  "material_price": rng.normal(1, 0.04), "energy_price": rng.normal(1, 0.06)}
        out[i] = simulate_scenario(baseline, params, horizon, shocks)["avg_monthly_profit"]
    return {"n": n, "p10": float(np.percentile(out, 10)), "p50": float(np.percentile(out, 50)),
            "p90": float(np.percentile(out, 90)), "prob_meet_target": float((out >= target_profit).mean())}


# ---------- risiko & sumber daya ----------
def _level(score: int) -> str:
    return "Tinggi" if score >= 15 else "Sedang" if score >= 8 else "Rendah"


def risk_register(scenario: str, params: dict, sim: dict, mc: dict, ops: dict) -> list[dict]:
    p = {**SCENARIO_DEFAULTS, **params}
    risks = []

    def add(name, likelihood, impact, mitigation):
        sc = likelihood * impact
        risks.append({"risk": name, "likelihood": likelihood, "impact": impact, "score": sc,
                      "level": _level(sc), "mitigation": mitigation})

    if p["material_saving"] > 0:
        l = 2 + int(p["material_saving"] > 0.04) + int(p["material_saving"] > 0.06)
        add("Penurunan kualitas akibat penghematan bahan baku", l, 5,
            "Pilot satu lini, pantau defect rate mingguan, hentikan bila defect rate naik")
    if p["energy_saving"] > 0 or p["overhead_saving"] > 0:
        add("Penghematan energi/overhead tidak tercapai penuh", 3, 3, "Target bertahap dan audit energi bulanan")
    if p["price_change"] > 0:
        l = 2 + int(p["price_change"] > 0.02) + int(p["price_change"] > 0.04)
        add("Kenaikan harga menurunkan volume lebih dari perkiraan", l, 4, "Naikkan harga bertahap per segmen dan pantau penjualan")
    if p["volume_change"] > 0:
        add("Target tambahan volume penjualan tidak tercapai", 3, 4, "Tinjau pipeline penjualan dua mingguan")
    if sim["peak_utilization"] > 0.88 or not sim["constraints"]["capacity_ok"]:
        add("Kapasitas produksi menjadi bottleneck", 4, 4, "Jadwalkan shift tambahan atau perawatan terencana")
    if ops["defect_rate_pct"] > ops["defect_rate_first3_pct"] * 1.1:
        add("Defect rate sudah naik; tekanan tambahan memperburuk kualitas", 3, 4, "Analisis akar masalah sebelum penghematan")
    prob = mc["prob_meet_target"]
    add("Hasil simulasi tidak mencapai target pada kondisi pasar tidak pasti",
        5 if prob < 0.2 else 4 if prob < 0.4 else 3 if prob < 0.6 else 2 if prob < 0.8 else 1, 4,
        "Tetapkan titik evaluasi bulan ke-3 dan siapkan rencana cadangan")
    return sorted(risks, key=lambda r: r["score"], reverse=True)


def resource_needs(df: pd.DataFrame, sims: dict) -> dict:
    l = df.tail(3)
    u0 = float(l["units_sold"].mean())
    cap = float(l["capacity_units"].mean())
    inv = float(df["inventory_units"].iloc[-1])
    head = float(l["headcount"].mean())
    per = {}
    for name, sim in sims.items():
        peak_units = max(r["units"] for r in sim["monthly"])
        need_up = max(peak_units / u0 - 1, 0)
        per[name] = {"peak_units": round(peak_units), "volume_increase_pct": round(need_up * 100, 1),
                     "capacity_headroom_pct": round((1 - sim["peak_utilization"]) * 100, 1),
                     "productivity_increase_needed_pct": round(need_up * 100, 1),  # headcount tetap (tanpa PHK/rekrut)
                     "overtime_likely": sim["peak_utilization"] > 0.85}
    return {"baseline": {"inventory_cover_months": round(inv / u0, 2), "capacity_headroom_pct": round((1 - u0 / cap) * 100, 1),
                         "headcount": head}, "per_scenario": per}
