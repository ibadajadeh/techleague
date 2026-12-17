"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, Mail, CheckCircle2, AlertCircle } from "lucide-react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!EMAIL_REGEX.test(email.trim())) {
      setError("Please enter a valid corporate email address.");
      setSubmitted(false);
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setSubmitted(false);
      return;
    }

    setError("");
    setSubmitted(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FB]">
      <header className="bg-[#0845F5] text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#EEF4FF]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to NEXUS Home
          </Link>
          <span className="text-sm font-bold tracking-wider">NEXUS</span>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#173B70]/10 bg-white p-8 shadow-md">
          <div className="text-center">
            <span className="inline-block rounded-full bg-[#EEF4FF] px-3 py-1 text-xs font-semibold text-[#0845F5]">
              Enterprise Access
            </span>
            <h1 className="mt-3 text-2xl font-bold text-[#173B70]">
              Sign in to NEXUS
            </h1>
            <p className="mt-1.5 text-sm text-[#52627A]">
              Access your organization&apos;s Strategic Decision Intelligence workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#173B70]"
              >
                Work Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52627A]" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="executive@company.com"
                  className="h-11 w-full rounded-lg border border-[#173B70]/20 bg-white pl-10 pr-4 text-sm text-[#173B70] focus:border-[#0845F5] focus:outline-none focus:ring-2 focus:ring-[#0845F5]/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#173B70]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52627A]" />
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-lg border border-[#173B70]/20 bg-white pl-10 pr-4 text-sm text-[#173B70] focus:border-[#0845F5] focus:outline-none focus:ring-2 focus:ring-[#0845F5]/20"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            {submitted && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-lg bg-[#EEF4FF] px-3.5 py-2.5 text-xs font-medium text-[#0845F5]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Login form validated (placeholder route — backend authentication is not connected yet).
              </div>
            )}

            <button
              type="submit"
              className="mt-2 h-11 w-full rounded-lg bg-[#0845F5] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#245CEB] focus:outline-none focus:ring-2 focus:ring-[#0845F5] focus:ring-offset-2"
            >
              Sign In
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
