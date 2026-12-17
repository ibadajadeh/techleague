import { Bot, LineChart, UserCheck, TrendingUp, AlertTriangle, CheckCircle2 } from "lucide-react";

const pillars = [
  {
    icon: Bot,
    label: "Multi-Agent Intelligence",
  },
  {
    icon: LineChart,
    label: "Predictive Analytics",
  },
  {
    icon: UserCheck,
    label: "Human-in-the-Loop",
  },
];

const agentStatuses = [
  { name: "Finance Agent", metric: "+14.8% Margin Proj.", status: "Aligned" },
  { name: "Operations Agent", metric: "92% Capacity Util.", status: "Optimal" },
  { name: "Market Agent", metric: "3 Expansion Signals", status: "Active" },
  { name: "Risk Agent", metric: "Low Exposure (0.18)", status: "Verified" },
];

export function IntroSection() {
  return (
    <section id="about" className="relative bg-[#0845F5] py-16 text-white sm:py-20 lg:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <h2 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              Turn Business Complexity Into Strategic Clarity
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#EEF4FF]/90 sm:text-lg">
              NEXUS connects business intelligence, predictive analytics, and AI-powered
              collaboration to help organizations make more informed strategic decisions.
            </p>

            {/* Three circular icon features */}
            <div className="mt-10 grid grid-cols-3 gap-4 sm:gap-6">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.label} className="flex flex-col items-center text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#0845F5] shadow-md transition-transform duration-200 hover:scale-105 sm:h-20 sm:w-20">
                      <Icon className="h-7 w-7 sm:h-8 sm:w-8" />
                    </div>
                    <span className="mt-3 text-xs font-semibold leading-snug text-white sm:text-sm">
                      {pillar.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Visual Dashboard NEXUS */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#173B70]/10 bg-white p-5 text-[#173B70] shadow-xl shadow-[#173B70]/25 sm:p-6 lg:-mb-28">
              {/* Mockup Header */}
              <div className="flex items-center justify-between border-b border-[#F5F7FB] pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0845F5]">
                    NEXUS Command Center
                  </p>
                  <h3 className="text-base font-bold text-[#173B70]">
                    Q4 Strategic Decision Brief
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FF] px-3 py-1 text-xs font-semibold text-[#0845F5]">
                  <span className="h-2 w-2 rounded-full bg-[#0845F5]" />
                  Live Simulation
                </span>
              </div>

              {/* KPI Summary Row */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#F5F7FB] p-3.5">
                  <div className="flex items-center justify-between text-xs text-[#52627A]">
                    <span>Projected ROI</span>
                    <TrendingUp className="h-4 w-4 text-[#0845F5]" />
                  </div>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#173B70]">+24.6%</p>
                  <p className="mt-0.5 text-xs font-medium text-[#0845F5]">
                    Scenario B Recommended
                  </p>
                </div>

                <div className="rounded-xl bg-[#F5F7FB] p-3.5">
                  <div className="flex items-center justify-between text-xs text-[#52627A]">
                    <span>Risk Index</span>
                    <AlertTriangle className="h-4 w-4 text-[#245CEB]" />
                  </div>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#173B70]">Low</p>
                  <p className="mt-0.5 text-xs font-medium text-[#52627A]">
                    Within Board Threshold
                  </p>
                </div>
              </div>

              {/* Multi-Agent Collaboration List */}
              <div className="mt-5">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#52627A]">
                  Multi-Agent Consensus
                </p>
                <div className="space-y-2">
                  {agentStatuses.map((agent) => (
                    <div
                      key={agent.name}
                      className="flex items-center justify-between rounded-lg border border-[#F5F7FB] bg-white px-3.5 py-2.5 shadow-2xs"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#173B70]">{agent.name}</p>
                        <p className="text-xs text-[#52627A]">{agent.metric}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#EEF4FF] px-2.5 py-1 text-xs font-semibold text-[#0845F5]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {agent.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Human-in-the-loop Footer */}
              <div className="mt-5 flex items-center justify-between rounded-xl bg-[#EEF4FF] px-4 py-3">
                <span className="text-xs font-semibold text-[#173B70]">
                  Awaiting Executive Sign-Off
                </span>
                <span className="rounded-md bg-[#0845F5] px-3 py-1 text-xs font-semibold text-white">
                  Human-in-the-Loop
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
