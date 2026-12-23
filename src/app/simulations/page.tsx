"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useNexus } from "@/context/NexusContext";
import { formatRupiahJuta, SIX_MONTH_FORECAST } from "@/data/nexusData";

export default function SimulationsPage() {
  const { scenarios, selectedScenarioId, setSelectedScenarioId } = useNexus();

  const [energyEfficiencyPct, setEnergyEfficiencyPct] = useState(5);
  const [salesMixLiftPct, setSalesMixLiftPct] = useState(4);
  const [materialInflationPct, setMaterialInflationPct] = useState(0);

  const customWhatIf = useMemo(() => {
    const baseRevenue = 2000;
    const baseOpex = 1500;
    const projectedRevenue = baseRevenue * (1 + salesMixLiftPct / 100);
    const variableCostAdd = (projectedRevenue - baseRevenue) * 0.35;
    // Stress test inflasi bahan baku (48% dari opex awal)
    const inflationCostAdd = baseOpex * 0.48 * (materialInflationPct / 100);
    const projectedOpex =
      baseOpex * (1 - energyEfficiencyPct / 100) +
      variableCostAdd +
      inflationCostAdd;
    const projectedProfit = projectedRevenue - projectedOpex;
    const marginPercent = (projectedProfit / projectedRevenue) * 100;
    const marginGainPct = ((projectedProfit - 500) / 500) * 100;
    const meetsTarget = projectedProfit >= 550;

    return {
      projectedRevenue,
      projectedOpex,
      projectedProfit,
      marginPercent,
      marginGainPct,
      meetsTarget,
    };
  }, [energyEfficiencyPct, salesMixLiftPct, materialInflationPct]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-zinc-500">
            Predictive Intelligence & Simulation Lab
          </p>
          <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 mt-0.5">
            Prediksi 6 Bulan & Simulasi Skenario
          </h1>
        </div>
        <Link
          href="/approvals"
          className="px-4 py-2 rounded-lg bg-zinc-900 text-xs sm:text-sm font-medium text-white hover:bg-zinc-800 transition-colors self-start sm:self-auto"
        >
          Ajukan ke Persetujuan →
        </Link>
      </div>

      {/* Model Transparency Bar */}
      <div className="bg-white border border-zinc-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 text-xs">
        <div className="p-4">
          <div className="text-zinc-500">Model Baseline</div>
          <div className="font-semibold text-zinc-900 mt-0.5">
            Moving Average + Regresi
          </div>
        </div>
        <div className="p-4">
          <div className="text-zinc-500">Evaluasi Uji (MAPE / MAE)</div>
          <div className="font-semibold text-zinc-900 tabular-nums mt-0.5">
            3,4% / Rp 14,2 Jt
          </div>
        </div>
        <div className="p-4">
          <div className="text-zinc-500">Pemisahan Data (Time-Split)</div>
          <div className="font-semibold text-zinc-900 mt-0.5">
            Latih Jul–Okt • Uji Nov–Des
          </div>
        </div>
        <div className="p-4">
          <div className="text-zinc-500">Target Laba Minimal</div>
          <div className="font-semibold text-emerald-700 tabular-nums mt-0.5">
            ≥ Rp 550 Jt / bulan (+10%)
          </div>
        </div>
      </div>

      {/* Forecast Chart */}
      <div className="bg-white border border-zinc-200 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">
              Proyeksi Laba Bulanan (Jan–Jun 2027)
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Menampilkan rentang ketidakpastian (Optimistis, Realistis,
              Pesimistis) dibandingkan kondisi tanpa perubahan.
            </p>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={SIX_MONTH_FORECAST}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: "#71717a" }}
                axisLine={{ stroke: "#e4e4e7" }}
                tickLine={false}
              />
              <YAxis
                domain={[480, 610]}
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
              <ReferenceLine
                y={550}
                stroke="#059669"
                strokeDasharray="4 4"
                label={{
                  value: "Target Rp 550 Jt",
                  position: "insideTopLeft",
                  fill: "#059669",
                  fontSize: 11,
                }}
              />
              <Line
                type="monotone"
                dataKey="optimistic"
                name="Optimistis"
                stroke="#059669"
                strokeWidth={2}
                dot={{ r: 2.5 }}
              />
              <Line
                type="monotone"
                dataKey="realistic"
                name="Realistis (Skenario C)"
                stroke="#18181b"
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
              />
              <Line
                type="monotone"
                dataKey="pessimistic"
                name="Pesimistis"
                stroke="#d97706"
                strokeWidth={1.75}
                dot={{ r: 2.5 }}
              />
              <Line
                type="monotone"
                dataKey="baseline"
                name="Tanpa Perubahan"
                stroke="#a1a1aa"
                strokeDasharray="4 4"
                strokeWidth={1.75}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Scenario Cards */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-900">
          Pilih Skenario Rekomendasi
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {scenarios.map((sc) => {
            const isSelected = sc.id === selectedScenarioId;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedScenarioId(sc.id)}
                className={`text-left bg-white rounded-lg border p-5 transition-colors flex flex-col justify-between ${
                  isSelected
                    ? "border-zinc-900 ring-1 ring-zinc-900"
                    : "border-zinc-200 hover:border-zinc-400"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-zinc-500">{sc.code}</span>
                    <div className="flex items-center gap-2">
                      {sc.recommended && (
                        <span className="text-emerald-700 font-medium">
                          Disarankan
                        </span>
                      )}
                      {isSelected && (
                        <span className="px-2 py-0.5 rounded bg-zinc-900 text-white font-medium">
                          Dipilih
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="text-base font-semibold text-zinc-900 mt-1.5">
                    {sc.name}
                  </h3>
                  <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">
                    {sc.summary}
                  </p>

                  <div className="mt-4 pt-3 border-t border-zinc-100 grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
                    <div>
                      <div className="text-zinc-500">Pendapatan</div>
                      <div className="font-medium text-zinc-900 tabular-nums mt-0.5">
                        {formatRupiahJuta(sc.revenueJuta)}
                      </div>
                    </div>
                    <div>
                      <div className="text-zinc-500">Biaya</div>
                      <div className="font-medium text-zinc-900 tabular-nums mt-0.5">
                        {formatRupiahJuta(sc.opexJuta)}
                      </div>
                    </div>
                    <div>
                      <div className="text-zinc-500">Proyeksi Laba</div>
                      <div className="font-semibold text-emerald-700 tabular-nums mt-0.5">
                        {formatRupiahJuta(sc.profitJuta)}
                      </div>
                    </div>
                    <div>
                      <div className="text-zinc-500">Margin / Kenaikan</div>
                      <div className="font-semibold text-zinc-900 tabular-nums mt-0.5">
                        {sc.marginPercent}% (+{sc.marginGainPercent}%)
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100">
                    <div className="text-xs font-medium text-zinc-700 mb-1.5">
                      Asumsi Utama:
                    </div>
                    <ul className="space-y-1 text-xs text-zinc-600 list-disc list-inside">
                      {sc.assumptions.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
                  <span>Risiko: {sc.riskLevel}</span>
                  <span>Balik modal: {sc.paybackMonths} bln</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Matrix Table */}
      <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-200">
          <h2 className="text-sm font-semibold text-zinc-900">
            Matriks Perbandingan Skenario
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-zinc-50 text-zinc-500 border-b border-zinc-200">
                <th className="py-3 px-5 font-medium">Parameter</th>
                <th className="py-3 px-5 font-medium">Baseline</th>
                {scenarios.map((sc) => (
                  <th key={sc.id} className="py-3 px-5 font-medium">
                    {sc.code}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 tabular-nums">
              <tr>
                <td className="py-3 px-5 text-zinc-600">Pendapatan / bln</td>
                <td className="py-3 px-5 text-zinc-700">Rp 2,00 M</td>
                {scenarios.map((sc) => (
                  <td key={sc.id} className="py-3 px-5 text-zinc-900 font-medium">
                    {formatRupiahJuta(sc.revenueJuta)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-5 text-zinc-600">Biaya Operasional</td>
                <td className="py-3 px-5 text-zinc-700">Rp 1,50 M</td>
                {scenarios.map((sc) => (
                  <td key={sc.id} className="py-3 px-5 text-zinc-900">
                    {formatRupiahJuta(sc.opexJuta)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-5 text-zinc-600">Laba Operasional</td>
                <td className="py-3 px-5 text-zinc-700">Rp 500 Jt</td>
                {scenarios.map((sc) => (
                  <td
                    key={sc.id}
                    className="py-3 px-5 text-emerald-700 font-semibold"
                  >
                    {formatRupiahJuta(sc.profitJuta)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-5 text-zinc-600">Tingkat Risiko</td>
                <td className="py-3 px-5 text-zinc-500">—</td>
                {scenarios.map((sc) => (
                  <td key={sc.id} className="py-3 px-5 text-zinc-800">
                    {sc.riskLevel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-5 text-zinc-600">Tanpa PHK & Jaga Mutu</td>
                <td className="py-3 px-5 text-zinc-700">Ya</td>
                {scenarios.map((sc) => (
                  <td key={sc.id} className="py-3 px-5 text-emerald-700 font-medium">
                    Terpenuhi
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Expanded Interactive What-If Lab */}
      <div className="bg-white border border-zinc-200 rounded-lg p-5">
        <h2 className="text-sm font-semibold text-zinc-900">
          Lab Simulasi What-If & Uji Sensitivitas
        </h2>
        <p className="text-xs text-zinc-500 mt-0.5 mb-5">
          Uji asumsi efisiensi, pergeseran bauran produk, serta stres kenaikan
          harga bahan baku.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                <label
                  htmlFor="energy-slider"
                  className="font-medium text-zinc-700"
                >
                  Efisiensi Biaya Energi & Bahan Baku
                </label>
                <span className="font-semibold text-zinc-900 tabular-nums">
                  {energyEfficiencyPct}%
                </span>
              </div>
              <input
                id="energy-slider"
                type="range"
                min={0}
                max={12}
                step={0.5}
                value={energyEfficiencyPct}
                onChange={(e) => setEnergyEfficiencyPct(Number(e.target.value))}
                className="w-full accent-zinc-900 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                <label
                  htmlFor="sales-slider"
                  className="font-medium text-zinc-700"
                >
                  Peningkatan Bauran Penjualan Margin Tinggi
                </label>
                <span className="font-semibold text-zinc-900 tabular-nums">
                  {salesMixLiftPct}%
                </span>
              </div>
              <input
                id="sales-slider"
                type="range"
                min={0}
                max={10}
                step={0.5}
                value={salesMixLiftPct}
                onChange={(e) => setSalesMixLiftPct(Number(e.target.value))}
                className="w-full accent-zinc-900 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                <label
                  htmlFor="inflation-slider"
                  className="font-medium text-zinc-700"
                >
                  Uji Stres: Kenaikan Harga Bahan Baku
                </label>
                <span className="font-semibold text-amber-700 tabular-nums">
                  +{materialInflationPct}%
                </span>
              </div>
              <input
                id="inflation-slider"
                type="range"
                min={0}
                max={10}
                step={0.5}
                value={materialInflationPct}
                onChange={(e) =>
                  setMaterialInflationPct(Number(e.target.value))
                }
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="border border-zinc-200 rounded-lg bg-zinc-50 p-5 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-600">
                Hasil Simulasi Kustom
              </span>
              <span
                className={`font-medium ${
                  customWhatIf.meetsTarget
                    ? "text-emerald-700"
                    : "text-amber-700"
                }`}
              >
                {customWhatIf.meetsTarget
                  ? "Mencapai Target (≥ Rp 550 Jt)"
                  : "Di Bawah Target"}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div>
                <div className="text-xs text-zinc-500">Pendapatan</div>
                <div className="text-sm font-semibold text-zinc-900 tabular-nums mt-0.5">
                  {formatRupiahJuta(customWhatIf.projectedRevenue)}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-500">Biaya</div>
                <div className="text-sm font-semibold text-zinc-900 tabular-nums mt-0.5">
                  {formatRupiahJuta(customWhatIf.projectedOpex)}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-500">Laba</div>
                <div className="text-base font-semibold text-emerald-700 tabular-nums mt-0.5">
                  {formatRupiahJuta(customWhatIf.projectedProfit)}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-500">Margin</div>
                <div className="text-sm font-semibold text-zinc-900 tabular-nums mt-0.5">
                  {customWhatIf.marginPercent.toFixed(1)}%
                </div>
              </div>
            </div>

            <div className="text-xs text-zinc-600 pt-3 border-t border-zinc-200 flex items-center justify-between">
              <span>Perubahan terhadap laba awal (Rp 500 Jt)</span>
              <strong className="text-zinc-900 tabular-nums">
                {customWhatIf.marginGainPct >= 0 ? "+" : ""}
                {customWhatIf.marginGainPct.toFixed(1)}%
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
