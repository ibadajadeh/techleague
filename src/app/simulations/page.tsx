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
          <span className="nb-badge bg-[#ff6b9d] text-[#09090b] px-2.5 py-0.5 text-[11px]">
            Predictive Intelligence &amp; Simulation Lab
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#09090b] mt-2 tracking-tight">
            Prediksi 6 Bulan &amp; Simulasi Skenario
          </h1>
        </div>
        <Link
          href="/approvals"
          className="nb-btn bg-[#2563eb] text-white px-4 py-2 text-xs sm:text-sm self-start sm:self-auto"
        >
          Ajukan ke Persetujuan →
        </Link>
      </div>

      {/* Model Transparency Bar */}
      <div className="nb-box bg-white grid grid-cols-2 lg:grid-cols-4 divide-y-[3px] sm:divide-y-0 sm:divide-x-[3px] divide-[#09090b] text-xs">
        <div className="p-4">
          <div className="nb-mono font-bold uppercase text-[#09090b]/70">
            Model Baseline
          </div>
          <div className="font-bold text-[#09090b] mt-1">
            Moving Average + Regresi
          </div>
        </div>
        <div className="p-4">
          <div className="nb-mono font-bold uppercase text-[#09090b]/70">
            Evaluasi Uji (MAPE / MAE)
          </div>
          <div className="nb-mono font-bold text-[#09090b] tabular-nums mt-1">
            3,4% / Rp 14,2 Jt
          </div>
        </div>
        <div className="p-4">
          <div className="nb-mono font-bold uppercase text-[#09090b]/70">
            Pemisahan Data
          </div>
          <div className="font-bold text-[#09090b] mt-1">
            Latih Jul–Okt • Uji Nov–Des
          </div>
        </div>
        <div className="p-4 bg-[#00e59b]">
          <div className="nb-mono font-bold uppercase text-[#09090b]">
            Target Laba Minimal
          </div>
          <div className="nb-mono font-bold text-[#09090b] tabular-nums mt-1">
            ≥ Rp 550 Jt / bulan (+10%)
          </div>
        </div>
      </div>

      {/* Neo-Brutalist Forecast Chart */}
      <div className="nb-box-lg bg-white overflow-hidden">
        <div className="bg-[#09090b] text-white px-5 py-3.5 border-b-[3px] border-[#09090b]">
          <h2 className="text-sm sm:text-base font-bold uppercase tracking-wide text-[#ffe500]">
            Proyeksi Laba Bulanan (Jan–Jun 2027)
          </h2>
          <p className="text-xs text-zinc-300 mt-0.5">
            Menampilkan rentang ketidakpastian (Optimistis, Realistis,
            Pesimistis) dibandingkan kondisi tanpa perubahan.
          </p>
        </div>

        <div className="p-5 bg-[#fffdf5]">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={SIX_MONTH_FORECAST}
                margin={{ top: 12, right: 12, left: -12, bottom: 0 }}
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
                  domain={[480, 610]}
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
                <ReferenceLine
                  y={550}
                  stroke="#09090b"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                  label={{
                    value: "TARGET RP 550 JT",
                    position: "insideTopLeft",
                    fill: "#09090b",
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="optimistic"
                  name="Optimistis"
                  stroke="#059669"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#00e59b",
                    stroke: "#09090b",
                    strokeWidth: 2,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="realistic"
                  name="Realistis (Skenario C)"
                  stroke="#2563eb"
                  strokeWidth={3.5}
                  dot={{
                    r: 5,
                    fill: "#ffe500",
                    stroke: "#09090b",
                    strokeWidth: 2.5,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="pessimistic"
                  name="Pesimistis"
                  stroke="#ff6b9d"
                  strokeWidth={2.5}
                  dot={{
                    r: 4,
                    fill: "#ff6b9d",
                    stroke: "#09090b",
                    strokeWidth: 2,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="baseline"
                  name="Tanpa Perubahan"
                  stroke="#09090b"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Scenario Cards */}
      <div className="space-y-3">
        <h2 className="nb-mono text-sm font-bold uppercase text-[#09090b]">
          Pilih Skenario Rekomendasi
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {scenarios.map((sc) => {
            const isSelected = sc.id === selectedScenarioId;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedScenarioId(sc.id)}
                className={`nb-card-interactive text-left p-5 flex flex-col justify-between ${
                  isSelected ? "bg-[#ffe500]" : "bg-white"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="nb-mono font-bold uppercase text-[#09090b]">
                      {sc.code}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {sc.recommended && (
                        <span className="nb-badge bg-[#00e59b] text-[#09090b] px-2 py-0.5 text-[10px]">
                          Disarankan
                        </span>
                      )}
                      {isSelected && (
                        <span className="nb-badge bg-[#09090b] text-white px-2 py-0.5 text-[10px]">
                          Dipilih
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-[#09090b] mt-2">
                    {sc.name}
                  </h3>
                  <p className="text-xs font-medium text-[#09090b]/80 mt-1.5 leading-relaxed">
                    {sc.summary}
                  </p>

                  <div className="mt-4 pt-3 border-t-2 border-[#09090b] grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
                    <div>
                      <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/70">
                        Pendapatan
                      </div>
                      <div className="nb-mono font-bold text-[#09090b] tabular-nums mt-0.5">
                        {formatRupiahJuta(sc.revenueJuta)}
                      </div>
                    </div>
                    <div>
                      <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/70">
                        Biaya
                      </div>
                      <div className="nb-mono font-bold text-[#09090b] tabular-nums mt-0.5">
                        {formatRupiahJuta(sc.opexJuta)}
                      </div>
                    </div>
                    <div>
                      <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/70">
                        Proyeksi Laba
                      </div>
                      <div className="nb-mono font-bold text-[#09090b] tabular-nums mt-0.5">
                        {formatRupiahJuta(sc.profitJuta)}
                      </div>
                    </div>
                    <div>
                      <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/70">
                        Margin / Naik
                      </div>
                      <div className="nb-mono font-bold text-[#09090b] tabular-nums mt-0.5">
                        {sc.marginPercent}% (+{sc.marginGainPercent}%)
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t-2 border-[#09090b]">
                    <div className="nb-mono text-[11px] font-bold uppercase text-[#09090b] mb-1.5">
                      Asumsi Utama:
                    </div>
                    <ul className="space-y-1 text-xs font-medium text-[#09090b]/85 list-disc list-inside">
                      {sc.assumptions.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t-2 border-[#09090b] flex items-center justify-between nb-mono text-[11px] font-bold text-[#09090b]">
                  <span>Risiko: {sc.riskLevel}</span>
                  <span>Balik modal: {sc.paybackMonths} bln</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Matrix Table */}
      <div className="nb-box-lg bg-white overflow-hidden">
        <div className="px-5 py-4 bg-[#f4f0e4] border-b-[3px] border-[#09090b]">
          <h2 className="text-sm font-bold uppercase tracking-wide text-[#09090b]">
            Matriks Perbandingan Skenario
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#ffe500] text-[#09090b] border-b-[3px] border-[#09090b] nb-mono text-xs uppercase">
                <th className="py-3 px-5 font-bold">Parameter</th>
                <th className="py-3 px-5 font-bold">Baseline</th>
                {scenarios.map((sc) => (
                  <th key={sc.id} className="py-3 px-5 font-bold">
                    {sc.code}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y-[2px] divide-[#09090b] tabular-nums">
              <tr className="hover:bg-[#fffdf5]">
                <td className="py-3 px-5 font-bold text-[#09090b]">
                  Pendapatan / bln
                </td>
                <td className="py-3 px-5 nb-mono font-medium text-[#09090b]">
                  Rp 2,00 M
                </td>
                {scenarios.map((sc) => (
                  <td
                    key={sc.id}
                    className="py-3 px-5 nb-mono font-bold text-[#09090b]"
                  >
                    {formatRupiahJuta(sc.revenueJuta)}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-[#fffdf5]">
                <td className="py-3 px-5 font-bold text-[#09090b]">
                  Biaya Operasional
                </td>
                <td className="py-3 px-5 nb-mono font-medium text-[#09090b]">
                  Rp 1,50 M
                </td>
                {scenarios.map((sc) => (
                  <td
                    key={sc.id}
                    className="py-3 px-5 nb-mono font-medium text-[#09090b]"
                  >
                    {formatRupiahJuta(sc.opexJuta)}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-[#fffdf5]">
                <td className="py-3 px-5 font-bold text-[#09090b]">
                  Laba Operasional
                </td>
                <td className="py-3 px-5 nb-mono font-medium text-[#09090b]">
                  Rp 500 Jt
                </td>
                {scenarios.map((sc) => (
                  <td
                    key={sc.id}
                    className="py-3 px-5 nb-mono font-bold text-[#09090b] bg-[#00e59b]/35"
                  >
                    {formatRupiahJuta(sc.profitJuta)}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-[#fffdf5]">
                <td className="py-3 px-5 font-bold text-[#09090b]">
                  Tingkat Risiko
                </td>
                <td className="py-3 px-5 text-[#09090b]/60">—</td>
                {scenarios.map((sc) => (
                  <td
                    key={sc.id}
                    className="py-3 px-5 font-semibold text-[#09090b]"
                  >
                    {sc.riskLevel}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-[#fffdf5]">
                <td className="py-3 px-5 font-bold text-[#09090b]">
                  Tanpa PHK &amp; Jaga Mutu
                </td>
                <td className="py-3 px-5 font-semibold text-[#09090b]">Ya</td>
                {scenarios.map((sc) => (
                  <td
                    key={sc.id}
                    className="py-3 px-5 nb-mono font-bold text-[#09090b]"
                  >
                    Terpenuhi
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Expanded Interactive What-If Lab */}
      <div className="nb-box-lg bg-white p-5">
        <h2 className="text-base font-bold uppercase tracking-wide text-[#09090b]">
          Lab Simulasi What-If &amp; Uji Sensitivitas
        </h2>
        <p className="text-xs font-medium text-[#09090b]/75 mt-1 mb-5">
          Uji asumsi efisiensi, pergeseran bauran produk, serta stres kenaikan
          harga bahan baku.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-2">
                <label
                  htmlFor="energy-slider"
                  className="font-bold text-[#09090b]"
                >
                  Efisiensi Biaya Energi &amp; Bahan Baku
                </label>
                <span className="nb-badge bg-[#ffe500] text-[#09090b] px-2 py-0.5 text-xs tabular-nums">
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
                className="w-full accent-[#09090b] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-2">
                <label
                  htmlFor="sales-slider"
                  className="font-bold text-[#09090b]"
                >
                  Peningkatan Bauran Penjualan Margin Tinggi
                </label>
                <span className="nb-badge bg-[#00e59b] text-[#09090b] px-2 py-0.5 text-xs tabular-nums">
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
                className="w-full accent-[#2563eb] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-2">
                <label
                  htmlFor="inflation-slider"
                  className="font-bold text-[#09090b]"
                >
                  Uji Stres: Kenaikan Harga Bahan Baku
                </label>
                <span className="nb-badge bg-[#ff6b9d] text-[#09090b] px-2 py-0.5 text-xs tabular-nums">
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
                className="w-full accent-[#ff6b9d] cursor-pointer"
              />
            </div>
          </div>

          <div
            className={`nb-box-sm p-5 space-y-4 ${
              customWhatIf.meetsTarget ? "bg-[#00e59b]" : "bg-[#ffe500]"
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="nb-mono font-bold uppercase text-[#09090b]">
                Hasil Simulasi Kustom
              </span>
              <span className="nb-badge bg-white text-[#09090b] px-2 py-0.5 text-[10px]">
                {customWhatIf.meetsTarget
                  ? "Mencapai Target (≥ Rp 550 Jt)"
                  : "Di Bawah Target"}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="bg-white border-2 border-[#09090b] p-2.5">
                <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/70">
                  Pendapatan
                </div>
                <div className="nb-mono text-sm font-bold text-[#09090b] tabular-nums mt-1">
                  {formatRupiahJuta(customWhatIf.projectedRevenue)}
                </div>
              </div>
              <div className="bg-white border-2 border-[#09090b] p-2.5">
                <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/70">
                  Biaya
                </div>
                <div className="nb-mono text-sm font-bold text-[#09090b] tabular-nums mt-1">
                  {formatRupiahJuta(customWhatIf.projectedOpex)}
                </div>
              </div>
              <div className="bg-white border-2 border-[#09090b] p-2.5">
                <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/70">
                  Laba
                </div>
                <div className="nb-mono text-sm font-bold text-[#09090b] tabular-nums mt-1">
                  {formatRupiahJuta(customWhatIf.projectedProfit)}
                </div>
              </div>
              <div className="bg-white border-2 border-[#09090b] p-2.5">
                <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/70">
                  Margin
                </div>
                <div className="nb-mono text-sm font-bold text-[#09090b] tabular-nums mt-1">
                  {customWhatIf.marginPercent.toFixed(1)}%
                </div>
              </div>
            </div>

            <div className="text-xs font-bold text-[#09090b] pt-3 border-t-2 border-[#09090b] flex items-center justify-between">
              <span>Perubahan terhadap laba awal (Rp 500 Jt)</span>
              <strong className="nb-mono bg-white border-2 border-[#09090b] px-2 py-0.5 tabular-nums">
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
