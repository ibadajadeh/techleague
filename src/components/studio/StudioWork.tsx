"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  X,
} from "lucide-react";
import {
  CASE_STUDIES,
  CaseCategory,
  CaseStudy,
} from "@/data/studioData";
import { CaseArtwork } from "./StudioArtwork";
import { BrutalReveal, usePrefersReducedMotion } from "./MotionPrimitives";

const CATEGORIES: CaseCategory[] = [
  "ALL",
  "IDENTITY",
  "DIGITAL",
  "CAMPAIGN",
  "MOTION",
];

function getAccentBadge(accent: CaseStudy["accent"]) {
  if (accent === "lime") return "bg-[#D4FF00] text-[#0B0B0B]";
  if (accent === "red") return "bg-[#FF2E00] text-[#0B0B0B]";
  if (accent === "ink") return "bg-[#0B0B0B] text-[#D4FF00]";
  return "bg-[#F4F2EC] text-[#0B0B0B]";
}

export function StudioWork() {
  const [activeCategory, setActiveCategory] = useState<CaseCategory>("ALL");
  const [selectedCase, setSelectedCase] = useState<CaseStudy | null>(null);
  const [hoveredRow, setHoveredRow] = useState<CaseStudy | null>(null);

  const reduced = usePrefersReducedMotion();
  const previewRef = useRef<HTMLDivElement>(null);
  const mouseTarget = useRef({ x: 0, y: 0 });
  const mouseCurrent = useRef({ x: 0, y: 0 });
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const filtered = useMemo(
    () =>
      activeCategory === "ALL"
        ? CASE_STUDIES
        : CASE_STUDIES.filter((c) => c.category === activeCategory),
    [activeCategory]
  );

  const featured = filtered.filter((c) => c.featured);

  // Smooth cursor-tracking floating preview card on archive ledger rows
  useEffect(() => {
    if (reduced || !hoveredRow) return;
    let rafId = 0;

    const tick = () => {
      const dx = mouseTarget.current.x - mouseCurrent.current.x;
      const dy = mouseTarget.current.y - mouseCurrent.current.y;
      mouseCurrent.current.x += dx * 0.16;
      mouseCurrent.current.y += dy * 0.16;
      const tilt = Math.max(-6, Math.min(6, dx * 0.08));

      if (previewRef.current) {
        previewRef.current.style.transform = `translate3d(${mouseCurrent.current.x + 24}px, ${mouseCurrent.current.y - 110}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [hoveredRow, reduced]);

  // Modal keyboard escape + focus restore
  useEffect(() => {
    if (!selectedCase) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedCase(null);
      } else if (e.key === "ArrowRight") {
        const idx = CASE_STUDIES.findIndex((c) => c.id === selectedCase.id);
        setSelectedCase(CASE_STUDIES[(idx + 1) % CASE_STUDIES.length]);
      } else if (e.key === "ArrowLeft") {
        const idx = CASE_STUDIES.findIndex((c) => c.id === selectedCase.id);
        setSelectedCase(
          CASE_STUDIES[(idx - 1 + CASE_STUDIES.length) % CASE_STUDIES.length]
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [selectedCase]);

  const openCase = (item: CaseStudy, trigger: HTMLElement | null) => {
    lastTriggerRef.current = trigger;
    setSelectedCase(item);
    setHoveredRow(null);
  };

  const navigateCase = (dir: -1 | 1) => {
    if (!selectedCase) return;
    const idx = CASE_STUDIES.findIndex((c) => c.id === selectedCase.id);
    const next =
      CASE_STUDIES[(idx + dir + CASE_STUDIES.length) % CASE_STUDIES.length];
    setSelectedCase(next);
  };

  return (
    <section
      id="work"
      className="relative bg-[#F4F2EC] border-b-[3px] border-[#0B0B0B]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
        {/* Section Header + Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b-[3px] border-[#0B0B0B] pb-6">
          <div className="space-y-3">
            <span className="inline-block studio-mono text-xs font-bold bg-[#0B0B0B] text-[#D4FF00] px-2.5 py-1">
              02 // CASE STUDIES
            </span>
            <h2 className="studio-display font-black uppercase text-[clamp(2.5rem,6vw,5.2rem)] leading-[0.88]">
              PROOF OF{" "}
              <span className="bg-[#D4FF00] px-2 border-[3px] border-[#0B0B0B] inline-block shadow-[5px_5px_0_#0B0B0B]">
                NOISE
              </span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter case studies by discipline"
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((cat) => {
              const count =
                cat === "ALL"
                  ? CASE_STUDIES.length
                  : CASE_STUDIES.filter((c) => c.category === cat).length;
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`studio-mono text-xs font-bold px-3.5 py-2 border-2 border-[#0B0B0B] cursor-pointer transition-colors ${
                    active
                      ? "bg-[#0B0B0B] text-[#D4FF00] shadow-[3px_3px_0_#FF2E00]"
                      : "bg-[#F4F2EC] text-[#0B0B0B] hover:bg-[#D4FF00]"
                  }`}
                >
                  {cat} <span className="opacity-70">[{count}]</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Featured Case Study Grid */}
        {featured.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            {featured.map((item, idx) => {
              // Intentional brutalist asymmetric span rhythm (7/5 then 5/7)
              const colSpan =
                featured.length === 1
                  ? "lg:col-span-12"
                  : idx === 0
                    ? "lg:col-span-7"
                    : idx === 1
                      ? "lg:col-span-5"
                      : idx === 2
                        ? "lg:col-span-5"
                        : "lg:col-span-7";

              return (
                <BrutalReveal
                  key={item.id}
                  delayMs={idx * 80}
                  variant="wipe"
                  className={colSpan}
                >
                  <button
                    type="button"
                    onClick={(e) => openCase(item, e.currentTarget)}
                    className="group brute-card bg-[#F4F2EC] w-full text-left flex flex-col h-full cursor-pointer overflow-hidden"
                  >
                    {/* Top Card Bar */}
                    <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b-2 border-[#0B0B0B] bg-[#F4F2EC] studio-mono text-[11px] font-bold">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[#FF2E00]">#{item.index}</span>
                        <span>{item.client}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 border border-[#0B0B0B] uppercase ${getAccentBadge(
                          item.accent
                        )}`}
                      >
                        {item.liveTag}
                      </span>
                    </div>

                    {/* Visual Frame */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-[#0B0B0B] bg-[#0B0B0B]">
                      <CaseArtwork
                        id={item.id}
                        alt={item.imageAlt}
                        className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                      <span className="absolute bottom-3 right-3 bg-[#D4FF00] text-[#0B0B0B] border-2 border-[#0B0B0B] shadow-[3px_3px_0_#0B0B0B] studio-mono text-[11px] font-bold px-2.5 py-1 inline-flex items-center gap-1 opacity-100 lg:opacity-0 lg:translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all">
                        OPEN CASE <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>

                    {/* Meta Body */}
                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="studio-display font-black text-2xl sm:text-3xl tracking-tight group-hover:text-[#FF2E00] transition-colors">
                            {item.title}
                          </h3>
                          <span className="studio-mono text-xs font-bold shrink-0">
                            {item.year}
                          </span>
                        </div>
                        <p className="text-sm text-[#2A2A2A] mt-2 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-3 border-t-2 border-[#0B0B0B]">
                        {item.metrics.map((m) => (
                          <div key={m.label}>
                            <div className="studio-display font-black text-lg sm:text-xl leading-none">
                              {m.value}
                            </div>
                            <div className="studio-mono text-[10px] font-bold text-[#2A2A2A] mt-1">
                              {m.label}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </button>
                </BrutalReveal>
              );
            })}
          </div>
        )}

        {/* Interactive Archive Ledger Table with Cursor-Following Preview */}
        <div className="pt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="studio-mono text-xs font-bold uppercase tracking-widest">
              FULL ARCHIVE LEDGER ({filtered.length} PROJECTS)
            </h3>
            <span className="studio-mono text-[11px] text-[#2A2A2A] hidden lg:inline">
              HOVER ROW TO PREVIEW • CLICK FOR CASE BREAKDOWN
            </span>
          </div>

          <div
            className="border-[3px] border-[#0B0B0B] bg-[#F4F2EC] shadow-[8px_8px_0_#0B0B0B] divide-y-2 divide-[#0B0B0B]"
            onMouseLeave={() => setHoveredRow(null)}
            onMouseMove={(e) => {
              mouseTarget.current = { x: e.clientX, y: e.clientY };
            }}
          >
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={(e) => {
                  mouseTarget.current = { x: e.clientX, y: e.clientY };
                  mouseCurrent.current = { x: e.clientX, y: e.clientY };
                  setHoveredRow(item);
                }}
                onClick={(e) => openCase(item, e.currentTarget)}
                className="w-full text-left px-4 sm:px-6 py-4 sm:py-5 grid grid-cols-12 items-center gap-3 hover:bg-[#0B0B0B] hover:text-[#D4FF00] transition-colors cursor-pointer group"
              >
                <span className="col-span-2 sm:col-span-1 studio-mono text-xs font-bold text-[#FF2E00] group-hover:text-[#D4FF00]">
                  {item.index}
                </span>
                <span className="col-span-7 sm:col-span-4 studio-display font-black text-lg sm:text-xl truncate">
                  {item.title}
                </span>
                <span className="hidden sm:block sm:col-span-3 text-xs sm:text-sm font-medium truncate">
                  {item.client}
                </span>
                <span className="hidden md:block md:col-span-2 studio-mono text-[11px] font-bold">
                  <span className="px-2 py-0.5 border border-current uppercase">
                    {item.category}
                  </span>
                </span>
                <span className="col-span-3 sm:col-span-2 flex items-center justify-end gap-2 studio-mono text-xs font-bold">
                  <span>{item.year}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Cursor-Tracking Preview (Desktop Only, respects reduced motion) */}
      {hoveredRow && !reduced && (
        <div
          ref={previewRef}
          aria-hidden="true"
          className="hidden lg:block fixed top-0 left-0 z-40 w-[300px] pointer-events-none border-[3px] border-[#0B0B0B] bg-[#0B0B0B] shadow-[8px_8px_0_#D4FF00]"
          style={{ willChange: "transform" }}
        >
          <div className="aspect-[16/10] w-full overflow-hidden">
            <CaseArtwork id={hoveredRow.id} alt="" />
          </div>
          <div className="px-3 py-2 flex items-center justify-between studio-mono text-[10px] font-bold text-[#D4FF00]">
            <span>{hoveredRow.title}</span>
            <span>{hoveredRow.category}</span>
          </div>
        </div>
      )}

      {/* Case Study Quick-View Modal */}
      {selectedCase && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-modal-title"
          className="fixed inset-0 z-50 bg-[#0B0B0B]/85 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedCase(null);
          }}
        >
          <div className="studio-modal-panel w-full max-w-4xl bg-[#F4F2EC] border-[3px] border-[#0B0B0B] shadow-[10px_10px_0_#D4FF00] overflow-hidden my-auto">
            {/* Modal Header */}
            <div className="bg-[#0B0B0B] text-[#F4F2EC] px-4 sm:px-6 py-3 flex items-center justify-between gap-4 border-b-[3px] border-[#0B0B0B]">
              <div className="flex items-center gap-3 studio-mono text-xs font-bold min-w-0">
                <span className="bg-[#D4FF00] text-[#0B0B0B] px-2 py-0.5 shrink-0">
                  #{selectedCase.index}
                </span>
                <span className="truncate">{selectedCase.client}</span>
                <span className="text-[#FF2E00] hidden sm:inline">
                  {"//"} {selectedCase.year}
                </span>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setSelectedCase(null)}
                aria-label="Close case study preview"
                className="w-9 h-9 bg-[#D4FF00] text-[#0B0B0B] border-2 border-[#0B0B0B] flex items-center justify-center hover:bg-[#FF2E00] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="max-h-[82vh] overflow-y-auto">
              <div className="aspect-[16/8.5] w-full border-b-[3px] border-[#0B0B0B] bg-[#0B0B0B] overflow-hidden">
                <CaseArtwork id={selectedCase.id} alt={selectedCase.imageAlt} />
              </div>

              <div className="p-5 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span
                      className={`inline-block studio-mono text-[11px] font-bold px-2.5 py-1 border-2 border-[#0B0B0B] uppercase mb-2 ${getAccentBadge(
                        selectedCase.accent
                      )}`}
                    >
                      {selectedCase.category} • {selectedCase.liveTag}
                    </span>
                    <h3
                      id="case-modal-title"
                      className="studio-display font-black text-3xl sm:text-5xl uppercase"
                    >
                      {selectedCase.title}
                    </h3>
                  </div>
                </div>

                {/* Metrics Strip */}
                <div className="grid grid-cols-3 border-2 border-[#0B0B0B] bg-[#D4FF00]">
                  {selectedCase.metrics.map((m, i) => (
                    <div
                      key={m.label}
                      className={`p-3 sm:p-4 ${
                        i < 2 ? "border-r-2 border-[#0B0B0B]" : ""
                      }`}
                    >
                      <div className="studio-display font-black text-xl sm:text-3xl leading-none">
                        {m.value}
                      </div>
                      <div className="studio-mono text-[10px] font-bold mt-1">
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="border-2 border-[#0B0B0B] p-4 bg-white">
                    <div className="studio-mono text-[11px] font-bold text-[#FF2E00] mb-1.5">
                      01 // THE CHALLENGE
                    </div>
                    <p className="text-sm leading-relaxed text-[#0B0B0B]">
                      {selectedCase.challenge}
                    </p>
                  </div>
                  <div className="border-2 border-[#0B0B0B] p-4 bg-white">
                    <div className="studio-mono text-[11px] font-bold text-[#0B0B0B] mb-1.5">
                      02 // OUR MOVE
                    </div>
                    <p className="text-sm leading-relaxed text-[#0B0B0B]">
                      {selectedCase.solution}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="studio-mono text-[11px] font-bold uppercase tracking-wider">
                    DELIVERABLES
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedCase.deliverables.map((d) => (
                      <span
                        key={d}
                        className="studio-mono text-xs font-bold px-3 py-1.5 border-2 border-[#0B0B0B] bg-[#F4F2EC]"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Prev / Next + CTA */}
                <div className="pt-4 border-t-2 border-[#0B0B0B] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => navigateCase(-1)}
                      className="brute-btn bg-[#F4F2EC] text-[#0B0B0B] px-3.5 py-2 text-xs"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" /> PREV
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateCase(1)}
                      className="brute-btn bg-[#F4F2EC] text-[#0B0B0B] px-3.5 py-2 text-xs"
                    >
                      NEXT <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <a
                    href="#contact"
                    onClick={() => setSelectedCase(null)}
                    className="brute-btn bg-[#0B0B0B] text-[#D4FF00] px-5 py-2.5 text-xs"
                  >
                    BUILD SOMETHING LIKE THIS
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
