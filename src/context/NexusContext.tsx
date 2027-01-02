"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  AuditEntry,
  DataPreviewRow,
  DEFAULT_SCENARIOS,
  DEFAULT_STRATEGIC_PROMPT,
  ExecutionTask,
  INITIAL_AUDIT_LOGS,
  INITIAL_EXECUTION_TASKS,
  MULTI_AGENTS,
  ROLE_PERMISSIONS,
  SAMPLE_BUSINESS_DATA,
  SimulationScenario,
  UserRole,
} from "@/data/nexusData";

export type ApprovalStatus =
  | "pending"
  | "approved"
  | "revision_requested"
  | "rejected";

export interface AuthUser {
  id: string;
  organizationId: string;
  organizationName: string;
  fullName: string;
  email: string;
  accountType: "admin" | "user";
  roleCode: string;
  roleName: UserRole;
  isActive: boolean;
}

interface DbStatus {
  connected: boolean;
  mode: "neon" | "demo";
  message: string;
}

interface NexusContextType {
  // Auth
  user: AuthUser | null;
  authLoading: boolean;
  refreshAuth: () => Promise<void>;
  refreshState: () => Promise<void>;
  logout: () => Promise<void>;

  role: UserRole;
  setRole: (role: UserRole) => void;
  permissions: (typeof ROLE_PERMISSIONS)[UserRole];
  dbStatus: DbStatus;

  // Strategic Request & Agent Control
  strategicPrompt: string;
  setStrategicPrompt: (val: string) => void;
  noLayoffs: boolean;
  setNoLayoffs: (val: boolean) => void;
  keepQuality: boolean;
  setKeepQuality: (val: boolean) => void;
  agentStatuses: Record<string, "idle" | "running" | "done" | "waiting_approval">;
  isRunningAgents: boolean;
  runAgentsSimulation: () => void;
  recordAgentChatRun: (agentIds: string[], promptText: string) => void;

  // Scenarios & What-If
  scenarios: SimulationScenario[];
  selectedScenarioId: "A" | "B" | "C";
  setSelectedScenarioId: (id: "A" | "B" | "C") => void;

  // Business Data
  businessRows: DataPreviewRow[];
  addCsvRows: (rows: DataPreviewRow[], fileName: string) => void;

  // Approval, Tasks, Audit
  approvalStatus: ApprovalStatus;
  reviewerNotes: string;
  submitApprovalDecision: (
    decision: Exclude<ApprovalStatus, "pending">,
    notes: string
  ) => void;
  resetApproval: () => void;
  executionTasks: ExecutionTask[];
  updateTaskProgress: (taskId: string, progress: number) => void;
  auditLogs: AuditEntry[];
  apiError: string | null;
  clearApiError: () => void;
}

const NexusContext = createContext<NexusContextType | null>(null);

