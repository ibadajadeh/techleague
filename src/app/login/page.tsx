"use client";

import React, { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck, User } from "lucide-react";
import { useNexus } from "@/context/NexusContext";
import "@/app/neobrutal.css";

const OAUTH_ERROR_MAP: Record<string, string> = {
  google_not_configured:
    "Login Google belum dikonfigurasi. Tambahkan GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di .env.local atau Environment Variables.",
  google_failed:
    "Login Google dibatalkan atau gagal diverifikasi. Silakan coba lagi.",
  google_unverified: "Email Google Anda belum terverifikasi.",
  account_disabled: "Akun ini sedang dinonaktifkan oleh admin.",
  db_unavailable: "Database Neon belum tersedia.",
};

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshAuth, refreshState } = useNexus();

  const urlError = searchParams.get("error");
  const nextPath = searchParams.get("next") || "/dashboard";
  const safeNext =
    nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : "/dashboard";

  const [tab, setTab] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleCode, setRoleCode] = useState("manager");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const displayedError =
    errorMsg ??
    (urlError ? OAUTH_ERROR_MAP[urlError] || "Gagal memproses login Google." : null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const endpoint =
        tab === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        tab === "login"
          ? { email, password }
          : { fullName, email, password, roleCode };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal memproses autentikasi.");
        setSubmitting(false);
        return;
      }

      await refreshAuth();
      await refreshState();
      const params = new URLSearchParams(window.location.search);
      const nextParam = params.get("next");
      const targetNext =
        nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
          ? nextParam
          : "/dashboard";
      router.push(targetNext);
    } catch {
      setErrorMsg("Gagal terhubung ke server.");
      setSubmitting(false);
    }
  };

  const quickFill = (targetEmail: string, targetPass: string) => {
    setTab("login");
    setEmail(targetEmail);
    setPassword(targetPass);
    setErrorMsg(null);
  };

  return (
    <div className="nb-root nb-grid-bg min-h-screen flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        {/* Top bar: Back & Brand */}
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="nb-btn bg-white text-[#09090b] px-3 py-1.5 text-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </Link>
          <div className="flex items-center gap-2.5 font-bold text-[#09090b]">
            <Image
              src="/nexus-icon.png"
              alt="Logo NEXUS"
              width={36}
              height={36}
              className="w-9 h-9 object-contain bg-[#f5f4f0] border-2 border-[#09090b] shadow-[3px_3px_0_#09090b]"
              priority
            />
            <span className="text-base uppercase tracking-tight">NEXUS</span>
          </div>
        </div>

        {/* Brutalist Window Card */}
        <div className="nb-box-lg bg-white overflow-hidden">
          {/* Window Title Bar */}
          <div className="bg-[#09090b] text-white px-5 py-3 flex items-center justify-between border-b-[3px] border-[#09090b]">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-[#ff6b9d] border border-white inline-block" />
              <span className="w-3 h-3 bg-[#ffe500] border border-white inline-block" />
              <span className="w-3 h-3 bg-[#00e59b] border border-white inline-block" />
            </div>
            <span className="nb-mono text-[11px] font-bold uppercase tracking-wider text-[#ffe500]">
              AUTH GATE • NEON DB
            </span>
          </div>

          <div className="p-6 space-y-5 bg-[#fffdf5]">
            <div>
              <span className="nb-badge bg-[#ffe500] text-[#09090b] px-2 py-0.5 text-[10px]">
                {tab === "login" ? "Akses Workspace" : "Registrasi User"}
              </span>
              <h1 className="text-2xl font-bold text-[#09090b] mt-2 tracking-tight">
                {tab === "login" ? "Masuk ke Akun NEXUS" : "Daftar Akun User"}
              </h1>
              <p className="text-xs font-medium text-[#09090b]/75 mt-1">
                Autentikasi terhubung langsung ke Neon PostgreSQL.
              </p>
            </div>

            {/* Tab Switcher */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setTab("login");
                  setErrorMsg(null);
                }}
                className={`nb-tab py-2 text-xs font-bold uppercase ${
                  tab === "login" ? "nb-tab-active" : "nb-tab-inactive"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("register");
                  setErrorMsg(null);
                }}
                className={`nb-tab py-2 text-xs font-bold uppercase ${
                  tab === "register" ? "nb-tab-active" : "nb-tab-inactive"
                }`}
              >
                Daftar Baru
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === "register" && (
                <div>
                  <label
                    htmlFor="reg-name"
                    className="block nb-mono text-[11px] font-bold uppercase text-[#09090b] mb-1.5"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Andi Pratama"
                    className="nb-input w-full px-3 py-2.5 text-sm font-medium"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block nb-mono text-[11px] font-bold uppercase text-[#09090b] mb-1.5"
                >
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@nexus.id"
                  className="nb-input w-full px-3 py-2.5 text-sm font-medium"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block nb-mono text-[11px] font-bold uppercase text-[#09090b] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={tab === "register" ? 6 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="nb-input w-full px-3 py-2.5 text-sm font-medium"
                />
              </div>

              {tab === "register" && (
                <div>
                  <label
                    htmlFor="reg-role"
                    className="block nb-mono text-[11px] font-bold uppercase text-[#09090b] mb-1.5"
                  >
                    Peran Pengguna
                  </label>
                  <select
                    id="reg-role"
                    value={roleCode}
                    onChange={(e) => setRoleCode(e.target.value)}
                    className="nb-input w-full px-3 py-2.5 text-sm font-bold"
                  >
                    <option value="manager">Manager</option>
                    <option value="dept_head">Department Head</option>
                    <option value="analyst">Business Analyst</option>
                    <option value="auditor">Auditor</option>
                  </select>
                </div>
              )}

              {displayedError && (
                <div className="nb-box-sm bg-[#ff6b9d] text-[#09090b] text-xs font-bold px-3.5 py-2.5">
                  {displayedError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="nb-btn w-full py-3 bg-[#2563eb] text-white text-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {submitting
                    ? "Memproses..."
                    : tab === "login"
                    ? "Masuk Sekarang"
                    : "Buat Akun"}
                </span>
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t-[2.5px] border-[#09090b]" />
              <span className="shrink mx-3 nb-mono text-[11px] font-bold uppercase bg-[#f4f0e4] border-2 border-[#09090b] px-2 py-0.5 text-[#09090b]">
                atau
              </span>
              <div className="flex-grow border-t-[2.5px] border-[#09090b]" />
            </div>

            {/* Google OAuth Button */}
            <a
              href={`/api/auth/google?next=${encodeURIComponent(safeNext)}`}
              className="nb-btn w-full py-2.5 px-4 bg-white text-[#09090b] text-xs sm:text-sm"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Masuk dengan Google</span>
            </a>

            {/* Quick Demo Accounts */}
            <div className="pt-4 border-t-[3px] border-[#09090b] space-y-3">
              <div className="nb-mono text-[11px] font-bold uppercase text-[#09090b]">
                Akun Demo (Klik untuk isi otomatis):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => quickFill("admin@nexus.id", "Admin123!")}
                  className="nb-card-interactive text-left p-3 bg-[#00e59b] hover:bg-[#ffe500]"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#09090b]">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Admin (CEO)</span>
                  </div>
                  <div className="nb-mono text-[11px] font-bold text-[#09090b] mt-1">
                    admin@nexus.id
                  </div>
                  <div className="nb-mono text-[11px] font-medium text-[#09090b]/80">
                    Admin123!
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => quickFill("user@nexus.id", "User123!")}
                  className="nb-card-interactive text-left p-3 bg-[#c4b5fd] hover:bg-[#ffe500]"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#09090b]">
                    <User className="w-4 h-4 shrink-0" />
                    <span>User (Manager)</span>
                  </div>
                  <div className="nb-mono text-[11px] font-bold text-[#09090b] mt-1">
                    user@nexus.id
                  </div>
                  <div className="nb-mono text-[11px] font-medium text-[#09090b]/80">
                    User123!
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="nb-root nb-grid-bg min-h-screen flex items-center justify-center p-4">
          <div className="nb-box-lg bg-white px-6 py-4 nb-mono text-sm font-bold text-[#09090b]">
            MEMUAT HALAMAN LOGIN...
          </div>
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
