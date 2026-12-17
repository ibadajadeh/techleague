import { Star, User } from "lucide-react";

const testimonials = [
  {
    name: "Executive Name Placeholder",
    role: "VP of Corporate Strategy (Placeholder)",
    quote:
      "NEXUS helped our leadership team evaluate quarterly expansion scenarios in hours instead of weeks, with clear risk visibility.",
  },
  {
    name: "Finance Leader Placeholder",
    role: "Chief Financial Officer (Placeholder)",
    quote:
      "Having specialized AI agents cross-check financial projections against operational capacity gave us far greater confidence.",
  },
  {
    name: "Operations Lead Placeholder",
    role: "Director of Operations (Placeholder)",
    quote:
      "The human-in-the-loop approval flow ensures our team stays in control while benefiting from predictive insights.",
  },
];

export function TestimonialsSection() {
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#173B70] sm:text-4xl">
            Built for Smarter Business Decisions
          </h2>
          <p className="mt-2 text-xs font-medium uppercase tracking-wider text-[#52627A]">
            Sample Executive Feedback (Placeholder Content)
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {testimonials.map((item) => (
            <article
              key={item.role}
              className="flex flex-col items-center rounded-xl border border-[#173B70]/10 bg-white p-6 text-center shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              {/* Circular Profile Image Placeholder */}
              <div
                aria-hidden="true"
                className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#173B70]/15 bg-[#EEF4FF] text-[#0845F5]"
              >
                <User className="h-10 w-10" />
              </div>

              {/* Rating Stars */}
              <div
                className="mt-5 flex items-center gap-1 text-[#0845F5]"
                aria-label="5 out of 5 stars"
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[#0845F5]" />
                ))}
              </div>

              <h3 className="mt-3 text-base font-bold text-[#173B70]">{item.name}</h3>
              <p className="text-xs font-medium text-[#0845F5]">{item.role}</p>

              <p className="mt-3 text-sm leading-relaxed text-[#52627A]">
                &ldquo;{item.quote}&rdquo;
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
