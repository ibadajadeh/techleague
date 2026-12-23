"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Bot,
  Database,
  LayoutDashboard,
  LineChart,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { useNexus } from "@/context/NexusContext";
import { ROLE_PERMISSIONS, UserRole } from "@/data/nexusData";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/agents", label: "AI Agent", icon: Bot },
  { href: "/simulations", label: "Simulasi", icon: LineChart },
  { href: "/data-risk", label: "Data & Risiko", icon: Database },
  { href: "/approvals", label: "Persetujuan", icon: ShieldCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { role, setRole, dbStatus, approvalStatus } = useNexus();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Halaman utama (/) tampil sebagai homepage review tanpa sidebar aplikasi
  if (pathname === "/") {
    return <>{children}</>;
  }

  const roles = Object.keys(ROLE_PERMISSIONS) as UserRole[];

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
          {NAV_ITEMS.map((item) => {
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

        {/* Bottom Controls: Role, DB Status & Back to Homepage */}
        <div className="p-3 border-t border-zinc-200 space-y-3">
          <div>
            <label
              htmlFor="sidebar-role-select"
              className="block text-[11px] font-medium text-zinc-500 mb-1"
            >
              Peran Aktif
            </label>
            <select
              id="sidebar-role-select"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full text-xs bg-white border border-zinc-300 rounded-md px-2.5 py-1.5 text-zinc-800 focus:outline-none focus:border-zinc-900 cursor-pointer"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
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

          <span className="hidden sm:inline text-xs text-zinc-500 shrink-0">
            {role}
          </span>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
