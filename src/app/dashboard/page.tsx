"use client";

import React, { useState } from "react";
import Link from "next/link";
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
  const completedAgentsCount = Object.values(agentStatuses).filter(
    (s) => s === "done"
  ).length;
  const activeTasksCount = executionTasks.filter(
    (t) => t.status !== "Menunggu Persetujuan"
  ).length;

  const statusText =
    approvalStatus === "approved"
      ? "Disetujui"
      : approvalStatus === "rejected"
      ? "Ditolak"
      : approvalStatus === "revision_requested"
      ? "Perlu Revisi"
      : "Menunggu Persetujuan";

  const pipelineStages = [
    { label: "1. Data Bisnis", done: true, href: "/data-risk" },
    { label: "2. Instruksi", done: true, href: "/agents" },
    {
      label: "3. Multi-Agent",
      done: completedAgentsCount >= 7,
      href: "/agents",
    },
    { label: "4. Simulasi", done: true, href: "/simulations" },
    {
      label: "5. Persetujuan",
      done: approvalStatus === "approved",
      href: "/approvals",
    },
    {
      label: "6. Eksekusi",
      done: activeTasksCount > 0,
      href: "/approvals",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="nb-badge bg-[#c4b5fd] text-[#09090b] px-2.5 py-0.5 text-[11px]">
            Ringkasan Eksekutif • {role}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#09090b] mt-2 tracking-tight">
            Kinerja Perusahaan &amp; Alur Keputusan
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/agents"
            className="nb-btn bg-white text-[#09090b] px-4 py-2 text-xs sm:text-sm"
          >
            Jalankan Agent
          </Link>
          <Link
            href="/approvals"
            className="nb-btn bg-[#2563eb] text-white px-4 py-2 text-xs sm:text-sm"
          >
            Tinjau Keputusan
          </Link>
        </div>
      </div>

      {/* End-to-End Decision Pipeline Status */}
      <div className="nb-box bg-white p-4">
        <div className="nb-mono text-xs font-bold uppercase text-[#09090b] mb-3">
          Progres Alur Keputusan Aktif (REQ-2026-001)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {pipelineStages.map((stage) => (
            <Link
              key={stage.label}
              href={stage.href}
              className={`nb-tab px-3 py-2 text-xs font-bold flex items-center justify-between gap-2 ${
                stage.done
                  ? "bg-[#00e59b] text-[#09090b] shadow-[3px_3px_0_#09090b]"
                  : "bg-[#ffe500] text-[#09090b] shadow-[2px_2px_0_#09090b]"
              }`}
            >
              <span className="truncate">{stage.label}</span>
              <span
                className={`w-2.5 h-2.5 border border-[#09090b] shrink-0 ${
                  stage.done ? "bg-white" : "bg-[#09090b]"
                }`}
              />
            </Link>
          ))}
        </div>
      </div>

      {/* Unified 4-Column KPI Strip */}
      <div className="nb-box-lg bg-white grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y-[3px] sm:divide-y-0 sm:divide-x-[3px] divide-[#09090b]">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs">
            <span className="nb-mono font-bold uppercase text-[#09090b]/70">
              Pendapatan
            </span>
            <span className="nb-badge bg-[#00e59b] text-[#09090b] px-1.5 py-0.5 text-[10px]">
              +4,2% (6 BLN)
            </span>
          </div>
          <div className="nb-mono text-2xl font-bold text-[#09090b] tabular-nums mt-2">
            Rp 2,00 M
          </div>
          <div className="text-xs font-medium text-[#09090b]/75 mt-1.5">
            Lini A: Rp 1,15 M • Lini B: Rp 850 Jt
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs">
            <span className="nb-mono font-bold uppercase text-[#09090b]/70">
              Biaya Op.
            </span>
            <span className="nb-badge bg-[#ffe500] text-[#09090b] px-1.5 py-0.5 text-[10px]">
              75,0% RASIO
            </span>
          </div>
          <div className="nb-mono text-2xl font-bold text-[#09090b] tabular-nums mt-2">
            Rp 1,50 M
          </div>
          <div className="text-xs font-medium text-[#09090b]/75 mt-1.5">
            Energi &amp; bahan baku tekan margin
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs">
            <span className="nb-mono font-bold uppercase text-[#09090b]/70">
              Laba Op.
            </span>
            <span className="nb-badge bg-[#f4f0e4] text-[#09090b] px-1.5 py-0.5 text-[10px]">
              MARGIN 25,0%
            </span>
          </div>
          <div className="nb-mono text-2xl font-bold text-[#09090b] tabular-nums mt-2">
            Rp 500 Jt
          </div>
          <div className="text-xs font-medium text-[#09090b]/75 mt-1.5">
            Baseline Des 2026 (sebelum aksi)
          </div>
        </div>

        <div className="p-5 bg-[#00e59b]">
          <div className="flex items-center justify-between text-xs">
            <span className="nb-mono font-bold uppercase text-[#09090b]">
              Proyeksi {activeScenario.code}
            </span>
            <span className="nb-badge bg-white text-[#09090b] px-1.5 py-0.5 text-[10px]">
              +{activeScenario.marginGainPercent}%
            </span>
          </div>
          <div className="nb-mono text-2xl font-bold text-[#09090b] tabular-nums mt-2">
            {formatRupiahJuta(activeScenario.profitJuta)}
          </div>
          <div className="text-xs font-bold text-[#09090b] mt-1.5">
            Target minimal: Rp 550 Jt/bulan
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Neo-Brutalist Financial Chart */}
        <div className="lg:col-span-2 nb-box-lg bg-white overflow-hidden">
          <div className="bg-[#09090b] text-white px-5 py-3.5 border-b-[3px] border-[#09090b] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold uppercase tracking-wide text-[#ffe500]">
                Tren Kinerja Historis (Jul–Des 2026)
              </h2>
              <p className="text-xs text-zinc-300 mt-0.5">
                {chartMode === "financials"
                  ? "Perbandingan Pendapatan, Biaya, dan Laba (Juta IDR)"
                  : "Perkembangan Margin Operasional Bulanan (%)"}
              </p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setChartMode("financials")}
                className={`nb-tab px-3 py-1 text-xs font-bold uppercase ${
                  chartMode === "financials"
                    ? "bg-[#ffe500] text-[#09090b] shadow-[2px_2px_0_#ffffff]"
                    : "bg-white text-[#09090b]"
                }`}
              >
                Nominal (Rp)
              </button>
              <button
                type="button"
                onClick={() => setChartMode("margin")}
                className={`nb-tab px-3 py-1 text-xs font-bold uppercase ${
                  chartMode === "margin"
                    ? "bg-[#ffe500] text-[#09090b] shadow-[2px_2px_0_#ffffff]"
                    : "bg-white text-[#09090b]"
                }`}
              >
                Margin (%)
              </button>
            </div>
          </div>

          <div className="p-5 bg-[#fffdf5]">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartMode === "financials" ? (
                  <BarChart
                    data={HISTORICAL_PERFORMANCE}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="4 4"
                      stroke="#09090b"
                      strokeOpacity={0.14}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12, fill: "#09090b", fontWeight: 700 }}
                      axisLine={{ stroke: "#09090b", strokeWidth: 2.5 }}
                      tickLine={{ stroke: "#09090b", strokeWidth: 2 }}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: "#09090b", fontWeight: 700 }}
                      axisLine={{ stroke: "#09090b", strokeWidth: 2.5 }}
                      tickLine={{ stroke: "#09090b", strokeWidth: 2 }}
                    />
                    <Tooltip
                      formatter={(value) => [`Rp ${value} Jt`, ""]}
                      contentStyle={{
                        borderRadius: "0px",
                        border: "3px solid #09090b",
                        backgroundColor: "#fffdf5",
                        color: "#09090b",
                        fontSize: "12px",
                        fontWeight: 700,
                        boxShadow: "4px 4px 0 #09090b",
                      }}
                    />
                    <Legend
                      wrapperStyle={{
                        fontSize: "12px",
                        fontWeight: 700,
                        paddingTop: "8px",
                      }}
                    />
                    <Bar
                      dataKey="revenue"
                      name="Pendapatan"
                      fill="#2563eb"
                      stroke="#09090b"
                      strokeWidth={2}
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="opex"
                      name="Biaya"
                      fill="#ffe500"
                      stroke="#09090b"
                      strokeWidth={2}
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="profit"
                      name="Laba"
                      fill="#00e59b"
                      stroke="#09090b"
                      strokeWidth={2}
                      radius={[0, 0, 0, 0]}
                    />
                  </BarChart>
                ) : (
                  <LineChart
                    data={HISTORICAL_PERFORMANCE}
                    margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="4 4"
                      stroke="#09090b"
                      strokeOpacity={0.14}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12, fill: "#09090b", fontWeight: 700 }}
                      axisLine={{ stroke: "#09090b", strokeWidth: 2.5 }}
                      tickLine={{ stroke: "#09090b", strokeWidth: 2 }}
                    />
                    <YAxis
                      domain={[22, 27]}
                      tick={{ fontSize: 12, fill: "#09090b", fontWeight: 700 }}
                      axisLine={{ stroke: "#09090b", strokeWidth: 2.5 }}
                      tickLine={{ stroke: "#09090b", strokeWidth: 2 }}
                    />
                    <Tooltip
                      formatter={(value) => [`${value}%`, "Margin"]}
                      contentStyle={{
                        borderRadius: "0px",
                        border: "3px solid #09090b",
                        backgroundColor: "#fffdf5",
                        color: "#09090b",
                        fontSize: "12px",
                        fontWeight: 700,
                        boxShadow: "4px 4px 0 #09090b",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="marginPct"
                      name="Margin Operasional (%)"
                      stroke="#2563eb"
                      strokeWidth={3.5}
                      dot={{
                        r: 5,
                        fill: "#ffe500",
                        stroke: "#09090b",
                        strokeWidth: 2.5,
                      }}
                      activeDot={{
                        r: 7,
                        fill: "#00e59b",
                        stroke: "#09090b",
                        strokeWidth: 2.5,
                      }}
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Active Recommendation Panel */}
        <div className="nb-box-lg bg-white p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b-[3px] border-[#09090b] pb-3">
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#09090b]">
                Rekomendasi Keputusan
              </h2>
              <span
                className={`nb-badge px-2 py-0.5 text-[10px] ${
                  approvalStatus === "approved"
                    ? "bg-[#00e59b] text-[#09090b]"
                    : approvalStatus === "rejected"
                    ? "bg-[#ff6b9d] text-[#09090b]"
                    : "bg-[#ffe500] text-[#09090b]"
                }`}
              >
                {statusText}
              </span>
            </div>

            <div>
              <div className="nb-mono text-xs font-bold uppercase text-[#2563eb]">
                {activeScenario.code}
              </div>
              <div className="text-lg font-bold text-[#09090b] mt-0.5">
                {activeScenario.name}
              </div>
              <p className="text-xs font-medium text-[#09090b]/80 mt-2 leading-relaxed">
                {activeScenario.summary}
              </p>
            </div>

            <div className="border-t-2 border-[#09090b] pt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-[#09090b]/70">
                  Proyeksi Laba
                </span>
                <span className="nb-mono font-bold text-[#09090b] tabular-nums">
                  {formatRupiahJuta(activeScenario.profitJuta)} (+
                  {activeScenario.marginGainPercent}%)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-[#09090b]/70">
                  Estimasi Balik Modal
                </span>
                <span className="nb-mono font-bold text-[#09090b] tabular-nums">
                  {activeScenario.paybackMonths} Bulan
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-[#09090b]/70">
                  Kepatuhan Kebijakan
                </span>
                <span className="nb-mono font-bold bg-[#00e59b] px-1.5 py-0.5 border border-[#09090b]">
                  0 PHK • Mutu Tetap
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-[#09090b]/70">
                  Tugas Tindak Lanjut
                </span>
                <span className="nb-mono font-bold text-[#09090b] tabular-nums">
                  {activeTasksCount} / {executionTasks.length} Aktif
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-[#09090b]/70">
                  Kewenangan Anda
                </span>
                <span className="nb-mono font-bold text-[#09090b]">
                  {permissions.canApprove
                    ? "Bisa Menyetujui"
                    : permissions.readOnly
                    ? "Audit (Baca Saja)"
                    : "Operasional"}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Link
              href="/simulations"
              className="nb-btn bg-white text-[#09090b] py-2 px-3 text-xs"
            >
              Ubah Skenario
            </Link>
            <Link
              href="/approvals"
              className="nb-btn bg-[#ffe500] text-[#09090b] py-2 px-3 text-xs"
            >
              Ke Persetujuan
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Row: Cross-Department Signals & Cost Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cross-Department Signals */}
        <div className="lg:col-span-7 nb-box-lg bg-white overflow-hidden">
          <div className="px-5 py-4 bg-[#f4f0e4] border-b-[3px] border-[#09090b] flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#09090b]">
                Sinyal Lintas Departemen
              </h2>
              <p className="text-xs font-medium text-[#09090b]/75 mt-0.5">
                Temuan gabungan agent keuangan, pasar, produksi, dan SDM
              </p>
            </div>
            <Link
              href="/agents"
              className="nb-mono text-xs font-bold text-[#2563eb] hover:bg-[#ffe500] hover:text-[#09090b] px-2 py-1 border-2 border-transparent hover:border-[#09090b]"
            >
              Detail Agent →
            </Link>
          </div>

          <div className="divide-y-[2.5px] divide-[#09090b]">
            {DEPARTMENT_SIGNALS.map((item) => (
              <div
                key={item.department}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#fffdf5]"
              >
                <div className="sm:w-44 shrink-0">
                  <div className="text-xs font-bold text-[#09090b]">
                    {item.department}
                  </div>
                  <div className="nb-mono text-[11px] font-medium text-[#09090b]/70">
                    {item.kpiLabel}:{" "}
                    <strong className="text-[#09090b] tabular-nums">
                      {item.kpiValue}
                    </strong>
                  </div>
                </div>
                <div className="text-xs font-medium text-[#09090b]/85 flex-1 leading-relaxed">
                  {item.insight}
                </div>
                <span
                  className={`nb-badge px-2 py-0.5 text-[10px] shrink-0 self-start sm:self-center ${
                    item.status === "Baik"
                      ? "bg-[#00e59b] text-[#09090b]"
                      : "bg-[#ffe500] text-[#09090b]"
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Cost Structure Breakdown */}
        <div className="lg:col-span-5 nb-box-lg bg-white p-5 space-y-4">
          <div className="flex items-center justify-between border-b-[3px] border-[#09090b] pb-3">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#09090b]">
                Struktur Biaya Operasional
              </h2>
              <p className="text-xs font-medium text-[#09090b]/75 mt-0.5">
                Total Rp 1.500 Jt / bulan (Des 2026)
              </p>
            </div>
            <Link
              href="/data-risk"
              className="nb-mono text-xs font-bold text-[#2563eb] hover:bg-[#ffe500] hover:text-[#09090b] px-2 py-1 border-2 border-transparent hover:border-[#09090b]"
            >
              Lihat Data →
            </Link>
          </div>

          <div className="space-y-4">
            {COST_BREAKDOWN.map((cost, idx) => {
              const barColor =
                idx === 0
                  ? "bg-[#2563eb]"
                  : idx === 1
                  ? "bg-[#ffe500]"
                  : idx === 2
                  ? "bg-[#00e59b]"
                  : "bg-[#ff6b9d]";
              return (
                <div key={cost.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#09090b]">
                      {cost.category}
                    </span>
                    <span className="nb-mono text-[#09090b] font-bold tabular-nums">
                      Rp {cost.amountJuta} Jt ({cost.sharePercent}%)
                    </span>
                  </div>
                  <div className="h-3.5 border-2 border-[#09090b] bg-[#f4f0e4] overflow-hidden">
                    <div
                      className={`h-full ${barColor} border-r-2 border-[#09090b]`}
                      style={{ width: `${cost.sharePercent}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-medium text-[#09090b]/70">
                    {cost.trend}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
