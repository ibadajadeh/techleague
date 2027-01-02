"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { useNexus } from "@/context/NexusContext";
import {
  DEFAULT_SCENARIOS,
  formatRupiahJuta,
  MULTI_AGENTS,
  ROLE_PERMISSIONS,
  UserRole,
} from "@/data/nexusData";

const PLATFORM_MODULES = [
  {
    title: "Executive Intelligence Dashboard",
    route: "/dashboard",
    tag: "KPI & Lintas Departemen",
    desc: "Ringkasan pendapatan, struktur biaya, kesehatan departemen, serta status keputusan strategis.",
    icon: BarChart3,
  },
  {
    title: "Agent Control Center",
    route: "/agents",
    tag: "8 Agent & Orkestrasi",
    desc: "Pengajuan instruksi strategis dengan batasan kebijakan, log tool calling, dan temuan tiap agent.",
    icon: Bot,
  },
  {
    title: "Predictive & Simulation Lab",
    route: "/simulations",
    tag: "Time-Series & What-If",
    desc: "Proyeksi 6 bulan dengan metrik error (MAPE 3,4%), perbandingan 3 skenario, dan slider What-If.",
    icon: SlidersHorizontal,
  },
  {
    title: "Business Data & Risk Center",
    route: "/data-risk",
    tag: "CSV & Matriks Risiko 5×5",
    desc: "Impor data lintas departemen, validasi otomatis, peta skor risiko, dan rencana mitigasi.",
    icon: FileSpreadsheet,
  },
  {
    title: "Decision Approval & Audit",
    route: "/approvals",
    tag: "Human-in-the-Loop",
    desc: "Gerbang persetujuan berjenjang RBAC, pembuatan tugas departemen otomatis, dan audit trail.",
    icon: ShieldCheck,
  },
  {
    title: "Neon PostgreSQL Schema",
    route: "/dashboard",
    tag: "20+ Tabel Relasional",
    desc: "Arsitektur multi-tenant terisolasi terhubung ke database Neon PostgreSQL.",
    icon: Database,
  },
];

const PIPELINE_STEPS = [
  "1. Request Intake",
  "2. Decomposisi Tugas",
  "3. Validasi Data",
  "4. Analisis 5 Agent",
  "5. Prediksi & Simulasi",
  "6. Komparasi Strategi",
  "7. Approval Manusia",
  "8. Eksekusi Tugas",
  "9. Monitoring Aktual",
];

const GOVERNANCE_POINTS = [
  {
    title: "Perhitungan Deterministik",
    desc: "Angka keuangan, margin, dan proyeksi dihitung oleh fungsi analitik teruji, bukan dikarang oleh LLM.",
  },
  {
    title: "Human-in-the-Loop Gate",
    desc: "AI tidak pernah menyetujui rekomendasinya sendiri. Tugas departemen baru dibuat setelah Direktur menyetujui.",
  },
  {
    title: "Isolasi Multi-Tenant & RBAC",
    desc: "Setiap organisasi terisolasi dengan organization_id dan pembatasan hak akses untuk 5 peran pengguna.",
  },
  {
    title: "Transparansi & Audit Trail",
    desc: "Setiap rekomendasi menampilkan sumber data, asumsi model, tingkat risiko, dan catatan aktivitas lengkap.",
  },
];

