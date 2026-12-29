"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bot,
  Database,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useNexus } from "@/context/NexusContext";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/agents", label: "AI Agent", icon: Bot },
  { href: "/simulations", label: "Simulasi", icon: LineChart },
  { href: "/data-risk", label: "Data & Risiko", icon: Database },
  { href: "/approvals", label: "Persetujuan", icon: ShieldCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, authLoading, logout, role, dbStatus, approvalStatus } = useNexus();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isPublicPage = pathname === "/" || pathname === "/login";

  useEffect(() => {
    if (!isPublicPage && !authLoading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isPublicPage, authLoading, user, pathname, router]);

  // Halaman utama (/) dan /login tampil tanpa sidebar aplikasi
  if (isPublicPage) {
    return <>{children}</>;
  }

  // Jangan tampilkan isi dashboard sebelum sesi terverifikasi
  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 text-zinc-600 text-sm">
        {authLoading
          ? "Memverifikasi sesi login..."
          : "Mengarahkan ke halaman login..."}
      </div>
    );
  }

  const navItems =
    user.accountType === "admin"
      ? [...NAV_ITEMS, { href: "/admin", label: "Kelola Akun", icon: Users }]
      : NAV_ITEMS;

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex bg-zinc-50 text-zinc-900">
      {/* Backdrop Mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-zinc-900/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Clean Minimal Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-white border-r border-zinc-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="h-14 px-4 border-b border-zinc-200 flex items-center justify-between shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold text-zinc-900 tracking-tight"
          >
            <span className="w-6 h-6 rounded bg-zinc-900 text-white text-xs font-bold flex items-center justify-center">
              N
            </span>
            <span className="text-base">NEXUS</span>
          </Link>
          <button
            type="button"
            aria-label="Tutup sidebar"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 rounded text-zinc-500 hover:bg-zinc-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                  active
                    ? "bg-zinc-100 text-zinc-900 font-medium"
                    : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 ${
                      active ? "text-zinc-900" : "text-zinc-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.href === "/approvals" && approvalStatus === "pending" && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-amber-500"
                    title="Menunggu persetujuan"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Controls: User Account, Role, DB Status & Back */}
        <div className="p-3 border-t border-zinc-200 space-y-3">
          {user && (
            <div className="rounded-md bg-zinc-50 border border-zinc-200 p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-900 truncate">
                    {user.fullName}
                  </div>
                  <div className="text-[11px] text-zinc-500 truncate">
                    {user.email}
                  </div>
                </div>
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                    user.accountType === "admin"
                      ? "bg-zinc-900 text-white"
                      : "bg-zinc-200 text-zinc-700"
                  }`}
                >
                  {user.accountType === "admin" ? "Admin" : "User"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="w-full inline-flex items-center justify-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-900 py-1 rounded border border-zinc-200 bg-white hover:bg-zinc-100 transition-colors"
              >
                <LogOut className="w-3 h-3" />
                <span>Keluar</span>
              </button>
            </div>
          )}

          <div>
            <div className="text-[11px] font-medium text-zinc-500 mb-1">
              Peran Akun
            </div>
            <div className="w-full text-xs font-medium bg-zinc-50 border border-zinc-200 rounded-md px-2.5 py-1.5 text-zinc-800">
              {role}
            </div>
          </div>

          <div
            className="flex items-center justify-between text-xs text-zinc-500 px-0.5"
            title={dbStatus.message}
          >
            <span>Database</span>
            <span className="inline-flex items-center gap-1.5 text-zinc-700 font-medium">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  dbStatus.connected ? "bg-emerald-600" : "bg-zinc-400"
                }`}
              />
              {dbStatus.connected ? "Neon Aktif" : "Mode Demo"}
            </span>
          </div>

          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 pt-2 border-t border-zinc-100"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Halaman Utama</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-14 bg-white border-b border-zinc-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Buka sidebar"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs sm:text-sm text-zinc-600 truncate">
              Manufaktur Nusantara • Target Margin +10% (6 Bulan, Tanpa PHK)
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-zinc-500">
              {user ? `${user.fullName} (${role})` : role}
            </span>
            {!user && (
              <Link
                href="/login"
                className="text-xs font-medium text-zinc-800 border border-zinc-300 px-2.5 py-1 rounded-md hover:bg-zinc-50"
              >
                Masuk
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </main>

        <footer className="border-t border-zinc-200 bg-white mt-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
            <span>NEXUS — Strategic Decision Intelligence Platform</span>
            <span>
              {user.organizationName} • {role} •{" "}
              {dbStatus.connected ? "Neon PostgreSQL" : "Mode Demo"}
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
