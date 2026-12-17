import { BarChart3, Cpu, LineChart, GitBranch } from "lucide-react";

const features = [
  {
    icon: BarChart3,
    title: "Business Intelligence",
    description: "Integrate and analyze financial, operational, and market data.",
    badge: "Unified Data",
  },
  {
    icon: Cpu,
    title: "AI Multi-Agent System",
    description: "Specialized AI agents collaborate to solve complex business problems.",
    badge: "Collaborative AI",
  },
  {
    icon: LineChart,
    title: "Predictive Analytics",
    description:
      "Forecast potential business outcomes using historical data and predictive models.",
    badge: "Forecasting",
  },
  {
    icon: GitBranch,
    title: "Strategic Simulation",
    description: "Compare multiple strategies through what-if scenario simulations.",
    badge: "What-If Engine",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="bg-white pb-16 pt-20 sm:pb-24 sm:pt-28 lg:pt-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header (left-aligned as in wireframe) */}
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-[#173B70] sm:text-4xl">
            Everything You Need to Make Better Decisions
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#52627A] sm:text-lg">
            One intelligent platform to analyze, simulate, and evaluate your business
            strategies.
          </p>
        </div>

        {/* Four Feature Cards in one row on desktop */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="group flex flex-col rounded-xl border border-[#173B70]/10 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#0845F5]/30 hover:shadow-md"
              >
                {/* Visual Icon Box matching wireframe */}
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-lg bg-[#F5F7FB] p-4 transition-colors group-hover:bg-[#EEF4FF]">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white text-[#0845F5] shadow-xs transition-transform duration-200 group-hover:scale-105">
                    <Icon className="h-7 w-7" />
                  </div>
                  <span className="mt-3 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#52627A]">
                    {feature.badge}
                  </span>
                </div>

                <h3 className="mt-5 text-center text-base font-bold text-[#173B70]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-center text-sm leading-relaxed text-[#52627A]">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
