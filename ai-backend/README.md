# NEXUS – Kode 8 AI Agent

Jalankan: `python demo.py` · Test: `python -m pytest -q tests`

| Agent | Kelas (`nexus/agents.py`) | Tools yang diizinkan |
|---|---|---|
| Orchestrator | `OrchestratorAgent` (plan DAG, parse instruksi) | – |
| Financial | `FinancialAgent` | validate_data, financial_summary, detect_anomalies |
| Market | `MarketAgent` | forecast_series, estimate_elasticity |
| Operations | `OperationsAgent` | operations_analysis |
| Forecast | `ForecastAgent` (skenario A/B/C + Monte Carlo) | forecast_series, build_baseline, simulate_scenario, monte_carlo |
| Risk | `RiskAgent` | risk_register |
| Resource | `ResourceAgent` | resource_needs |
| Action Executor | `ActionExecutorAgent` | create_task, send_notification (hanya setelah approval) |

Prinsip dari dokumen: angka dihitung fungsi deterministik (`tools.py`); narasi penjelasan dihasilkan **tanpa API** oleh `LocalLLM` — lokal, deterministik, offline, tanpa rate limit/biaya. Selain itu: allowlist tool per agent; AI tidak bisa menyetujui rekomendasinya sendiri; eksekusi diblokir sebelum `approved` dan dibatasi pada scope persetujuan; semua aksi masuk `AuditLog` (pasang `sink` untuk menulis ke tabel `audit_logs`).

Catatan: Risk dan Resource dijalankan setelah Forecast (butuh hasil skenario), bukan paralel dengan analisis awal. Parameter skenario di `SCENARIO_PARAMS` bersifat ilustratif. Belum ada: FastAPI, PostgreSQL, LangGraph (struktur DAG sederhana sudah di `pipeline.py` sehingga mudah dipindah).
