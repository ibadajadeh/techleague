import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import pytest
from nexus.agents import OrchestratorAgent
from nexus.core import ApprovalRequest, AuditLog, ToolRegistry
from nexus.pipeline import NexusPipeline
from nexus.synthetic_data import make_manufacturing_data
from nexus.tools import forecast_series, simulate_scenario, build_baseline, validate_data


@pytest.fixture(scope="module")
def report():
    p = NexusPipeline()
    req = OrchestratorAgent.parse_goal("Naikkan margin 10% dalam enam bulan tanpa PHK dan tanpa menurunkan kualitas")
    return p, p.run(req, make_manufacturing_data())


def test_parse_goal():
    r = OrchestratorAgent.parse_goal("Naikkan margin 10% dalam enam bulan tanpa PHK dan kualitas tetap")
    assert r.target_uplift_pct == 10 and r.horizon_months == 6 and r.constraints["no_layoff"]


def test_all_agents_ok(report):
    _, rep = report
    assert {n: r.status for n, r in rep.ctx.results.items()} == {n: "ok" for n in
        ["financial", "market", "operations", "forecast", "risk", "resource"]}


def test_three_scenarios_and_recommendation(report):
    _, rep = report
    assert len(rep.comparison) == 3 and rep.recommendation and rep.approval.status == "pending"


def test_no_layoff_labor_unchanged(report):
    _, rep = report
    sims = rep.ctx.results["forecast"].metrics["scenarios"]
    assert all(s["constraints"]["no_layoff"] and "labor_saving" not in s["params"] for s in sims.values())


def test_forecast_no_leakage_uses_holdout():
    r = forecast_series([100, 102, 104, 106, 108, 110, 112, 114, 116, 118, 120, 122], 3)
    assert r["holdout_months"] == 3 and r["model"] == "linear" and abs(r["forecast"][0] - 124) < 1


def test_quality_guard_flags_excess_saving():
    b = build_baseline(make_manufacturing_data())
    assert not simulate_scenario(b, {"material_saving": 0.12}, 6)["constraints"]["quality_ok"]


def test_tool_allowlist_enforced():
    reg = ToolRegistry(AuditLog()); reg.register("x", lambda: 1); reg.grant("a", {"y"})
    with pytest.raises(PermissionError):
        reg.call("a", "x")


def test_ai_cannot_approve():
    a = ApprovalRequest("r", {"scenario": "A", "allowed_actions": []})
    with pytest.raises(PermissionError):
        a.decide("agent:orchestrator", "CEO", "approved")
    with pytest.raises(PermissionError):
        a.decide("user:x", "Business Analyst", "approved")


def test_execution_blocked_until_approved(report):
    p, rep = report
    with pytest.raises(PermissionError):
        p.execute(rep)


def test_execution_after_approval_and_scope(report):
    p, rep = report
    rep.approval.decide("user:ceo", "CEO", "approved")
    rep.proposed_actions.append({"action": "delete_database", "scenario": rep.approval.scope["scenario"]})
    tasks = p.execute(rep)
    assert tasks and all(t.scenario == rep.approval.scope["scenario"] for t in tasks)
    assert any(e["action"] == "out_of_scope" for e in p.audit.entries)


def test_invalid_data_reports_error():
    df = make_manufacturing_data().drop(columns=["energy_cost"])
    assert not validate_data(df)["valid"]
    rep = NexusPipeline().run(OrchestratorAgent.parse_goal("x 10% enam bulan"), df)
    assert rep.ctx.results["financial"].status == "error" and rep.recommendation is None
