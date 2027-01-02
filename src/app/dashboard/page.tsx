"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useNexus } from "@/context/NexusContext";
import {
  COST_BREAKDOWN,
  DEPARTMENT_SIGNALS,
  formatRupiahJuta,
  HISTORICAL_PERFORMANCE,
} from "@/data/nexusData";

export default function DashboardPage() {
  const {
    role,
    permissions,
    scenarios,
    selectedScenarioId,
    approvalStatus,
    executionTasks,
    agentStatuses,
  } = useNexus();

  const [chartMode, setChartMode] = useState<"financials" | "margin">(
    "financials"
  );

  const activeScenario =
    scenarios.find((s) => s.id === selectedScenarioId) ?? scenarios[2];
  const scenarioC = scenarios.find((s) => s.id === "C") ?? scenarios[2];
  const completedAgentsCount = Object.values(agentStatuses).filter(
    (s) => s === "done"
  ).length;
  const activeTasksCount = executionTasks.filter(
    (t) => t.status !== "Menunggu Persetujuan"
  ).length;

  const latestMonth = HISTORICAL_PERFORMANCE[HISTORICAL_PERFORMANCE.length - 1];
  const firstMonth = HISTORICAL_PERFORMANCE[0];
  const revenueGrowthPct = (
    ((latestMonth.revenue - firstMonth.revenue) / firstMonth.revenue) *
    100
  ).toFixed(1);
  const profitGrowthPct = (
    ((latestMonth.profit - firstMonth.profit) / firstMonth.profit) *
    100
  ).toFixed(1);

  const statusText =
    approvalStatus === "approved"
      ? "Disetujui"
      : approvalStatus === "rejected"
      ? "Ditolak"
      : approvalStatus === "revision_requested"
      ? "Perlu Revisi"
      : "Menunggu Persetujuan";

  const pipelineStages = [
    { step: 1, label: "Data Bisnis", href: "/data-risk" },
    { step: 2, label: "Instruksi", href: "/agents" },
    { step: 3, label: "Multi-Agent", href: "/agents" },
    { step: 4, label: "Simulasi", href: "/simulations" },
    { step: 5, label: "Persetujuan", href: "/approvals" },
    { step: 6, label: "Eksekusi", href: "/approvals" },
  ];

  const getStageState = (step: number): "completed" | "current" | "pending" => {
    if (step <= 4) return "completed";
    if (step === 5) {
      return approvalStatus === "approved" ? "completed" : "current";
    }
    return approvalStatus === "approved" || activeTasksCount > 0
      ? "completed"
      : "pending";
  };

  return (
    <div className="space-y-8">
      {/* Executive Page Header & Action Hierarchy */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <div className="text-xs font-medium text-[#64748B]">
            Ringkasan Eksekutif • {role}
          </div>
          <h1 className="text-2xl font-semibold text-[#0F172A] tracking-tight mt-1">
            Kinerja Perusahaan &amp; Keputusan Strategis
          </h1>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/agents"
            className="px-4 py-2 rounded-md border border-[#E2E8F0] bg-white text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 transition-colors"
          >
            Jalankan Agent
          </Link>
          <Link
            href="/approvals"
            className="px-4 py-2 rounded-md bg-[#2563EB] text-sm font-medium text-white hover:bg-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 transition-colors shadow-xs"
          >
            Tinjau Keputusan
          </Link>
        </div>
      </div>

      {/* 6-Step Decision Workflow */}
      <section aria-label="Alur Keputusan Strategis">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Alur Keputusan Aktif (REQ-2026-001)
          </h2>
          <span className="text-xs text-[#64748B] bi-tabular">
            {completedAgentsCount}/8 Agent Selesai
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {pipelineStages.map((stage) => {
            const state = getStageState(stage.step);
            return (
              <Link
                key={stage.step}
                href={stage.href}
                className={`group rounded-md border px-3.5 py-2.5 transition-colors flex items-center gap-2.5 ${
                  state === "completed"
                    ? "bg-white border-[#E2E8F0] hover:border-[#CBD5E1]"
                    : state === "current"
                    ? "bg-[#2563EB]/[0.04] border-[#2563EB]/50"
                    : "bg-[#F8FAFC] border-[#E2E8F0] opacity-75"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 ${
                    state === "completed"
                      ? "bg-[#10B981]/15 text-[#10B981]"
                      : state === "current"
                      ? "bg-[#2563EB] text-white bi-pulse"
                      : "bg-[#E2E8F0] text-[#64748B]"
                  }`}
                >
                  {state === "completed" ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    stage.step
                  )}
                </span>
                <div className="min-w-0">
                  <div
                    className={`text-xs font-medium truncate ${
                      state === "current"
                        ? "text-[#2563EB]"
                        : "text-[#0F172A]"
                    }`}
                  >
                    {stage.label}
                  </div>
                  <div className="text-[10px] text-[#64748B]">
                    {state === "completed"
                      ? "Selesai"
                      : state === "current"
                      ? "Tahap Saat Ini"
                      : "Menunggu"}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Executive KPI Strip (Single Divided Container — Avoids Card Overload) */}
      <section aria-label="Metrik Keuangan Utama">
        <div className="bi-card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]">
          {/* Revenue */}
          <div className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Pendapatan Bulanan
              </span>
              <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[#2563EB] bi-tabular">
                <TrendingUp className="w-3.5 h-3.5" />+{revenueGrowthPct}%
              </span>
            </div>
            <div className="text-2xl font-semibold text-[#0F172A] bi-tabular mt-2">
              {formatRupiahJuta(latestMonth.revenue)}
            </div>
            <div className="text-xs text-[#64748B] mt-1.5">
              vs Jul ({formatRupiahJuta(firstMonth.revenue)}) • Lini A &amp; B
            </div>
          </div>

          {/* Operational Costs */}
          <div className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Biaya Operasional
              </span>
              <span className="text-xs font-medium text-[#D97706] bi-tabular">
                {((latestMonth.opex / latestMonth.revenue) * 100).toFixed(1)}%
                rasio
              </span>
            </div>
            <div className="text-2xl font-semibold text-[#0F172A] bi-tabular mt-2">
              {formatRupiahJuta(latestMonth.opex)}
            </div>
            <div className="text-xs text-[#64748B] mt-1.5">
              Energi (22%) &amp; bahan baku (48%) dominan
            </div>
          </div>

          {/* Net Operating Profit */}
          <div className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Laba Operasional
              </span>
              <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[#10B981] bi-tabular">
                <ArrowUpRight className="w-3.5 h-3.5" />+{profitGrowthPct}%
              </span>
            </div>
            <div className="text-2xl font-semibold text-[#0F172A] bi-tabular mt-2">
              {formatRupiahJuta(latestMonth.profit)}
            </div>
            <div className="text-xs text-[#64748B] mt-1.5">
              Margin bersih {latestMonth.marginPct.toFixed(1)}% (Des 2026)
            </div>
          </div>

          {/* Projected Profit (Active Scenario) */}
          <div className="p-5 bg-[#10B981]/[0.03]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                Proyeksi {activeScenario.code}
              </span>
              <span className="text-xs font-semibold text-[#10B981] bi-tabular">
                +{activeScenario.marginGainPercent}%
              </span>
            </div>
            <div className="text-2xl font-semibold text-[#10B981] bi-tabular mt-2">
              {formatRupiahJuta(activeScenario.profitJuta)}
            </div>
            <div className="text-xs text-[#64748B] mt-1.5">
              Target 6 bln: ≥ Rp 550 Jt/bln
            </div>
          </div>
        </div>
      </section>

      {/* Main Analytical Section: Chart (Open Layout) + AI Decision Insight (Focal Card) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Editorial Data Visualization (Open Canvas, Minimal Chrome) */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Tren Kinerja Keuangan (Jul–Des 2026)
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                {chartMode === "financials"
                  ? "Pendapatan, Biaya Operasional, dan Laba Bersih (Juta IDR)"
                  : "Perkembangan Margin Operasional Bulanan (%)"}
              </p>
            </div>
            <div className="inline-flex rounded-md border border-[#E2E8F0] bg-white p-0.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setChartMode("financials")}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                  chartMode === "financials"
                    ? "bg-[#0F172A] text-white"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Nominal (Rp)
              </button>
              <button
                type="button"
                onClick={() => setChartMode("margin")}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                  chartMode === "margin"
                    ? "bg-[#0F172A] text-white"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Margin (%)
              </button>
            </div>
          </div>

          <div className="bi-card p-5">
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartMode === "financials" ? (
                  <BarChart
                    data={HISTORICAL_PERFORMANCE}
                    margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#F1F5F9"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12, fill: "#64748B" }}
                      axisLine={{ stroke: "#E2E8F0" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: "#64748B" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(value, name) => [`Rp ${value} Jt`, name]}
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        borderRadius: "6px",
                        border: "1px solid #E2E8F0",
                        fontSize: "12px",
                        boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
                    />
                    <Bar
                      dataKey="revenue"
                      name="Pendapatan"
                      fill="#2563EB"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="opex"
                      name="Biaya Operasional"
                      fill="#F59E0B"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="profit"
                      name="Laba Bersih"
                      fill="#10B981"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                ) : (
                  <LineChart
                    data={HISTORICAL_PERFORMANCE}
                    margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#F1F5F9"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12, fill: "#64748B" }}
                      axisLine={{ stroke: "#E2E8F0" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[22, 27]}
                      tick={{ fontSize: 12, fill: "#64748B" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(value) => [`${value}%`, "Margin Operasional"]}
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        borderRadius: "6px",
                        border: "1px solid #E2E8F0",
                        fontSize: "12px",
                        boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="marginPct"
                      name="Margin Operasional (%)"
                      stroke="#10B981"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "#10B981" }}
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Supporting Section: Cost Structure (Open Divider Layout) */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Struktur Biaya Operasional (Rp 1.500 Jt / bulan)
              </h3>
              <Link
                href="/data-risk"
                className="text-xs font-medium text-[#2563EB] hover:underline"
              >
                Lihat Data CSV →
              </Link>
            </div>
            <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] bg-white rounded-md px-4">
              {COST_BREAKDOWN.map((cost) => (
                <div
                  key={cost.category}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="sm:w-52 font-medium text-[#0F172A]">
                    {cost.category}
                  </div>
                  <div className="flex-1 flex items-center gap-3">
                    <div className="flex-1 h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F59E0B]"
                        style={{ width: `${cost.sharePercent}%` }}
                      />
                    </div>
                    <span className="w-24 text-right font-semibold text-[#0F172A] bi-tabular">
                      Rp {cost.amountJuta} Jt ({cost.sharePercent}%)
                    </span>
                  </div>
                  <div className="sm:w-40 sm:text-right text-[#64748B]">
                    {cost.trend}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right: AI Business Insights & Decision Recommendation (Primary Focal Point) */}
        <section className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Rekomendasi Keputusan AI
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-md border ${
                approvalStatus === "approved"
                  ? "bg-[#10B981]/10 text-[#047857] border-[#10B981]/30"
                  : approvalStatus === "rejected"
                  ? "bg-[#EF4444]/10 text-[#B91C1C] border-[#EF4444]/30"
                  : "bg-[#F59E0B]/10 text-[#B45309] border-[#F59E0B]/30"
              }`}
            >
              {statusText}
            </span>
          </div>

          {/* Scenario C Highlight Card (White BG, Subtle Green Border, Rp574 Jt & Ethical Indicators) */}
          <div className="bg-white border border-[#10B981]/45 rounded-lg p-5 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-[#10B981]/10 text-[#047857]">
                  <CheckCircle2 className="w-3 h-3" />
                  Rekomendasi Utama • {scenarioC.code}
                </span>
                <h3 className="text-base font-semibold text-[#0F172A] mt-1.5">
                  {scenarioC.name}
                </h3>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[11px] text-[#64748B]">Proyeksi Laba</div>
                <div className="text-xl font-bold text-[#10B981] bi-tabular">
                  Rp574 Jt
                </div>
                <div className="text-[11px] font-medium text-[#047857] bi-tabular">
                  +{scenarioC.marginGainPercent}% / bln
                </div>
              </div>
            </div>

            {/* Structured Insight Breakdown */}
            <div className="space-y-3 text-xs leading-relaxed">
              <div>
                <div className="font-semibold text-[#0F172A]">
                  1. Identifikasi Masalah
                </div>
                <p className="text-[#64748B] mt-0.5">
                  Margin operasional tertahan di 25,0% (Rp 500 Jt/bln), masih di
                  bawah target 6 bulan minimal Rp 550 Jt/bln (+10%).
                </p>
              </div>

              <div>
                <div className="font-semibold text-[#0F172A]">
                  2. Akar Masalah (Root Cause)
                </div>
                <p className="text-[#64748B] mt-0.5">
                  Biaya energi (22% opex, +6,4%) dan waktu idle antar-batch (9%)
                  menekan margin, sementara kapasitas Lini B (tumbuh +11,2%)
                  belum termanfaatkan optimal.
                </p>
              </div>

              <div>
                <div className="font-semibold text-[#0F172A]">
                  3. Dampak Finansial &amp; Bukti Pendukung
                </div>
                <p className="text-[#64748B] mt-0.5">
                  Efisiensi energi moderat 5% + pergeseran bauran Lini B +4%
                  menghasilkan buffer +Rp 24 Jt di atas target dengan akurasi
                  uji model MAPE 3,4%.
                </p>
              </div>

              <div>
                <div className="font-semibold text-[#0F172A]">
                  4. Potensi Risiko &amp; Langkah Berikutnya
                </div>
                <p className="text-[#64748B] mt-0.5">
                  Risiko fluktuasi harga bahan baku (skor 12/25) dimitigasi
                  kontrak pasokan bertahap 3–6 bulan. Menunggu otorisasi{" "}
                  {permissions.canApprove ? "Anda" : "Direktur"}.
                </p>
              </div>
            </div>

            {/* Ethical Business Indicators */}
            <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#047857] bg-[#10B981]/10 px-2.5 py-1 rounded-md">
                  <ShieldCheck className="w-3.5 h-3.5" />0 PHK
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#047857] bg-[#10B981]/10 px-2.5 py-1 rounded-md">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mutu Tetap
                </span>
              </div>
              <span className="text-[11px] text-[#64748B]">
                Balik modal: {scenarioC.paybackMonths} bln
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                href="/simulations"
                className="text-center py-2 px-3 rounded-md border border-[#E2E8F0] bg-white text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
              >
                Bandingkan Skenario
              </Link>
              <Link
                href="/approvals"
                className="text-center py-2 px-3 rounded-md bg-[#2563EB] text-xs font-medium text-white hover:bg-[#1D4ED8] transition-colors"
              >
                Tinjau Keputusan
              </Link>
            </div>
          </div>

          {/* Departmental Signals (Clean List, No Card Clutter) */}
          <div className="pt-2 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Sinyal Lintas Departemen
              </h3>
              <Link
                href="/agents"
                className="text-xs font-medium text-[#2563EB] hover:underline"
              >
                Detail Agent →
              </Link>
            </div>
            <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] bg-white rounded-md px-4">
              {DEPARTMENT_SIGNALS.map((sig) => (
                <div key={sig.department} className="py-2.5 space-y-0.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#0F172A]">
                      {sig.department}
                    </span>
                    <span
                      className={`font-semibold bi-tabular ${
                        sig.status === "Baik"
                          ? "text-[#10B981]"
                          : "text-[#D97706]"
                      }`}
                    >
                      {sig.kpiValue}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B] leading-snug">
                    {sig.insight}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