export default function HomePage() {
  const { user, authLoading, dbStatus } = useNexus();
  const [previewScenarioId, setPreviewScenarioId] = useState<"A" | "B" | "C">(
    "C"
  );
  const [activeAgentId, setActiveAgentId] = useState<string>("orchestrator");

  const isLoggedIn = Boolean(user);
  const protectedHref = (target: string) =>
    isLoggedIn ? target : `/login?next=${encodeURIComponent(target)}`;

  const previewScenario =
    DEFAULT_SCENARIOS.find((s) => s.id === previewScenarioId) ??
    DEFAULT_SCENARIOS[2];
  const activeAgent =
    MULTI_AGENTS.find((a) => a.id === activeAgentId) ?? MULTI_AGENTS[0];
  const roleKeys = Object.keys(ROLE_PERMISSIONS) as UserRole[];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Navbar */}
      <header className="bg-white/95 backdrop-blur border-b border-[#E2E8F0] sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-[#0F172A] tracking-tight"
            >
              <Image
                src="/nexus-icon.png"
                alt="Logo NEXUS"
                width={32}
                height={32}
                className="w-8 h-8 rounded-md object-contain border border-[#E2E8F0] bg-[#F8FAFC]"
                priority
              />
              <span className="text-base font-semibold">NEXUS</span>
            </Link>
            <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0]">
              Tech League 2026
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm text-[#64748B]">
            <a
              href="#masalah-solusi"
              className="hover:text-[#0F172A] transition-colors"
            >
              Solusi
            </a>
            <a
              href="#arsitektur"
              className="hover:text-[#0F172A] transition-colors"
            >
              Arsitektur Agent
            </a>
            <a
              href="#modul"
              className="hover:text-[#0F172A] transition-colors"
            >
              Modul
            </a>
            <a
              href="#tata-kelola"
              className="hover:text-[#0F172A] transition-colors"
            >
              Tata Kelola
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <span
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#64748B]"
              title={dbStatus.message}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  dbStatus.connected ? "bg-[#10B981]" : "bg-[#94A3B8]"
                }`}
              />
              {dbStatus.connected ? "Neon Terhubung" : "Mode Demo"}
            </span>
            {!authLoading &&
              (isLoggedIn ? (
                <>
                  <span className="hidden md:inline text-xs font-medium text-[#64748B]">
                    {user?.fullName}
                  </span>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-medium transition-colors"
                  >
                    Buka Workspace
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-medium transition-colors"
                >
                  Masuk
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ))}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero + Live Scenario Preview */}
        <section className="bg-white border-b border-[#E2E8F0]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#2563EB] bg-[#2563EB]/[0.08] px-3 py-1 rounded-md">
                <span>Strategic Decision Intelligence Platform</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-semibold text-[#0F172A] tracking-tight leading-tight">
                Dari Data Lintas Departemen ke Keputusan Strategis yang Dapat
                Diaudit.
              </h1>

              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                NEXUS mengoordinasikan 8 AI agent spesialis, model analitik
                prediktif, dan simulasi skenario What-If untuk membantu direktur
                serta manajer mengambil keputusan cepat—dengan kendali penuh
                tetap di tangan manusia.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {isLoggedIn ? (
                  <>
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors"
                    >
                      Buka Dashboard
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/agents"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[#E2E8F0] bg-white text-[#0F172A] text-sm font-medium hover:bg-[#F8FAFC] transition-colors"
                    >
                      Orkestrasi Agent
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors"
                    >
                      Masuk untuk Memulai
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <a
                      href="#modul"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[#E2E8F0] bg-white text-[#0F172A] text-sm font-medium hover:bg-[#F8FAFC] transition-colors"
                    >
                      Lihat Fitur Platform
                    </a>
                  </>
                )}
              </div>

              <div className="pt-5 border-t border-[#E2E8F0] grid grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="text-base font-semibold text-[#0F172A] bi-tabular">
                    8 Agent
                  </div>
                  <div className="text-[#64748B] mt-0.5">
                    Analisis lintas divisi
                  </div>
                </div>
                <div>
                  <div className="text-base font-semibold text-[#0F172A] bi-tabular">
                    3 Skenario
                  </div>
                  <div className="text-[#64748B] mt-0.5">
                    Komparasi transparan
                  </div>
                </div>
                <div>
                  <div className="text-base font-semibold text-[#0F172A] bi-tabular">
                    100% Audit
                  </div>
                  <div className="text-[#64748B] mt-0.5">
                    Persetujuan berjenjang
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Scenario Preview */}
            <div className="lg:col-span-6">
              <div className="bi-card-elevated p-5 space-y-4 bg-[#F8FAFC]">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                      Pratinjau Studi Kasus MVP
                    </div>
                    <div className="text-sm font-semibold text-[#0F172A] mt-0.5">
                      Optimasi Margin Manufaktur +10% (6 Bulan)
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded bg-[#10B981]/10 text-[#047857]">
                    <ShieldCheck className="w-3.5 h-3.5" />0 PHK • Mutu Tetap
                  </span>
                </div>

                <div>
                  <div className="text-xs text-[#64748B] mb-2">
                    Pilih skenario untuk membandingkan hasil:
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {DEFAULT_SCENARIOS.map((sc) => {
                      const active = sc.id === previewScenarioId;
                      return (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => setPreviewScenarioId(sc.id)}
                          className={`px-3 py-2 rounded-md border text-left transition-colors ${
                            active
                              ? "bg-[#2563EB] text-white border-[#2563EB]"
                              : "bg-white text-[#0F172A] border-[#E2E8F0] hover:border-[#CBD5E1]"
                          }`}
                        >
                          <div className="text-xs font-semibold">{sc.code}</div>
                          <div
                            className={`text-[11px] truncate mt-0.5 ${
                              active ? "text-white/80" : "text-[#64748B]"
                            }`}
                          >
                            {sc.recommended ? "Disarankan" : sc.riskLevel}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  className={`bg-white rounded-md border p-4 space-y-3 ${
                    previewScenario.id === "C"
                      ? "border-[#10B981]/45"
                      : "border-[#E2E8F0]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-semibold text-[#0F172A]">
                        {previewScenario.name}
                      </div>
                      {previewScenario.recommended && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#047857] bg-[#10B981]/10 px-2 py-0.5 rounded">
                          <CheckCircle2 className="w-3 h-3" />
                          Rekomendasi
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                      {previewScenario.summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#E2E8F0]">
                    <div>
                      <div className="text-[11px] text-[#64748B]">
                        Pendapatan
                      </div>
                      <div className="text-sm font-semibold text-[#2563EB] bi-tabular mt-0.5">
                        {formatRupiahJuta(previewScenario.revenueJuta)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#64748B]">Biaya</div>
                      <div className="text-sm font-semibold text-[#D97706] bi-tabular mt-0.5">
                        {formatRupiahJuta(previewScenario.opexJuta)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#64748B]">
                        Proyeksi Laba
                      </div>
                      <div className="text-sm font-semibold text-[#10B981] bi-tabular mt-0.5">
                        {formatRupiahJuta(previewScenario.profitJuta)} (+
                        {previewScenario.marginGainPercent}%)
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                    <span className="text-[#64748B]">
                      Baseline: Rp 500 Jt → Target: Rp 550 Jt+
                    </span>
                    <Link
                      href={protectedHref("/simulations")}
                      className="font-medium text-[#2563EB] hover:underline"
                    >
                      {isLoggedIn ? "Buka Lab →" : "Masuk untuk Buka Lab →"}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Masalah vs Solusi */}
        <section
          id="masalah-solusi"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-14"
        >
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">
              Mengapa Perusahaan Membutuhkan NEXUS?
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Menjawab keterlambatan analisis lintas departemen dan risiko
              keputusan yang tidak terdokumentasi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bi-card p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Kondisi Saat Ini (Manual)
              </div>
              <h3 className="text-base font-semibold text-[#0F172A] mt-1">
                Data Terpisah &amp; Tindak Lanjut Putus
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#64748B]">
                <li className="flex items-start gap-2.5">
                  <span className="text-[#94A3B8] font-semibold">—</span>
                  <span>
                    Data keuangan, penjualan, produksi, dan SDM tersimpan
                    terpisah sehingga penggabungan memakan waktu lama.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#94A3B8] font-semibold">—</span>
                  <span>
                    Hubungan sebab-akibat antar-departemen sulit terlihat saat
                    menyusun strategi baru.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#94A3B8] font-semibold">—</span>
                  <span>
                    Risiko keputusan tidak dihitung sistematis dan eksekusi
                    sering tidak terpantau dalam satu alur.
                  </span>
                </li>
              </ul>
            </div>

            <div className="bi-card p-6 border-[#2563EB]/40">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Pendekatan NEXUS
              </div>
              <h3 className="text-base font-semibold text-[#0F172A] mt-1">
                Satu Alur Terpadu dari Data hingga Eksekusi
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#0F172A]">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                  <span>
                    Validasi CSV &amp; integrasi metrik bisnis lintas departemen
                    dalam satu sumber kebenaran.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                  <span>
                    Analisis paralel agent spesialis + simulasi skenario dengan
                    asumsi dan metrik error terbuka.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                  <span>
                    Gerbang persetujuan manusia yang otomatis memicu tugas
                    departemen dan audit log lengkap.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Multi-Agent Architecture Explorer */}
        <section
          id="arsitektur"
          className="bg-white border-y border-[#E2E8F0]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-8">
            <div>
              <h2 className="text-xl font-semibold text-[#0F172A]">
                Arsitektur Multi-Agent &amp; Alur End-to-End
              </h2>
              <p className="text-sm text-[#64748B] mt-1">
                Setiap agent memiliki peran, batasan kewenangan, dan tool
                analitik spesifik yang dikoordinasikan oleh Orchestrator.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {PIPELINE_STEPS.map((step) => (
                <span
                  key={step}
                  className="text-xs font-medium px-3 py-1.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]"
                >
                  {step}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 grid grid-cols-2 gap-2.5">
                {MULTI_AGENTS.map((agent) => {
                  const selected = agent.id === activeAgentId;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => setActiveAgentId(agent.id)}
                      className={`p-3 rounded-md border text-left transition-colors ${
                        selected
                          ? "bg-[#2563EB] text-white border-[#2563EB]"
                          : "bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#CBD5E1]"
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">
                        {agent.name}
                      </div>
                      <div
                        className={`text-[11px] truncate mt-0.5 ${
                          selected ? "text-white/80" : "text-[#64748B]"
                        }`}
                      >
                        {agent.role}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7 bi-card p-6 bg-[#F8FAFC] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                  <div>
                    <div className="text-xs text-[#64748B]">
                      {activeAgent.role}
                    </div>
                    <h3 className="text-lg font-semibold text-[#0F172A]">
                      {activeAgent.name}
                    </h3>
                  </div>
                  <span className="text-xs font-mono bg-white border border-[#E2E8F0] px-2.5 py-1 rounded text-[#0F172A] self-start sm:self-center">
                    {activeAgent.toolUsed}
                  </span>
                </div>

                <p className="text-sm text-[#64748B] leading-relaxed">
                  {activeAgent.description}
                </p>

                <div className="bg-white border border-[#E2E8F0] rounded-md p-4 space-y-2">
                  <div className="text-xs font-semibold text-[#0F172A]">
                    Contoh Keluaran pada Studi Kasus MVP:
                  </div>
                  <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                    {activeAgent.sampleOutput}
                  </p>
                  <div className="text-[11px] text-[#94A3B8] pt-1">
                    Sumber data: {activeAgent.evidenceSource} • Waktu eksekusi:{" "}
                    {activeAgent.durationLabel}
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link
                    href={protectedHref("/agents")}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline"
                  >
                    {isLoggedIn
                      ? "Jalankan seluruh agent di Agent Control Center"
                      : "Masuk untuk menjalankan agent"}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Platform Modules */}
        <section
          id="modul"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-6"
        >
          <div>
            <h2 className="text-xl font-semibold text-[#0F172A]">
              Modul Utama Platform
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Seluruh modul terhubung dalam workspace bersidebar untuk
              demonstrasi alur kerja end-to-end.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PLATFORM_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.title}
                  href={protectedHref(mod.route)}
                  className="bi-card p-5 hover:border-[#2563EB]/50 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <Icon className="w-4 h-4 text-[#2563EB]" />
                      <span className="text-[11px] text-[#64748B]">
                        {mod.tag}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                      {mod.desc}
                    </p>
                  </div>
                  <div className="text-xs font-medium text-[#2563EB] mt-4 flex items-center gap-1">
                    {isLoggedIn ? "Buka modul" : "Masuk untuk akses"}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Governance & Roles */}
        <section
          id="tata-kelola"
          className="bg-white border-t border-[#E2E8F0]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
                <Lock className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Keamanan &amp; Tata Kelola</span>
              </div>
              <h2 className="text-xl font-semibold text-[#0F172A]">
                Dirancang untuk Kebutuhan Enterprise
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                {GOVERNANCE_POINTS.map((pt) => (
                  <div
                    key={pt.title}
                    className="border border-[#E2E8F0] rounded-md p-4 bg-[#F8FAFC]"
                  >
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      {pt.title}
                    </h3>
                    <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                      {pt.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="text-xs font-medium text-[#64748B]">
                5 Peran Pengguna (RBAC)
              </div>
              <h2 className="text-xl font-semibold text-[#0F172A]">
                Kewenangan Sesuai Struktur Perusahaan
              </h2>
              <div className="border border-[#E2E8F0] rounded-md divide-y divide-[#E2E8F0] bg-white">
                {roleKeys.map((key) => {
                  const info = ROLE_PERMISSIONS[key];
                  return (
                    <div key={key} className="p-3.5 flex items-start gap-4">
                      <span className="text-xs font-semibold text-[#0F172A] w-36 shrink-0 pt-0.5">
                        {info.role}
                      </span>
                      <span className="text-xs text-[#64748B] leading-relaxed">
                        {info.description}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="bg-[#0F172A] text-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold">
                Siap Menguji Alur Keputusan NEXUS?
              </h2>
              <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
                Masuk ke dashboard interaktif untuk mencoba simulasi skenario,
                impor CSV, dan persetujuan Direktur.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {isLoggedIn ? (
                <>
                  <Link
                    href="/dashboard"
                    className="px-4 py-2.5 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors"
                  >
                    Buka Dashboard
                  </Link>
                  <Link
                    href="/approvals"
                    className="px-4 py-2.5 rounded-md border border-[#334155] text-white text-sm font-medium hover:bg-[#1E293B] transition-colors"
                  >
                    Pusat Persetujuan
                  </Link>
                </>
              ) : (
                <Link
                  href="/login"
                  className="px-5 py-2.5 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors"
                >
                  Masuk Sekarang
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>NEXUS — Strategic Decision Intelligence Platform</span>
          <span>Next.js • TypeScript • Tailwind CSS • Neon PostgreSQL</span>
        </div>
      </footer>
    </div>
  );
}
