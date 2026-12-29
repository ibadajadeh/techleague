"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  Database,
  FileSpreadsheet,
  Layers,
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
    tag: "20 Tabel Relasional",
    desc: "Arsitektur multi-tenant terisolasi siap disambungkan ke database Neon melalui environment variable.",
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
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900">
      {/* Top Navbar */}
      <header className="bg-white/95 backdrop-blur border-b border-zinc-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 font-semibold text-zinc-900 tracking-tight"
            >
              <span className="w-7 h-7 rounded-md bg-zinc-900 text-white text-xs font-bold flex items-center justify-center">
                N
              </span>
              <span className="text-base">NEXUS</span>
            </Link>
            <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded border border-zinc-200 text-zinc-600 bg-zinc-50">
              Tech League 2026
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm text-zinc-600">
            <a href="#masalah-solusi" className="hover:text-zinc-900">
              Solusi
            </a>
            <a href="#arsitektur" className="hover:text-zinc-900">
              Arsitektur Agent
            </a>
            <a href="#modul" className="hover:text-zinc-900">
              Modul
            </a>
            <a href="#tata-kelola" className="hover:text-zinc-900">
              Tata Kelola
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <span
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-zinc-500"
              title={dbStatus.message}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  dbStatus.connected ? "bg-emerald-600" : "bg-zinc-400"
                }`}
              />
              {dbStatus.connected ? "Neon Terhubung" : "Prototipe Lokal"}
            </span>
            {!authLoading &&
              (isLoggedIn ? (
                <>
                  <span className="hidden md:inline text-xs text-zinc-600">
                    {user?.fullName}
                  </span>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs sm:text-sm font-medium hover:bg-zinc-800 transition-colors"
                  >
                    Buka Workspace
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs sm:text-sm font-medium hover:bg-zinc-800 transition-colors"
                >
                  Masuk
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ))}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section with Interactive Live Preview */}
        <section className="bg-white border-b border-zinc-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 bg-zinc-100 border border-zinc-200 rounded-md px-3 py-1">
                <Layers className="w-3.5 h-3.5 text-zinc-700" />
                <span>Strategic Decision Intelligence Platform</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-semibold text-zinc-900 tracking-tight leading-tight">
                Dari Data Lintas Departemen ke Keputusan Strategis yang Dapat
                Diaudit.
              </h1>

              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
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
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
                    >
                      Buka Dashboard
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/agents"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-800 text-sm font-medium hover:bg-zinc-50 transition-colors"
                    >
                      Orkestrasi Agent
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
                    >
                      Masuk untuk Memulai
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <a
                      href="#modul"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-800 text-sm font-medium hover:bg-zinc-50 transition-colors"
                    >
                      Lihat Fitur Platform
                    </a>
                  </>
                )}
              </div>

              <div className="pt-4 border-t border-zinc-100 grid grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="text-base font-semibold text-zinc-900 tabular-nums">
                    8 Agent
                  </div>
                  <div className="text-zinc-500 mt-0.5">
                    Analisis lintas divisi
                  </div>
                </div>
                <div>
                  <div className="text-base font-semibold text-zinc-900 tabular-nums">
                    3 Skenario
                  </div>
                  <div className="text-zinc-500 mt-0.5">
                    Komparasi transparan
                  </div>
                </div>
                <div>
                  <div className="text-base font-semibold text-zinc-900 tabular-nums">
                    100% Audit
                  </div>
                  <div className="text-zinc-500 mt-0.5">
                    Persetujuan berjenjang
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Live Interactive Preview Widget */}
            <div className="lg:col-span-6">
              <div className="border border-zinc-200 rounded-lg bg-zinc-50 p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                      Pratinjau Studi Kasus MVP
                    </div>
                    <div className="text-sm font-semibold text-zinc-900 mt-0.5">
                      Optimasi Margin Manufaktur +10% (6 Bulan)
                    </div>
                  </div>
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded bg-white border border-zinc-200 text-zinc-700">
                    0 PHK • Mutu Tetap
                  </span>
                </div>

                {/* Interactive Scenario Selector */}
                <div>
                  <div className="text-xs text-zinc-500 mb-2">
                    Klik skenario untuk membandingkan hasil secara langsung:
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
                              ? "bg-zinc-900 text-white border-zinc-900"
                              : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400"
                          }`}
                        >
                          <div className="text-xs font-semibold">{sc.code}</div>
                          <div
                            className={`text-[11px] truncate mt-0.5 ${
                              active ? "text-zinc-300" : "text-zinc-500"
                            }`}
                          >
                            {sc.recommended ? "Disarankan" : sc.riskLevel}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dynamic Preview Numbers */}
                <div className="bg-white border border-zinc-200 rounded-md p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-zinc-900">
                        {previewScenario.name}
                      </div>
                      <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                        {previewScenario.summary}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-3 border-t border-zinc-100">
                    <div>
                      <div className="text-[11px] text-zinc-500">
                        Pendapatan
                      </div>
                      <div className="text-sm font-semibold text-zinc-900 tabular-nums mt-0.5">
                        {formatRupiahJuta(previewScenario.revenueJuta)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-zinc-500">Biaya</div>
                      <div className="text-sm font-semibold text-zinc-900 tabular-nums mt-0.5">
                        {formatRupiahJuta(previewScenario.opexJuta)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-zinc-500">
                        Proyeksi Laba
                      </div>
                      <div className="text-sm font-semibold text-emerald-700 tabular-nums mt-0.5">
                        {formatRupiahJuta(previewScenario.profitJuta)} (+
                        {previewScenario.marginGainPercent}%)
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs">
                    <span className="text-zinc-500">
                      Baseline awal: Rp 500 Jt → Target: Rp 550 Jt+
                    </span>
                    <Link
                      href={protectedHref("/simulations")}
                      className="font-medium text-blue-700 hover:underline"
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
          className="max-w-6xl mx-auto px-4 sm:px-6 py-12"
        >
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-zinc-900">
              Mengapa Perusahaan Membutuhkan NEXUS?
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              Menjawab keterlambatan analisis lintas departemen dan risiko
              keputusan yang tidak terdokumentasi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white border border-zinc-200 rounded-lg p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Kondisi Saat Ini (Manual)
              </div>
              <h3 className="text-base font-semibold text-zinc-900 mt-1">
                Data Terpisah & Tindak Lanjut Putus
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-600">
                <li className="flex items-start gap-2.5">
                  <span className="text-zinc-400 font-semibold">—</span>
                  <span>
                    Data keuangan, penjualan, produksi, dan SDM tersimpan
                    terpisah sehingga penggabungan memakan waktu lama.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-zinc-400 font-semibold">—</span>
                  <span>
                    Hubungan sebab-akibat antar-departemen sulit terlihat saat
                    menyusun strategi baru.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-zinc-400 font-semibold">—</span>
                  <span>
                    Risiko keputusan tidak dihitung sistematis dan eksekusi
                    sering tidak terpantau dalam satu alur.
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-white border border-zinc-900 rounded-lg p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                Pendekatan NEXUS
              </div>
              <h3 className="text-base font-semibold text-zinc-900 mt-1">
                Satu Alur Terpadu dari Data hingga Eksekusi
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-700">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>
                    Validasi CSV & integrasi metrik bisnis lintas departemen
                    dalam satu sumber kebenaran.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>
                    Analisis paralel 5 agent spesialis + simulasi skenario
                    dengan asumsi dan metrik error terbuka.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>
                    Gerbang persetujuan manusia yang otomatis memicu tugas
                    departemen dan audit log lengkap.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Interactive Multi-Agent Architecture Explorer */}
        <section
          id="arsitektur"
          className="bg-white border-y border-zinc-200"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
            <div>
              <h2 className="text-xl font-semibold text-zinc-900">
                Arsitektur Multi-Agent & Alur End-to-End
              </h2>
              <p className="text-sm text-zinc-500 mt-1">
                Setiap agent memiliki peran, batasan kewenangan, dan tool
                analitik spesifik yang dikoordinasikan oleh Orchestrator.
              </p>
            </div>

            {/* 9-Step End-to-End Flow */}
            <div className="flex flex-wrap gap-2">
              {PIPELINE_STEPS.map((step) => (
                <span
                  key={step}
                  className="text-xs font-medium px-3 py-1.5 rounded-md bg-zinc-50 border border-zinc-200 text-zinc-700"
                >
                  {step}
                </span>
              ))}
            </div>

            {/* Interactive 8-Agent Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 grid grid-cols-2 gap-2">
                {MULTI_AGENTS.map((agent) => {
                  const selected = agent.id === activeAgentId;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => setActiveAgentId(agent.id)}
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        selected
                          ? "bg-zinc-900 text-white border-zinc-900"
                          : "bg-zinc-50 text-zinc-800 border-zinc-200 hover:border-zinc-400"
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">
                        {agent.name}
                      </div>
                      <div
                        className={`text-[11px] truncate mt-0.5 ${
                          selected ? "text-zinc-300" : "text-zinc-500"
                        }`}
                      >
                        {agent.role}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7 border border-zinc-200 rounded-lg p-6 bg-zinc-50/70 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 pb-3">
                  <div>
                    <div className="text-xs text-zinc-500">
                      {activeAgent.role}
                    </div>
                    <h3 className="text-lg font-semibold text-zinc-900">
                      {activeAgent.name}
                    </h3>
                  </div>
                  <span className="text-xs font-mono bg-white border border-zinc-200 px-2.5 py-1 rounded text-zinc-700 self-start sm:self-center">
                    {activeAgent.toolUsed}
                  </span>
                </div>

                <p className="text-sm text-zinc-700 leading-relaxed">
                  {activeAgent.description}
                </p>

                <div className="bg-white border border-zinc-200 rounded-md p-4 space-y-2">
                  <div className="text-xs font-semibold text-zinc-900">
                    Contoh Keluaran pada Studi Kasus MVP:
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                    {activeAgent.sampleOutput}
                  </p>
                  <div className="text-[11px] text-zinc-400 pt-1">
                    Sumber data: {activeAgent.evidenceSource} • Waktu eksekusi:{" "}
                    {activeAgent.durationLabel}
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link
                    href={protectedHref("/agents")}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline"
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
          className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold text-zinc-900">
                Modul Utama Platform
              </h2>
              <p className="text-sm text-zinc-500 mt-1">
                Seluruh modul terhubung dalam workspace bersidebar untuk
                demonstrasi alur kerja end-to-end.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PLATFORM_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.title}
                  href={protectedHref(mod.route)}
                  className="bg-white border border-zinc-200 rounded-lg p-5 hover:border-zinc-400 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <Icon className="w-4 h-4 text-zinc-700" />
                      <span className="text-[11px] text-zinc-500">
                        {mod.tag}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-zinc-900">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">
                      {mod.desc}
                    </p>
                  </div>
                  <div className="text-xs font-medium text-zinc-900 mt-4 flex items-center gap-1">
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
          className="bg-white border-t border-zinc-200"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
                <Lock className="w-3.5 h-3.5" />
                <span>Keamanan & Tata Kelola</span>
              </div>
              <h2 className="text-xl font-semibold text-zinc-900">
                Dirancang untuk Kebutuhan Enterprise
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                {GOVERNANCE_POINTS.map((pt) => (
                  <div
                    key={pt.title}
                    className="border border-zinc-200 rounded-lg p-4 bg-zinc-50/50"
                  >
                    <h3 className="text-sm font-semibold text-zinc-900">
                      {pt.title}
                    </h3>
                    <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">
                      {pt.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="text-xs font-medium text-zinc-500">
                5 Peran Pengguna (RBAC)
              </div>
              <h2 className="text-xl font-semibold text-zinc-900">
                Kewenangan Sesuai Struktur Perusahaan
              </h2>
              <div className="border border-zinc-200 rounded-lg divide-y divide-zinc-200 bg-white">
                {roleKeys.map((key) => {
                  const info = ROLE_PERMISSIONS[key];
                  return (
                    <div key={key} className="p-3.5 flex items-start gap-4">
                      <span className="text-xs font-semibold text-zinc-900 w-36 shrink-0 pt-0.5">
                        {info.role}
                      </span>
                      <span className="text-xs text-zinc-600 leading-relaxed">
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
        <section className="bg-zinc-900 text-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold">
                Siap Menguji Alur Keputusan NEXUS?
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300 mt-1">
                Masuk ke dashboard interaktif untuk mencoba simulasi skenario,
                impor CSV, dan persetujuan Direktur.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {isLoggedIn ? (
                <>
                  <Link
                    href="/dashboard"
                    className="px-4 py-2.5 rounded-lg bg-white text-zinc-900 text-sm font-medium hover:bg-zinc-100 transition-colors"
                  >
                    Buka Dashboard
                  </Link>
                  <Link
                    href="/approvals"
                    className="px-4 py-2.5 rounded-lg border border-zinc-700 text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
                  >
                    Pusat Persetujuan
                  </Link>
                </>
              ) : (
                <Link
                  href="/login"
                  className="px-5 py-2.5 rounded-lg bg-white text-zinc-900 text-sm font-medium hover:bg-zinc-100 transition-colors"
                >
                  Masuk Sekarang
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <span>NEXUS — Strategic Decision Intelligence Platform</span>
          <span>Next.js • TypeScript • Tailwind CSS • Siap Neon PostgreSQL</span>
        </div>
      </footer>
    </div>
  );
}
