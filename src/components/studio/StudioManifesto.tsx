"use client";

import React, { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { CAPABILITIES, STUDIO_STATS } from "@/data/studioData";
import { BrutalReveal, KineticCounter } from "./MotionPrimitives";

export function StudioManifesto() {
  const [openCap, setOpenCap] = useState<string>("01");

  return (
    <section
      id="manifesto"
      className="studio-grid-dark text-[#F4F2EC] border-b-[3px] border-[#0B0B0B]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-16">
        {/* Manifesto Copy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-3 space-y-3">
            <span className="inline-block studio-mono text-xs font-bold bg-[#D4FF00] text-[#0B0B0B] px-2.5 py-1 border-2 border-[#D4FF00]">
              01 // MANIFESTO
            </span>
            <p className="studio-mono text-xs text-[#F4F2EC]/70 leading-relaxed">
              Polite design disappears in 0.4 seconds. We engineer work with
              friction, attitude, and unmistakable silhouette.
            </p>
          </div>

          <BrutalReveal className="lg:col-span-9">
            <h2 className="studio-display font-black uppercase text-[clamp(2.2rem,5.4vw,4.7rem)] leading-[0.94] tracking-[-0.035em]">
              EVERY BRAND LOOKS LIKE THE SAME{" "}
              <span className="bg-[#FF2E00] text-[#0B0B0B] px-2 inline-block">
                BEIGE
              </span>{" "}
              TEMPLATE. WE EXIST TO{" "}
              <span className="text-[#D4FF00] underline decoration-[5px] underline-offset-8">
                SHATTER
              </span>{" "}
              THAT DEFAULT.
            </h2>
          </BrutalReveal>
        </div>

        {/* Animated Kinetic Stat Ledger */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-2 border-[#F4F2EC]">
          {STUDIO_STATS.map((stat, idx) => (
            <BrutalReveal
              key={stat.label}
              delayMs={idx * 70}
              className={`p-6 sm:p-8 flex flex-col justify-between gap-6 ${
                idx < 3 ? "lg:border-r-2 border-[#F4F2EC]" : ""
              } ${idx % 2 === 0 ? "border-r-2 border-[#F4F2EC]" : ""} ${
                idx < 2 ? "border-b-2 lg:border-b-0 border-[#F4F2EC]" : ""
              } hover:bg-[#D4FF00] hover:text-[#0B0B0B] transition-colors group`}
            >
              <span className="studio-mono text-[11px] font-bold tracking-widest text-[#D4FF00] group-hover:text-[#0B0B0B]">
                {stat.note}
              </span>
              <div className="studio-display font-black text-5xl sm:text-6xl lg:text-7xl leading-none">
                <KineticCounter
                  value={stat.value}
                  suffix={stat.suffix}
                  decimal={stat.decimal}
                />
              </div>
              <span className="studio-mono text-xs font-bold tracking-wider uppercase">
                {stat.label}
              </span>
            </BrutalReveal>
          ))}
        </div>

        {/* Interactive Brutalist Capabilities Accordion */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#F4F2EC]/30 pb-4">
            <h3 className="studio-display font-black text-2xl sm:text-4xl uppercase">
              CAPABILITIES <span className="text-[#D4FF00]">/ 04</span>
            </h3>
            <span className="studio-mono text-xs text-[#F4F2EC]/70">
              CLICK A ROW TO INSPECT DELIVERABLES
            </span>
          </div>

          <div className="divide-y-2 divide-[#F4F2EC] border-y-2 border-[#F4F2EC]">
            {CAPABILITIES.map((cap) => {
              const isOpen = openCap === cap.num;
              const badgeClass =
                cap.accent === "lime"
                  ? "bg-[#D4FF00] text-[#0B0B0B]"
                  : cap.accent === "red"
                    ? "bg-[#FF2E00] text-[#0B0B0B]"
                    : "bg-[#F4F2EC] text-[#0B0B0B]";

              return (
                <div key={cap.num} className="transition-colors">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenCap(isOpen ? "" : cap.num)}
                    className={`w-full text-left py-6 px-3 sm:px-5 flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                      isOpen
                        ? "bg-[#F4F2EC] text-[#0B0B0B]"
                        : "hover:bg-[#191919] text-[#F4F2EC]"
                    }`}
                  >
                    <div className="flex items-center gap-4 sm:gap-8 min-w-0">
                      <span
                        className={`studio-mono text-xs font-bold px-2 py-1 border-2 border-[#0B0B0B] shrink-0 ${badgeClass}`}
                      >
                        {cap.num}
                      </span>
                      <div className="min-w-0">
                        <div className="studio-display font-black text-xl sm:text-3xl tracking-tight">
                          {cap.title}
                        </div>
                        <div
                          className={`text-xs sm:text-sm mt-0.5 ${
                            isOpen ? "text-[#2A2A2A]" : "text-[#F4F2EC]/70"
                          }`}
                        >
                          {cap.tagline}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`w-10 h-10 border-2 flex items-center justify-center shrink-0 ${
                        isOpen
                          ? "border-[#0B0B0B] bg-[#D4FF00] text-[#0B0B0B]"
                          : "border-[#F4F2EC] text-[#D4FF00]"
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Plus className="w-5 h-5" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="bg-[#F4F2EC] text-[#0B0B0B] px-4 sm:px-6 pb-7 pt-2 grid grid-cols-1 lg:grid-cols-12 gap-6 border-t-2 border-[#0B0B0B]">
                      <p className="lg:col-span-7 text-sm sm:text-base leading-relaxed font-medium">
                        {cap.description}
                      </p>
                      <div className="lg:col-span-5 flex flex-wrap gap-2 items-start lg:justify-end">
                        {cap.outputs.map((out) => (
                          <span
                            key={out}
                            className="studio-mono text-[11px] font-bold uppercase px-2.5 py-1.5 border-2 border-[#0B0B0B] bg-[#D4FF00]"
                          >
                            {out}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reverse Marquee Divider */}
      <div
        className="bg-[#FF2E00] border-t-[3px] border-[#0B0B0B] overflow-hidden marquee-wrap py-2.5"
        aria-hidden="true"
      >
        <div className="marquee-track marquee-right">
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className="studio-mono font-bold text-sm tracking-[0.18em] text-[#0B0B0B] whitespace-nowrap px-6"
            >
              SELECTED CASE STUDIES // 2024–2026 ★
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
