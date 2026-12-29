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
        <span className="nb-badge bg-[#00e59b] text-[#09090b] px-2.5 py-0.5 text-[11px]">
          Decision Approval, Execution &amp; Audit Center
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#09090b] mt-2 tracking-tight">
          Persetujuan Keputusan, Tugas &amp; Jejak Audit
        </h1>
      </div>

      {/* Executive Decision Brief & Approval Gate */}
      <div className="nb-box-lg bg-white overflow-hidden">
        <div className="bg-[#09090b] text-white px-5 py-4 border-b-[3px] border-[#09090b] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#ffe500]">
              Ringkasan Keputusan: {selectedScenario.code} —{" "}
              {selectedScenario.name}
            </h2>
            <p className="text-xs text-zinc-300 mt-0.5">
              {selectedScenario.summary}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span
              className={`nb-badge px-2.5 py-1 text-[11px] border-white ${
                approvalStatus === "approved"
                  ? "bg-[#00e59b] text-[#09090b]"
                  : approvalStatus === "rejected"
                  ? "bg-[#ff6b9d] text-[#09090b]"
                  : "bg-[#ffe500] text-[#09090b]"
              }`}
            >
              {statusLabel}
            </span>
            {approvalStatus !== "pending" && permissions.canApprove && (
              <button
                type="button"
                onClick={resetApproval}
                className="nb-mono text-xs font-bold text-[#ffe500] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Key Evidence Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="nb-box-sm bg-[#00e59b] p-3">
              <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]">
                Proyeksi Laba
              </div>
              <div className="nb-mono text-base font-bold text-[#09090b] tabular-nums mt-1">
                {formatRupiahJuta(selectedScenario.profitJuta)} (+
                {selectedScenario.marginGainPercent}%)
              </div>
            </div>
            <div className="nb-box-sm bg-[#fffdf5] p-3">
              <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/70">
                Balik Modal (Payback)
              </div>
              <div className="nb-mono text-base font-bold text-[#09090b] tabular-nums mt-1">
                {selectedScenario.paybackMonths} Bulan
              </div>
            </div>
            <div className="nb-box-sm bg-[#fffdf5] p-3">
              <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/70">
                Kepatuhan Kebijakan
              </div>
              <div className="nb-mono text-sm font-bold text-[#09090b] mt-1">
                0 PHK • Mutu Tetap
              </div>
            </div>
            <div className="nb-box-sm bg-[#ffe500] p-3">
              <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]">
                Tingkat Risiko
              </div>
              <div className="nb-mono text-sm font-bold text-[#09090b] mt-1">
                {selectedScenario.riskLevel} (Mitigasi Siap)
              </div>
            </div>
          </div>

          {/* Supporting Assumptions */}
          <div className="bg-[#f4f0e4] border-2 border-[#09090b] p-4 text-xs space-y-1.5">
            <div className="nb-mono font-bold uppercase text-[#09090b]">
              Bukti Pendukung &amp; Asumsi Rekomendasi:
            </div>
            <ul className="list-disc list-inside space-y-1 font-medium text-[#09090b]/85">
              {selectedScenario.assumptions.map((a, idx) => (
                <li key={idx}>{a}</li>
              ))}
            </ul>
          </div>

          {/* Reviewer Notes & RBAC Action Gate */}
          <div className="space-y-3">
            <label
              htmlFor="reviewer-notes"
              className="block nb-mono text-xs font-bold uppercase text-[#09090b]"
            >
              Catatan Keputusan Peninjau
            </label>
            <textarea
              id="reviewer-notes"
              rows={2}
              value={notesInput}
              onChange={(e) => setNotesInput(e.target.value)}
              disabled={!permissions.canApprove}
              className="nb-input w-full p-3 text-sm font-medium"
            />

            {!permissions.canApprove ? (
              <p className="text-xs font-semibold text-[#09090b] bg-[#ffe500] border-2 border-[#09090b] px-3 py-2.5">
                Anda masuk sebagai <strong>{role}</strong>. Hanya{" "}
                <strong>CEO / Executive</strong> yang dapat menyetujui atau
                menolak rekomendasi strategis.
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => submitApprovalDecision("approved", notesInput)}
                  className="nb-btn bg-[#00e59b] text-[#09090b] px-4 py-2.5 text-xs sm:text-sm"
                >
                  Setujui &amp; Aktifkan Tugas
                </button>
                <button
                  type="button"
                  onClick={() =>
                    submitApprovalDecision("revision_requested", notesInput)
                  }
                  className="nb-btn bg-[#ffe500] text-[#09090b] px-4 py-2.5 text-xs sm:text-sm"
                >
                  Minta Analisis Ulang
                </button>
                <button
                  type="button"
                  onClick={() => submitApprovalDecision("rejected", notesInput)}
                  className="nb-btn bg-[#ff6b9d] text-[#09090b] px-4 py-2.5 text-xs sm:text-sm"
                >
                  Tolak
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tasks & Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Execution Tasks */}
        <div className="nb-box-lg bg-white overflow-hidden">
          <div className="p-5 bg-[#f4f0e4] border-b-[3px] border-[#09090b]">
            <h2 className="text-sm font-bold uppercase tracking-wide text-[#09090b]">
              Tugas Tindak Lanjut Departemen
            </h2>
            <p className="text-xs font-medium text-[#09090b]/75 mt-0.5">
              Diaktifkan oleh Action Executor Agent setelah persetujuan Direktur
            </p>
          </div>

          <div className="divide-y-[2.5px] divide-[#09090b]">
            {executionTasks.map((task) => (
              <div key={task.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="nb-mono text-[11px] font-bold text-[#09090b]/70">
                      {task.id} • {task.department} • {task.dueDate}
                    </div>
                    <div className="text-sm font-bold text-[#09090b] mt-0.5">
                      {task.title}
                    </div>
                    <div className="text-xs font-medium text-[#09090b]/75">
                      {task.assignee}
                    </div>
                  </div>
                  <span
                    className={`nb-badge px-2 py-0.5 text-[10px] shrink-0 ${
                      task.status === "Selesai"
                        ? "bg-[#00e59b] text-[#09090b]"
                        : task.status === "Berjalan"
                        ? "bg-[#2563eb] text-white"
                        : "bg-[#f4f0e4] text-[#09090b]"
                    }`}
                  >
                    {task.status}
                  </span>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <div className="flex-1 h-3 border-2 border-[#09090b] bg-[#f4f0e4] overflow-hidden">
                    <div
                      className="h-full bg-[#2563eb] transition-all"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                  <span className="nb-mono text-xs font-bold text-[#09090b] tabular-nums w-10 text-right">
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
                      className="nb-btn bg-[#ffe500] text-[#09090b] px-2.5 py-0.5 text-xs"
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
        <div className="nb-box-lg bg-white overflow-hidden">
          <div className="p-5 bg-[#f4f0e4] border-b-[3px] border-[#09090b] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#09090b]">
                Jejak Aktivitas (Audit Log)
              </h2>
              <p className="text-xs font-medium text-[#09090b]/75 mt-0.5">
                Riwayat seluruh tindakan manusia &amp; sistem AI
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              {(["Semua", "Manusia", "Sistem AI"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setAuditFilter(cat)}
                  className={`nb-tab px-2.5 py-1 text-xs font-bold ${
                    auditFilter === cat ? "nb-tab-active" : "nb-tab-inactive"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y-[2px] divide-[#09090b] max-h-[460px] overflow-y-auto">
            {filteredLogs.map((log) => (
              <div key={log.id} className="p-4 text-xs space-y-1">
                <div className="flex justify-between nb-mono text-[11px] font-bold text-[#09090b]/60">
                  <span>{log.id}</span>
                  <span>{log.timestamp}</span>
                </div>
                <div className="text-sm text-[#09090b] font-bold">
                  {log.action}
                </div>
                <div className="font-medium text-[#09090b]/75">
                  {log.actor} ({log.role}) •{" "}
                  <span className="nb-mono font-bold text-[#2563eb]">
                    {log.target}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
