"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";

export function StudioFooter() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#0B0B0B] text-[#F4F2EC]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8 space-y-12">
        {/* Top Meta Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b-2 border-[#F4F2EC]/20">
          <div className="space-y-2">
            <div className="studio-mono text-[11px] font-bold text-[#D4FF00]">
              NAVIGATION
            </div>
            <ul className="space-y-1.5 text-sm font-medium">
              <li>
                <a href="#work" className="hover:text-[#D4FF00]">
                  Selected Work
                </a>
              </li>
              <li>
                <a href="#manifesto" className="hover:text-[#D4FF00]">
                  Manifesto &amp; Capabilities
                </a>
              </li>
              <li>
                <a href="#team" className="hover:text-[#D4FF00]">
                  The Misfits
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-[#D4FF00]">
                  Start a Project
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="studio-mono text-[11px] font-bold text-[#D4FF00]">
              STUDIOS
            </div>
            <ul className="space-y-1.5 studio-mono text-xs text-[#F4F2EC]/80">
              <li>JAKARTA — KEMANG RAYA 44</li>
              <li>BERLIN — TORSTRASSE 118</li>
              <li>TOKYO — DAIKANYAMA 2-9</li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="studio-mono text-[11px] font-bold text-[#D4FF00]">
              CHANNELS
            </div>
            <ul className="space-y-1.5 studio-mono text-xs text-[#F4F2EC]/80">
              <li>INSTAGRAM / @KRAKE.WORK</li>
              <li>X / @KRAKESTUDIO</li>
              <li>ARE.NA / KRAKE-ARCHIVE</li>
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-4 sm:items-end">
            <button
              type="button"
              onClick={scrollToTop}
              className="brute-btn brute-btn-dark bg-[#D4FF00] text-[#0B0B0B] px-4 py-2.5 text-xs self-start sm:self-end"
            >
              BACK TO TOP
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </button>
            <Link
              href="/"
              className="studio-mono text-xs font-bold text-[#F4F2EC]/80 hover:text-[#D4FF00] underline underline-offset-4"
            >
              ← Return to NEXUS Platform
            </Link>
          </div>
        </div>

        {/* Giant Edge-to-Edge Wordmark */}
        <div
          className="studio-display font-black uppercase text-[clamp(4.2rem,20vw,18rem)] leading-[0.8] tracking-[-0.055em] text-[#F4F2EC] select-none overflow-hidden"
          aria-hidden="true"
        >
          KRAKE<span className="text-[#D4FF00]">®</span>
        </div>

        {/* Legal Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t-2 border-[#F4F2EC]/20 studio-mono text-[11px] text-[#F4F2EC]/70">
          <span>© 2026 KRAKE® INDEPENDENT CREATIVE STUDIO</span>
          <span>RAW GRIDS • ZERO TEMPLATES • ALL RIGHTS RESERVED</span>
        </div>
      </div>
    </footer>
  );
}
