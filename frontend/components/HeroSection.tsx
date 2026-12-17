import { ArrowRight, Bot, LineChart, Network, ShieldCheck } from "lucide-react";

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-white pb-16 pt-16 sm:pb-24 sm:pt-24"
    >
      {/* Subtle background grid/glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-gradient-to-b from-[#EEF4FF]/60 to-transparent"
      />

      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <p className="inline-flex items-center gap-2 rounded-full border border-[#0845F5]/15 bg-[#EEF4FF] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#0845F5]">
          <Network className="h-3.5 w-3.5" />
          From Business Data to Intelligent Decisions
        </p>

        <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold tracking-tight text-[#0845F5] sm:text-5xl lg:text-6xl">
          MAKE SMARTER BUSINESS DECISIONS WITH AI
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#52627A] sm:text-lg">
          Transform complex business data into actionable strategies with intelligent AI
          agents, predictive analytics, and strategic simulations.
        </p>

        {/* Two CTA buttons matching wireframe */}
        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a
            href="#platform"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0845F5] px-7 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#245CEB] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0845F5] focus-visible:ring-offset-2 sm:w-auto"
          >
            Explore Platform
            <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="#solutions"
            className="inline-flex w-full items-center justify-center rounded-full border border-[#173B70]/25 bg-white px-7 py-3 text-sm font-semibold text-[#173B70] transition-all hover:border-[#0845F5] hover:bg-[#EEF4FF]/60 hover:text-[#0845F5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0845F5] focus-visible:ring-offset-2 sm:w-auto"
          >
            See How It Works
          </a>
        </div>

        {/* Clean, unobtrusive abstract AI network & analytics bar */}
        <div className="mx-auto mt-14 max-w-3xl rounded-2xl border border-[#173B70]/10 bg-[#F5F7FB] p-4 shadow-sm sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl bg-white p-3.5 text-left shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#0845F5]">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#52627A]">Multi-Agent Network</p>
                <p className="text-sm font-bold text-[#173B70]">5 Active Domain Agents</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-white p-3.5 text-left shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#0845F5]">
                <LineChart className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#52627A]">Forecast Confidence</p>
                <p className="text-sm font-bold text-[#173B70]">94.2% Model Alignment</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-white p-3.5 text-left shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#0845F5]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#52627A]">Governance Gate</p>
                <p className="text-sm font-bold text-[#173B70]">Human-in-the-Loop</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
