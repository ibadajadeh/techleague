"""Struktur data inti, registry tools (allowlist), audit log, dan approval gate."""
from __future__ import annotations

import time
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Callable


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _id(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:8]}"


@dataclass
class StrategicRequest:
    goal: str
    horizon_months: int = 6
    target_uplift_pct: float = 10.0
    constraints: dict = field(default_factory=lambda: {"no_layoff": True, "keep_quality": True})
    requested_by: str = "user:ceo"
    organization_id: str = "org-demo"
    id: str = field(default_factory=lambda: _id("req"))


@dataclass
class ToolExecution:
    agent: str
    tool: str
    input_summary: str
    output_summary: str
    status: str
    duration_ms: float
    at: str = field(default_factory=_now)


@dataclass
class AgentResult:
    agent: str
    status: str                       # "ok" | "error"
    summary: str = ""                 # deterministik, dibangun dari angka hasil tool
    metrics: dict = field(default_factory=dict)
    findings: list = field(default_factory=list)
    assumptions: list = field(default_factory=list)
    sources: list = field(default_factory=list)
    narrative: str = ""               # opsional dari LLM, hanya penjelasan (bukan sumber angka)
    error: str | None = None


@dataclass
class AgentTask:
    agent: str
    description: str
    depends_on: list = field(default_factory=list)
    status: str = "pending"           # pending | running | done | error
    id: str = field(default_factory=lambda: _id("task"))


class AuditLog:
    """Jejak aktivitas: aktor, waktu, objek, perubahan, hasil."""

    def __init__(self, sink: Callable[[dict], None] | None = None):
        self.entries: list[dict] = []
        self._sink = sink  # mis. fungsi INSERT ke tabel audit_logs PostgreSQL

    def record(self, actor: str, action: str, obj: str, detail: Any = None, outcome: str = "ok") -> None:
        e = {"at": _now(), "actor": actor, "action": action, "object": obj, "detail": detail, "outcome": outcome}
        self.entries.append(e)
        if self._sink:
            self._sink(e)


class ToolRegistry:
    """Tool calling terstruktur: tiap agent hanya boleh memanggil tool dalam allowlist-nya."""

    def __init__(self, audit: AuditLog):
        self._tools: dict[str, Callable] = {}
        self._allow: dict[str, set[str]] = {}
        self.executions: list[ToolExecution] = []
        self.audit = audit

    def register(self, name: str, fn: Callable) -> None:
        self._tools[name] = fn

    def grant(self, agent: str, tools: set[str]) -> None:
        self._allow[agent] = set(tools)

    def call(self, agent: str, tool: str, **kwargs):
        if tool not in self._allow.get(agent, set()):
            self.audit.record(f"agent:{agent}", "tool_denied", tool, outcome="denied")
            raise PermissionError(f"Agent '{agent}' tidak diizinkan memakai tool '{tool}'")
        t0 = time.perf_counter()
        status, out = "ok", None
        try:
            out = self._tools[tool](**kwargs)
            return out
        except Exception:
            status = "error"
            raise
        finally:
            self.executions.append(ToolExecution(
                agent, tool, _short(kwargs), _short(out), status, (time.perf_counter() - t0) * 1000))


def _short(x: Any, n: int = 160) -> str:
    s = repr(x) if not hasattr(x, "shape") else f"<{type(x).__name__} shape={x.shape}>"
    return s if len(s) <= n else s[: n - 3] + "..."


APPROVER_ROLES = {"CEO", "Executive", "Department Head"}
SAFE_ACTIONS = {"create_task", "send_notification"}  # MVP: hanya tindakan internal yang aman


@dataclass
class ApprovalRequest:
    recommendation_id: str
    scope: dict                       # {"scenario": "C", "allowed_actions": [...]}
    status: str = "pending"           # pending | approved | rejected | revision_requested
    approver: str | None = None
    note: str = ""
    decided_at: str | None = None
    id: str = field(default_factory=lambda: _id("apr"))

    def decide(self, approver_id: str, role: str, decision: str, note: str = "") -> None:
        if approver_id.startswith("agent:") or approver_id.startswith("ai:"):
            raise PermissionError("AI tidak boleh menyetujui rekomendasinya sendiri")
        if role not in APPROVER_ROLES:
            raise PermissionError(f"Peran '{role}' tidak berwenang memberi persetujuan")
        if decision not in {"approved", "rejected", "revision_requested"}:
            raise ValueError("decision harus approved/rejected/revision_requested")
        self.status, self.approver, self.note, self.decided_at = decision, approver_id, note, _now()


@dataclass
class ExecutionTask:
    title: str
    owner_department: str
    due_in_days: int
    scenario: str
    status: str = "todo"
    id: str = field(default_factory=lambda: _id("exe"))


@dataclass
class RunContext:
    request: StrategicRequest
    data: Any                          # pandas DataFrame
    registry: ToolRegistry
    audit: AuditLog
    results: dict = field(default_factory=dict)   # nama agent -> AgentResult
    run_id: str = field(default_factory=lambda: _id("run"))
