"use client";

import React, { useMemo, useState } from "react";
import { useNexus } from "@/context/NexusContext";
import { formatRupiahJuta } from "@/data/nexusData";

export default function ApprovalsPage() {
  const {
    role,
    permissions,
    scenarios,
    selectedScenarioId,
    approvalStatus,
    reviewerNotes,
    submitApprovalDecision,
    resetApproval,
    executionTasks,
    updateTaskProgress,
    auditLogs,
  } = useNexus();

  const [notesInput, setNotesInput] = useState(
    reviewerNotes ||
      "Disetujui untuk dijalankan bertahap mulai Q1 2027 dengan pemantauan kualitas mingguan."
  );
  const [auditFilter, setAuditFilter] = useState<
    "Semua" | "Manusia" | "Sistem AI"
  >("Semua");

  const selectedScenario =
    scenarios.find((s) => s.id === selectedScenarioId) ?? scenarios[2];

  const filteredLogs = useMemo(() => {
    if (auditFilter === "Semua") return auditLogs;
    return auditLogs.filter((l) => l.category === auditFilter);
  }, [auditLogs, auditFilter]);

  const statusLabel =
    approvalStatus === "approved"
      ? "Disetujui"
      : approvalStatus === "rejected"
      ? "Ditolak"
      : approvalStatus === "revision_requested"
      ? "Perlu Revisi"
      : "Menunggu Keputusan";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-zinc-500">
          Decision Approval, Execution & Audit Center
        </p>
        <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 mt-0.5">
          Persetujuan Keputusan, Tugas & Jejak Audit
        </h1>
      </div>

      {/* Executive Decision Brief & Approval Gate */}
      <div className="bg-white border border-zinc-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-zinc-200">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">
              Ringkasan Keputusan: {selectedScenario.code} —{" "}
              {selectedScenario.name}
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              {selectedScenario.summary}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-800">
              <span
                className={`w-2 h-2 rounded-full ${
                  approvalStatus === "approved"
                    ? "bg-emerald-600"
                    : approvalStatus === "rejected"
                    ? "bg-rose-600"
                    : "bg-amber-500"
                }`}
              />
              {statusLabel}
            </span>
            {approvalStatus !== "pending" && permissions.canApprove && (
              <button
                type="button"
                onClick={resetApproval}
                className="text-xs text-zinc-500 hover:text-zinc-900 underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Key Evidence Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs border-b border-zinc-200 pb-4">
          <div>
            <div className="text-zinc-500">Proyeksi Laba</div>
            <div className="text-base font-semibold text-emerald-700 tabular-nums mt-0.5">
              {formatRupiahJuta(selectedScenario.profitJuta)} (+
              {selectedScenario.marginGainPercent}%)
            </div>
          </div>
          <div>
            <div className="text-zinc-500">Balik Modal (Payback)</div>
            <div className="text-sm font-semibold text-zinc-900 tabular-nums mt-0.5">
              {selectedScenario.paybackMonths} Bulan
            </div>
          </div>
          <div>
            <div className="text-zinc-500">Kepatuhan Kebijakan</div>
            <div className="text-sm font-medium text-zinc-900 mt-0.5">
              0 PHK • Mutu Tetap
            </div>
          </div>
          <div>
            <div className="text-zinc-500">Tingkat Risiko</div>
            <div className="text-sm font-medium text-zinc-900 mt-0.5">
              {selectedScenario.riskLevel} (Mitigasi Siap)
            </div>
          </div>
        </div>

        {/* Supporting Assumptions */}
        <div className="bg-zinc-50 border border-zinc-200 rounded-md p-4 text-xs space-y-1.5">
          <div className="font-semibold text-zinc-900">
            Bukti Pendukung & Asumsi Rekomendasi:
          </div>
          <ul className="list-disc list-inside space-y-1 text-zinc-600">
            {selectedScenario.assumptions.map((a, idx) => (
              <li key={idx}>{a}</li>
            ))}
          </ul>
        </div>

        {/* Reviewer Notes & RBAC Action Gate */}
        <div className="space-y-3">
          <label
            htmlFor="reviewer-notes"
            className="block text-xs font-medium text-zinc-700"
          >
            Catatan Keputusan Peninjau
          </label>
          <textarea
            id="reviewer-notes"
            rows={2}
            value={notesInput}
            onChange={(e) => setNotesInput(e.target.value)}
            disabled={!permissions.canApprove}
            className="w-full rounded-lg border border-zinc-300 bg-white p-3 text-sm text-zinc-800 focus:outline-none focus:border-zinc-900 disabled:bg-zinc-50 disabled:text-zinc-500"
          />

          {!permissions.canApprove ? (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
              Anda masuk sebagai <strong>{role}</strong>. Hanya{" "}
              <strong>CEO / Executive</strong> yang dapat menyetujui atau
              menolak rekomendasi strategis.
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => submitApprovalDecision("approved", notesInput)}
                className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium transition-colors"
              >
                Setujui & Aktifkan Tugas
              </button>
              <button
                type="button"
                onClick={() =>
                  submitApprovalDecision("revision_requested", notesInput)
                }
                className="px-4 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 text-sm font-medium transition-colors"
              >
                Minta Analisis Ulang
              </button>
              <button
                type="button"
                onClick={() => submitApprovalDecision("rejected", notesInput)}
                className="px-4 py-2 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-sm font-medium transition-colors"
              >
                Tolak
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tasks & Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Execution Tasks */}
        <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
          <div className="p-5 border-b border-zinc-200">
            <h2 className="text-sm font-semibold text-zinc-900">
              Tugas Tindak Lanjut Departemen
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Diaktifkan oleh Action Executor Agent setelah persetujuan Direktur
            </p>
          </div>

          <div className="divide-y divide-zinc-200">
            {executionTasks.map((task) => (
              <div key={task.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-zinc-400">
                      {task.id} • {task.department} • {task.dueDate}
                    </div>
                    <div className="text-sm font-medium text-zinc-900 mt-0.5">
                      {task.title}
                    </div>
                    <div className="text-xs text-zinc-500">{task.assignee}</div>
                  </div>
                  <span
                    className={`text-xs font-medium shrink-0 ${
                      task.status === "Selesai"
                        ? "text-emerald-700"
                        : task.status === "Berjalan"
                        ? "text-blue-700"
                        : "text-zinc-500"
                    }`}
                  >
                    {task.status}
                  </span>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <div className="flex-1 h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                    <div
                      className="h-full bg-zinc-900 transition-all"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                  <span className="text-xs text-zinc-600 tabular-nums w-9 text-right">
                    {task.progress}%
                  </span>
                  {approvalStatus === "approved" && !permissions.readOnly && (
                    <button
                      type="button"
                      onClick={() =>
                        updateTaskProgress(
                          task.id,
                          task.progress >= 100 ? 100 : task.progress + 25
                        )
                      }
                      className="text-xs font-medium text-zinc-700 hover:text-zinc-900 border border-zinc-300 px-2 py-0.5 rounded"
                    >
                      +25%
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Log with Filter */}
        <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
          <div className="p-5 border-b border-zinc-200 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">
                Jejak Aktivitas (Audit Log)
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Riwayat seluruh tindakan manusia & sistem AI
              </p>
            </div>
            <div className="flex items-center gap-1 bg-zinc-100 p-0.5 rounded-md text-xs">
              {(["Semua", "Manusia", "Sistem AI"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setAuditFilter(cat)}
                  className={`px-2 py-1 rounded font-medium ${
                    auditFilter === cat
                      ? "bg-white text-zinc-900 shadow-xs"
                      : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-zinc-200 max-h-[460px] overflow-y-auto">
            {filteredLogs.map((log) => (
              <div key={log.id} className="p-4 text-xs space-y-1">
                <div className="flex justify-between text-zinc-400">
                  <span className="font-mono">{log.id}</span>
                  <span>{log.timestamp}</span>
                </div>
                <div className="text-sm text-zinc-900 font-medium">
                  {log.action}
                </div>
                <div className="text-zinc-500">
                  {log.actor} ({log.role}) •{" "}
                  <span className="font-mono">{log.target}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
