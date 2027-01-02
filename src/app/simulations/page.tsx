"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";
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
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
        <div>
          <div className="text-xs font-medium text-[#64748B]">
            Predictive Intelligence &amp; Simulation Lab
          </div>
          <h1 className="text-2xl font-semibold text-[#0F172A] tracking-tight mt-1">
            Prediksi 6 Bulan &amp; Simulasi Skenario
          </h1>
        </div>
        <Link
          href="/approvals"
          className="px-4 py-2 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-sm font-medium text-white transition-colors self-start sm:self-auto"
        >
          Tinjau Keputusan
        </Link>
      </div>

      {/* Model Transparency Bar */}
      <div className="bi-card grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0] text-xs">
        <div className="p-4">
          <div className="text-[#64748B]">Model Baseline</div>
          <div className="font-semibold text-[#0F172A] mt-1">
            Moving Average + Regresi
          </div>
        </div>
        <div className="p-4">
          <div className="text-[#64748B]">Evaluasi Uji (MAPE / MAE)</div>
          <div className="font-semibold text-[#0F172A] bi-tabular mt-1">
            3,4% / Rp 14,2 Jt
          </div>
        </div>
        <div className="p-4">
          <div className="text-[#64748B]">Pemisahan Data (Time-Split)</div>
          <div className="font-semibold text-[#0F172A] mt-1">
            Latih Jul–Okt • Uji Nov–Des
          </div>
        </div>
        <div className="p-4">
          <div className="text-[#64748B]">Target Laba Minimal</div>
          <div className="font-semibold text-[#10B981] bi-tabular mt-1">
            ≥ Rp 550 Jt / bulan (+10%)
          </div>
        </div>
      </div>

      {/* Forecast Chart */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">
            Proyeksi Laba Bulanan (Jan–Jun 2027)
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Menampilkan rentang ketidakpastian (Optimistis, Realistis,
            Pesimistis) dibandingkan kondisi tanpa perubahan.
          </p>
        </div>

        <div className="bi-card p-5">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={SIX_MONTH_FORECAST}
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
                  domain={[480, 610]}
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
                  wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }}
                />
                <ReferenceLine
                  y={550}
                  stroke="#10B981"
                  strokeDasharray="4 4"
                  label={{
                    value: "Target Rp 550 Jt",
                    position: "insideTopLeft",
                    fill: "#10B981",
                    fontSize: 11,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="optimistic"
                  name="Optimistis"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="realistic"
                  name="Realistis (Skenario C)"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="pessimistic"
                  name="Pesimistis"
                  stroke="#F59E0B"
                  strokeWidth={1.75}
                  dot={{ r: 2.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="baseline"
                  name="Tanpa Perubahan"
                  stroke="#94A3B8"
                  strokeDasharray="4 4"
                  strokeWidth={1.75}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Scenario Cards */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-[#0F172A]">
          Pilih Skenario Rekomendasi
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {scenarios.map((sc) => {
            const isSelected = sc.id === selectedScenarioId;
            const isScenarioC = sc.id === "C";

            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedScenarioId(sc.id)}
                className={`text-left bg-white rounded-lg border p-5 transition-all flex flex-col justify-between ${
                  isSelected
                    ? isScenarioC
                      ? "border-[#10B981] ring-1 ring-[#10B981]"
                      : "border-[#2563EB] ring-1 ring-[#2563EB]"
                    : isScenarioC
                    ? "border-[#10B981]/45 hover:border-[#10B981]"
                    : "border-[#E2E8F0] hover:border-[#CBD5E1]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#64748B]">
                      {sc.code}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {sc.recommended && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#10B981]/10 text-[#047857] text-[11px] font-medium">
                          <CheckCircle2 className="w-3 h-3" />
                          Disarankan
                        </span>
                      )}
                      {isSelected && (
                        <span className="px-2 py-0.5 rounded bg-[#2563EB] text-white text-[11px] font-medium">
                          Dipilih
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="text-base font-semibold text-[#0F172A] mt-2">
                    {sc.name}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                    {sc.summary}
                  </p>

                  <div className="mt-4 pt-3 border-t border-[#E2E8F0] grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
                    <div>
                      <div className="text-[#64748B]">Pendapatan</div>
                      <div className="font-medium text-[#2563EB] bi-tabular mt-0.5">
                        {formatRupiahJuta(sc.revenueJuta)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#64748B]">Biaya</div>
                      <div className="font-medium text-[#D97706] bi-tabular mt-0.5">
                        {formatRupiahJuta(sc.opexJuta)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#64748B]">Proyeksi Laba</div>
                      <div className="font-semibold text-[#10B981] bi-tabular mt-0.5">
                        {formatRupiahJuta(sc.profitJuta)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#64748B]">Margin / Kenaikan</div>
                      <div className="font-semibold text-[#0F172A] bi-tabular mt-0.5">
                        {sc.marginPercent}% (+{sc.marginGainPercent}%)
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E2E8F0]">
                    <div className="text-xs font-medium text-[#0F172A] mb-1.5">
                      Asumsi Utama:
                    </div>
                    <ul className="space-y-1 text-xs text-[#64748B] list-disc list-inside">
                      {sc.assumptions.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
                  <span>Risiko: {sc.riskLevel}</span>
                  <span className="inline-flex items-center gap-1 text-[#047857] font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />0 PHK • Mutu Tetap
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Comparison Matrix Table */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-[#0F172A]">
          Matriks Perbandingan Skenario
        </h2>
        <div className="bi-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                  <th className="py-3 px-5 font-medium">Parameter</th>
                  <th className="py-3 px-5 font-medium">Baseline</th>
                  {scenarios.map((sc) => (
                    <th key={sc.id} className="py-3 px-5 font-medium">
                      {sc.code}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] bi-tabular">
                <tr>
                  <td className="py-3 px-5 text-[#64748B]">Pendapatan / bln</td>
                  <td className="py-3 px-5 text-[#64748B]">Rp 2,00 M</td>
                  {scenarios.map((sc) => (
                    <td
                      key={sc.id}
                      className="py-3 px-5 text-[#2563EB] font-medium"
                    >
                      {formatRupiahJuta(sc.revenueJuta)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-5 text-[#64748B]">Biaya Operasional</td>
                  <td className="py-3 px-5 text-[#64748B]">Rp 1,50 M</td>
                  {scenarios.map((sc) => (
                    <td
                      key={sc.id}
                      className="py-3 px-5 text-[#D97706] font-medium"
                    >
                      {formatRupiahJuta(sc.opexJuta)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-5 text-[#64748B]">Laba Operasional</td>
                  <td className="py-3 px-5 text-[#64748B]">Rp 500 Jt</td>
                  {scenarios.map((sc) => (
                    <td
                      key={sc.id}
                      className="py-3 px-5 text-[#10B981] font-semibold"
                    >
                      {formatRupiahJuta(sc.profitJuta)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-5 text-[#64748B]">Tingkat Risiko</td>
                  <td className="py-3 px-5 text-[#94A3B8]">—</td>
                  {scenarios.map((sc) => (
                    <td key={sc.id} className="py-3 px-5 text-[#0F172A]">
                      {sc.riskLevel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-5 text-[#64748B]">
                    Tanpa PHK &amp; Jaga Mutu
                  </td>
                  <td className="py-3 px-5 text-[#64748B]">Ya</td>
                  {scenarios.map((sc) => (
                    <td
                      key={sc.id}
                      className="py-3 px-5 text-[#10B981] font-medium"
                    >
                      Terpenuhi
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Interactive What-If Lab */}
      <section className="bi-card p-5 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">
            Lab Simulasi What-If &amp; Uji Sensitivitas
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Uji asumsi efisiensi, pergeseran bauran produk, serta stres kenaikan
            harga bahan baku.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                <label
                  htmlFor="energy-slider"
                  className="font-medium text-[#0F172A]"
                >
                  Efisiensi Biaya Energi &amp; Bahan Baku
                </label>
                <span className="font-semibold text-[#2563EB] bi-tabular">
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
                className="w-full accent-[#2563EB] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                <label
                  htmlFor="sales-slider"
                  className="font-medium text-[#0F172A]"
                >
                  Peningkatan Bauran Penjualan Margin Tinggi
                </label>
                <span className="font-semibold text-[#2563EB] bi-tabular">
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
                className="w-full accent-[#2563EB] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                <label
                  htmlFor="inflation-slider"
                  className="font-medium text-[#0F172A]"
                >
                  Uji Stres: Kenaikan Harga Bahan Baku
                </label>
                <span className="font-semibold text-[#D97706] bi-tabular">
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
                className="w-full accent-[#F59E0B] cursor-pointer"
              />
            </div>
          </div>

          <div className="border border-[#E2E8F0] rounded-lg bg-[#F8FAFC] p-5 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#64748B]">
                Hasil Simulasi Kustom
              </span>
              <span
                className={`font-medium px-2.5 py-0.5 rounded ${
                  customWhatIf.meetsTarget
                    ? "bg-[#10B981]/10 text-[#047857]"
                    : "bg-[#F59E0B]/15 text-[#B45309]"
                }`}
              >
                {customWhatIf.meetsTarget
                  ? "Mencapai Target (≥ Rp 550 Jt)"
                  : "Di Bawah Target"}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div>
                <div className="text-xs text-[#64748B]">Pendapatan</div>
                <div className="text-sm font-semibold text-[#2563EB] bi-tabular mt-0.5">
                  {formatRupiahJuta(customWhatIf.projectedRevenue)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Biaya</div>
                <div className="text-sm font-semibold text-[#D97706] bi-tabular mt-0.5">
                  {formatRupiahJuta(customWhatIf.projectedOpex)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Laba</div>
                <div className="text-base font-semibold text-[#10B981] bi-tabular mt-0.5">
                  {formatRupiahJuta(customWhatIf.projectedProfit)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Margin</div>
                <div className="text-sm font-semibold text-[#0F172A] bi-tabular mt-0.5">
                  {customWhatIf.marginPercent.toFixed(1)}%
                </div>
              </div>
            </div>

            <div className="text-xs text-[#64748B] pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
              <span>Perubahan terhadap laba awal (Rp 500 Jt)</span>
              <strong className="text-[#0F172A] bi-tabular">
                {customWhatIf.marginGainPct >= 0 ? "+" : ""}
                {customWhatIf.marginGainPct.toFixed(1)}%
              </strong>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
