import Link from "next/link";

const footerColumns = [
  {
    heading: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Solutions", href: "#solutions" },
      { label: "Platform", href: "#platform" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Contact", href: "#cta" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Documentation", href: "#solutions" },
      { label: "Help Center", href: "#cta" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-[#0845F5] text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Logo & short description */}
          <div>
            <Link
              href="#home"
              className="inline-flex items-center gap-2 font-bold tracking-wider text-white"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-[#0845F5]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path
                    d="M5 18V6L12 13L19 6V18"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="12" cy="18" r="1.8" fill="currentColor" />
                </svg>
              </span>
              <span className="text-lg">NEXUS</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#EEF4FF]/85">
              From Business Data to Intelligent Decisions. Multi-agent strategic decision
              intelligence for modern enterprises.
            </p>
          </div>

          {/* Columns 2-4 */}
          {footerColumns.map((col) => (
            <div key={col.heading}>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                {col.heading}
              </h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-[#EEF4FF]/85 transition-colors hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 text-center text-xs text-[#EEF4FF]/80 sm:text-left">
          © 2026 NEXUS. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
