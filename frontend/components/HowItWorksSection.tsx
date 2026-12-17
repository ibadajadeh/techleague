"use client";

import { useState } from "react";
import { Bot, Play, ShieldCheck, X, ArrowRight, CheckCircle2 } from "lucide-react";

const workflowSteps = [
  {
    step: "01",
    title: "Data Ingestion & Normalization",
    detail: "Financial, operational, and market feeds are unified securely.",
  },
  {
    step: "02",
    title: "Multi-Agent Synthesis",
    detail: "Finance, Operations, Market, and Risk agents evaluate trade-offs.",
  },
  {
    step: "03",
    title: "Human-in-the-Loop Approval",
    detail: "Executives inspect evidence, adjust constraints, and approve.",
  },
];

export function HowItWorksSection() {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <section id="solutions" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#173B70] sm:text-4xl">
            From Analysis to Action, With Human Control
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#52627A] sm:text-lg">
            Multi-agent intelligence handles complex cross-functional analysis while
            executives retain complete strategic authority.
          </p>
        </div>

        {/* Two Columns */}
        <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Blue Visual Placeholder with Play Button */}
          <div className="lg:col-span-6">
            <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#0845F5] p-6 text-white shadow-lg shadow-[#0845F5]/20">
              {/* Subtle AI workflow grid decoration */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
                  backgroundSize: "24px 24px",
                }}
              />

              {/* Subtle workflow node labels */}
              <div className="relative z-10 mb-5 flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
                <span>AI Workflow Preview</span>
              </div>

              {/* Play Button */}
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                aria-label="Open interactive AI workflow preview"
                className="group relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-white text-[#0845F5] shadow-xl transition-transform duration-200 hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60"
              >
                <Play className="ml-1 h-8 w-8 fill-[#0845F5] transition-transform group-hover:scale-105" />
              </button>

              <p className="relative z-10 mt-5 text-center text-xs font-medium text-[#EEF4FF]/90">
                Click to inspect the 3-step decision workflow
              </p>
            </div>
          </div>

          {/* Right: Two Explanations with Circular Icons */}
          <div className="space-y-8 lg:col-span-6">
            <div className="flex items-start gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#173B70]/15 bg-[#EEF4FF] text-[#0845F5] shadow-xs">
                <Bot className="h-7 w-7" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#173B70]">AI-Powered Analysis</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#52627A] sm:text-base">
                  NEXUS coordinates specialized agents to analyze business data, identify
                  opportunities, and generate strategic recommendations.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#173B70]/15 bg-[#EEF4FF] text-[#0845F5] shadow-xs">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#173B70]">Human Decision Control</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#52627A] sm:text-base">
                  Executives review recommendations, evaluate potential risks, and approve
                  the actions before execution.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Workflow Preview Modal (no fake video claimed) */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="workflow-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#173B70]/60 p-4 backdrop-blur-xs"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 text-[#173B70] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#F5F7FB] pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#0845F5]">
                  Interactive Walkthrough
                </span>
                <h3 id="workflow-modal-title" className="mt-1 text-xl font-bold">
                  How NEXUS Orchestrates Decisions
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Close workflow preview"
                className="rounded-lg p-1.5 text-[#52627A] hover:bg-[#F5F7FB] hover:text-[#173B70]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {workflowSteps.map((item) => (
                <div
                  key={item.step}
                  className="flex items-start gap-3.5 rounded-xl bg-[#F5F7FB] p-3.5"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0845F5] text-xs font-bold text-white">
                    {item.step}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-[#173B70]">{item.title}</h4>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#52627A]">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52627A]">
                <CheckCircle2 className="h-4 w-4 text-[#0845F5]" />
                Product demo video coming soon
              </span>
              <a
                href="#cta"
                onClick={() => setPreviewOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0845F5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#245CEB]"
              >
                Request Demo
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
