"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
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

interface DbStatus {
  connected: boolean;
  mode: "neon" | "demo";
  message: string;
}

interface NexusContextType {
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
  const [role, setRole] = useState<UserRole>("CEO / Executive");
  const [dbStatus, setDbStatus] = useState<DbStatus>({
    connected: false,
    mode: "demo",
    message: "Mode Demo Lokal (Siap disambungkan ke Neon)",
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

  const [selectedScenarioId, setSelectedScenarioId] = useState<"A" | "B" | "C">("C");
  const [businessRows, setBusinessRows] = useState<DataPreviewRow[]>(
    SAMPLE_BUSINESS_DATA
  );

  const [approvalStatus, setApprovalStatus] = useState<ApprovalStatus>("pending");
  const [reviewerNotes, setReviewerNotes] = useState("");
  const [executionTasks, setExecutionTasks] = useState<ExecutionTask[]>(
    INITIAL_EXECUTION_TASKS
  );
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(INITIAL_AUDIT_LOGS);

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((res) => res.json())
      .then((data: DbStatus) => {
        if (active && data?.mode) {
          setDbStatus(data);
        }
      })
      .catch(() => {
        // Abaikan jika offline saat dev
      });
    return () => {
      active = false;
    };
  }, []);

  const permissions = ROLE_PERMISSIONS[role];

  const appendAudit = (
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

  const runAgentsSimulation = () => {
    if (isRunningAgents || !permissions.canRunAgents) return;
    setIsRunningAgents(true);

    // Reset semua agent ke idle
    const resetMap: Record<string, "idle" | "running" | "done" | "waiting_approval"> = {};
    MULTI_AGENTS.forEach((a) => {
      resetMap[a.id] = "idle";
    });
    setAgentStatuses(resetMap);

    appendAudit(
      `Pengguna (${permissions.shortLabel})`,
      role,
      "Menjalankan ulang analisis Multi-Agent untuk instruksi strategis",
      "REQ-2026-001"
    );

    // Tahap 1: Orchestrator berjalan
    setTimeout(() => {
      setAgentStatuses((prev) => ({ ...prev, orchestrator: "running" }));
    }, 150);

    // Tahap 2: Orchestrator selesai, 5 agent spesialis berjalan paralel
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

    // Tahap 3: Agent spesialis selesai bertahap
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

    // Tahap 4: Forecast selesai, Action Executor menunggu persetujuan manusia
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
    appendAudit(
      `Pengguna (${permissions.shortLabel})`,
      role,
      `Mengunggah dan memvalidasi ${rows.length} baris data bisnis`,
      fileName
    );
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
      appendAudit(
        `Pengguna (${permissions.shortLabel})`,
        role,
        `Menyetujui rekomendasi ${selectedScenarioId} & mengaktifkan tugas tindak lanjut`,
        `Skenario ${selectedScenarioId}`
      );
    } else if (decision === "revision_requested") {
      appendAudit(
        `Pengguna (${permissions.shortLabel})`,
        role,
        `Meminta analisis ulang untuk rekomendasi ${selectedScenarioId}`,
        `Skenario ${selectedScenarioId}`
      );
    } else {
      appendAudit(
        `Pengguna (${permissions.shortLabel})`,
        role,
        `Menolak rekomendasi ${selectedScenarioId}`,
        `Skenario ${selectedScenarioId}`
      );
    }
  };

  const resetApproval = () => {
    setApprovalStatus("pending");
    setReviewerNotes("");
    setExecutionTasks(INITIAL_EXECUTION_TASKS);
    setAgentStatuses((prev) => ({ ...prev, executor: "waiting_approval" }));
  };

  const updateTaskProgress = (taskId: string, progress: number) => {
    if (permissions.readOnly) return;
    setExecutionTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const clamped = Math.max(0, Math.min(100, progress));
        return {
          ...task,
          progress: clamped,
          status: clamped >= 100 ? "Selesai" : "Berjalan",
        };
      })
    );
  };

  const recordAgentChatRun = (agentIds: string[], promptText: string) => {
    const snippet =
      promptText.length > 60 ? `${promptText.slice(0, 60)}...` : promptText;
    appendAudit(
      `Pengguna (${permissions.shortLabel})`,
      role,
      `Mengirim prompt ke ${agentIds.length} agent: "${snippet}"`,
      agentIds.join(", "),
      "Manusia"
    );
  };

  return (
    <NexusContext.Provider
      value={{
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
