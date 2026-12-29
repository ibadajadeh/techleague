"use client";

import React, { useEffect, useRef, useState } from "react";

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return reduced;
}

export function ScrollProgressRail() {
  const barRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) {
      if (barRef.current) barRef.current.style.transform = "scaleX(0)";
      return;
    }

    let rafId = 0;
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reduced]);

  return (
    <div
      className="fixed top-0 left-0 right-0 h-[4px] bg-[#0B0B0B] z-50 pointer-events-none"
      aria-hidden="true"
    >
      <div
        ref={barRef}
        className="h-full bg-[#D4FF00] origin-left"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}

interface BrutalRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "slide" | "wipe";
}

export function BrutalReveal({
  children,
  className = "",
  delayMs = 0,
  variant = "slide",
}: BrutalRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      data-visible={visible || reduced ? "true" : "false"}
      className={`${variant === "wipe" ? "brute-reveal-wipe" : "brute-reveal"} ${className}`}
      style={{ transitionDelay: reduced ? "0ms" : `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}

interface KineticCounterProps {
  value: number;
  suffix?: string;
  decimal?: boolean;
}

export function KineticCounter({
  value,
  suffix = "",
  decimal = false,
}: KineticCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();
  const [displayValue, setDisplayValue] = useState(decimal ? value / 10 : value);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAnimated.current) {
            hasAnimated.current = true;
            const duration = 950;
            const start = performance.now();
            const target = decimal ? value / 10 : value;

            const tick = (now: number) => {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 3);
              setDisplayValue(target * eased);
              if (t < 1) {
                requestAnimationFrame(tick);
              } else {
                setDisplayValue(target);
              }
            };

            requestAnimationFrame(tick);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value, decimal, reduced]);

  const activeValue = reduced ? (decimal ? value / 10 : value) : displayValue;
  const formatted = decimal
    ? activeValue.toFixed(1)
    : Math.round(activeValue).toString();

  return (
    <span ref={ref} className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}

export function ScrollParallaxStamp({
  className = "",
  label = "BOOKING Q1 • 2 SLOTS OPEN •",
}: {
  className?: string;
  label?: string;
}) {
  const stampRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    let rafId = 0;

    const update = () => {
      const y = window.scrollY;
      if (stampRef.current) {
        const rot = (y * 0.14) % 360;
        const shiftY = Math.min(48, y * 0.08);
        stampRef.current.style.transform = `translate3d(0, ${shiftY}px, 0) rotate(${rot}deg)`;
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reduced]);

  return (
    <div
      ref={stampRef}
      className={`select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <div className="relative w-28 h-28 sm:w-32 sm:h-32 bg-[#D4FF00] border-[3px] border-[#0B0B0B] shadow-[6px_6px_0_#0B0B0B] flex items-center justify-center rounded-full">
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <defs>
            <path
              id="stampCirclePath"
              d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
            />
          </defs>
          <text
            fill="#0B0B0B"
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="2.4"
            className="studio-mono uppercase"
          >
            <textPath href="#stampCirclePath">{label}</textPath>
          </text>
        </svg>
        <span className="absolute text-2xl font-black text-[#0B0B0B] studio-display">
          ★
        </span>
      </div>
    </div>
  );
}

interface MagneticBlockProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export function MagneticBlock({
  children,
  className = "",
  strength = 0.18,
}: MagneticBlockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    ref.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const onLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = "translate3d(0, 0, 0)";
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`inline-block transition-transform duration-200 ease-out ${className}`}
    >
      {children}
    </div>
  );
}

export function LiveStudioClock() {
  const [time, setTime] = useState<{ jkt: string; ber: string } | null>(null);

  useEffect(() => {
    const format = (tz: string) =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone: tz,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());

    const tick = () => {
      setTime({ jkt: format("Asia/Jakarta"), ber: format("Europe/Berlin") });
    };

    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  if (!time) {
    return (
      <span className="studio-mono text-[11px] font-bold tracking-wider text-[#0B0B0B]/70 tabular-nums">
        JKT --:-- / BER --:--
      </span>
    );
  }

  return (
    <span className="studio-mono text-[11px] font-bold tracking-wider text-[#0B0B0B] tabular-nums">
      JKT {time.jkt} <span className="text-[#FF2E00]">/</span> BER {time.ber}
    </span>
  );
}
