import { TrendingUp, Activity, SlidersHorizontal } from "lucide-react";

export function PlatformPreviewSection() {
  return (
    <section id="platform" className="bg-[#F5F7FB] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header left-aligned as in wireframe */}
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-[#173B70] sm:text-4xl">
            Explore the NEXUS Intelligence Ecosystem
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#52627A] sm:text-lg">
            Get a clearer view of your business through connected intelligence and
            actionable insights.
          </p>
        </div>

        {/* Three horizontal dashboard preview cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Card 1: Executive Dashboard */}
          <article className="flex flex-col justify-between rounded-xl border border-[#173B70]/10 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0845F5]">
                  <Activity className="h-4 w-4" />
                  Executive Dashboard
                </span>
                <span className="rounded bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-semibold text-[#0845F5]">
                  Q4
                </span>
              </div>

              {/* Mockup UI */}
              <div className="mt-4 rounded-lg bg-[#F5F7FB] p-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md bg-white p-2.5 shadow-2xs">
                    <p className="text-[11px] text-[#52627A]">Revenue</p>
                    <p className="mt-0.5 text-base font-bold text-[#173B70]">$42.8M</p>
                    <p className="text-[11px] font-semibold text-[#0845F5]">+12.4% YoY</p>
                  </div>
                  <div className="rounded-md bg-white p-2.5 shadow-2xs">
                    <p className="text-[11px] text-[#52627A]">Profit Margin</p>
                    <p className="mt-0.5 text-base font-bold text-[#173B70]">23.6%</p>
                    <p className="text-[11px] font-semibold text-[#0845F5]">+2.1% pts</p>
                  </div>
                </div>
                <div className="mt-3 rounded-md bg-white p-2.5 shadow-2xs">
                  <div className="flex items-center justify-between text-[11px] text-[#52627A]">
                    <span>KPI Performance</span>
                    <span className="font-semibold text-[#173B70]">88 / 100</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EEF4FF]">
                    <div className="h-full w-[88%] rounded-full bg-[#0845F5]" />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-base font-bold text-[#173B70]">Executive Dashboard</h3>
              <p className="mt-1 text-sm text-[#52627A]">
                KPI, revenue, profit margin, and business performance in one unified view.
              </p>
            </div>
          </article>

          {/* Card 2: Predictive Intelligence */}
          <article className="flex flex-col justify-between rounded-xl border border-[#173B70]/10 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0845F5]">
                  <TrendingUp className="h-4 w-4" />
                  Predictive Intelligence
                </span>
                <span className="rounded bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-semibold text-[#0845F5]">
                  12M Forecast
                </span>
              </div>

              {/* Mockup Bar/Trend Chart */}
              <div className="mt-4 rounded-lg bg-[#F5F7FB] p-4">
                <div className="flex items-center justify-between text-[11px] text-[#52627A]">
                  <span>Projected Growth Trajectory</span>
                  <span className="font-semibold text-[#0845F5]">+18.2%</span>
                </div>
                <div className="mt-4 flex h-24 items-end gap-2">
                  {[35, 44, 52, 48, 63, 74, 88].map((height, idx) => (
                    <div
                      key={idx}
                      className="flex flex-1 flex-col items-center justify-end gap-1"
                    >
                      <div
                        className={`w-full rounded-t-sm ${
                          idx >= 5 ? "bg-[#0845F5]" : "bg-[#245CEB]/35"
                        }`}
                        style={{ height: `${height}%` }}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between text-[10px] font-medium text-[#52627A]">
                  <span>Q1</span>
                  <span>Q2</span>
                  <span>Q3</span>
                  <span>Q4 (Est)</span>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-base font-bold text-[#173B70]">Predictive Intelligence</h3>
              <p className="mt-1 text-sm text-[#52627A]">
                Business forecasts and trend visualizations powered by predictive models.
              </p>
            </div>
          </article>

          {/* Card 3: Strategic Simulation */}
          <article className="flex flex-col justify-between rounded-xl border border-[#173B70]/10 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0845F5]">
                  <SlidersHorizontal className="h-4 w-4" />
                  Strategic Simulation
                </span>
                <span className="rounded bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-semibold text-[#0845F5]">
                  3 Scenarios
                </span>
              </div>

              {/* Mockup Scenario Comparison */}
              <div className="mt-4 space-y-2.5 rounded-lg bg-[#F5F7FB] p-4">
                <div className="flex items-center justify-between rounded-md bg-white px-3 py-2 shadow-2xs">
                  <div>
                    <p className="text-xs font-semibold text-[#173B70]">Baseline Plan</p>
                    <p className="text-[11px] text-[#52627A]">Moderate Risk</p>
                  </div>
                  <span className="text-xs font-bold text-[#52627A]">+6.5% ROI</span>
                </div>

                <div className="flex items-center justify-between rounded-md border border-[#0845F5]/40 bg-[#EEF4FF] px-3 py-2">
                  <div>
                    <p className="text-xs font-bold text-[#0845F5]">AI Recommended</p>
                    <p className="text-[11px] text-[#173B70]">Balanced Expansion</p>
                  </div>
                  <span className="text-xs font-extrabold text-[#0845F5]">+24.6% ROI</span>
                </div>

                <div className="flex items-center justify-between rounded-md bg-white px-3 py-2 shadow-2xs">
                  <div>
                    <p className="text-xs font-semibold text-[#173B70]">Aggressive Scale</p>
                    <p className="text-[11px] text-[#52627A]">High Volatility</p>
                  </div>
                  <span className="text-xs font-bold text-[#52627A]">+19.1% ROI</span>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-base font-bold text-[#173B70]">Strategic Simulation</h3>
              <p className="mt-1 text-sm text-[#52627A]">
                Scenario comparisons and projected outcomes before committing resources.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