function formatNowWib(): string {
  const now = new Date();
  const datePart = now.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timePart = now.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${datePart}, ${timePart} WIB`;
}

export function NexusProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [role, setRoleState] = useState<UserRole>("CEO / Executive");
  const [dbStatus, setDbStatus] = useState<DbStatus>({
    connected: false,
    mode: "demo",
    message: "Menghubungkan ke database...",
  });

  const [strategicPrompt, setStrategicPrompt] = useState(DEFAULT_STRATEGIC_PROMPT);
  const [noLayoffs, setNoLayoffs] = useState(true);
  const [keepQuality, setKeepQuality] = useState(true);

  const [agentStatuses, setAgentStatuses] = useState<
    Record<string, "idle" | "running" | "done" | "waiting_approval">
  >(() => {
    const initial: Record<string, "idle" | "running" | "done" | "waiting_approval"> = {};
    MULTI_AGENTS.forEach((a) => {
      initial[a.id] = a.id === "executor" ? "waiting_approval" : "done";
    });
    return initial;
  });
  const [isRunningAgents, setIsRunningAgents] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const clearApiError = () => setApiError(null);

  const [selectedScenarioId, setSelectedScenarioIdState] = useState<"A" | "B" | "C">("C");
  const [businessRows, setBusinessRows] = useState<DataPreviewRow[]>(
    SAMPLE_BUSINESS_DATA
  );

  const [approvalStatus, setApprovalStatus] = useState<ApprovalStatus>("pending");
  const [reviewerNotes, setReviewerNotes] = useState("");
  const [executionTasks, setExecutionTasks] = useState<ExecutionTask[]>(
    INITIAL_EXECUTION_TASKS
  );
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(INITIAL_AUDIT_LOGS);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: AuthUser | null };
        setUser(data.user);
        if (data.user?.roleName && ROLE_PERMISSIONS[data.user.roleName]) {
          setRoleState(data.user.roleName);
        }
      }
    } catch {
      // Abaikan jika offline
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const refreshState = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        connected: boolean;
        strategicPrompt?: string;
        selectedScenarioId?: "A" | "B" | "C";
        approvalStatus?: ApprovalStatus;
        reviewerNotes?: string;
        businessRows?: DataPreviewRow[];
        executionTasks?: ExecutionTask[];
        auditLogs?: AuditEntry[];
      };

      if (!data.connected) return;

      if (data.strategicPrompt) setStrategicPrompt(data.strategicPrompt);
      if (data.selectedScenarioId) setSelectedScenarioIdState(data.selectedScenarioId);
      if (data.approvalStatus) {
        setApprovalStatus(data.approvalStatus);
        setAgentStatuses((prev) => ({
          ...prev,
          executor:
            data.approvalStatus === "approved" ? "done" : "waiting_approval",
        }));
      }
      if (typeof data.reviewerNotes === "string") {
        setReviewerNotes(data.reviewerNotes);
      }
      if (Array.isArray(data.businessRows) && data.businessRows.length > 0) {
        setBusinessRows(data.businessRows);
      }
      if (Array.isArray(data.executionTasks) && data.executionTasks.length > 0) {
        setExecutionTasks(data.executionTasks);
      }
      if (Array.isArray(data.auditLogs) && data.auditLogs.length > 0) {
        setAuditLogs(data.auditLogs);
      }
    } catch {
      // Fallback ke data lokal
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/health", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: DbStatus) => {
        if (active && data?.mode) {
          setDbStatus(data);
        }
      })
      .catch(() => {});

    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: { user: AuthUser | null }) => {
        if (!active) return;
        setUser(data.user);
        if (data.user?.roleName && ROLE_PERMISSIONS[data.user.roleName]) {
          setRoleState(data.user.roleName);
        }
        if (!data.user) return null;
        return fetch("/api/state", { cache: "no-store" }).then((res) =>
          res.ok ? res.json() : null
        );
      })
      .then(
        (
          data: {
            connected: boolean;
            strategicPrompt?: string;
            selectedScenarioId?: "A" | "B" | "C";
            approvalStatus?: ApprovalStatus;
            reviewerNotes?: string;
            businessRows?: DataPreviewRow[];
            executionTasks?: ExecutionTask[];
            auditLogs?: AuditEntry[];
          } | null
        ) => {
          if (!active || !data?.connected) return;
          if (data.strategicPrompt) setStrategicPrompt(data.strategicPrompt);
          if (data.selectedScenarioId)
            setSelectedScenarioIdState(data.selectedScenarioId);
          if (data.approvalStatus) {
            setApprovalStatus(data.approvalStatus);
            setAgentStatuses((prev) => ({
              ...prev,
              executor:
                data.approvalStatus === "approved"
                  ? "done"
                  : "waiting_approval",
            }));
          }
          if (typeof data.reviewerNotes === "string") {
            setReviewerNotes(data.reviewerNotes);
          }
          if (Array.isArray(data.businessRows) && data.businessRows.length > 0) {
            setBusinessRows(data.businessRows);
          }
          if (
            Array.isArray(data.executionTasks) &&
            data.executionTasks.length > 0
          ) {
            setExecutionTasks(data.executionTasks);
          }
          if (Array.isArray(data.auditLogs) && data.auditLogs.length > 0) {
            setAuditLogs(data.auditLogs);
          }
        }
      )
      .catch(() => {})
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const setRole = (nextRole: UserRole) => {
    setRoleState(nextRole);
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setApiError(null);
    }
  };

  const permissions = ROLE_PERMISSIONS[role];

  const appendAuditLocal = (
    actor: string,
    actorRole: string,
    action: string,
    target: string,
    category: "Manusia" | "Sistem AI" = "Manusia"
  ) => {
    setAuditLogs((prev) => [
      {
        id: `LOG-${String(prev.length + 1).padStart(2, "0")}`,
        timestamp: formatNowWib(),
        actor,
        role: actorRole,
        category,
        action,
        target,
      },
      ...prev,
    ]);
  };

  const persistOrSync = async (
    url: string,
    init: RequestInit,
    fallbackMsg: string
  ) => {
    try {
      setApiError(null);
      const res = await fetch(url, init);
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setApiError(data.error || fallbackMsg);
        await refreshState();
        return false;
      }
      return true;
    } catch {
      setApiError(fallbackMsg);
      await refreshState();
      return false;
    }
  };

  const setSelectedScenarioId = (id: "A" | "B" | "C") => {
    setSelectedScenarioIdState(id);
    void persistOrSync(
      "/api/scenario",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenarioId: id }),
      },
      "Gagal menyimpan pilihan skenario ke database."
    );
  };

  const runAgentsSimulation = () => {
    if (isRunningAgents || !permissions.canRunAgents) return;
    setIsRunningAgents(true);

    const resetMap: Record<string, "idle" | "running" | "done" | "waiting_approval"> = {};
    MULTI_AGENTS.forEach((a) => {
      resetMap[a.id] = "idle";
    });
    setAgentStatuses(resetMap);

    appendAuditLocal(
      user?.fullName ?? `Pengguna (${permissions.shortLabel})`,
      role,
      "Menjalankan ulang analisis Multi-Agent untuk instruksi strategis",
      "REQ-2026-001"
    );

    setTimeout(() => {
      setAgentStatuses((prev) => ({ ...prev, orchestrator: "running" }));
    }, 150);

    setTimeout(() => {
      setAgentStatuses((prev) => ({
        ...prev,
        orchestrator: "done",
        financial: "running",
        market: "running",
        operations: "running",
        resource: "running",
        risk: "running",
      }));
    }, 900);

    setTimeout(() => {
      setAgentStatuses((prev) => ({
        ...prev,
        financial: "done",
        resource: "done",
      }));
    }, 1700);

    setTimeout(() => {
      setAgentStatuses((prev) => ({
        ...prev,
        market: "done",
        operations: "done",
        risk: "done",
        forecast: "running",
      }));
    }, 2300);

    setTimeout(() => {
      setAgentStatuses((prev) => ({
        ...prev,
        forecast: "done",
        executor: approvalStatus === "approved" ? "done" : "waiting_approval",
      }));
      setIsRunningAgents(false);
    }, 3200);
  };

  const addCsvRows = (rows: DataPreviewRow[], fileName: string) => {
    if (!permissions.canUploadData) return;
    setBusinessRows((prev) => [...rows, ...prev]);
    appendAuditLocal(
      user?.fullName ?? `Pengguna (${permissions.shortLabel})`,
      role,
      `Mengunggah dan memvalidasi ${rows.length} baris data bisnis`,
      fileName
    );
    void persistOrSync(
      "/api/data-rows",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows, fileName }),
      },
      "Gagal menyimpan data CSV ke database."
    ).then((ok) => {
      if (ok) void refreshState();
    });
  };

  const submitApprovalDecision = (
    decision: Exclude<ApprovalStatus, "pending">,
    notes: string
  ) => {
    if (!permissions.canApprove) return;
    setApprovalStatus(decision);
    setReviewerNotes(notes);

    if (decision === "approved") {
      setExecutionTasks((prev) =>
        prev.map((t) => ({
          ...t,
          status: "Berjalan",
          progress: t.progress === 0 ? 15 : t.progress,
        }))
      );
      setAgentStatuses((prev) => ({ ...prev, executor: "done" }));
    }

    void persistOrSync(
      "/api/approvals",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          notes,
          scenarioId: selectedScenarioId,
        }),
      },
      "Gagal menyimpan keputusan persetujuan ke database."
    ).then((ok) => {
      if (ok) void refreshState();
    });
  };

  const resetApproval = () => {
    setApprovalStatus("pending");
    setReviewerNotes("");
    setExecutionTasks(INITIAL_EXECUTION_TASKS);
    setAgentStatuses((prev) => ({ ...prev, executor: "waiting_approval" }));
    void persistOrSync(
      "/api/approvals",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision: "pending",
          notes: "",
          scenarioId: selectedScenarioId,
        }),
      },
      "Gagal mengatur ulang status persetujuan."
    ).then((ok) => {
      if (ok) void refreshState();
    });
  };

  const updateTaskProgress = (taskId: string, progress: number) => {
    if (permissions.readOnly) return;
    const clamped = Math.max(0, Math.min(100, progress));
    setExecutionTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          progress: clamped,
          status: clamped >= 100 ? "Selesai" : "Berjalan",
        };
      })
    );
    void persistOrSync(
      `/api/tasks/${encodeURIComponent(taskId)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress: clamped }),
      },
      "Gagal memperbarui progres tugas di database."
    );
  };

  const recordAgentChatRun = (agentIds: string[], promptText: string) => {
    const snippet =
      promptText.length > 60 ? `${promptText.slice(0, 60)}...` : promptText;
    appendAuditLocal(
      user?.fullName ?? `Pengguna (${permissions.shortLabel})`,
      role,
      `Mengirim prompt ke ${agentIds.length} agent: "${snippet}"`,
      agentIds.join(", "),
      "Manusia"
    );
    void refreshState();
  };

  return (
    <NexusContext.Provider
      value={{
        user,
        authLoading,
        refreshAuth,
        refreshState,
        logout,
        role,
        setRole,
        permissions,
        dbStatus,
        strategicPrompt,
        setStrategicPrompt,
        noLayoffs,
        setNoLayoffs,
        keepQuality,
        setKeepQuality,
        agentStatuses,
        isRunningAgents,
        runAgentsSimulation,
        recordAgentChatRun,
        scenarios: DEFAULT_SCENARIOS,
        selectedScenarioId,
        setSelectedScenarioId,
        businessRows,
        addCsvRows,
        approvalStatus,
        reviewerNotes,
        submitApprovalDecision,
        resetApproval,
        executionTasks,
        updateTaskProgress,
        auditLogs,
        apiError,
        clearApiError,
      }}
    >
      {children}
    </NexusContext.Provider>
  );
}

export function useNexus() {
  const ctx = useContext(NexusContext);
  if (!ctx) {
    throw new Error("useNexus harus digunakan di dalam NexusProvider");
  }
  return ctx;
}
