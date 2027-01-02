"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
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

  const [draftNotes, setDraftNotes] = useState<string | null>(null);
  const notesInput =
    draftNotes ??
    (reviewerNotes ||
      "Disetujui untuk dijalankan bertahap mulai Q1 2027 dengan pemantauan kualitas mingguan.");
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
    <div className="space-y-8">
      <div className="pb-5 border-b border-[#E2E8F0]">
        <div className="text-xs font-medium text-[#64748B]">
          Decision Approval, Execution &amp; Audit Center
        </div>
        <h1 className="text-2xl font-semibold text-[#0F172A] tracking-tight mt-1">
          Persetujuan Keputusan, Tugas &amp; Jejak Audit
        </h1>
      </div>

      {/* Executive Decision Brief & Approval Gate */}
      <section className="bi-card p-6 space-y-5 border-[#10B981]/35">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
          <div>
            <div className="text-xs font-medium text-[#64748B]">
              Gerbang Persetujuan Manusia (Human-in-the-Loop)
            </div>
            <h2 className="text-base font-semibold text-[#0F172A] mt-0.5">
              {selectedScenario.code} — {selectedScenario.name}
            </h2>
            <p className="text-xs text-[#64748B] mt-1">
              {selectedScenario.summary}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-md border ${
                approvalStatus === "approved"
                  ? "bg-[#10B981]/10 text-[#047857] border-[#10B981]/30"
                  : approvalStatus === "rejected"
                  ? "bg-[#EF4444]/10 text-[#B91C1C] border-[#EF4444]/30"
                  : "bg-[#F59E0B]/10 text-[#B45309] border-[#F59E0B]/30"
              }`}
            >
              {statusLabel}
            </span>
            {approvalStatus !== "pending" && permissions.canApprove && (
              <button
                type="button"
                onClick={resetApproval}
                className="text-xs font-medium text-[#64748B] hover:text-[#0F172A] underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Evidence Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs pb-4 border-b border-[#E2E8F0]">
          <div>
            <div className="text-[#64748B]">Proyeksi Laba</div>
            <div className="text-lg font-semibold text-[#10B981] bi-tabular mt-0.5">
              {formatRupiahJuta(selectedScenario.profitJuta)} (+
              {selectedScenario.marginGainPercent}%)
            </div>
          </div>
          <div>
            <div className="text-[#64748B]">Balik Modal (Payback)</div>
            <div className="text-sm font-semibold text-[#0F172A] bi-tabular mt-1">
              {selectedScenario.paybackMonths} Bulan
            </div>
          </div>
          <div>
            <div className="text-[#64748B]">Kepatuhan Kebijakan</div>
            <div className="flex items-center gap-2 mt-1">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#047857]">
                <ShieldCheck className="w-3.5 h-3.5" />0 PHK
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#047857]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Mutu Tetap
              </span>
            </div>
          </div>
          <div>
            <div className="text-[#64748B]">Tingkat Risiko</div>
            <div className="text-sm font-semibold text-[#0F172A] mt-1">
              {selectedScenario.riskLevel} (Mitigasi Siap)
            </div>
          </div>
        </div>

        {/* Supporting Assumptions */}
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-4 text-xs space-y-1.5">
          <div className="font-semibold text-[#0F172A]">
            Bukti Pendukung &amp; Asumsi Rekomendasi:
          </div>
          <ul className="list-disc list-inside space-y-1 text-[#64748B]">
            {selectedScenario.assumptions.map((a, idx) => (
              <li key={idx}>{a}</li>
            ))}
          </ul>
        </div>

        {/* Reviewer Notes & Action Buttons */}
        <div className="space-y-3">
          <label
            htmlFor="reviewer-notes"
            className="block text-xs font-medium text-[#0F172A]"
          >
            Catatan Keputusan Peninjau
          </label>
          <textarea
            id="reviewer-notes"
            rows={2}
            value={notesInput}
            onChange={(e) => setDraftNotes(e.target.value)}
            disabled={!permissions.canApprove}
            className="w-full rounded-md border border-[#E2E8F0] bg-white p-3 text-sm text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 disabled:bg-[#F8FAFC] disabled:text-[#64748B]"
          />

          {!permissions.canApprove ? (
            <p className="text-xs text-[#B45309] bg-[#F59E0B]/10 border border-[#F59E0B]/30 rounded-md px-3 py-2">
              Anda masuk sebagai <strong>{role}</strong>. Hanya{" "}
              <strong>CEO / Executive</strong> yang dapat menyetujui atau
              menolak rekomendasi strategis.
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => submitApprovalDecision("approved", notesInput)}
                className="px-4 py-2 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors"
              >
                Setujui &amp; Aktifkan Tugas
              </button>
              <button
                type="button"
                onClick={() =>
                  submitApprovalDecision("revision_requested", notesInput)
                }
                className="px-4 py-2 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-sm font-medium transition-colors"
              >
                Minta Analisis Ulang
              </button>
              <button
                type="button"
                onClick={() => submitApprovalDecision("rejected", notesInput)}
                className="px-4 py-2 rounded-md border border-[#EF4444]/40 bg-white hover:bg-[#EF4444]/5 text-[#EF4444] text-sm font-medium transition-colors"
              >
                Tolak
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Tasks & Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bi-card overflow-hidden">
          <div className="p-5 border-b border-[#E2E8F0]">
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Tugas Tindak Lanjut Departemen
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Diaktifkan oleh Action Executor Agent setelah persetujuan Direktur
            </p>
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {executionTasks.map((task) => (
              <div key={task.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#64748B]">
                      {task.id} • {task.department} • {task.dueDate}
                    </div>
                    <div className="text-sm font-medium text-[#0F172A] mt-0.5">
                      {task.title}
                    </div>
                    <div className="text-xs text-[#64748B]">
                      {task.assignee}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded shrink-0 ${
                      task.status === "Selesai"
                        ? "bg-[#10B981]/10 text-[#047857]"
                        : task.status === "Berjalan"
                        ? "bg-[#2563EB]/10 text-[#2563EB]"
                        : "bg-[#F1F5F9] text-[#64748B]"
                    }`}
                  >
                    {task.status}
                  </span>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <div className="flex-1 h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] transition-all"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-[#0F172A] bi-tabular w-9 text-right">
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
                      className="text-xs font-medium text-[#2563EB] border border-[#E2E8F0] px-2 py-0.5 rounded hover:bg-[#F8FAFC]"
                    >
                      +25%
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bi-card overflow-hidden">
          <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Jejak Aktivitas (Audit Log)
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Riwayat seluruh tindakan manusia &amp; sistem AI
              </p>
            </div>
            <div className="flex items-center gap-1 bg-[#F1F5F9] p-0.5 rounded-md text-xs">
              {(["Semua", "Manusia", "Sistem AI"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setAuditFilter(cat)}
                  className={`px-2.5 py-1 rounded font-medium transition-colors ${
                    auditFilter === cat
                      ? "bg-white text-[#0F172A] shadow-xs"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#E2E8F0] max-h-[460px] overflow-y-auto">
            {filteredLogs.map((log) => (
              <div key={log.id} className="p-4 text-xs space-y-1">
                <div className="flex justify-between text-[#64748B]">
                  <span className="font-mono">{log.id}</span>
                  <span>{log.timestamp}</span>
                </div>
                <div className="text-sm text-[#0F172A] font-medium">
                  {log.action}
                </div>
                <div className="text-[#64748B]">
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
