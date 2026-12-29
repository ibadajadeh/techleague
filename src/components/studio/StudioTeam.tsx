"use client";

import React, { useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { TEAM_MEMBERS } from "@/data/studioData";
import { TeamPortraitArt } from "./StudioArtwork";
import { BrutalReveal } from "./MotionPrimitives";

export function StudioTeam() {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <section
      id="team"
      className="bg-[#E8E4DA] border-b-[3px] border-[#0B0B0B] relative overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end border-b-[3px] border-[#0B0B0B] pb-6">
          <div className="lg:col-span-8 space-y-3">
            <span className="inline-block studio-mono text-xs font-bold bg-[#FF2E00] text-[#0B0B0B] px-2.5 py-1 border-2 border-[#0B0B0B]">
              03 // THE MISFITS
            </span>
            <h2 className="studio-display font-black uppercase text-[clamp(2.5rem,6vw,5.2rem)] leading-[0.88]">
              SMALL TEAM.{" "}
              <span className="underline decoration-[6px] decoration-[#FF2E00] underline-offset-4">
                HUGE
              </span>{" "}
              DENT.
            </h2>
          </div>
          <p className="lg:col-span-4 text-sm sm:text-base font-medium leading-relaxed text-[#0B0B0B]">
            No account-manager layers or junior bait-and-switch. You work
            directly with the four obsessives designing, rigging, and shipping
            your brand.
          </p>
        </div>

        {/* Asymmetric Staggered Portrait Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7 items-start">
          {TEAM_MEMBERS.map((member, idx) => {
            const expanded = activeId === member.id;
            const offsetClass = idx % 2 === 1 ? "lg:mt-10" : "";

            return (
              <BrutalReveal
                key={member.id}
                delayMs={idx * 80}
                className={offsetClass}
              >
                <article
                  className={`team-card brute-card bg-[#F4F2EC] flex flex-col relative transition-transform ${
                    expanded ? "shadow-[10px_10px_0_#FF2E00]" : ""
                  }`}
                >
                  {/* Top Index Strip */}
                  <div className="px-3.5 py-2 border-b-2 border-[#0B0B0B] flex items-center justify-between studio-mono text-[11px] font-bold bg-[#0B0B0B] text-[#F4F2EC]">
                    <span>{member.code}</span>
                    <span className="inline-flex items-center gap-1 text-[#D4FF00]">
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                      {member.city}
                    </span>
                  </div>

                  {/* Editorial Portrait Frame */}
                  <div className="relative aspect-[360/460] overflow-hidden border-b-2 border-[#0B0B0B]">
                    <div className="w-full h-full team-photo">
                      <TeamPortraitArt
                        id={member.id}
                        backdrop={member.backdrop}
                        alt={member.imageAlt}
                      />
                    </div>

                    {/* Rotated Role Sticker */}
                    <span
                      className={`absolute top-3 left-3 ${member.tilt} bg-[#D4FF00] text-[#0B0B0B] border-2 border-[#0B0B0B] shadow-[3px_3px_0_#0B0B0B] px-2.5 py-1 studio-mono text-[10px] font-bold uppercase`}
                    >
                      {member.disciplines[0]} / {member.disciplines[1]}
                    </span>
                  </div>

                  {/* Member Body */}
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="studio-display font-black text-2xl leading-tight">
                        {member.name}
                      </h3>
                      <p className="studio-mono text-[11px] font-bold text-[#FF2E00] mt-0.5">
                        {member.role}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-[#2A2A2A] leading-relaxed">
                      {member.bio}
                    </p>

                    {expanded && (
                      <div className="border-t-2 border-[#0B0B0B] pt-3 space-y-2">
                        <div className="studio-mono text-[10px] font-bold uppercase text-[#2A2A2A]">
                          CURRENT OBSESSION
                        </div>
                        <p className="text-xs font-semibold bg-[#D4FF00] border-2 border-[#0B0B0B] p-2">
                          {member.obsession}
                        </p>
                      </div>
                    )}

                    <div className="pt-2 border-t-2 border-[#0B0B0B] flex items-center justify-between gap-2">
                      <span className="studio-mono text-[11px] font-bold">
                        {member.handle}
                      </span>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setActiveId(expanded ? null : member.id)}
                        className="studio-mono text-[11px] font-bold px-2.5 py-1 border-2 border-[#0B0B0B] bg-[#F4F2EC] hover:bg-[#D4FF00] cursor-pointer inline-flex items-center gap-1 transition-colors"
                      >
                        {expanded ? "LESS" : "DOSSIER"}
                        <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              </BrutalReveal>
            );
          })}
        </div>

        {/* Hiring Strip */}
        <div className="border-[3px] border-[#0B0B0B] bg-[#0B0B0B] text-[#F4F2EC] p-5 sm:p-6 shadow-[8px_8px_0_#D4FF00] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="studio-mono text-[11px] font-bold text-[#D4FF00]">
              OPEN CALL // 2027
            </div>
            <div className="studio-display font-black text-xl sm:text-2xl mt-0.5">
              WANT TO BREAK THINGS WITH US?
            </div>
          </div>
          <a
            href="#contact"
            className="brute-btn brute-btn-dark bg-[#D4FF00] text-[#0B0B0B] px-5 py-3 text-xs shrink-0"
          >
            SEND YOUR WEIRDEST WORK
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
