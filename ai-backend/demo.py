"""Demo end-to-end: instruksi -> multi-agent -> perbandingan -> persetujuan manusia -> tugas + audit."""
import json
import sys

from nexus.agents import rp
from nexus.pipeline import NexusPipeline
from nexus.synthetic_data import make_manufacturing_data
from nexus.agents import OrchestratorAgent

GOAL = ("Analisis performa perusahaan selama enam bulan terakhir. Identifikasi faktor utama yang menekan margin keuntungan. "
        "Buat minimal tiga skenario untuk meningkatkan margin sebesar 10% dalam enam bulan. Jangan mengusulkan PHK atau "
        "penurunan standar kualitas. Tampilkan asumsi, sumber data, proyeksi, risiko, dan mitigasi. "
        "Jangan menjalankan tindakan sebelum saya menyetujui rekomendasi.")

pipe = NexusPipeline()
req = OrchestratorAgent.parse_goal(GOAL)
rep = pipe.run(req, make_manufacturing_data())

for t in rep.tasks:
    print(f"[{t.status:7}] {t.agent:12} deps={t.depends_on}")
for name, r in rep.ctx.results.items():
    print(f"\n== {name.upper()} ({r.status}) ==")
    for f in r.findings:
        print(" -", f)
print("\n== PERBANDINGAN SKENARIO ==")
for r in rep.comparison:
    print(f" {r['scenario']} {r['name']:24} laba {rp(r['avg_monthly_profit'])}/bln  target={'YA' if r['meets_target'] else 'tidak'}"
          f"  P={r['prob_meet_target']:.0%}  risiko={r['risk_index']:.2f}  skor={r['score']}")
print("\nRekomendasi:", rep.recommendation and rep.recommendation["scenario"])

try:                                         # eksekusi sebelum persetujuan harus ditolak
    pipe.execute(rep)
except PermissionError as e:
    print("Diblokir (benar):", e)
rep.approval.decide("user:ceo-01", "CEO", "approved", "Setuju")
for t in pipe.execute(rep):
    print(f" TUGAS [{t.owner_department}] {t.title} (due {t.due_in_days} hari)")
print("\nAudit log:", len(pipe.audit.entries), "entri")
