"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { LiveStudioClock } from "./MotionPrimitives";

const NAV_LINKS = [
  { href: "#work", label: "WORK" },
  { href: "#manifesto", label: "MANIFESTO" },
  { href: "#team", label: "TEAM" },
  { href: "#contact", label: "CONTACT" },
];

export function StudioHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#F4F2EC] border-b-[3px] border-[#0B0B0B]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Stamp */}
        <div className="flex items-center gap-4 min-w-0">
          <Link
            href="/studio"
            className="inline-flex items-center gap-2 group shrink-0"
            aria-label="KRAKE Studio Home"
          >
            <span className="w-8 h-8 bg-[#0B0B0B] text-[#D4FF00] studio-display text-lg font-black flex items-center justify-center border-2 border-[#0B0B0B] group-hover:bg-[#D4FF00] group-hover:text-[#0B0B0B] transition-colors">
              K
            </span>
            <span className="studio-display text-xl sm:text-2xl font-black tracking-tight text-[#0B0B0B]">
              KRAKE<sup className="text-[11px] font-bold ml-0.5">®</sup>
            </span>
          </Link>

          <div className="hidden xl:flex items-center gap-2.5 pl-4 border-l-2 border-[#0B0B0B]">
            <span
              className="w-2.5 h-2.5 bg-[#FF2E00] studio-blink shrink-0"
              aria-hidden="true"
            />
            <LiveStudioClock />
          </div>
        </div>

        {/* Desktop Nav */}
        <nav
          aria-label="Studio navigation"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="studio-mono text-xs font-bold tracking-wider px-3.5 py-2 border-2 border-transparent hover:border-[#0B0B0B] hover:bg-[#D4FF00] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/"
            className="hidden sm:inline-flex studio-mono text-[11px] font-bold px-2.5 py-1.5 border-2 border-[#0B0B0B] bg-[#F4F2EC] hover:bg-[#0B0B0B] hover:text-[#F4F2EC] transition-colors"
            title="Return to NEXUS Platform"
          >
            ← NEXUS
          </Link>
          <a
            href="#contact"
            className="hidden sm:inline-flex brute-btn bg-[#D4FF00] text-[#0B0B0B] px-4 py-2 text-xs"
          >
            START PROJECT
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="studio-mobile-menu"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden brute-btn bg-[#0B0B0B] text-[#D4FF00] p-2"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Brutalist Mobile Drawer */}
      {menuOpen && (
        <div
          id="studio-mobile-menu"
          className="md:hidden bg-[#0B0B0B] text-[#F4F2EC] border-t-[3px] border-[#0B0B0B] px-4 py-6 space-y-3"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-[#F4F2EC]/20">
            <span className="w-2.5 h-2.5 bg-[#FF2E00] studio-blink" aria-hidden="true" />
            <span className="studio-mono text-xs text-[#D4FF00] font-bold">
              BOOKING Q1 2027 • 2 SLOTS OPEN
            </span>
          </div>
          {NAV_LINKS.map((item, idx) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between py-3 border-b-2 border-[#F4F2EC]/15 studio-display text-3xl font-black hover:text-[#D4FF00]"
            >
              <span>{item.label}</span>
              <span className="studio-mono text-xs text-[#D4FF00]">0{idx + 1}</span>
            </a>
          ))}
          <div className="pt-3 flex flex-wrap gap-3">
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="brute-btn brute-btn-dark bg-[#D4FF00] text-[#0B0B0B] px-5 py-3 text-xs flex-1"
            >
              START PROJECT <ArrowUpRight className="w-4 h-4" />
            </a>
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="brute-btn brute-btn-dark bg-[#0B0B0B] text-[#F4F2EC] px-4 py-3 text-xs"
            >
              ← NEXUS
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
