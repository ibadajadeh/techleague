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
          <p className="text-xs font-medium text-zinc-500">
            Ringkasan Eksekutif • {role}
          </p>
          <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 mt-0.5">
            Kinerja Perusahaan & Alur Keputusan
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/agents"
            className="px-3.5 py-2 rounded-lg border border-zinc-300 bg-white text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
          >
            Jalankan Agent
          </Link>
          <Link
            href="/approvals"
            className="px-3.5 py-2 rounded-lg bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
          >
            Tinjau Keputusan
          </Link>
        </div>
      </div>

      {/* End-to-End Decision Pipeline Status */}
      <div className="bg-white border border-zinc-200 rounded-lg p-4">
        <div className="text-xs font-medium text-zinc-500 mb-3">
          Progres Alur Keputusan Aktif (REQ-2026-001)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {pipelineStages.map((stage) => (
            <Link
              key={stage.label}
              href={stage.href}
              className={`px-3 py-2 rounded-md border text-xs font-medium flex items-center justify-between transition-colors ${
                stage.done
                  ? "bg-zinc-50 border-zinc-300 text-zinc-900"
                  : "bg-white border-zinc-200 text-zinc-500 hover:border-zinc-300"
              }`}
            >
              <span className="truncate">{stage.label}</span>
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  stage.done ? "bg-emerald-600" : "bg-amber-500"
                }`}
              />
            </Link>
          ))}
        </div>
      </div>

      {/* Unified 4-Column KPI Strip */}
      <div className="bg-white border border-zinc-200 rounded-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Pendapatan Bulanan</span>
            <span className="text-emerald-700 font-medium">+4,2% (6 bln)</span>
          </div>
          <div className="text-2xl font-semibold text-zinc-900 tabular-nums mt-1.5">
            Rp 2,00 M
          </div>
          <div className="text-xs text-zinc-500 mt-1">
            Lini A: Rp 1,15 M • Lini B: Rp 850 Jt
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Biaya Operasional</span>
            <span className="text-amber-700 font-medium">75,0% rasio</span>
          </div>
          <div className="text-2xl font-semibold text-zinc-900 tabular-nums mt-1.5">
            Rp 1,50 M
          </div>
          <div className="text-xs text-zinc-500 mt-1">
            Energi & bahan baku tekan margin
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Laba Operasional</span>
            <span className="text-zinc-600 font-medium">Margin 25,0%</span>
          </div>
          <div className="text-2xl font-semibold text-zinc-900 tabular-nums mt-1.5">
            Rp 500 Jt
          </div>
          <div className="text-xs text-zinc-500 mt-1">
            Baseline Des 2026 (sebelum aksi)
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Proyeksi {activeScenario.code}</span>
            <span className="text-emerald-700 font-medium">
              +{activeScenario.marginGainPercent}%
            </span>
          </div>
          <div className="text-2xl font-semibold text-emerald-700 tabular-nums mt-1.5">
            {formatRupiahJuta(activeScenario.profitJuta)}
          </div>
          <div className="text-xs text-zinc-600 mt-1">
            Target minimal: Rp 550 Jt/bulan
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Financial Chart */}
        <div className="lg:col-span-2 bg-white border border-zinc-200 rounded-lg p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">
                Tren Kinerja Historis (Jul–Des 2026)
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                {chartMode === "financials"
                  ? "Perbandingan Pendapatan, Biaya, dan Laba (Juta IDR)"
                  : "Perkembangan Margin Operasional Bulanan (%)"}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-zinc-100 p-0.5 rounded-md self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setChartMode("financials")}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  chartMode === "financials"
                    ? "bg-white text-zinc-900 shadow-xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Nominal (Rp)
              </button>
              <button
                type="button"
                onClick={() => setChartMode("margin")}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  chartMode === "margin"
                    ? "bg-white text-zinc-900 shadow-xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Margin (%)
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartMode === "financials" ? (
                <BarChart
                  data={HISTORICAL_PERFORMANCE}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: "#71717a" }}
                    axisLine={{ stroke: "#e4e4e7" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "#71717a" }}
                    axisLine={{ stroke: "#e4e4e7" }}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`Rp ${value} Jt`, ""]}
                    contentStyle={{
                      borderRadius: "6px",
                      border: "1px solid #e4e4e7",
                      fontSize: "12px",
                      boxShadow: "none",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar
                    dataKey="revenue"
                    name="Pendapatan"
                    fill="#18181b"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="opex"
                    name="Biaya"
                    fill="#a1a1aa"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="profit"
                    name="Laba"
                    fill="#2563eb"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              ) : (
                <LineChart
                  data={HISTORICAL_PERFORMANCE}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: "#71717a" }}
                    axisLine={{ stroke: "#e4e4e7" }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[22, 27]}
                    tick={{ fontSize: 12, fill: "#71717a" }}
                    axisLine={{ stroke: "#e4e4e7" }}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`${value}%`, "Margin"]}
                    contentStyle={{
                      borderRadius: "6px",
                      border: "1px solid #e4e4e7",
                      fontSize: "12px",
                      boxShadow: "none",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="marginPct"
                    name="Margin Operasional (%)"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    dot={{ r: 3.5 }}
                  />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Active Recommendation Panel */}
        <div className="bg-white border border-zinc-200 rounded-lg p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="text-sm font-semibold text-zinc-900">
                Rekomendasi Keputusan
              </h2>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700">
                <span
                  className={`w-2 h-2 rounded-full ${
                    approvalStatus === "approved"
                      ? "bg-emerald-600"
                      : approvalStatus === "rejected"
                      ? "bg-rose-600"
                      : "bg-amber-500"
                  }`}
                />
                {statusText}
              </span>
            </div>

            <div>
              <div className="text-xs text-zinc-500">{activeScenario.code}</div>
              <div className="text-base font-semibold text-zinc-900 mt-0.5">
                {activeScenario.name}
              </div>
              <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
                {activeScenario.summary}
              </p>
            </div>

            <div className="border-t border-zinc-100 pt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">Proyeksi Laba</span>
                <span className="font-medium text-zinc-900 tabular-nums">
                  {formatRupiahJuta(activeScenario.profitJuta)} (+
                  {activeScenario.marginGainPercent}%)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Estimasi Balik Modal</span>
                <span className="font-medium text-zinc-900 tabular-nums">
                  {activeScenario.paybackMonths} Bulan
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Kepatuhan Kebijakan</span>
                <span className="font-medium text-emerald-700">
                  0 PHK • Mutu Tetap
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Tugas Tindak Lanjut</span>
                <span className="font-medium text-zinc-900 tabular-nums">
                  {activeTasksCount} / {executionTasks.length} Aktif
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Kewenangan Anda</span>
                <span className="font-medium text-zinc-900">
                  {permissions.canApprove
                    ? "Bisa Menyetujui"
                    : permissions.readOnly
                    ? "Audit (Baca Saja)"
                    : "Operasional"}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <Link
              href="/simulations"
              className="text-center py-2 px-3 rounded-lg border border-zinc-300 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
            >
              Ubah Skenario
            </Link>
            <Link
              href="/approvals"
              className="text-center py-2 px-3 rounded-lg bg-zinc-900 text-xs font-medium text-white hover:bg-zinc-800 transition-colors"
            >
              Ke Persetujuan
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Row: Cross-Department Signals & Cost Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cross-Department Signals */}
        <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">
                Sinyal Lintas Departemen
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Temuan gabungan agent keuangan, pasar, produksi, dan SDM
              </p>
            </div>
            <Link
              href="/agents"
              className="text-xs font-medium text-blue-700 hover:underline"
            >
              Detail Agent →
            </Link>
          </div>

          <div className="divide-y divide-zinc-200">
            {DEPARTMENT_SIGNALS.map((item) => (
              <div
                key={item.department}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="sm:w-44 shrink-0">
                  <div className="text-xs font-semibold text-zinc-900">
                    {item.department}
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {item.kpiLabel}:{" "}
                    <strong className="text-zinc-800 tabular-nums">
                      {item.kpiValue}
                    </strong>
                  </div>
                </div>
                <div className="text-xs text-zinc-600 flex-1 leading-relaxed">
                  {item.insight}
                </div>
                <span
                  className={`text-xs font-medium shrink-0 ${
                    item.status === "Baik"
                      ? "text-emerald-700"
                      : "text-amber-700"
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Cost Structure Breakdown */}
        <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">
                Struktur Biaya Operasional
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Total Rp 1.500 Jt / bulan (Des 2026)
              </p>
            </div>
            <Link
              href="/data-risk"
              className="text-xs font-medium text-blue-700 hover:underline"
            >
              Lihat Data →
            </Link>
          </div>

          <div className="space-y-3.5">
            {COST_BREAKDOWN.map((cost) => (
              <div key={cost.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-800">
                    {cost.category}
                  </span>
                  <span className="text-zinc-900 font-semibold tabular-nums">
                    Rp {cost.amountJuta} Jt ({cost.sharePercent}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-zinc-100 overflow-hidden">
                  <div
                    className="h-full bg-zinc-800 rounded-full"
                    style={{ width: `${cost.sharePercent}%` }}
                  />
                </div>
                <div className="text-[11px] text-zinc-500">{cost.trend}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
