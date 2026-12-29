"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck, User } from "lucide-react";
import { useNexus } from "@/context/NexusContext";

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
      const nextPath = params.get("next");
      const safeNext =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : "/dashboard";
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
    <div className="min-h-screen bg-zinc-50 flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
          <div className="flex items-center gap-2 font-semibold text-zinc-900">
            <span className="w-6 h-6 rounded bg-zinc-900 text-white text-xs font-bold flex items-center justify-center">
              N
            </span>
            <span className="text-sm">NEXUS</span>
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-lg p-6 space-y-5">
          <div>
            <h1 className="text-xl font-semibold text-zinc-900">
              {tab === "login" ? "Masuk ke Akun NEXUS" : "Daftar Akun User"}
            </h1>
            <p className="text-xs text-zinc-500 mt-1">
              Autentikasi terhubung langsung ke Neon PostgreSQL.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 bg-zinc-100 p-1 rounded-md text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setErrorMsg(null);
              }}
              className={`py-1.5 rounded transition-colors ${
                tab === "login"
                  ? "bg-white text-zinc-900 shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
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
                  ? "bg-white text-zinc-900 shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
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
                  className="block text-xs font-medium text-zinc-700 mb-1"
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
                  className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-zinc-700 mb-1"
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
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-zinc-700 mb-1"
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
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
              />
            </div>

            {tab === "register" && (
              <div>
                <label
                  htmlFor="reg-role"
                  className="block text-xs font-medium text-zinc-700 mb-1"
                >
                  Peran Pengguna
                </label>
                <select
                  id="reg-role"
                  value={roleCode}
                  onChange={(e) => setRoleCode(e.target.value)}
                  className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 bg-white focus:outline-none focus:border-zinc-900"
                >
                  <option value="manager">Manager</option>
                  <option value="dept_head">Department Head</option>
                  <option value="analyst">Business Analyst</option>
                  <option value="auditor">Auditor</option>
                </select>
              </div>
            )}

            {displayedError && (
              <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
                {displayedError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-400 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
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
            <div className="flex-grow border-t border-zinc-200" />
            <span className="shrink mx-3 text-[11px] uppercase tracking-wider text-zinc-400">
              atau
            </span>
            <div className="flex-grow border-t border-zinc-200" />
          </div>

          <a
            href={`/api/auth/google?next=${encodeURIComponent(safeNext)}`}
            className="w-full py-2.5 px-4 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-sm font-medium inline-flex items-center justify-center gap-2.5 transition-colors"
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

          {/* Quick Demo Accounts */}
          <div className="pt-4 border-t border-zinc-200 space-y-2.5">
            <div className="text-xs font-medium text-zinc-500">
              Akun Demo Tersedia (Klik untuk isi otomatis):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => quickFill("admin@nexus.id", "Admin123!")}
                className="text-left p-2.5 rounded-md border border-zinc-200 hover:border-zinc-400 bg-zinc-50 transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Admin (CEO)</span>
                </div>
                <div className="text-[11px] text-zinc-600 mt-0.5 font-mono">
                  admin@nexus.id
                </div>
                <div className="text-[11px] text-zinc-400 font-mono">
                  Admin123!
                </div>
              </button>

              <button
                type="button"
                onClick={() => quickFill("user@nexus.id", "User123!")}
                className="text-left p-2.5 rounded-md border border-zinc-200 hover:border-zinc-400 bg-zinc-50 transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900">
                  <User className="w-3.5 h-3.5 text-blue-700" />
                  <span>User (Manager)</span>
                </div>
                <div className="text-[11px] text-zinc-600 mt-0.5 font-mono">
                  user@nexus.id
                </div>
                <div className="text-[11px] text-zinc-400 font-mono">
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
        <div className="min-h-screen bg-zinc-50 flex items-center justify-center text-sm text-zinc-500">
          Memuat halaman login...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
