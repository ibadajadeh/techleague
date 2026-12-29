"use client";

import React, { useState } from "react";
import Image from "next/image";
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
  X,
} from "lucide-react";
import { useNexus } from "@/context/NexusContext";
import {
  DEFAULT_SCENARIOS,
  formatRupiahJuta,
  MULTI_AGENTS,
  ROLE_PERMISSIONS,
  UserRole,
} from "@/data/nexusData";
import "./neobrutal.css";

const PLATFORM_MODULES = [
  {
    title: "Executive Intelligence Dashboard",
    route: "/dashboard",
    tag: "KPI & Lintas Departemen",
    desc: "Ringkasan pendapatan, struktur biaya, kesehatan departemen, serta status keputusan strategis.",
    icon: BarChart3,
    accent: "bg-[#ffe500]",
  },
  {
    title: "Agent Control Center",
    route: "/agents",
    tag: "8 Agent & Orkestrasi",
    desc: "Pengajuan instruksi strategis dengan batasan kebijakan, log tool calling, dan temuan tiap agent.",
    icon: Bot,
    accent: "bg-[#00e59b]",
  },
  {
    title: "Predictive & Simulation Lab",
    route: "/simulations",
    tag: "Time-Series & What-If",
    desc: "Proyeksi 6 bulan dengan metrik error (MAPE 3,4%), perbandingan 3 skenario, dan slider What-If.",
    icon: SlidersHorizontal,
    accent: "bg-[#ff6b9d]",
  },
  {
    title: "Business Data & Risk Center",
    route: "/data-risk",
    tag: "CSV & Matriks Risiko 5×5",
    desc: "Impor data lintas departemen, validasi otomatis, peta skor risiko, dan rencana mitigasi.",
    icon: FileSpreadsheet,
    accent: "bg-[#c4b5fd]",
  },
  {
    title: "Decision Approval & Audit",
    route: "/approvals",
    tag: "Human-in-the-Loop",
    desc: "Gerbang persetujuan berjenjang RBAC, pembuatan tugas departemen otomatis, dan audit trail.",
    icon: ShieldCheck,
    accent: "bg-[#2563eb] text-white",
  },
  {
    title: "Neon PostgreSQL Schema",
    route: "/dashboard",
    tag: "20 Tabel Relasional",
    desc: "Arsitektur multi-tenant terisolasi siap disambungkan ke database Neon melalui environment variable.",
    icon: Database,
    accent: "bg-[#ffe500]",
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
    accent: "bg-[#ffe500]",
  },
  {
    title: "Human-in-the-Loop Gate",
    desc: "AI tidak pernah menyetujui rekomendasinya sendiri. Tugas departemen baru dibuat setelah Direktur menyetujui.",
    accent: "bg-[#00e59b]",
  },
  {
    title: "Isolasi Multi-Tenant & RBAC",
    desc: "Setiap organisasi terisolasi dengan organization_id dan pembatasan hak akses untuk 5 peran pengguna.",
    accent: "bg-[#c4b5fd]",
  },
  {
    title: "Transparansi & Audit Trail",
    desc: "Setiap rekomendasi menampilkan sumber data, asumsi model, tingkat risiko, dan catatan aktivitas lengkap.",
    accent: "bg-[#ff6b9d]",
  },
];

