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
        <span className="nb-badge bg-[#c4b5fd] text-[#09090b] px-2.5 py-0.5 text-[11px]">
          Business Data Center &amp; Risk Assessment
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#09090b] mt-2 tracking-tight">
          Pusat Data Bisnis &amp; Evaluasi Risiko
        </h1>
      </div>

      {/* Data Quality Summary */}
      <div className="nb-box bg-white grid grid-cols-2 lg:grid-cols-4 divide-y-[3px] sm:divide-y-0 sm:divide-x-[3px] divide-[#09090b] text-xs">
        <div className="p-4">
          <div className="nb-mono font-bold uppercase text-[#09090b]/70">
            Total Catatan Data
          </div>
          <div className="nb-mono text-xl font-bold text-[#09090b] tabular-nums mt-1">
            {businessRows.length} Baris
          </div>
        </div>
        <div className="p-4 bg-[#00e59b]">
          <div className="nb-mono font-bold uppercase text-[#09090b]">
            Lolos Validasi Skema
          </div>
          <div className="nb-mono text-xl font-bold text-[#09090b] tabular-nums mt-1">
            {validCount} / {businessRows.length} Valid
          </div>
        </div>
        <div className="p-4">
          <div className="nb-mono font-bold uppercase text-[#09090b]/70">
            Risiko Teridentifikasi
          </div>
          <div className="nb-mono text-xl font-bold text-[#09090b] tabular-nums mt-1">
            {INITIAL_RISKS.length} Item
          </div>
        </div>
        <div className="p-4 bg-[#ffe500]">
          <div className="nb-mono font-bold uppercase text-[#09090b]">
            Skor Risiko Tertinggi
          </div>
          <div className="nb-mono text-xl font-bold text-[#09090b] tabular-nums mt-1">
            12 / 25 (Terkendali)
          </div>
        </div>
      </div>

      {/* Business Data Table */}
      <div className="nb-box-lg bg-white overflow-hidden">
        <div className="p-5 bg-[#f4f0e4] border-b-[3px] border-[#09090b] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-[#09090b]">
              Data Operasional &amp; Keuangan
            </h2>
            <p className="nb-mono text-xs font-medium text-[#09090b]/75 mt-0.5">
              Kolom CSV: periode, departemen, pendapatan, biaya, utilisasi
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter departemen"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="nb-input px-3 py-1.5 text-xs font-bold"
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
              className="nb-btn bg-white text-[#09090b] px-3 py-1.5 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
            >
              + Muat Contoh Data
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={!permissions.canUploadData}
              className="nb-btn bg-[#2563eb] text-white px-3.5 py-1.5 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Unggah CSV
            </button>
          </div>
        </div>

        {uploadNotice && (
          <div className="px-5 py-2.5 bg-[#00e59b] border-b-[3px] border-[#09090b] nb-mono text-xs text-[#09090b] font-bold">
            {uploadNotice}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#ffe500] text-[#09090b] border-b-[3px] border-[#09090b] nb-mono text-xs uppercase">
                <th className="py-3 px-5 font-bold">Periode</th>
                <th className="py-3 px-5 font-bold">Departemen</th>
                <th className="py-3 px-5 font-bold">Pendapatan</th>
                <th className="py-3 px-5 font-bold">Biaya</th>
                <th className="py-3 px-5 font-bold">Utilisasi</th>
                <th className="py-3 px-5 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y-[2px] divide-[#09090b]">
              {filteredRows.map((row, index) => (
                <tr key={index} className="hover:bg-[#fffdf5]">
                  <td className="py-3 px-5 nb-mono font-bold text-[#09090b] tabular-nums">
                    {row.periode}
                  </td>
                  <td className="py-3 px-5 font-semibold text-[#09090b]">
                    {row.departemen}
                  </td>
                  <td className="py-3 px-5 nb-mono font-bold text-[#09090b] tabular-nums">
                    {row.pendapatan}
                  </td>
                  <td className="py-3 px-5 nb-mono font-medium text-[#09090b]/80 tabular-nums">
                    {row.biaya}
                  </td>
                  <td className="py-3 px-5 nb-mono font-bold text-[#09090b] tabular-nums">
                    {row.utilisasi}
                  </td>
                  <td className="py-3 px-5">
                    <span
                      className={`nb-badge px-2 py-0.5 text-[10px] ${
                        row.statusValidasi === "Valid"
                          ? "bg-[#00e59b] text-[#09090b]"
                          : "bg-[#ffe500] text-[#09090b]"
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
        <div className="lg:col-span-8 nb-box-lg bg-white overflow-hidden">
          <div className="p-5 bg-[#f4f0e4] border-b-[3px] border-[#09090b]">
            <h2 className="text-sm font-bold uppercase tracking-wide text-[#09090b]">
              Register Risiko &amp; Rencana Mitigasi
            </h2>
            <p className="text-xs font-medium text-[#09090b]/75 mt-0.5">
              Skor awal (Kemungkinan × Dampak) dibandingkan dengan skor sisa
              setelah mitigasi.
            </p>
          </div>

          <div className="divide-y-[2.5px] divide-[#09090b]">
            {INITIAL_RISKS.map((risk) => {
              const score = risk.likelihood * risk.impact;
              return (
                <div key={risk.id} className="p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="nb-mono text-[11px] font-bold uppercase text-[#2563eb]">
                        {risk.id} • {risk.department} • {risk.scenario}
                      </div>
                      <div className="text-sm font-bold text-[#09090b] mt-0.5">
                        {risk.title}
                      </div>
                    </div>
                    <div className="text-right shrink-0 space-y-1 tabular-nums">
                      <div
                        className={`nb-badge px-2 py-0.5 text-[10px] ${
                          score >= 12
                            ? "bg-[#ffe500] text-[#09090b]"
                            : "bg-[#f4f0e4] text-[#09090b]"
                        }`}
                      >
                        Skor {score}/25
                      </div>
                      <div className="nb-mono text-[11px] font-bold text-[#09090b]">
                        Sisa: {risk.residualScore}/25
                      </div>
                    </div>
                  </div>

                  <div className="text-xs font-medium text-[#09090b] bg-[#fffdf5] border-2 border-[#09090b] px-3 py-2">
                    <span className="font-bold">
                      Mitigasi ({risk.owner}):{" "}
                    </span>
                    {risk.mitigation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5x5 Visual Matrix */}
        <div className="lg:col-span-4 nb-box-lg bg-white p-5 space-y-4 self-start">
          <div className="border-b-[3px] border-[#09090b] pb-3">
            <h2 className="text-sm font-bold uppercase tracking-wide text-[#09090b]">
              Peta Risiko (5×5)
            </h2>
            <p className="text-xs font-medium text-[#09090b]/75 mt-0.5">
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
                    ? "bg-[#ff6b9d] text-[#09090b]"
                    : cellScore >= 9
                    ? "bg-[#ffe500] text-[#09090b]"
                    : "bg-[#f4f0e4] text-[#09090b]/70";

                return (
                  <div
                    key={`${likelihood}-${impact}`}
                    title={`Kemungkinan ${likelihood} × Dampak ${impact} = ${cellScore}`}
                    className={`h-11 border-2 border-[#09090b] flex flex-col items-center justify-center nb-mono font-bold ${cellTone} ${
                      cellRisks.length > 0
                        ? "shadow-[3px_3px_0_#09090b] ring-2 ring-[#09090b] ring-inset text-[#09090b]"
                        : ""
                    }`}
                  >
                    {cellRisks.length > 0 ? (
                      <span className="text-[10px] font-bold">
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

          <div className="text-[11px] font-semibold text-[#09090b]/80 space-y-1 pt-3 border-t-2 border-[#09090b]">
            <div>• Sel berbingkai tebal berlabel RSK menunjukkan posisi risiko aktif sesuai tingkat keparahan.</div>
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
