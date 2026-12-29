"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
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
import "@/app/neobrutal.css";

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
      <div className="nb-root nb-grid-bg min-h-screen flex items-center justify-center p-4">
        <div className="nb-box-lg bg-white px-6 py-4 nb-mono text-sm font-bold text-[#09090b]">
          {authLoading
            ? "MEMVERIFIKASI SESI LOGIN..."
            : "MENGARAHKAN KE HALAMAN LOGIN..."}
        </div>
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
    <div className="nb-root min-h-screen flex">
      {/* Backdrop Mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#09090b]/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Neo-Brutalist Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#fffdf5] border-r-[3px] border-[#09090b] flex flex-col transition-transform duration-150 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-4 border-b-[3px] border-[#09090b] bg-[#fffdf5] flex items-center justify-between shrink-0">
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
            <span className="text-lg font-bold uppercase tracking-tight">
              NEXUS
            </span>
          </Link>
          <button
            type="button"
            aria-label="Tutup sidebar"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 border-2 border-[#09090b] bg-white text-[#09090b] hover:bg-[#ffe500]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3.5 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 text-sm border-[2.5px] transition-all ${
                  active
                    ? "bg-[#ffe500] text-[#09090b] border-[#09090b] shadow-[3px_3px_0_#09090b] font-bold -translate-x-0.5 -translate-y-0.5"
                    : "bg-transparent text-[#09090b] border-transparent hover:border-[#09090b] hover:bg-white font-semibold"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 stroke-[2.5]" />
                  <span>{item.label}</span>
                </span>
                {item.href === "/approvals" && approvalStatus === "pending" && (
                  <span
                    className="w-2.5 h-2.5 bg-[#ff6b9d] border border-[#09090b] nb-blink"
                    title="Menunggu persetujuan"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Controls: User Account, Role, DB Status & Back */}
        <div className="p-3.5 border-t-[3px] border-[#09090b] bg-[#f4f0e4] space-y-3">
          {user && (
            <div className="nb-box-sm bg-white p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#09090b] truncate">
                    {user.fullName}
                  </div>
                  <div className="nb-mono text-[10px] text-[#09090b]/70 truncate">
                    {user.email}
                  </div>
                </div>
                <span
                  className={`nb-mono text-[10px] font-bold uppercase px-1.5 py-0.5 border-2 border-[#09090b] shrink-0 ${
                    user.accountType === "admin"
                      ? "bg-[#09090b] text-[#ffe500]"
                      : "bg-[#c4b5fd] text-[#09090b]"
                  }`}
                >
                  {user.accountType === "admin" ? "Admin" : "User"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="nb-btn w-full bg-[#fffdf5] text-[#09090b] py-1.5 text-xs"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          )}

          <div>
            <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/70 mb-1">
              Peran Akun
            </div>
            <div className="w-full nb-mono text-xs font-bold bg-[#00e59b] border-2 border-[#09090b] shadow-[2px_2px_0_#09090b] px-2.5 py-1.5 text-[#09090b]">
              {role}
            </div>
          </div>

          <div
            className="flex items-center justify-between nb-mono text-[11px] font-bold text-[#09090b] px-0.5"
            title={dbStatus.message}
          >
            <span>DATABASE</span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-white border-2 border-[#09090b]">
              <span
                className={`w-2 h-2 border border-[#09090b] nb-blink ${
                  dbStatus.connected ? "bg-[#00e59b]" : "bg-[#ffe500]"
                }`}
              />
              {dbStatus.connected ? "NEON LIVE" : "DEMO"}
            </span>
          </div>

          <Link
            href="/"
            className="flex items-center gap-1.5 nb-mono text-[11px] font-bold text-[#09090b] hover:text-[#2563eb] pt-2 border-t-2 border-[#09090b]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 nb-grid-bg">
        {/* Top Bar */}
        <header className="h-16 bg-[#fffdf5] border-b-[3px] border-[#09090b] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Buka sidebar"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 border-2 border-[#09090b] bg-[#ffe500] text-[#09090b] shadow-[2px_2px_0_#09090b]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="hidden sm:inline-block nb-badge bg-[#ffe500] text-[#09090b] px-2 py-0.5 text-[10px]">
              REQ-2026-001
            </span>
            <span className="text-xs sm:text-sm font-bold text-[#09090b] truncate">
              Manufaktur Nusantara • Target Margin +10% (6 Bulan, Tanpa PHK)
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline nb-mono text-xs font-bold px-2.5 py-1 bg-white border-2 border-[#09090b] text-[#09090b]">
              {user ? `${user.fullName} (${role})` : role}
            </span>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </main>

        <footer className="border-t-[3px] border-[#09090b] bg-[#fffdf5] mt-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 nb-mono text-xs font-bold text-[#09090b]">
            <span>NEXUS — STRATEGIC DECISION INTELLIGENCE</span>
            <span>
              {user.organizationName} • {role} •{" "}
              {dbStatus.connected ? "NEON POSTGRESQL" : "MODE DEMO"}
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
