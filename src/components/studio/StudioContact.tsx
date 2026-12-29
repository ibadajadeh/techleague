"use client";

import React, { useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Mail, RotateCcw } from "lucide-react";
import { BUDGET_OPTIONS, SERVICE_OPTIONS } from "@/data/studioData";
import { BrutalReveal } from "./MotionPrimitives";

interface FormState {
  name: string;
  email: string;
  company: string;
  budget: string;
  services: string[];
  brief: string;
}

interface FormError {
  field: keyof FormState;
  id: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  company: "",
  budget: BUDGET_OPTIONS[1],
  services: ["Brand Identity"],
  brief: "",
};

export function StudioContact() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormError[]>([]);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const toggleService = (service: string) => {
    setForm((prev) => {
      const exists = prev.services.includes(service);
      const next = exists
        ? prev.services.filter((s) => s !== service)
        : [...prev.services, service];
      return { ...prev, services: next };
    });
  };

  const getFieldError = (field: keyof FormState) =>
    errors.find((e) => e.field === field)?.message;

  const validate = (): FormError[] => {
    const list: FormError[] = [];
    if (!form.name.trim() || form.name.trim().length < 2) {
      list.push({
        field: "name",
        id: "studio-name",
        message: "Enter your name (at least 2 characters).",
      });
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(form.email.trim())) {
      list.push({
        field: "email",
        id: "studio-email",
        message: "Enter a valid work email address.",
      });
    }
    if (form.services.length === 0) {
      list.push({
        field: "services",
        id: "studio-services",
        message: "Select at least one capability you need.",
      });
    }
    if (form.brief.trim().length < 16) {
      list.push({
        field: "brief",
        id: "studio-brief",
        message: "Tell us a bit more about the project (minimum 16 characters).",
      });
    }
    return list;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate();
    if (found.length > 0) {
      setErrors(found);
      window.setTimeout(() => errorSummaryRef.current?.focus(), 0);
      return;
    }

    setErrors([]);
    const code = `KRK-${Math.floor(1000 + Math.random() * 9000)}`;
    setTicketId(code);
  };

  const handleCopyTicket = async () => {
    if (!ticketId) return;
    try {
      await navigator.clipboard.writeText(ticketId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setErrors([]);
    setTicketId(null);
    setCopied(false);
  };

  return (
    <section
      id="contact"
      className="bg-[#D4FF00] border-b-[3px] border-[#0B0B0B] relative overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 5 Cols: Loud Callout & Direct Channels */}
          <BrutalReveal className="lg:col-span-5 space-y-6">
            <span className="inline-block studio-mono text-xs font-bold bg-[#0B0B0B] text-[#D4FF00] px-2.5 py-1">
              04 // START A PROJECT
            </span>

            <h2 className="studio-display font-black uppercase text-[clamp(2.8rem,6vw,5.4rem)] leading-[0.86] text-[#0B0B0B]">
              BUILD
              <br />
              SOMETHING
              <br />
              <span className="bg-[#0B0B0B] text-[#D4FF00] px-2 inline-block mt-1">
                LOUD.
              </span>
            </h2>

            <p className="text-base font-medium leading-relaxed text-[#0B0B0B] max-w-[40ch]">
              Two production slots remain for Q1 2027. Drop your raw brief and
              our founders reply personally inside 24 business hours.
            </p>

            <div className="border-[3px] border-[#0B0B0B] bg-[#F4F2EC] shadow-[6px_6px_0_#0B0B0B] divide-y-2 divide-[#0B0B0B]">
              <div className="p-4 flex items-center justify-between gap-3">
                <span className="studio-mono text-xs font-bold text-[#2A2A2A]">
                  DIRECT MAIL
                </span>
                <a
                  href="mailto:noise@krake.work"
                  className="studio-mono text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:text-[#FF2E00]"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  noise@krake.work
                </a>
              </div>
              <div className="p-4 flex items-center justify-between gap-3">
                <span className="studio-mono text-xs font-bold text-[#2A2A2A]">
                  STUDIOS
                </span>
                <span className="studio-mono text-xs font-bold">
                  JKT • BER • TYO
                </span>
              </div>
              <div className="p-4 flex items-center justify-between gap-3">
                <span className="studio-mono text-xs font-bold text-[#2A2A2A]">
                  RESPONSE SLA
                </span>
                <span className="studio-mono text-xs font-bold bg-[#0B0B0B] text-[#D4FF00] px-2 py-0.5">
                  &lt; 24 HOURS
                </span>
              </div>
            </div>
          </BrutalReveal>

          {/* Right 7 Cols: Interactive Brutalist Brief Builder Form */}
          <div className="lg:col-span-7">
            <div className="border-[3px] border-[#0B0B0B] bg-[#F4F2EC] shadow-[10px_10px_0_#0B0B0B] p-5 sm:p-8">
              {ticketId ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="space-y-6 py-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-11 h-11 bg-[#0B0B0B] text-[#D4FF00] flex items-center justify-center border-2 border-[#0B0B0B]">
                      <Check className="w-6 h-6" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="studio-mono text-xs font-bold text-[#FF2E00]">
                        BRIEF RECEIVED
                      </div>
                      <h3 className="studio-display font-black text-2xl sm:text-3xl">
                        YOU&apos;RE IN THE QUEUE.
                      </h3>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-[#0B0B0B] leading-relaxed">
                    Thanks, <strong>{form.name}</strong>. Our demo dispatcher
                    logged your brief for{" "}
                    <strong>{form.services.join(", ")}</strong> at{" "}
                    <strong>{form.budget}</strong>.
                  </p>

                  <div className="border-[3px] border-dashed border-[#0B0B0B] bg-[#D4FF00] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="studio-mono text-[10px] font-bold">
                        DISPATCH TICKET ID
                      </div>
                      <div className="studio-display font-black text-3xl sm:text-4xl">
                        {ticketId}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyTicket()}
                      className="brute-btn bg-[#0B0B0B] text-[#D4FF00] px-4 py-2.5 text-xs"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" /> COPIED
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" /> COPY ID
                        </>
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="brute-btn bg-[#F4F2EC] text-[#0B0B0B] px-5 py-3 text-xs"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    SUBMIT ANOTHER BRIEF
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="flex items-center justify-between border-b-2 border-[#0B0B0B] pb-3">
                    <h3 className="studio-display font-black text-xl sm:text-2xl uppercase">
                      PROJECT BRIEF
                    </h3>
                    <span className="studio-mono text-[11px] font-bold text-[#2A2A2A]">
                      * REQUIRED
                    </span>
                  </div>

                  {/* Accessible Focusable Error Summary */}
                  {errors.length > 0 && (
                    <div
                      ref={errorSummaryRef}
                      role="alert"
                      tabIndex={-1}
                      aria-labelledby="studio-error-summary-title"
                      className="border-[3px] border-[#0B0B0B] bg-[#C42100] text-white p-4 space-y-2 shadow-[4px_4px_0_#0B0B0B]"
                    >
                      <h4
                        id="studio-error-summary-title"
                        className="studio-mono text-xs font-bold uppercase tracking-wider"
                      >
                        {errors.length} problem{errors.length > 1 ? "s" : ""} found — fix before sending:
                      </h4>
                      <ul className="list-disc list-inside text-xs sm:text-sm space-y-1">
                        {errors.map((err) => (
                          <li key={err.field}>
                            <a
                              href={`#${err.id}`}
                              className="underline font-semibold hover:text-[#D4FF00]"
                            >
                              {err.message}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="studio-name"
                        className="block studio-mono text-xs font-bold uppercase"
                      >
                        YOUR NAME *
                      </label>
                      <input
                        id="studio-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                        aria-invalid={Boolean(getFieldError("name"))}
                        aria-describedby={
                          getFieldError("name") ? "studio-name-error" : undefined
                        }
                        placeholder="Alex Rivera"
                        className="w-full px-3.5 py-3 bg-white border-2 border-[#0B0B0B] text-sm font-medium placeholder:text-[#0B0B0B]/40"
                      />
                      {getFieldError("name") && (
                        <p
                          id="studio-name-error"
                          className="studio-mono text-[11px] font-bold text-[#C42100]"
                        >
                          {getFieldError("name")}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="studio-email"
                        className="block studio-mono text-xs font-bold uppercase"
                      >
                        WORK EMAIL *
                      </label>
                      <input
                        id="studio-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, email: e.target.value }))
                        }
                        aria-invalid={Boolean(getFieldError("email"))}
                        aria-describedby={
                          getFieldError("email")
                            ? "studio-email-error"
                            : undefined
                        }
                        placeholder="alex@company.com"
                        className="w-full px-3.5 py-3 bg-white border-2 border-[#0B0B0B] text-sm font-medium placeholder:text-[#0B0B0B]/40"
                      />
                      {getFieldError("email") && (
                        <p
                          id="studio-email-error"
                          className="studio-mono text-[11px] font-bold text-[#C42100]"
                        >
                          {getFieldError("email")}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Company */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="studio-company"
                      className="block studio-mono text-xs font-bold uppercase"
                    >
                      BRAND / COMPANY (OPTIONAL)
                    </label>
                    <input
                      id="studio-company"
                      type="text"
                      value={form.company}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, company: e.target.value }))
                      }
                      placeholder="Volt Acoustics"
                      className="w-full px-3.5 py-3 bg-white border-2 border-[#0B0B0B] text-sm font-medium placeholder:text-[#0B0B0B]/40"
                    />
                  </div>

                  {/* Services Checkboxes */}
                  <fieldset
                    id="studio-services"
                    className="space-y-2"
                    aria-describedby={
                      getFieldError("services")
                        ? "studio-services-error"
                        : undefined
                    }
                  >
                    <legend className="studio-mono text-xs font-bold uppercase">
                      WHAT ARE WE BREAKING? *
                    </legend>
                    <div className="grid grid-cols-2 gap-2.5">
                      {SERVICE_OPTIONS.map((service) => {
                        const checked = form.services.includes(service);
                        return (
                          <button
                            key={service}
                            type="button"
                            aria-pressed={checked}
                            onClick={() => toggleService(service)}
                            className={`px-3 py-2.5 border-2 border-[#0B0B0B] studio-mono text-xs font-bold text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                              checked
                                ? "bg-[#0B0B0B] text-[#D4FF00]"
                                : "bg-white text-[#0B0B0B] hover:bg-[#D4FF00]"
                            }`}
                          >
                            <span>{service}</span>
                            {checked && (
                              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {getFieldError("services") && (
                      <p
                        id="studio-services-error"
                        className="studio-mono text-[11px] font-bold text-[#C42100]"
                      >
                        {getFieldError("services")}
                      </p>
                    )}
                  </fieldset>

                  {/* Budget Tier */}
                  <fieldset className="space-y-2">
                    <legend className="studio-mono text-xs font-bold uppercase">
                      ESTIMATED BUDGET
                    </legend>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {BUDGET_OPTIONS.map((tier) => {
                        const active = form.budget === tier;
                        return (
                          <button
                            key={tier}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              setForm((prev) => ({ ...prev, budget: tier }))
                            }
                            className={`px-2.5 py-2.5 border-2 border-[#0B0B0B] studio-mono text-[11px] font-bold cursor-pointer transition-colors ${
                              active
                                ? "bg-[#FF2E00] text-[#0B0B0B] shadow-[3px_3px_0_#0B0B0B]"
                                : "bg-white text-[#0B0B0B] hover:bg-[#E8E4DA]"
                            }`}
                          >
                            {tier}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Brief */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="studio-brief"
                        className="block studio-mono text-xs font-bold uppercase"
                      >
                        PROJECT BRIEF *
                      </label>
                      <span className="studio-mono text-[10px] font-bold text-[#2A2A2A] tabular-nums">
                        {form.brief.length} CHARS
                      </span>
                    </div>
                    <textarea
                      id="studio-brief"
                      rows={4}
                      required
                      value={form.brief}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, brief: e.target.value }))
                      }
                      aria-invalid={Boolean(getFieldError("brief"))}
                      aria-describedby={
                        getFieldError("brief")
                          ? "studio-brief-error"
                          : undefined
                      }
                      placeholder="Give us the problem, timeline, and why safe options won't cut it..."
                      className="w-full px-3.5 py-3 bg-white border-2 border-[#0B0B0B] text-sm font-medium placeholder:text-[#0B0B0B]/40 resize-y"
                    />
                    {getFieldError("brief") && (
                      <p
                        id="studio-brief-error"
                        className="studio-mono text-[11px] font-bold text-[#C42100]"
                      >
                        {getFieldError("brief")}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full brute-btn bg-[#0B0B0B] text-[#D4FF00] py-4 px-6 text-sm"
                  >
                    TRANSMIT BRIEF
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <p className="studio-mono text-[10px] text-[#2A2A2A] text-center">
                    Demo form — validated client-side and generates an instant
                    dispatch ticket ID (no external data sent).
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
