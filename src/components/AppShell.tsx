"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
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
  const {
    user,
    authLoading,
    logout,
    role,
    dbStatus,
    approvalStatus,
    apiError,
    clearApiError,
  } = useNexus();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isPublicPage =
    pathname === "/" || pathname === "/login" || pathname.startsWith("/studio");

  useEffect(() => {
    if (!isPublicPage && !authLoading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isPublicPage, authLoading, user, pathname, router]);

  if (isPublicPage) {
    return <>{children}</>;
  }

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
        <div className="bi-card px-5 py-3.5 text-sm font-medium text-[#0F172A]">
          {authLoading
            ? "Memverifikasi sesi login..."
            : "Mengarahkan ke halaman login..."}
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
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#0F172A]/25 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Minimal Enterprise Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-white border-r border-[#E2E8F0] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Identity */}
        <div className="h-14 px-4 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#0F172A] tracking-tight"
          >
            <Image
              src="/nexus-icon.png"
              alt="Logo NEXUS"
              width={28}
              height={28}
              className="w-7 h-7 rounded-md object-contain border border-[#E2E8F0] bg-[#F8FAFC]"
              priority
            />
            <div>
              <span className="text-sm font-semibold tracking-tight block leading-none">
                NEXUS
              </span>
              <span className="text-[11px] text-[#64748B] block mt-0.5 leading-none">
                Decision BI
              </span>
            </div>
          </Link>
          <button
            type="button"
            aria-label="Tutup sidebar"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <div className="px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
            Workspace
          </div>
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
                    ? "bg-[#2563EB]/[0.08] text-[#2563EB] font-medium"
                    : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-[#2563EB]" : "text-[#64748B]"
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.href === "/approvals" && approvalStatus === "pending" && (
                  <span
                    className="w-2 h-2 rounded-full bg-[#F59E0B]"
                    title="Menunggu persetujuan"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Account & System Controls */}
        <div className="p-3 border-t border-[#E2E8F0] space-y-3">
          <div className="rounded-md bg-[#F8FAFC] border border-[#E2E8F0] p-2.5 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#0F172A] truncate">
                  {user.fullName}
                </div>
                <div className="text-[11px] text-[#64748B] truncate">
                  {user.email}
                </div>
              </div>
              <span
                className={`text-[10px] font-medium px-1.5 py-0.5 rounded shrink-0 ${
                  user.accountType === "admin"
                    ? "bg-[#2563EB]/10 text-[#2563EB]"
                    : "bg-[#E2E8F0]/70 text-[#0F172A]"
                }`}
              >
                {user.accountType === "admin" ? "Admin" : "User"}
              </span>
            </div>

            <div className="text-[11px] text-[#64748B] flex items-center justify-between pt-1 border-t border-[#E2E8F0]">
              <span>Peran</span>
              <span className="font-medium text-[#0F172A]">{role}</span>
            </div>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A] py-1.5 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>

          <div
            className="flex items-center justify-between text-xs text-[#64748B] px-1"
            title={dbStatus.message}
          >
            <span>Database</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  dbStatus.connected ? "bg-[#10B981]" : "bg-[#94A3B8]"
                }`}
              />
              {dbStatus.connected ? "Neon Aktif" : "Mode Demo"}
            </span>
          </div>

          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#0F172A] pt-2 border-t border-[#E2E8F0] px-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Halaman Utama</span>
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-14 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Buka sidebar"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-md border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 min-w-0 text-xs sm:text-sm">
              <span className="font-medium text-[#0F172A] truncate">
                {user.organizationName}
              </span>
              <span className="text-[#CBD5E1] hidden sm:inline">/</span>
              <span className="text-[#64748B] hidden sm:inline truncate">
                Periode Pelaporan: Jul–Des 2026
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {approvalStatus === "pending" && (
              <Link
                href="/approvals"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309] bg-[#F59E0B]/10 border border-[#F59E0B]/30 px-2.5 py-1 rounded-md hover:bg-[#F59E0B]/15 transition-colors"
              >
                <Bell className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>1 Keputusan Menunggu</span>
              </Link>
            )}
            <div className="flex items-center gap-2 pl-2 sm:border-l sm:border-[#E2E8F0]">
              <div className="w-7 h-7 rounded-md bg-[#2563EB]/10 text-[#2563EB] text-xs font-semibold flex items-center justify-center">
                {user.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:block text-right leading-tight">
                <div className="text-xs font-medium text-[#0F172A]">
                  {user.fullName}
                </div>
                <div className="text-[11px] text-[#64748B]">{role}</div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {apiError && (
            <div
              role="alert"
              className="mb-6 flex items-center justify-between gap-3 rounded-md border border-[#EF4444]/30 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#B91C1C]"
            >
              <span>{apiError}</span>
              <button
                type="button"
                onClick={clearApiError}
                className="font-medium underline shrink-0"
              >
                Tutup
              </button>
            </div>
          )}
          {children}
        </main>

        <footer className="border-t border-[#E2E8F0] bg-white mt-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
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
