"use client";

import { useState, FormEvent } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CtaSection() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setError("Please enter your work email address.");
      setSubmittedEmail("");
      return;
    }

    if (!EMAIL_REGEX.test(trimmed)) {
      setError("Please enter a valid email address (e.g., name@company.com).");
      setSubmittedEmail("");
      return;
    }

    setError("");
    setSubmittedEmail(trimmed);
    setEmail("");
  };

  return (
    <section id="cta" className="bg-[#0845F5] py-16 text-white sm:py-20">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Ready to Make Your Next Strategic Move?
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#EEF4FF]/90 sm:text-lg">
          Bring your business data together and turn insights into measurable strategic
          actions.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto mt-9 flex max-w-2xl flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"
        >
          <label htmlFor="cta-email" className="sr-only">
            Work email address
          </label>
          <input
            id="cta-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError("");
            }}
            placeholder="Enter your work email address"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "cta-email-error" : undefined}
            className="h-12 flex-1 rounded-full bg-white px-6 text-sm text-[#173B70] placeholder:text-[#52627A]/70 shadow-sm focus:outline-none focus:ring-2 focus:ring-white/80"
          />
          <button
            type="submit"
            className="h-12 shrink-0 rounded-full bg-white px-8 text-sm font-bold text-[#0845F5] shadow-sm transition-all hover:bg-[#EEF4FF] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-white/80"
          >
            Get Started
          </button>
        </form>

        {error && (
          <p
            id="cta-email-error"
            role="alert"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#EEF4FF]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </p>
        )}

        {submittedEmail && (
          <p
            role="status"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-medium text-white"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Thanks! Your request for <span className="font-semibold">{submittedEmail}</span>{" "}
            has been recorded (demo preview).
          </p>
        )}
      </div>
    </section>
  );
}
