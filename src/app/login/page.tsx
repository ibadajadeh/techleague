"use client";

import React, { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck, User } from "lucide-react";
import { useNexus } from "@/context/NexusContext";

const OAUTH_ERROR_MAP: Record<string, string> = {
  google_not_configured:
    "Login Google belum dikonfigurasi. Tambahkan GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di .env.local.",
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
    (urlError
      ? OAUTH_ERROR_MAP[urlError] || "Gagal memproses login Google."
      : null);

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
      router.push(safeNext);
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
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
          <div className="flex items-center gap-2 text-[#0F172A]">
            <Image
              src="/nexus-icon.png"
              alt="Logo NEXUS"
              width={24}
              height={24}
              className="w-6 h-6 rounded object-contain border border-[#E2E8F0] bg-white"
            />
            <span className="text-sm font-semibold tracking-tight">NEXUS</span>
          </div>
        </div>

        <div className="bi-card p-6 sm:p-7 space-y-5">
          <div>
            <h1 className="text-xl font-semibold text-[#0F172A]">
              {tab === "login" ? "Masuk ke Workspace" : "Daftar Akun User"}
            </h1>
            <p className="text-xs text-[#64748B] mt-1">
              Autentikasi terhubung ke Neon PostgreSQL.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 bg-[#F1F5F9] p-1 rounded-md text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setErrorMsg(null);
              }}
              className={`py-1.5 rounded transition-colors ${
                tab === "login"
                  ? "bg-white text-[#0F172A] shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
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
              className={`py-1.5 rounded transition-colors ${
                tab === "register"
                  ? "bg-white text-[#0F172A] shadow-xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              Daftar Baru
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {tab === "register" && (
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-xs font-medium text-[#0F172A] mb-1"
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
                  className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-[#0F172A] mb-1"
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
                className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-[#0F172A] mb-1"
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
                className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            {tab === "register" && (
              <div>
                <label
                  htmlFor="reg-role"
                  className="block text-xs font-medium text-[#0F172A] mb-1"
                >
                  Peran Pengguna
                </label>
                <select
                  id="reg-role"
                  value={roleCode}
                  onChange={(e) => setRoleCode(e.target.value)}
                  className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                >
                  <option value="manager">Manager</option>
                  <option value="dept_head">Department Head</option>
                  <option value="analyst">Business Analyst</option>
                  <option value="auditor">Auditor</option>
                </select>
              </div>
            )}

            {displayedError && (
              <div className="text-xs text-[#B91C1C] bg-[#EF4444]/10 border border-[#EF4444]/30 rounded-md px-3 py-2">
                {displayedError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#94A3B8] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>
                {submitting
                  ? "Memproses..."
                  : tab === "login"
                  ? "Masuk"
                  : "Buat Akun"}
              </span>
            </button>
          </form>

          <div className="relative flex items-center py-0.5">
            <div className="flex-grow border-t border-[#E2E8F0]" />
            <span className="shrink mx-3 text-[11px] uppercase tracking-wider text-[#64748B]">
              atau
            </span>
            <div className="flex-grow border-t border-[#E2E8F0]" />
          </div>

          <a
            href={`/api/auth/google?next=${encodeURIComponent(safeNext)}`}
            className="w-full py-2.5 px-4 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-sm font-medium inline-flex items-center justify-center gap-2.5 transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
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

          <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5">
            <div className="text-xs font-medium text-[#64748B]">
              Akun Demo (Klik untuk isi otomatis):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => quickFill("admin@nexus.id", "Admin123!")}
                className="text-left p-2.5 rounded-md border border-[#E2E8F0] hover:border-[#2563EB]/50 bg-[#F8FAFC] transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Admin (CEO)</span>
                </div>
                <div className="text-[11px] font-mono text-[#64748B] mt-0.5">
                  admin@nexus.id
                </div>
                <div className="text-[11px] font-mono text-[#94A3B8]">
                  Admin123!
                </div>
              </button>

              <button
                type="button"
                onClick={() => quickFill("user@nexus.id", "User123!")}
                className="text-left p-2.5 rounded-md border border-[#E2E8F0] hover:border-[#2563EB]/50 bg-[#F8FAFC] transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                  <User className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>User (Manager)</span>
                </div>
                <div className="text-[11px] font-mono text-[#64748B] mt-0.5">
                  user@nexus.id
                </div>
                <div className="text-[11px] font-mono text-[#94A3B8]">
                  User123!
                </div>
              </button>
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
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-sm text-[#64748B]">
          Memuat halaman login...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
