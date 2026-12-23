"use client";

import React, { useMemo, useRef, useState } from "react";
import { useNexus } from "@/context/NexusContext";
import { DataPreviewRow, INITIAL_RISKS } from "@/data/nexusData";

export default function DataRiskPage() {
  const { permissions, businessRows, addCsvRows } = useNexus();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [deptFilter, setDeptFilter] = useState<string>("Semua");

  const departments = useMemo(() => {
    const set = new Set(businessRows.map((r) => r.departemen));
    return ["Semua", ...Array.from(set)];
  }, [businessRows]);

  const filteredRows = useMemo(() => {
    if (deptFilter === "Semua") return businessRows;
    return businessRows.filter((r) => r.departemen === deptFilter);
  }, [businessRows, deptFilter]);

  const validCount = businessRows.filter(
    (r) => r.statusValidasi === "Valid"
  ).length;

  const handleLoadExtraSample = () => {
    const extra: DataPreviewRow[] = [
      {
        periode: "2026-09",
        departemen: "Produksi Lini A",
        pendapatan: "Rp 1.150.000.000",
        biaya: "Rp 885.000.000",
        utilisasi: "82%",
        statusValidasi: "Valid",
      },
      {
        periode: "2026-09",
        departemen: "Produksi Lini B (Margin Tinggi)",
        pendapatan: "Rp 830.000.000",
        biaya: "Rp 620.000.000",
        utilisasi: "74%",
        statusValidasi: "Valid",
      },
    ];
    addCsvRows(extra, "tambahan_september_2026.csv");
    setUploadNotice("2 baris data September 2026 ditambahkan dan divalidasi.");
  };

  const handleCsvFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length <= 1) {
      setUploadNotice("File CSV kosong atau hanya berisi header.");
      return;
    }

    const parsed: DataPreviewRow[] = lines.slice(1, 11).map((line) => {
      const cols = line.split(",").map((c) => c.trim());
      return {
        periode: cols[0] || "2026-12",
        departemen: cols[1] || "Operasional Umum",
        pendapatan: cols[2] || "Rp 0",
        biaya: cols[3] || "Rp 0",
        utilisasi: cols[4] || "80%",
        statusValidasi: cols[0] && cols[1] ? "Valid" : "Perlu Cek",
      };
    });

    addCsvRows(parsed, file.name);
    setUploadNotice(
      `Berhasil mengimpor ${parsed.length} baris dari "${file.name}".`
    );
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-zinc-500">
          Business Data Center & Risk Assessment
        </p>
        <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 mt-0.5">
          Pusat Data Bisnis & Evaluasi Risiko
        </h1>
      </div>

      {/* Data Quality Summary */}
      <div className="bg-white border border-zinc-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 text-xs">
        <div className="p-4">
          <div className="text-zinc-500">Total Catatan Data</div>
          <div className="text-lg font-semibold text-zinc-900 tabular-nums mt-0.5">
            {businessRows.length} Baris
          </div>
        </div>
        <div className="p-4">
          <div className="text-zinc-500">Lolos Validasi Skema</div>
          <div className="text-lg font-semibold text-emerald-700 tabular-nums mt-0.5">
            {validCount} / {businessRows.length} Valid
          </div>
        </div>
        <div className="p-4">
          <div className="text-zinc-500">Risiko Teridentifikasi</div>
          <div className="text-lg font-semibold text-zinc-900 tabular-nums mt-0.5">
            {INITIAL_RISKS.length} Item
          </div>
        </div>
        <div className="p-4">
          <div className="text-zinc-500">Skor Risiko Tertinggi</div>
          <div className="text-lg font-semibold text-amber-700 tabular-nums mt-0.5">
            12 / 25 (Terkendali)
          </div>
        </div>
      </div>

      {/* Business Data Table */}
      <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
        <div className="p-5 border-b border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">
              Data Operasional & Keuangan
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Kolom CSV: periode, departemen, pendapatan, biaya, utilisasi
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter departemen"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs text-zinc-700"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleCsvFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleLoadExtraSample}
              disabled={!permissions.canUploadData}
              className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 disabled:opacity-50 text-xs font-medium text-zinc-700"
            >
              + Muat Contoh Data
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={!permissions.canUploadData}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 text-xs font-medium text-white"
            >
              Unggah CSV
            </button>
          </div>
        </div>

        {uploadNotice && (
          <div className="px-5 py-2.5 bg-zinc-50 border-b border-zinc-200 text-xs text-emerald-700 font-medium">
            {uploadNotice}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-zinc-50 text-zinc-500 border-b border-zinc-200">
                <th className="py-3 px-5 font-medium">Periode</th>
                <th className="py-3 px-5 font-medium">Departemen</th>
                <th className="py-3 px-5 font-medium">Pendapatan</th>
                <th className="py-3 px-5 font-medium">Biaya</th>
                <th className="py-3 px-5 font-medium">Utilisasi</th>
                <th className="py-3 px-5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {filteredRows.map((row, index) => (
                <tr key={index} className="hover:bg-zinc-50/70">
                  <td className="py-3 px-5 font-medium text-zinc-900 tabular-nums">
                    {row.periode}
                  </td>
                  <td className="py-3 px-5 text-zinc-700">{row.departemen}</td>
                  <td className="py-3 px-5 text-zinc-900 tabular-nums">
                    {row.pendapatan}
                  </td>
                  <td className="py-3 px-5 text-zinc-600 tabular-nums">
                    {row.biaya}
                  </td>
                  <td className="py-3 px-5 text-zinc-700 tabular-nums">
                    {row.utilisasi}
                  </td>
                  <td className="py-3 px-5">
                    <span
                      className={`text-xs font-medium ${
                        row.statusValidasi === "Valid"
                          ? "text-emerald-700"
                          : "text-amber-700"
                      }`}
                    >
                      {row.statusValidasi}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Risk Register & 5x5 Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Risk Register */}
        <div className="lg:col-span-8 bg-white border border-zinc-200 rounded-lg overflow-hidden">
          <div className="p-5 border-b border-zinc-200">
            <h2 className="text-sm font-semibold text-zinc-900">
              Register Risiko & Rencana Mitigasi
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Skor awal (Kemungkinan × Dampak) dibandingkan dengan skor sisa
              setelah mitigasi.
            </p>
          </div>

          <div className="divide-y divide-zinc-200">
            {INITIAL_RISKS.map((risk) => {
              const score = risk.likelihood * risk.impact;
              return (
                <div key={risk.id} className="p-5 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-zinc-400">
                        {risk.id} • {risk.department} • {risk.scenario}
                      </div>
                      <div className="text-sm font-medium text-zinc-900 mt-0.5">
                        {risk.title}
                      </div>
                    </div>
                    <div className="text-right shrink-0 text-xs tabular-nums">
                      <div
                        className={`font-semibold ${
                          score >= 12 ? "text-amber-700" : "text-zinc-800"
                        }`}
                      >
                        Skor {score}/25
                      </div>
                      <div className="text-[11px] text-emerald-700">
                        Sisa: {risk.residualScore}/25
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-zinc-600 bg-zinc-50 border border-zinc-200 rounded px-3 py-2">
                    <span className="font-medium text-zinc-800">Mitigasi ({risk.owner}): </span>
                    {risk.mitigation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5x5 Visual Matrix */}
        <div className="lg:col-span-4 bg-white border border-zinc-200 rounded-lg p-5 space-y-4 self-start">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">
              Peta Risiko (5×5)
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Baris: Kemungkinan (5 ke 1) • Kolom: Dampak (1 ke 5)
            </p>
          </div>

          <div className="grid grid-cols-5 gap-1.5 text-[11px]">
            {[5, 4, 3, 2, 1].map((likelihood) =>
              [1, 2, 3, 4, 5].map((impact) => {
                const cellRisks = INITIAL_RISKS.filter(
                  (r) => r.likelihood === likelihood && r.impact === impact
                );
                const cellScore = likelihood * impact;
                const cellTone =
                  cellScore >= 15
                    ? "bg-rose-50 border-rose-200 text-rose-800"
                    : cellScore >= 9
                    ? "bg-amber-50 border-amber-200 text-amber-800"
                    : "bg-zinc-50 border-zinc-200 text-zinc-500";

                return (
                  <div
                    key={`${likelihood}-${impact}`}
                    title={`Kemungkinan ${likelihood} × Dampak ${impact} = ${cellScore}`}
                    className={`h-11 rounded border flex flex-col items-center justify-center font-medium ${cellTone}`}
                  >
                    {cellRisks.length > 0 ? (
                      <span className="text-[10px] font-semibold text-zinc-900">
                        {cellRisks.map((r) => r.id).join(", ")}
                      </span>
                    ) : (
                      <span>{cellScore}</span>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="text-[11px] text-zinc-500 space-y-1 pt-2 border-t border-zinc-100">
            <div>• Sel berlabel RSK menunjukkan posisi risiko aktif.</div>
            <div>
              • Seluruh risiko berada di zona terkendali (≤12/25) setelah
              mitigasi.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