const TICKER_ITEMS = [
  "8 AI AGENTS TERKOORDINASI",
  "SIMULASI WHAT-IF 3 SKENARIO",
  "MAPE PROYEKSI 3,4%",
  "HUMAN-IN-THE-LOOP APPROVAL",
  "5 PERAN RBAC ENTERPRISE",
  "20 TABEL NEON POSTGRESQL",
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
    <div className="nb-root min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="bg-[#fffdf5] border-b-[3px] border-[#09090b] sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-bold text-[#09090b] tracking-tight"
            >
              <Image
                src="/nexus-icon.png"
                alt="Logo NEXUS"
                width={36}
                height={36}
                className="w-9 h-9 object-contain bg-[#f5f4f0] border-2 border-[#09090b] shadow-[3px_3px_0_#09090b]"
                priority
              />
              <span className="text-lg font-bold tracking-tight uppercase">
                NEXUS
              </span>
            </Link>
            <span className="hidden sm:inline-block nb-mono text-[11px] font-bold uppercase px-2.5 py-0.5 border-2 border-[#09090b] bg-[#ffe500] text-[#09090b] shadow-[2px_2px_0_#09090b]">
              Tech League 2026
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-bold uppercase tracking-wide text-[#09090b]">
            <a
              href="#masalah-solusi"
              className="hover:underline decoration-[3px] underline-offset-4 decoration-[#2563eb]"
            >
              Solusi
            </a>
            <a
              href="#arsitektur"
              className="hover:underline decoration-[3px] underline-offset-4 decoration-[#2563eb]"
            >
              Arsitektur
            </a>
            <a
              href="#modul"
              className="hover:underline decoration-[3px] underline-offset-4 decoration-[#2563eb]"
            >
              Modul
            </a>
            <a
              href="#tata-kelola"
              className="hover:underline decoration-[3px] underline-offset-4 decoration-[#2563eb]"
            >
              Tata Kelola
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <span
              className="hidden sm:inline-flex items-center gap-2 nb-mono text-[11px] font-bold px-2.5 py-1 border-2 border-[#09090b] bg-white"
              title={dbStatus.message}
            >
              <span
                className={`w-2.5 h-2.5 border border-[#09090b] nb-blink ${
                  dbStatus.connected ? "bg-[#00e59b]" : "bg-[#ffe500]"
                }`}
              />
              {dbStatus.connected ? "NEON LIVE" : "LOKAL"}
            </span>
            {!authLoading &&
              (isLoggedIn ? (
                <>
                  <span className="hidden lg:inline nb-mono text-xs font-bold text-[#09090b] px-2 py-1 bg-[#f4f0e4] border-2 border-[#09090b]">
                    {user?.fullName}
                  </span>
                  <Link
                    href="/dashboard"
                    className="nb-btn bg-[#2563eb] text-white px-4 py-2 text-xs sm:text-sm"
                  >
                    Buka Workspace
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </>
              ) : (
                <Link
                  href="/login"
                  className="nb-btn bg-[#ffe500] text-[#09090b] px-4 py-2 text-xs sm:text-sm"
                >
                  Masuk
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ))}
          </div>
        </div>
      </header>

      {/* Neo-Brutalist Ticker Strip */}
      <div className="nb-marquee-wrap bg-[#09090b] text-[#ffe500] border-b-[3px] border-[#09090b] py-2 overflow-hidden">
        <div className="nb-marquee-track nb-mono text-xs font-bold uppercase tracking-wider">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-4 px-5">
              <span>{item}</span>
              <span className="text-[#00e59b]">■</span>
            </span>
          ))}
        </div>
      </div>

      <main className="flex-1">
        {/* Hero Section with Interactive Live Preview */}
        <section className="nb-grid-bg border-b-[3px] border-[#09090b]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 nb-box-sm bg-[#00e59b] text-[#09090b] px-3 py-1.5 nb-mono text-xs font-bold uppercase tracking-wider">
                <Layers className="w-4 h-4" />
                <span>Strategic Decision Intelligence</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold text-[#09090b] tracking-tight leading-[1.08]">
                Dari Data Lintas Departemen ke{" "}
                <span className="bg-[#ffe500] px-2 border-2 border-[#09090b] inline-block -rotate-1">
                  Keputusan Strategis
                </span>{" "}
                yang Dapat Diaudit.
              </h1>

              <p className="text-base text-[#09090b]/85 font-medium leading-relaxed bg-white/90 border-2 border-[#09090b] p-4 shadow-[4px_4px_0_#09090b]">
                NEXUS mengoordinasikan 8 AI agent spesialis, model analitik
                prediktif, dan simulasi skenario What-If untuk membantu direktur
                serta manajer mengambil keputusan cepat—dengan kendali penuh
                tetap di tangan manusia.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                {isLoggedIn ? (
                  <>
                    <Link
                      href="/dashboard"
                      className="nb-btn bg-[#2563eb] text-white px-6 py-3 text-sm"
                    >
                      Buka Dashboard
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/agents"
                      className="nb-btn bg-white text-[#09090b] px-6 py-3 text-sm"
                    >
                      Orkestrasi Agent
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="nb-btn bg-[#2563eb] text-white px-6 py-3 text-sm"
                    >
                      Masuk untuk Memulai
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <a
                      href="#modul"
                      className="nb-btn bg-white text-[#09090b] px-6 py-3 text-sm"
                    >
                      Lihat Fitur Platform
                    </a>
                  </>
                )}
              </div>

              <div className="pt-2 grid grid-cols-3 gap-3 text-xs">
                <div className="nb-box-sm bg-[#ffe500] p-3">
                  <div className="text-lg font-bold text-[#09090b] tabular-nums nb-mono">
                    8 AGENT
                  </div>
                  <div className="text-[#09090b] font-semibold mt-0.5">
                    Analisis lintas divisi
                  </div>
                </div>
                <div className="nb-box-sm bg-[#00e59b] p-3">
                  <div className="text-lg font-bold text-[#09090b] tabular-nums nb-mono">
                    3 SKENARIO
                  </div>
                  <div className="text-[#09090b] font-semibold mt-0.5">
                    Komparasi transparan
                  </div>
                </div>
                <div className="nb-box-sm bg-[#c4b5fd] p-3">
                  <div className="text-lg font-bold text-[#09090b] tabular-nums nb-mono">
                    100% AUDIT
                  </div>
                  <div className="text-[#09090b] font-semibold mt-0.5">
                    Persetujuan berjenjang
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Live Interactive Preview Widget */}
            <div className="lg:col-span-6">
              <div className="nb-box-lg bg-white overflow-hidden">
                {/* Brutalist Window Title Bar */}
                <div className="bg-[#09090b] text-white px-4 py-3 flex items-center justify-between gap-2 border-b-[3px] border-[#09090b]">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-[#ff6b9d] border border-white inline-block" />
                    <span className="w-3 h-3 bg-[#ffe500] border border-white inline-block" />
                    <span className="w-3 h-3 bg-[#00e59b] border border-white inline-block" />
                    <span className="nb-mono text-[11px] font-bold uppercase tracking-wider ml-2 text-[#ffe500]">
                      PRATINJAU STUDI KASUS MVP
                    </span>
                  </div>
                  <span className="nb-mono text-[11px] font-bold px-2 py-0.5 bg-[#00e59b] text-[#09090b] border border-white">
                    0 PHK • MUTU TETAP
                  </span>
                </div>

                <div className="p-5 space-y-5 bg-[#fffdf5]">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#09090b]">
                      Optimasi Margin Manufaktur +10% (6 Bulan)
                    </h2>
                    <p className="text-xs font-medium text-[#09090b]/75 mt-1">
                      Klik skenario di bawah untuk membandingkan hasil simulasi
                      secara langsung:
                    </p>
                  </div>

                  {/* Interactive Scenario Selector */}
                  <div className="grid grid-cols-3 gap-2.5">
                    {DEFAULT_SCENARIOS.map((sc) => {
                      const active = sc.id === previewScenarioId;
                      return (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => setPreviewScenarioId(sc.id)}
                          className={`nb-tab px-3 py-2.5 text-left ${
                            active ? "nb-tab-active" : "nb-tab-inactive"
                          }`}
                        >
                          <div className="nb-mono text-xs font-bold uppercase">
                            {sc.code}
                          </div>
                          <div className="text-[11px] font-semibold truncate mt-0.5">
                            {sc.recommended ? "★ Disarankan" : sc.riskLevel}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Dynamic Preview Numbers */}
                  <div className="nb-box-sm bg-white p-4 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm sm:text-base font-bold text-[#09090b]">
                          {previewScenario.name}
                        </div>
                        <p className="text-xs text-[#09090b]/80 font-medium mt-1 leading-relaxed">
                          {previewScenario.summary}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 pt-3 border-t-2 border-[#09090b]">
                      <div className="bg-[#f4f0e4] border-2 border-[#09090b] p-2.5">
                        <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/70">
                          Pendapatan
                        </div>
                        <div className="nb-mono text-sm font-bold text-[#09090b] tabular-nums mt-1">
                          {formatRupiahJuta(previewScenario.revenueJuta)}
                        </div>
                      </div>
                      <div className="bg-[#f4f0e4] border-2 border-[#09090b] p-2.5">
                        <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/70">
                          Biaya
                        </div>
                        <div className="nb-mono text-sm font-bold text-[#09090b] tabular-nums mt-1">
                          {formatRupiahJuta(previewScenario.opexJuta)}
                        </div>
                      </div>
                      <div className="bg-[#00e59b] border-2 border-[#09090b] p-2.5">
                        <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]">
                          Proyeksi Laba
                        </div>
                        <div className="nb-mono text-sm font-bold text-[#09090b] tabular-nums mt-1">
                          {formatRupiahJuta(previewScenario.profitJuta)} (+
                          {previewScenario.marginGainPercent}%)
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t-2 border-[#09090b] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="nb-mono font-bold text-[#09090b]/80">
                        Baseline: Rp 500 Jt → Target: Rp 550 Jt+
                      </span>
                      <Link
                        href={protectedHref("/simulations")}
                        className="nb-mono font-bold text-[#2563eb] hover:bg-[#ffe500] hover:text-[#09090b] px-2 py-1 border-2 border-transparent hover:border-[#09090b] transition-colors"
                      >
                        {isLoggedIn ? "Buka Lab →" : "Masuk untuk Buka Lab →"}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Masalah vs Solusi */}
        <section
          id="masalah-solusi"
          className="nb-dot-bg border-b-[3px] border-[#09090b]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
            <div className="mb-8">
              <span className="nb-mono text-xs font-bold uppercase px-2.5 py-1 bg-[#ff6b9d] text-[#09090b] border-2 border-[#09090b] shadow-[3px_3px_0_#09090b]">
                MASALAH VS SOLUSI
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#09090b] mt-3">
                Mengapa Perusahaan Membutuhkan NEXUS?
              </h2>
              <p className="text-sm sm:text-base text-[#09090b]/80 font-medium mt-1">
                Menjawab keterlambatan analisis lintas departemen dan risiko
                keputusan yang tidak terdokumentasi.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="nb-box-lg bg-white p-6">
                <div className="inline-block nb-mono text-xs font-bold uppercase px-2.5 py-1 bg-[#ff6b9d] text-[#09090b] border-2 border-[#09090b]">
                  Kondisi Saat Ini (Manual)
                </div>
                <h3 className="text-lg font-bold text-[#09090b] mt-3">
                  Data Terpisah & Tindak Lanjut Putus
                </h3>
                <ul className="mt-4 space-y-3 text-sm font-medium text-[#09090b]/85">
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 bg-[#f4f0e4] border-2 border-[#09090b] flex items-center justify-center shrink-0 mt-0.5">
                      <X className="w-3.5 h-3.5 text-[#09090b]" />
                    </span>
                    <span>
                      Data keuangan, penjualan, produksi, dan SDM tersimpan
                      terpisah sehingga penggabungan memakan waktu lama.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 bg-[#f4f0e4] border-2 border-[#09090b] flex items-center justify-center shrink-0 mt-0.5">
                      <X className="w-3.5 h-3.5 text-[#09090b]" />
                    </span>
                    <span>
                      Hubungan sebab-akibat antar-departemen sulit terlihat saat
                      menyusun strategi baru.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 bg-[#f4f0e4] border-2 border-[#09090b] flex items-center justify-center shrink-0 mt-0.5">
                      <X className="w-3.5 h-3.5 text-[#09090b]" />
                    </span>
                    <span>
                      Risiko keputusan tidak dihitung sistematis dan eksekusi
                      sering tidak terpantau dalam satu alur.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="nb-box-lg bg-[#00e59b] p-6">
                <div className="inline-block nb-mono text-xs font-bold uppercase px-2.5 py-1 bg-[#ffe500] text-[#09090b] border-2 border-[#09090b]">
                  Pendekatan NEXUS
                </div>
                <h3 className="text-lg font-bold text-[#09090b] mt-3">
                  Satu Alur Terpadu dari Data hingga Eksekusi
                </h3>
                <ul className="mt-4 space-y-3 text-sm font-semibold text-[#09090b]">
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 bg-white border-2 border-[#09090b] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-4 h-4 text-[#09090b] stroke-[3]" />
                    </span>
                    <span>
                      Validasi CSV & integrasi metrik bisnis lintas departemen
                      dalam satu sumber kebenaran.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 bg-white border-2 border-[#09090b] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-4 h-4 text-[#09090b] stroke-[3]" />
                    </span>
                    <span>
                      Analisis paralel 5 agent spesialis + simulasi skenario
                      dengan asumsi dan metrik error terbuka.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 bg-white border-2 border-[#09090b] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-4 h-4 text-[#09090b] stroke-[3]" />
                    </span>
                    <span>
                      Gerbang persetujuan manusia yang otomatis memicu tugas
                      departemen dan audit log lengkap.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Multi-Agent Architecture Explorer */}
        <section
          id="arsitektur"
          className="bg-[#fffdf5] border-b-[3px] border-[#09090b]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-8">
            <div>
              <span className="nb-mono text-xs font-bold uppercase px-2.5 py-1 bg-[#c4b5fd] text-[#09090b] border-2 border-[#09090b] shadow-[3px_3px_0_#09090b]">
                ORKESTRASI MULTI-AGENT
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#09090b] mt-3">
                Arsitektur Multi-Agent & Alur End-to-End
              </h2>
              <p className="text-sm sm:text-base text-[#09090b]/80 font-medium mt-1">
                Setiap agent memiliki peran, batasan kewenangan, dan tool
                analitik spesifik yang dikoordinasikan oleh Orchestrator.
              </p>
            </div>

            {/* 9-Step End-to-End Flow */}
            <div className="flex flex-wrap gap-2.5">
              {PIPELINE_STEPS.map((step, idx) => (
                <span
                  key={step}
                  className={`nb-mono text-xs font-bold px-3 py-1.5 border-2 border-[#09090b] shadow-[3px_3px_0_#09090b] ${
                    idx === 6 ? "bg-[#ffe500]" : "bg-white"
                  } text-[#09090b]`}
                >
                  {step}
                </span>
              ))}
            </div>

            {/* Interactive 8-Agent Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 grid grid-cols-2 gap-2.5">
                {MULTI_AGENTS.map((agent) => {
                  const selected = agent.id === activeAgentId;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => setActiveAgentId(agent.id)}
                      className={`nb-tab p-3 text-left ${
                        selected ? "nb-tab-active" : "nb-tab-inactive"
                      }`}
                    >
                      <div className="text-xs font-bold truncate">
                        {agent.name}
                      </div>
                      <div className="nb-mono text-[11px] font-bold opacity-75 truncate mt-0.5">
                        {agent.role}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7 nb-box-lg bg-white p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-[3px] border-[#09090b] pb-4">
                  <div>
                    <div className="nb-mono text-xs font-bold uppercase text-[#2563eb]">
                      {activeAgent.role}
                    </div>
                    <h3 className="text-xl font-bold text-[#09090b] mt-0.5">
                      {activeAgent.name}
                    </h3>
                  </div>
                  <span className="nb-mono text-xs font-bold bg-[#c4b5fd] border-2 border-[#09090b] px-3 py-1 shadow-[2px_2px_0_#09090b] text-[#09090b] self-start sm:self-center">
                    {activeAgent.toolUsed}
                  </span>
                </div>

                <p className="text-sm font-medium text-[#09090b]/90 leading-relaxed">
                  {activeAgent.description}
                </p>

                <div className="bg-[#f4f0e4] border-2 border-[#09090b] p-4 space-y-2">
                  <div className="nb-mono text-xs font-bold uppercase text-[#09090b]">
                    Contoh Keluaran pada Studi Kasus MVP:
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[#09090b]/90 leading-relaxed">
                    {activeAgent.sampleOutput}
                  </p>
                  <div className="nb-mono text-[11px] font-bold text-[#09090b]/70 pt-2 border-t border-[#09090b]/30">
                    Sumber: {activeAgent.evidenceSource} • Durasi:{" "}
                    {activeAgent.durationLabel}
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <Link
                    href={protectedHref("/agents")}
                    className="nb-btn bg-[#ffe500] text-[#09090b] px-4 py-2 text-xs"
                  >
                    {isLoggedIn
                      ? "Jalankan Agent di Control Center"
                      : "Masuk untuk Jalankan Agent"}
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
          className="nb-grid-bg border-b-[3px] border-[#09090b]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-8">
            <div>
              <span className="nb-mono text-xs font-bold uppercase px-2.5 py-1 bg-[#ffe500] text-[#09090b] border-2 border-[#09090b] shadow-[3px_3px_0_#09090b]">
                MODUL WORKSPACE
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#09090b] mt-3">
                Modul Utama Platform
              </h2>
              <p className="text-sm sm:text-base text-[#09090b]/80 font-medium mt-1">
                Seluruh modul terhubung dalam workspace bersidebar untuk
                demonstrasi alur kerja end-to-end.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {PLATFORM_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <Link
                    key={mod.title}
                    href={protectedHref(mod.route)}
                    className="nb-card-interactive bg-white p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span
                          className={`w-10 h-10 border-2 border-[#09090b] shadow-[2px_2px_0_#09090b] flex items-center justify-center ${mod.accent}`}
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="nb-mono text-[11px] font-bold px-2 py-0.5 bg-[#f4f0e4] border-2 border-[#09090b]">
                          {mod.tag}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#09090b]">
                        {mod.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-medium text-[#09090b]/80 mt-2 leading-relaxed">
                        {mod.desc}
                      </p>
                    </div>
                    <div className="nb-mono text-xs font-bold uppercase text-[#2563eb] mt-5 pt-3 border-t-2 border-[#09090b] flex items-center justify-between">
                      <span>
                        {isLoggedIn ? "Buka modul" : "Masuk untuk akses"}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Governance & Roles */}
        <section id="tata-kelola" className="bg-[#f4f0e4]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 nb-mono text-xs font-bold uppercase px-2.5 py-1 bg-[#09090b] text-[#ffe500] border-2 border-[#09090b]">
                <Lock className="w-3.5 h-3.5" />
                <span>Keamanan & Tata Kelola</span>
              </div>
              <h2 className="text-2xl font-bold text-[#09090b]">
                Dirancang untuk Kebutuhan Enterprise
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {GOVERNANCE_POINTS.map((pt) => (
                  <div key={pt.title} className="nb-box-sm bg-white p-4">
                    <div
                      className={`w-6 h-2 border border-[#09090b] mb-2.5 ${pt.accent}`}
                    />
                    <h3 className="text-sm font-bold text-[#09090b]">
                      {pt.title}
                    </h3>
                    <p className="text-xs font-medium text-[#09090b]/80 mt-1.5 leading-relaxed">
                      {pt.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="inline-block nb-mono text-xs font-bold uppercase px-2.5 py-1 bg-[#ffe500] text-[#09090b] border-2 border-[#09090b]">
                5 Peran Pengguna (RBAC)
              </div>
              <h2 className="text-2xl font-bold text-[#09090b]">
                Kewenangan Sesuai Struktur Perusahaan
              </h2>
              <div className="nb-box-lg bg-white divide-y-[2.5px] divide-[#09090b]">
                {roleKeys.map((key) => {
                  const info = ROLE_PERMISSIONS[key];
                  return (
                    <div
                      key={key}
                      className="p-4 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4"
                    >
                      <span className="nb-mono text-xs font-bold uppercase bg-[#f4f0e4] border-2 border-[#09090b] px-2.5 py-1 w-fit sm:w-40 shrink-0 text-[#09090b]">
                        {info.role}
                      </span>
                      <span className="text-xs sm:text-sm font-medium text-[#09090b]/85 leading-relaxed">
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
        <section className="nb-dark-band bg-[#09090b] text-white border-t-[3px] border-[#09090b]">
          <div className="nb-stripes-yellow h-3 border-b-[3px] border-[#09090b]" />
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Siap Menguji Alur Keputusan NEXUS?
              </h2>
              <p className="text-sm text-zinc-300 font-medium mt-1.5">
                Masuk ke dashboard interaktif untuk mencoba simulasi skenario,
                impor CSV, dan persetujuan Direktur.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              {isLoggedIn ? (
                <>
                  <Link
                    href="/dashboard"
                    className="nb-btn nb-btn-invert bg-[#ffe500] text-[#09090b] px-5 py-3 text-sm"
                  >
                    Buka Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/approvals"
                    className="nb-btn nb-btn-invert bg-white text-[#09090b] px-5 py-3 text-sm"
                  >
                    Pusat Persetujuan
                  </Link>
                </>
              ) : (
                <Link
                  href="/login"
                  className="nb-btn nb-btn-invert bg-[#ffe500] text-[#09090b] px-6 py-3 text-sm"
                >
                  Masuk Sekarang
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-[3px] border-[#09090b] bg-[#fffdf5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 nb-mono text-xs font-bold text-[#09090b]">
          <span>NEXUS — STRATEGIC DECISION INTELLIGENCE PLATFORM</span>
          <span>NEXT.JS • TYPESCRIPT • TAILWIND CSS • NEON POSTGRESQL</span>
        </div>
      </footer>
    </div>
  );
}
