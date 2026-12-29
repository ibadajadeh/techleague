"""Orkestrasi end-to-end: plan -> analisis paralel (DAG) -> decision engine -> approval -> eksekusi."""
from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field

from .agents import (SCENARIO_PARAMS, ActionExecutorAgent, FinancialAgent, ForecastAgent, MarketAgent,
                     OperationsAgent, OrchestratorAgent, ResourceAgent, RiskAgent, default_tool_impls, rp)
from .core import (AgentTask, ApprovalRequest, AuditLog, ExecutionTask, RunContext, StrategicRequest,
                   ToolRegistry)
from .llm import LLMClient, LocalLLM


@dataclass
class RunReport:
    ctx: RunContext
    tasks: list
    comparison: list = field(default_factory=list)       # skenario terurut dari terbaik
    recommendation: dict | None = None
    approval: ApprovalRequest | None = None
    proposed_actions: list = field(default_factory=list)


def decide(ctx: RunContext) -> tuple[list[dict], dict | None]:
    """Decision Engine: bandingkan skenario berdasarkan target, probabilitas, risiko, dan batasan."""
    fc, risk = ctx.results["forecast"], ctx.results["risk"]
    target = fc.metrics["target_monthly_profit"]
    rows = []
    for k, sim in fc.metrics["scenarios"].items():
        mc, c = fc.metrics["monte_carlo"][k], sim["constraints"]
        feasible = all(c.values())
        risk_idx = risk.metrics["risk_index"][k]
        score = 100 * (0.40 * mc["prob_meet_target"] + 0.30 * min(sim["avg_monthly_profit"] / target, 1.2) / 1.2
                       + 0.30 * (1 - risk_idx))
        rows.append({"scenario": k, "name": SCENARIO_PARAMS[k]["name"], "avg_monthly_profit": sim["avg_monthly_profit"],
                     "margin_pct": sim["margin_pct"], "meets_target": sim["avg_monthly_profit"] >= target,
                     "prob_meet_target": mc["prob_meet_target"], "p10": mc["p10"], "p90": mc["p90"],
                     "one_off_cost": sim["params"]["one_off_cost"], "risk_index": risk_idx, "feasible": feasible,
                     "constraints": c, "score": round(score, 1)})
    rows.sort(key=lambda r: (r["feasible"], r["meets_target"], r["score"]), reverse=True)
    best = rows[0]
    rec = None
    if best["feasible"]:
        rec = {"scenario": best["scenario"], "name": best["name"], "meets_target": best["meets_target"],
               "evidence": {"metrics": best, "assumptions": fc.assumptions,
                            "risks": risk.metrics["registers"][best["scenario"]][:3],
                            "sources": fc.sources + risk.sources},
               "limitations": ["Data sintetis/historis terbatas", "Rekomendasi adalah dukungan keputusan, bukan jaminan hasil"]
                              + ([] if best["meets_target"] else ["Tidak ada skenario yang mencapai target; tinjau parameter"])}
    return rows, rec


class NexusPipeline:
    def __init__(self, llm: LLMClient | None = None, audit: AuditLog | None = None, max_workers: int = 4):
        self.audit = audit or AuditLog()
        self.registry = ToolRegistry(self.audit)
        for n, fn in default_tool_impls().items():
            self.registry.register(n, fn)
        llm = llm or LocalLLM()
        self.agents = [FinancialAgent(self.registry, llm), MarketAgent(self.registry, llm),
                       OperationsAgent(self.registry, llm), ForecastAgent(self.registry, llm),
                       RiskAgent(self.registry, llm), ResourceAgent(self.registry, llm)]
        self.orchestrator = OrchestratorAgent(self.registry, llm, self.agents)
        self.executor = ActionExecutorAgent(self.registry, llm)
        self.max_workers = max_workers

    def run(self, request: StrategicRequest, data) -> RunReport:
        ctx = RunContext(request, data, self.registry, self.audit)
        self.audit.record(request.requested_by, "strategic_request", request.id, request.goal)
        tasks = self.orchestrator.plan(request)
        by_agent = {t.agent: t for t in tasks}
        agents = {a.name: a for a in self.agents}
        pending = set(by_agent)
        with ThreadPoolExecutor(self.max_workers) as pool:
            while pending:
                ready = [n for n in pending if all(d in ctx.results for d in by_agent[n].depends_on)]
                if not ready:
                    raise RuntimeError(f"Dependensi tidak terpenuhi: {pending}")
                for n in ready:
                    by_agent[n].status = "running"
                for n, res in zip(ready, pool.map(lambda x: agents[x].run(ctx), ready)):
                    ctx.results[n] = res
                    by_agent[n].status = "done" if res.status == "ok" else "error"
                pending -= set(ready)
        report = RunReport(ctx, tasks)
        if all(ctx.results[n].status == "ok" for n in ("financial", "market", "operations", "forecast", "risk")):
            report.comparison, report.recommendation = decide(ctx)
            if report.recommendation:
                k = report.recommendation["scenario"]
                report.proposed_actions = self._proposed_actions(k)
                report.approval = ApprovalRequest(
                    recommendation_id=f"rec-{ctx.run_id}-{k}",
                    scope={"scenario": k, "allowed_actions": sorted({a["action"] for a in report.proposed_actions})})
                self.audit.record("system", "approval_requested", report.approval.id, report.approval.scope)
        return report

    @staticmethod
    def _proposed_actions(k: str) -> list[dict]:
        p, acts = SCENARIO_PARAMS[k], []
        if p.get("material_saving"):
            acts.append({"action": "create_task", "scenario": k, "department": "Produksi", "due_in_days": 14,
                         "title": "Pilot penghematan bahan baku satu lini dengan pemantauan defect rate mingguan"})
        if p.get("energy_saving") or p.get("overhead_saving"):
            acts.append({"action": "create_task", "scenario": k, "department": "Operasional", "due_in_days": 21,
                         "title": "Audit energi dan overhead; tetapkan target penghematan bulanan"})
        if p.get("price_change"):
            acts.append({"action": "create_task", "scenario": k, "department": "Penjualan", "due_in_days": 14,
                         "title": "Rencana kenaikan harga bertahap per segmen dan pemantauan volume"})
        if p.get("volume_change"):
            acts.append({"action": "create_task", "scenario": k, "department": "Penjualan", "due_in_days": 30,
                         "title": "Program peningkatan volume penjualan dan tinjauan pipeline dua mingguan"})
        acts.append({"action": "create_task", "scenario": k, "department": "Keuangan", "due_in_days": 90,
                     "title": "Evaluasi hasil aktual vs proyeksi pada bulan ke-3"})
        acts.append({"action": "send_notification", "scenario": k, "to": "department-heads",
                     "message": f"Strategi skenario {k} ({p['name']}) disetujui; tugas tindak lanjut telah dibuat."})
        return acts

    def execute(self, report: RunReport) -> list[ExecutionTask]:
        return self.executor.execute(report.approval, report.proposed_actions, self.audit)
