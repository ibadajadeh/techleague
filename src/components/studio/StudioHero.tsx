"use client";

import React from "react";
import { ArrowDownRight, ArrowUpRight, Zap } from "lucide-react";
import { MARQUEE_ITEMS } from "@/data/studioData";
import { CaseArtwork } from "./StudioArtwork";
import { MagneticBlock, ScrollParallaxStamp } from "./MotionPrimitives";

export function StudioHero() {
  return (
    <section className="relative studio-grid-bg border-b-[3px] border-[#0B0B0B] overflow-x-clip">
      {/* Top Micro Telemetry Bar */}
      <div className="border-b-2 border-[#0B0B0B] bg-[#0B0B0B] text-[#F4F2EC]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 studio-mono text-[11px] font-bold tracking-wider">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[#D4FF00]">
              <span className="w-2 h-2 bg-[#FF2E00] studio-blink" aria-hidden="true" />
              INDEPENDENT CREATIVE &amp; DIGITAL BRUTE
            </span>
          </div>
          <div className="flex items-center gap-4 text-[#F4F2EC]/80">
            <span>EST. 2020</span>
            <span className="text-[#D4FF00]">JKT • BER • TYO</span>
            <span className="hidden sm:inline">INDEX // 2026–27</span>
          </div>
        </div>
      </div>

      {/* Main Asymmetric Hero Grid */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 8 Cols: Giant Kinetic Poster Headline */}
          <div className="lg:col-span-8 space-y-6 lg:space-y-8 relative z-10">
            <div className="inline-flex items-center gap-2 bg-[#F4F2EC] border-2 border-[#0B0B0B] shadow-[4px_4px_0_#0B0B0B] px-3 py-1.5">
              <Zap className="w-3.5 h-3.5 text-[#FF2E00] fill-[#FF2E00]" aria-hidden="true" />
              <span className="studio-mono text-[11px] font-bold uppercase tracking-widest">
                ANTI-TEMPLATE STUDIO — NO SAFE WORK
              </span>
            </div>

            <h1 className="studio-display font-black uppercase text-[#0B0B0B] text-[clamp(2.8rem,6.8vw,6.8rem)] leading-[0.86] tracking-[-0.045em]">
              <span className="brute-mask-line">
                <span className="brute-mask-inner" style={{ animationDelay: "40ms" }}>
                  WE BREAK
                </span>
              </span>
              <span className="brute-mask-line">
                <span
                  className="brute-mask-inner inline-flex flex-wrap items-center gap-x-4"
                  style={{ animationDelay: "140ms" }}
                >
                  <span className="bg-[#D4FF00] border-[3px] border-[#0B0B0B] shadow-[6px_6px_0_#0B0B0B] px-3 sm:px-5 py-1 inline-block -rotate-1 my-1">
                    BORING
                  </span>
                </span>
              </span>
              <span className="brute-mask-line">
                <span className="brute-mask-inner" style={{ animationDelay: "240ms" }}>
                  BRANDS<span className="text-[#FF2E00]">.</span>
                </span>
              </span>
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end pt-2">
              <p className="md:col-span-7 text-base sm:text-lg font-medium leading-relaxed text-[#0B0B0B] bg-[#F4F2EC] border-l-[4px] border-[#0B0B0B] pl-4 py-1 max-w-[52ch]">
                We build loud visual identities, motion-obsessed web experiences,
                and cultural campaigns engineered to make polite competitors
                deeply uncomfortable.
              </p>

              <div className="md:col-span-5 flex flex-wrap gap-3 md:justify-end">
                <MagneticBlock>
                  <a
                    href="#work"
                    className="brute-btn bg-[#0B0B0B] text-[#D4FF00] px-6 py-4 text-xs sm:text-sm"
                  >
                    SEE WORK
                    <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </MagneticBlock>
                <MagneticBlock>
                  <a
                    href="#contact"
                    className="brute-btn bg-[#D4FF00] text-[#0B0B0B] px-6 py-4 text-xs sm:text-sm"
                  >
                    BOOK SLOT
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </MagneticBlock>
              </div>
            </div>

            {/* Bottom Sharp Discipline Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 border-2 border-[#0B0B0B] bg-[#F4F2EC] shadow-[6px_6px_0_#0B0B0B]">
              {[
                { num: "01", label: "BRAND IDENTITY" },
                { num: "02", label: "KINETIC WEB" },
                { num: "03", label: "3D & MOTION" },
                { num: "04", label: "CAMPAIGNS" },
              ].map((item, i) => (
                <a
                  key={item.num}
                  href="#manifesto"
                  className={`p-3.5 sm:p-4 flex flex-col justify-between gap-2 hover:bg-[#D4FF00] transition-colors ${
                    i < 3 ? "border-b-2 sm:border-b-0 sm:border-r-2 border-[#0B0B0B]" : ""
                  } ${i === 0 ? "border-r-2 border-[#0B0B0B]" : ""} ${
                    i === 2 ? "border-r-2 sm:border-r-2 border-[#0B0B0B]" : ""
                  }`}
                >
                  <span className="studio-mono text-[11px] font-bold text-[#FF2E00]">
                    /{item.num}
                  </span>
                  <span className="studio-display text-xs sm:text-sm font-black tracking-tight">
                    {item.label}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Right 4 Cols: Overlapping Brutalist Art Frame + Rotating Stamp */}
          <div className="lg:col-span-4 relative">
            <div className="relative brute-card bg-[#F4F2EC] p-2.5 sm:p-3">
              <div className="flex items-center justify-between border-b-2 border-[#0B0B0B] pb-2 mb-2.5 studio-mono text-[11px] font-bold">
                <span>FIG. 00 // SCULPTURE</span>
                <span className="bg-[#FF2E00] text-[#0B0B0B] px-1.5 py-0.5">
                  LIVE 26
                </span>
              </div>
              <div className="aspect-[6/6.8] w-full overflow-hidden border-2 border-[#0B0B0B]">
                <CaseArtwork
                  id="hero-sculpture"
                  alt="Abstract brutalist sculpture poster with chrome monolith, acid lime acrylic slab, and signal red block"
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between studio-mono text-[10px] font-bold uppercase tracking-wider">
                <span>RAW FORM / HARD SHADOW</span>
                <span>0PX RADIUS</span>
              </div>
            </div>

            {/* Scroll-linked rotating brutalist stamp */}
            <ScrollParallaxStamp className="absolute -bottom-8 -left-6 sm:-left-10 z-20 hidden sm:block" />
          </div>
        </div>
      </div>

      {/* Hazard Dual-Direction Marquee Tape */}
      <div
        className="relative bg-[#D4FF00] border-t-[3px] border-b-[3px] border-[#0B0B0B] overflow-hidden marquee-wrap py-3"
        aria-hidden="true"
      >
        <div className="marquee-track marquee-left">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
            (text, idx) => (
              <span
                key={`${text}-${idx}`}
                className="studio-display font-black text-2xl sm:text-3xl tracking-tight text-[#0B0B0B] whitespace-nowrap inline-flex items-center"
              >
                <span className="px-6">{text}</span>
                <span className="text-[#FF2E00] text-xl">✦</span>
              </span>
            )
          )}
        </div>
      </div>
    </section>
  );
}
