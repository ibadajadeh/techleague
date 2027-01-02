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

    const parseCsvLine = (line: string): string[] => {
      const result: string[] = [];
      let current = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            current += '"';
            i += 1;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === "," && !inQuotes) {
          result.push(current.trim());
          current = "";
        } else {
          current += ch;
        }
      }
      result.push(current.trim());
      return result;
    };

    const dataLines = lines.slice(1, 51);
    const parsed: DataPreviewRow[] = dataLines.map((line) => {
      const cols = parseCsvLine(line);
      const hasRequired = Boolean(cols[0] && cols[1] && cols[2] && cols[3]);
      return {
        periode: cols[0] || "2026-12",
        departemen: cols[1] || "Operasional Umum",
        pendapatan: cols[2] || "Rp 0",
        biaya: cols[3] || "Rp 0",
        utilisasi: cols[4] || "80%",
        statusValidasi: hasRequired ? "Valid" : "Perlu Cek",
      };
    });

    addCsvRows(parsed, file.name);
    const extraNote =
      lines.length - 1 > 50 ? " (dibatasi 50 baris pertama per unggahan)" : "";
    setUploadNotice(
      `Mengimpor ${parsed.length} baris dari "${file.name}"${extraNote}.`
    );
    e.target.value = "";
  };

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-[#E2E8F0]">
        <div className="text-xs font-medium text-[#64748B]">
          Business Data Center &amp; Risk Assessment
        </div>
        <h1 className="text-2xl font-semibold text-[#0F172A] tracking-tight mt-1">
          Pusat Data Bisnis &amp; Evaluasi Risiko
        </h1>
      </div>

      {/* Data Quality Summary */}
      <div className="bi-card grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0] text-xs">
        <div className="p-4">
          <div className="text-[#64748B]">Total Catatan Data</div>
          <div className="text-lg font-semibold text-[#0F172A] bi-tabular mt-1">
            {businessRows.length} Baris
          </div>
        </div>
        <div className="p-4">
          <div className="text-[#64748B]">Lolos Validasi Skema</div>
          <div className="text-lg font-semibold text-[#10B981] bi-tabular mt-1">
            {validCount} / {businessRows.length} Valid
          </div>
        </div>
        <div className="p-4">
          <div className="text-[#64748B]">Risiko Teridentifikasi</div>
          <div className="text-lg font-semibold text-[#0F172A] bi-tabular mt-1">
            {INITIAL_RISKS.length} Item
          </div>
        </div>
        <div className="p-4">
          <div className="text-[#64748B]">Skor Risiko Tertinggi</div>
          <div className="text-lg font-semibold text-[#D97706] bi-tabular mt-1">
            12 / 25 (Terkendali)
          </div>
        </div>
      </div>

      {/* Business Data Table */}
      <section className="bi-card overflow-hidden">
        <div className="p-5 border-b border-[#E2E8F0] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Data Operasional &amp; Keuangan
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Kolom CSV: periode, departemen, pendapatan, biaya, utilisasi
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter departemen"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-md border border-[#E2E8F0] bg-white text-xs text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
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
              className="px-3 py-1.5 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] disabled:opacity-50 text-xs font-medium text-[#0F172A] transition-colors"
            >
              + Muat Contoh Data
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={!permissions.canUploadData}
              className="px-3.5 py-1.5 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#94A3B8] text-xs font-medium text-white transition-colors"
            >
              Unggah CSV
            </button>
          </div>
        </div>

        {uploadNotice && (
          <div className="px-5 py-2.5 bg-[#10B981]/10 border-b border-[#10B981]/25 text-xs text-[#047857] font-medium">
            {uploadNotice}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                <th className="py-3 px-5 font-medium">Periode</th>
                <th className="py-3 px-5 font-medium">Departemen</th>
                <th className="py-3 px-5 font-medium">Pendapatan</th>
                <th className="py-3 px-5 font-medium">Biaya</th>
                <th className="py-3 px-5 font-medium">Utilisasi</th>
                <th className="py-3 px-5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredRows.map((row, index) => (
                <tr key={index} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-5 font-medium text-[#0F172A] bi-tabular">
                    {row.periode}
                  </td>
                  <td className="py-3 px-5 text-[#0F172A]">{row.departemen}</td>
                  <td className="py-3 px-5 text-[#2563EB] font-medium bi-tabular">
                    {row.pendapatan}
                  </td>
                  <td className="py-3 px-5 text-[#D97706] bi-tabular">
                    {row.biaya}
                  </td>
                  <td className="py-3 px-5 text-[#64748B] bi-tabular">
                    {row.utilisasi}
                  </td>
                  <td className="py-3 px-5">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded ${
                        row.statusValidasi === "Valid"
                          ? "bg-[#10B981]/10 text-[#047857]"
                          : "bg-[#F59E0B]/15 text-[#B45309]"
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
      </section>

      {/* Risk Register & 5x5 Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bi-card overflow-hidden">
          <div className="p-5 border-b border-[#E2E8F0]">
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Register Risiko &amp; Rencana Mitigasi
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Skor awal (Kemungkinan × Dampak) dibandingkan dengan skor sisa
              setelah mitigasi.
            </p>
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {INITIAL_RISKS.map((risk) => {
              const score = risk.likelihood * risk.impact;
              return (
                <div key={risk.id} className="p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#64748B]">
                        {risk.id} • {risk.department} • {risk.scenario}
                      </div>
                      <div className="text-sm font-semibold text-[#0F172A] mt-0.5">
                        {risk.title}
                      </div>
                    </div>
                    <div className="text-right shrink-0 text-xs bi-tabular">
                      <div
                        className={`font-semibold ${
                          score >= 12 ? "text-[#D97706]" : "text-[#0F172A]"
                        }`}
                      >
                        Skor {score}/25
                      </div>
                      <div className="text-[11px] text-[#10B981] font-medium">
                        Sisa: {risk.residualScore}/25
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2">
                    <span className="font-semibold text-[#0F172A]">
                      Mitigasi ({risk.owner}):{" "}
                    </span>
                    {risk.mitigation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 bi-card p-5 space-y-4 self-start">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Peta Risiko (5×5)
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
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
                    ? "bg-[#EF4444]/10 border-[#EF4444]/30 text-[#B91C1C]"
                    : cellScore >= 9
                    ? "bg-[#F59E0B]/10 border-[#F59E0B]/30 text-[#B45309]"
                    : "bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]";

                return (
                  <div
                    key={`${likelihood}-${impact}`}
                    title={`Kemungkinan ${likelihood} × Dampak ${impact} = ${cellScore}`}
                    className={`h-11 rounded border flex flex-col items-center justify-center font-medium bi-tabular ${cellTone}`}
                  >
                    {cellRisks.length > 0 ? (
                      <span className="text-[10px] font-semibold text-[#0F172A]">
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

          <div className="text-[11px] text-[#64748B] space-y-1 pt-2 border-t border-[#E2E8F0]">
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
