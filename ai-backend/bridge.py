"""Bridge JSON untuk menjalankan NexusPipeline secara cerdas, kontekstual, & real-time."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from nexus.agents import OrchestratorAgent, rp
from nexus.pipeline import NexusPipeline
from nexus.synthetic_data import make_manufacturing_data

AGENT_DISPLAY_NAMES = {
    "orchestrator": ("Orchestrator Agent", "Koordinator Utama"),
    "financial": ("Financial Agent", "Analisis Keuangan & Biaya"),
    "market": ("Market Agent", "Analisis Pasar & Penjualan"),
    "operations": ("Operations Agent", "Produksi & Efisiensi Proses"),
    "resource": ("Resource Agent", "Stok, Kapasitas & SDM"),
    "risk": ("Risk Agent", "Evaluasi Risiko & Mitigasi"),
    "forecast": ("Forecast Agent", "Prediksi & Simulasi Skenario"),
    "executor": ("Action Executor Agent", "Penyusun Tugas & Tindak Lanjut"),
}

GREETING_WORDS = {
    "p", "pp", "ppp", "ping", "tes", "test", "testing", "cek", "halo", "hallo",
    "hai", "hi", "hello", "hey", "pagi", "siang", "sore", "malam",
    "assalamualaikum", "permisi", "bro", "bang", "min", "ok", "oke", "okay",
    "sip", "siap", "thanks", "makasih", "terima", "kasih", "noted", "yo",
}

IDENTITY_PATTERNS = (
    r"\bsiapa\s+(kamu|anda|lu|elo)\b",
    r"\bkamu\s+siapa\b",
    r"\bapa\s+itu\s+nexus\b",
    r"\bbisa\s+apa\b",
    r"\bfungsi\s+(kamu|ai|agent)\b",
    r"\b(help|bantuan|panduan|cara\s+pakai)\b",
)


def _classify_conversational_intent(prompt: str) -> str | None:
    cleaned = re.sub(r"[^\w\s]", " ", prompt.lower()).strip()
    tokens = [t for t in cleaned.split() if t]

    if not tokens:
        return "ping"

    if len(tokens) == 1 and (len(tokens[0]) <= 2 or tokens[0] in GREETING_WORDS):
        if tokens[0] in {"tes", "test", "testing", "ping", "cek", "p", "pp", "ppp"} or len(tokens[0]) <= 2:
            return "ping"
        if tokens[0] in {"ok", "oke", "okay", "sip", "siap", "thanks", "makasih"}:
            return "ack"
        return "greeting"

    if len(tokens) <= 4 and all(t in GREETING_WORDS or t in {"selamat", "apa", "kabar"} for t in tokens):
        if any(t in {"makasih", "thanks", "kasih", "ok", "oke", "sip"} for t in tokens):
            return "ack"
        return "greeting"

    for pat in IDENTITY_PATTERNS:
        if re.search(pat, cleaned):
            return "identity"

    return None


def _is_realtime_status_query(prompt: str) -> bool:
    q = prompt.lower()
    return bool(
        re.search(
            r"(kondisi\s+perusahaan|status\s+perusahaan|gimana\s+perusahaan|update\s+terbaru|kejadian\s+(bisnis|sekarang|hari\s+ini)|berita\s+(bisnis|ekonomi|pasar)|progres\s+tugas|aktivitas\s+terbaru|apa\s+yang\s+terjadi\s+sekarang|real\s*time)",
            q,
        )
    )


def _build_conversational_reply(
    intent: str, prompt: str, mode: str, selected_ids: list[str], user_name: str, live_ctx: dict
) -> dict:
    sapaan = f"Halo {user_name}!" if user_name else "Halo!"
    org_name = live_ctx.get("organizationName") or "Perusahaan"

    if intent == "ping":
        answer = (
            f"{sapaan} Saya **NEXUS AI Agent** untuk **{org_name}**, terhubung langsung dengan data Neon PostgreSQL & berita bisnis terkini.\n\n"
            "Anda bisa ngobrol bebas atau langsung kasih instruksi, misalnya:\n"
            "- _\"Gimana kondisi perusahaan dan berita bisnis sekarang?\"_\n"
            "- _\"Kenapa margin kita tertekan beberapa bulan terakhir?\"_\n"
            "- _\"Simulasikan cara menaikkan laba 10% dalam 6 bulan tanpa PHK\"_"
        )
    elif intent == "ack":
        answer = (
            f"Siap, {user_name or 'sama-sama'}! Kalau ada kondisi bisnis baru, data CSV yang baru diunggah, atau skenario lain yang mau diuji, langsung kabari saja."
        )
    elif intent == "identity":
        answer = (
            f"Saya **NEXUS AI Agent** yang mendampingi tim **{org_name}** mengambil keputusan strategis berbasis data.\n\n"
            "Di balik layar, saya memadukan **konteks real-time perusahaan dari database (status keputusan, tugas, aktivitas)**, **berita pasar terkini**, dan **8 agent analitik** "
            "(*Financial, Market, Operations, Forecast + Monte Carlo, Risk, Resource, dan Action Executor*) supaya setiap rekomendasi punya hitung-hitungan jelas, bukan tebakan."
        )
    else:
        answer = (
            f"{sapaan} Ada yang ingin kita cek untuk **{org_name}** hari ini?\n\n"
            "Anda bisa tanya kondisi operasional terbaru, minta evaluasi risiko, atau uji skenario peningkatan margin."
        )

    active_ids = selected_ids if (mode == "custom" and selected_ids) else ["orchestrator"]
    traces = [
        {
            "agentId": "orchestrator",
            "agentName": "Orchestrator Agent",
            "role": "Koordinator Utama",
            "toolName": "classify_intent()",
            "dataSource": "Conversational Router",
            "output": f"Merespons sapaan/pesan singkat ('{prompt[:30]}') secara natural.",
            "durationMs": 4,
        }
    ]
    return {
        "answer": answer,
        "traces": traces,
        "agentIds": active_ids,
        "comparison": [],
        "recommendation": None,
        "engine": "nexus-python-conversational",
        "auditCount": 0,
    }


def _select_agents_for_prompt(prompt: str, mode: str, selected_ids: list[str]) -> tuple[list[str], bool]:
    if mode == "custom" and selected_ids:
        return selected_ids, len(selected_ids) >= 5

    q = prompt.lower()
    picked = {"orchestrator"}

    if any(k in q for k in ("biaya", "margin", "laba", "untung", "rugi", "uang", "anggaran", "opex", "pendapatan", "keuangan", "efisiensi", "hemat", "anomali", "material", "kondisi", "performa")):
        picked.add("financial")
    if any(k in q for k in ("jual", "pasar", "permintaan", "pelanggan", "harga", "produk", "lini", "omzet", "revenue", "elastisitas", "berita", "ekonomi")):
        picked.add("market")
    if any(k in q for k in ("produksi", "pabrik", "mesin", "energi", "listrik", "scrap", "cacat", "defect", "kualitas", "qc", "proses", "bottleneck", "downtime", "utilisasi")):
        picked.add("operations")
    if any(k in q for k in ("sdm", "karyawan", "operator", "phk", "stok", "bahan", "gudang", "kapasitas", "tenaga", "lembur")):
        picked.add("resource")
    if any(k in q for k in ("risiko", "bahaya", "kendala", "fluktuasi", "mitigasi", "ancaman", "stres", "aman")):
        picked.add("risk")
    if any(k in q for k in ("prediksi", "proyeksi", "simulasi", "skenario", "bulan", "tahun", "target", "naikkan", "tingkat", "monte carlo", "bandingkan")):
        picked.add("forecast")
    if any(k in q for k in ("tugas", "aksi", "eksekusi", "pic", "departemen", "tindak lanjut", "jadwal", "rencana kerja", "progres", "persetujuan", "approval")):
        picked.add("executor")

    is_full = bool(
        re.search(r"(analisis\s+performa|3\s+skenario|tiga\s+skenario|strategi\s+lengkap|semua\s+aspek)", q)
        or len(picked) >= 5
    )

    if len(picked) == 1:
        picked.update(["financial", "market", "forecast"])

    return list(picked), is_full


def _format_live_company_block(live_ctx: dict) -> str:
    org_name = live_ctx.get("organizationName") or "Manufaktur Nusantara"
    fetched_at = live_ctx.get("fetchedAt") or "Baru saja"
    approval = live_ctx.get("approvalStatus") or "pending"
    rec_sc = live_ctx.get("recommendedScenario") or "C"
    tasks = live_ctx.get("tasksSummary") or []
    activities = live_ctx.get("recentActivities") or []
    news = live_ctx.get("liveNews") or []

    status_map = {
        "pending": "Menunggu Persetujuan Manajemen",
        "approved": "Sudah Disetujui & Tugas Sedang Berjalan",
        "rejected": "Ditolak",
        "revision_requested": "Diminta Revisi Ulang",
    }

    lines = [
        f"### Kondisi Real-Time {org_name} (per {fetched_at})",
        f"- **Status Keputusan Aktif:** Skenario **{rec_sc}** — _{status_map.get(approval, approval)}_.",
    ]

    if tasks:
        lines.append("- **Progres Tugas Departemen (Neon DB):**")
        for t in tasks[:4]:
            lines.append(f"  - {t}")

    if activities:
        lines.append("- **Aktivitas Terbaru di Sistem:**")
        for act in activities[:3]:
            lines.append(f"  - {act}")

    if news:
        lines.append("\n### Berita & Konteks Bisnis Terkini (Live Feed)")
        for item in news[:4]:
            lines.append(f"- **{item.get('title')}** _({item.get('source', 'Berita')})_")

    return "\n".join(lines)


def run_analysis(payload: dict) -> dict:
    prompt = str(payload.get("prompt") or "").strip()
    if not prompt:
        return {"error": "Prompt tidak boleh kosong."}

    mode = str(payload.get("mode") or "auto")
    selected_ids = list(payload.get("selectedAgentIds") or [])
    constraints_in = payload.get("constraints") or {}
    no_layoffs = bool(constraints_in.get("noLayoffs", True))
    keep_quality = bool(constraints_in.get("keepQuality", True))
    user_name = str(payload.get("userName") or "").strip()
    live_ctx = payload.get("liveContext") or {}

    if mode != "custom":
        conv_intent = _classify_conversational_intent(prompt)
        if conv_intent is not None:
            return _build_conversational_reply(
                conv_intent, prompt, mode, selected_ids, user_name, live_ctx
            )

    active_ids, is_full_report = _select_agents_for_prompt(prompt, mode, selected_ids)
    wants_realtime = _is_realtime_status_query(prompt)

    pipe = NexusPipeline()
    req = OrchestratorAgent.parse_goal(prompt)
    req.constraints = {
        "no_layoff": no_layoffs,
        "keep_quality": keep_quality,
    }
    req.requested_by = str(payload.get("requestedBy") or "user:nexus")
    req.organization_id = str(payload.get("organizationId") or "org-demo")

    data = make_manufacturing_data()
    report = pipe.run(req, data)

    ordered_agents = [
        "orchestrator",
        "financial",
        "market",
        "operations",
        "forecast",
        "risk",
        "resource",
        "executor",
    ]
    visible_agents = [a for a in ordered_agents if a in active_ids]
    if not visible_agents:
        visible_agents = ["orchestrator", "financial", "forecast"]

    exec_by_agent: dict[str, list] = {}
    for ex in pipe.registry.executions:
        exec_by_agent.setdefault(ex.agent, []).append(ex)

    traces = []
    for agent_id in visible_agents:
        display_name, role_label = AGENT_DISPLAY_NAMES.get(
            agent_id, (agent_id.title(), "Specialist Agent")
        )
        res = report.ctx.results.get(agent_id)
        agent_execs = exec_by_agent.get(agent_id, [])

        if agent_id == "orchestrator":
            tool_name = "plan_dag_workflow() + fetch_live_context()"
            duration_ms = 12
            source = "Konteks live (Neon DB, data demo) + Live News"
            output = (
                f"Menggabungkan konteks real-time perusahaan dan mengarahkan {max(1, len(visible_agents) - 1)} agent "
                f"untuk menjawab pertanyaan pengguna."
            )
        elif agent_id == "executor":
            tool_name = "prepare_proposed_actions()"
            duration_ms = 8
            source = "approval_requests (Neon DB, data demo)"
            output = (
                f"Status approval saat ini: {live_ctx.get('approvalStatus', 'pending')}. "
                f"Menyiapkan {len(report.proposed_actions)} aksi tindak lanjut untuk skenario rekomendasi "
                f"{report.recommendation['scenario'] if report.recommendation else '-'}."
            )
        elif res is not None:
            tool_name = (
                ", ".join(dict.fromkeys(e.tool for e in agent_execs))
                if agent_execs
                else f"{agent_id}_analysis()"
            )
            duration_ms = round(sum(e.duration_ms for e in agent_execs), 1) or 10.0
            source = ", ".join(res.sources) if res.sources else "Data demo/sintetis (synthetic_manufacturing_data)"
            output = " | ".join(res.findings[:3]) if res.findings else res.summary
        else:
            tool_name = f"{agent_id}_analysis()"
            duration_ms = 5.0
            source = "Data demo/sintetis (synthetic_manufacturing_data)"
            output = "Selesai."

        traces.append({
            "agentId": agent_id,
            "agentName": display_name,
            "role": role_label,
            "toolName": tool_name,
            "dataSource": source,
            "output": output,
            "durationMs": max(1, round(duration_ms)),
        })

    # Susun jawaban naratif + penjelasan (bukan sekadar dump angka mentah)
    sections: list[str] = []

    if wants_realtime and live_ctx:
        sections.append(_format_live_company_block(live_ctx))

    if "financial" in visible_agents and "financial" in report.ctx.results:
        fin = report.ctx.results["financial"]
        m = fin.metrics
        sections.append(
            "### Kondisi Keuangan & Penyebab Tekanan Margin\n"
            f"Secara operasional, rata-rata laba 3 bulan terakhir berada di **{rp(m.get('avg_monthly_profit', 0.0))}/bulan** "
            f"(margin **{m.get('margin_pct', 0.0):.2f}%**), dibandingkan 3 bulan awal (**{m.get('margin_first3_pct', 0.0):.2f}%**). "
            f"Untuk mencapai target **+{req.target_uplift_pct:g}%** ({rp(m.get('target_monthly_profit', 0.0))}/bln), perusahaan perlu menutup selisih sekitar **{rp(m.get('target_gap', 0.0))}/bln**.\n\n"
            + "\n".join(f"- {f}" for f in fin.findings)
        )

    if "market" in visible_agents and "market" in report.ctx.results:
        mkt = report.ctx.results["market"]
        sections.append(
            "### Tren Pasar & Permintaan Pelanggan\n"
            "Permintaan unit masih tumbuh stabil sehingga ada ruang untuk mengoptimalkan bauran penjualan maupun penyesuaian harga terukur.\n"
            + "\n".join(f"- {f}" for f in mkt.findings)
        )

    if "operations" in visible_agents and "operations" in report.ctx.results:
        ops = report.ctx.results["operations"]
        sections.append(
            "### Kondisi Produksi & Operasional Pabrik\n"
            "Dari sisi lantai produksi, efisiensi tidak bisa hanya memotong biaya bahan secara agresif karena berisiko menaikkan cacat produk.\n"
            + "\n".join(f"- {f}" for f in ops.findings)
        )

    if "forecast" in visible_agents and report.comparison:
        lines = []
        for row in report.comparison:
            status_target = "Tercapai" if row["meets_target"] else "Belum"
            lines.append(
                f"- **Skenario {row['scenario']} ({row['name']})**: Laba **{rp(row['avg_monthly_profit'])}/bln** "
                f"(margin **{row['margin_pct']:.2f}%**), Target **{status_target}**, "
                f"Probabilitas Monte Carlo **{row['prob_meet_target']:.0%}**, "
                f"Rentang P10–P90 **{rp(row['p10'])}–{rp(row['p90'])}**, Skor **{row['score']}**"
            )
        rec_text = ""
        if report.recommendation:
            rec_text = (
                f"\n\n**Kenapa Skenario {report.recommendation['scenario']} ({report.recommendation['name']}) direkomendasikan?** "
                f"Karena skenario ini memberi kombinasi paling seimbang antara peluang tercapainya target, margin keuntungan, dan indeks risiko yang tetap terkendali."
            )
        sections.append(
            f"### Simulasi Strategi & Proyeksi ({req.horizon_months} Bulan)\n" + "\n".join(lines) + rec_text
        )

    if "risk" in visible_agents and "risk" in report.ctx.results:
        sections.append(
            "### Risiko Utama & Cara Mitigasinya\n"
            + "\n".join(f"- {f}" for f in report.ctx.results["risk"].findings)
        )

    if "resource" in visible_agents and "resource" in report.ctx.results:
        sections.append(
            "### Dampak ke Kapasitas & SDM\n"
            + "\n".join(f"- {f}" for f in report.ctx.results["resource"].findings)
        )

    if "executor" in visible_agents and report.proposed_actions:
        task_lines = []
        for act in report.proposed_actions:
            if act.get("action") == "create_task":
                task_lines.append(
                    f"- **[{act['department']}]** {act['title']} (tenggat {act['due_in_days']} hari)"
                )
        if task_lines:
            sections.append(
                "### Rencana Tugas Lintas Departemen\n"
                + "\n".join(task_lines)
                + "\n\n_Catatan: Eksekusi tugas dikunci oleh Approval Gate hingga disetujui CEO/Executive di halaman Persetujuan._"
            )

    if not wants_realtime and live_ctx.get("liveNews") and is_full_report:
        top_news = live_ctx["liveNews"][0]
        sections.append(
            f"### Konteks Berita Bisnis Terkini\n- **{top_news.get('title')}** _({top_news.get('source', 'Berita Bisnis')})_"
        )

    if is_full_report:
        guardrails = []
        if no_layoffs:
            guardrails.append("Tanpa PHK")
        if keep_quality:
            guardrails.append("Standar Kualitas Terjaga")
        if guardrails:
            sections.append(f"> **Batasan Kebijakan Aktif:** {' • '.join(guardrails)}")

    return {
        "answer": "\n\n".join(sections),
        "traces": traces,
        "agentIds": visible_agents,
        "comparison": report.comparison,
        "recommendation": report.recommendation,
        "engine": "nexus-python-multi-agent",
        "auditCount": len(pipe.audit.entries),
    }


def main() -> None:
    try:
        raw = sys.stdin.read()
        payload = json.loads(raw) if raw.strip() else {}
        result = run_analysis(payload)
        sys.stdout.write(json.dumps(result, ensure_ascii=False))
    except Exception as exc:
        sys.stdout.write(json.dumps({"error": str(exc)}, ensure_ascii=False))
        sys.exit(1)


if __name__ == "__main__":
    main()
