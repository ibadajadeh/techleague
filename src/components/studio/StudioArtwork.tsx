"use client";

import React from "react";

interface CaseArtworkProps {
  id: string;
  alt: string;
  className?: string;
}

export function CaseArtwork({ id, alt, className = "" }: CaseArtworkProps) {
  switch (id) {
    case "hero-sculpture":
      return (
        <svg
          viewBox="0 0 600 680"
          role="img"
          aria-label={alt}
          className={`w-full h-full block ${className}`}
        >
          <defs>
            <pattern id="hero-dots" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.4" fill="#0B0B0B" fillOpacity="0.18" />
            </pattern>
            <pattern id="hero-hatch" width="10" height="10" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="10" stroke="#0B0B0B" strokeWidth="2" />
            </pattern>
            <linearGradient id="chrome-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#C8C6BE" />
              <stop offset="65%" stopColor="#262626" />
              <stop offset="100%" stopColor="#0B0B0B" />
            </linearGradient>
          </defs>
          {/* Base paper field + blueprint */}
          <rect width="600" height="680" fill="#F4F2EC" />
          <rect width="600" height="680" fill="url(#hero-dots)" />

          {/* Architectural crosshair grid */}
          <g stroke="#0B0B0B" strokeWidth="1" strokeOpacity="0.22">
            <line x1="0" y1="170" x2="600" y2="170" />
            <line x1="0" y1="340" x2="600" y2="340" />
            <line x1="0" y1="510" x2="600" y2="510" />
            <line x1="150" y1="0" x2="150" y2="680" />
            <line x1="300" y1="0" x2="300" y2="680" />
            <line x1="450" y1="0" x2="450" y2="680" />
          </g>

          {/* Back diagonal hatched monolith */}
          <polygon
            points="120,120 420,70 460,510 160,560"
            fill="url(#hero-hatch)"
            stroke="#0B0B0B"
            strokeWidth="3"
          />

          {/* Bold Acid Lime acrylic slab */}
          <polygon
            points="82,250 470,190 508,420 120,480"
            fill="#D4FF00"
            stroke="#0B0B0B"
            strokeWidth="3.5"
          />

          {/* Sculptural chrome sphere/monolith */}
          <rect x="200" y="95" width="210" height="445" fill="#0B0B0B" />
          <rect x="184" y="80" width="210" height="445" fill="url(#chrome-grad)" stroke="#0B0B0B" strokeWidth="3.5" />

          {/* Floating Signal Red cut block */}
          <rect x="330" y="130" width="175" height="110" fill="#FF2E00" stroke="#0B0B0B" strokeWidth="3.5" />
          <circle cx="418" cy="185" r="34" fill="#F4F2EC" stroke="#0B0B0B" strokeWidth="3.5" />
          <circle cx="418" cy="185" r="10" fill="#0B0B0B" />

          {/* Brutalist geometric cutouts on central column */}
          <circle cx="289" cy="300" r="76" fill="#0B0B0B" stroke="#D4FF00" strokeWidth="4" />
          <circle cx="289" cy="300" r="52" fill="none" stroke="#F4F2EC" strokeWidth="1.5" strokeDasharray="6 6" />
          <line x1="213" y1="300" x2="365" y2="300" stroke="#D4FF00" strokeWidth="3" />
          <line x1="289" y1="224" x2="289" y2="376" stroke="#D4FF00" strokeWidth="3" />

          {/* Lower architectural plinth */}
          <rect x="52" y="540" width="496" height="86" fill="#0B0B0B" />
          <rect x="66" y="554" width="180" height="58" fill="#D4FF00" />
          <text x="82" y="591" fill="#0B0B0B" fontSize="22" fontWeight="900" fontFamily="monospace">
            KRK/026
          </text>
          <text x="272" y="582" fill="#F4F2EC" fontSize="13" fontWeight="700" fontFamily="monospace" letterSpacing="2">
            ISSUE NO. 14 — RAW FORM
          </text>
          <text x="272" y="604" fill="#D4FF00" fontSize="12" fontWeight="700" fontFamily="monospace" letterSpacing="1.5">
            6.2088° S, 106.8456° E
          </text>

          {/* Corner registration marks */}
          <g stroke="#0B0B0B" strokeWidth="2.5">
            <path d="M24 44 V24 H44" fill="none" />
            <path d="M556 24 H576 V44" fill="none" />
            <path d="M24 636 V656 H44" fill="none" />
            <path d="M556 656 H576 V636" fill="none" />
          </g>
        </svg>
      );

    case "volt-audio":
      return (
        <svg
          viewBox="0 0 800 500"
          role="img"
          aria-label={alt}
          className={`w-full h-full block ${className}`}
        >
          <defs>
            <pattern id="volt-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#D4FF00" strokeWidth="0.6" strokeOpacity="0.22" />
            </pattern>
          </defs>
          <rect width="800" height="500" fill="#0B0B0B" />
          <rect width="800" height="500" fill="url(#volt-grid)" />

          {/* Diagonal Acid Lime rim beam */}
          <polygon points="0,390 800,110 800,260 0,500" fill="#D4FF00" fillOpacity="0.92" />

          {/* Brutalist Synth Chassis */}
          <rect x="112" y="96" width="584" height="316" fill="#0B0B0B" />
          <rect x="96" y="80" width="584" height="316" fill="#181818" stroke="#0B0B0B" strokeWidth="5" />
          <rect x="110" y="94" width="556" height="288" fill="#111111" stroke="#D4FF00" strokeWidth="2.5" />

          {/* Speaker Grill Circles */}
          <g fill="#0B0B0B" stroke="#D4FF00" strokeWidth="1.5">
            {Array.from({ length: 5 }).map((_, row) =>
              Array.from({ length: 5 }).map((__, col) => (
                <circle key={`${row}-${col}`} cx={155 + col * 24} cy={145 + row * 24} r="7" />
              ))
            )}
          </g>

          {/* Waveform Monitor Screen */}
          <rect x="302" y="128" width="330" height="122" fill="#D4FF00" stroke="#0B0B0B" strokeWidth="3" />
          <g stroke="#0B0B0B" strokeWidth="1" strokeOpacity="0.2">
            <line x1="302" y1="189" x2="632" y2="189" />
            <line x1="412" y1="128" x2="412" y2="250" />
            <line x1="522" y1="128" x2="522" y2="250" />
          </g>
          <polyline
            fill="none"
            stroke="#0B0B0B"
            strokeWidth="5"
            points="310,192 332,192 344,150 358,230 374,142 390,224 406,162 424,214 440,145 458,236 476,158 492,208 508,148 528,230 544,174 562,218 578,162 596,192 624,192"
          />

          {/* Tactile Rotary Knobs */}
          {[332, 412, 492, 572].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={312} r="28" fill="#F4F2EC" stroke="#0B0B0B" strokeWidth="3" />
              <circle cx={cx} cy={312} r="18" fill="#0B0B0B" />
              <line
                x1={cx}
                y1={312}
                x2={cx + (i % 2 === 0 ? 10 : -11)}
                y2={312 - 12}
                stroke={i === 1 ? "#FF2E00" : "#D4FF00"}
                strokeWidth="4"
              />
            </g>
          ))}

          {/* Red Record Key */}
          <rect x="136" y="290" width="132" height="54" fill="#FF2E00" stroke="#F4F2EC" strokeWidth="2.5" />
          <text x="155" y="323" fill="#0B0B0B" fontSize="18" fontWeight="900" fontFamily="monospace">
            REC ● 99
          </text>

          {/* Header Micro Label */}
          <text x="36" y="42" fill="#D4FF00" fontSize="14" fontWeight="700" fontFamily="monospace" letterSpacing="2">
            VOLT FIELD UNIT // MOD-04 SYNTH
          </text>
          <text x="646" y="472" fill="#0B0B0B" fontSize="14" fontWeight="900" fontFamily="monospace" letterSpacing="1">
            14 MIN SOLD
          </text>
        </svg>
      );

    case "kinetik-run":
      return (
        <svg
          viewBox="0 0 800 500"
          role="img"
          aria-label={alt}
          className={`w-full h-full block ${className}`}
        >
          <rect width="800" height="500" fill="#FF2E00" />
          {/* Perspective concrete track lines */}
          <polygon points="0,340 800,190 800,500 0,500" fill="#F4F2EC" stroke="#0B0B0B" strokeWidth="4" />
          <g stroke="#0B0B0B" strokeWidth="3">
            <line x1="0" y1="400" x2="800" y2="250" />
            <line x1="0" y1="455" x2="800" y2="305" />
            <line x1="180" y1="500" x2="430" y2="260" strokeDasharray="16 10" />
            <line x1="420" y1="500" x2="670" y2="215" strokeDasharray="16 10" />
          </g>

          {/* Giant kinetic circular halo */}
          <circle cx="400" cy="215" r="158" fill="#0B0B0B" />
          <circle cx="400" cy="215" r="120" fill="none" stroke="#D4FF00" strokeWidth="6" strokeDasharray="24 14" />
          <circle cx="400" cy="215" r="78" fill="none" stroke="#F4F2EC" strokeWidth="2.5" />

          {/* Abstract sculptural speed blade / shoe silhouette */}
          <g transform="rotate(-14 400 220)">
            <path
              d="M170,260 L265,175 L350,205 L445,148 L520,175 L615,245 L580,285 L185,295 Z"
              fill="#F4F2EC"
              stroke="#0B0B0B"
              strokeWidth="5"
            />
            <path
              d="M185,295 L580,285 L625,240 L638,266 L592,318 L180,322 Z"
              fill="#D4FF00"
              stroke="#0B0B0B"
              strokeWidth="5"
            />
            <line x1="305" y1="190" x2="405" y2="265" stroke="#FF2E00" strokeWidth="10" />
            <line x1="355" y1="175" x2="455" y2="255" stroke="#0B0B0B" strokeWidth="7" />
          </g>

          {/* Checkered brutalist finish strip */}
          <g>
            {Array.from({ length: 16 }).map((_, idx) => (
              <rect
                key={idx}
                x={idx * 50}
                y={idx % 2 === 0 ? 462 : 480}
                width="50"
                height="20"
                fill="#0B0B0B"
              />
            ))}
          </g>

          <rect x="30" y="28" width="214" height="36" fill="#0B0B0B" />
          <text x="44" y="51" fill="#D4FF00" fontSize="14" fontWeight="900" fontFamily="monospace" letterSpacing="2">
            STRIDE // 11 CITIES
          </text>
          <text x="618" y="51" fill="#0B0B0B" fontSize="22" fontWeight="900" fontFamily="monospace">
            42M+ IMP
          </text>
        </svg>
      );

    case "mono-extract":
      return (
        <svg
          viewBox="0 0 800 500"
          role="img"
          aria-label={alt}
          className={`w-full h-full block ${className}`}
        >
          <rect width="800" height="500" fill="#E8E4DA" />
          {/* Harsh noon shadow */}
          <polygon points="340,410 530,410 740,490 420,490" fill="#0B0B0B" fillOpacity="0.22" />

          {/* Stacked uncoated paper plinth */}
          <rect x="120" y="340" width="560" height="44" fill="#F4F2EC" stroke="#0B0B0B" strokeWidth="3.5" />
          <rect x="148" y="384" width="504" height="44" fill="#DCD7CA" stroke="#0B0B0B" strokeWidth="3.5" />
          <rect x="180" y="428" width="440" height="36" fill="#0B0B0B" />

          {/* Acid lime ribbon edge */}
          <rect x="92" y="348" width="616" height="14" fill="#D4FF00" stroke="#0B0B0B" strokeWidth="2" />

          {/* Cast-concrete sculptural bottle */}
          <rect x="292" y="138" width="216" height="210" fill="#BDB9AE" stroke="#0B0B0B" strokeWidth="4" />
          <rect x="292" y="138" width="68" height="210" fill="#D6D2C7" stroke="#0B0B0B" strokeWidth="3" />
          {/* Smoked obsidian glass core window */}
          <rect x="336" y="178" width="128" height="130" fill="#0B0B0B" />
          <rect x="348" y="190" width="104" height="106" fill="#F4F2EC" />
          <text x="364" y="232" fill="#0B0B0B" fontSize="22" fontWeight="900" fontFamily="sans-serif" letterSpacing="-1">
            NO.09
          </text>
          <text x="364" y="256" fill="#FF2E00" fontSize="11" fontWeight="700" fontFamily="monospace" letterSpacing="1.5">
            EXT. 50ML
          </text>
          <line x1="364" y1="270" x2="436" y2="270" stroke="#0B0B0B" strokeWidth="3" />

          {/* Monolith cap */}
          <rect x="358" y="64" width="84" height="74" fill="#0B0B0B" stroke="#0B0B0B" strokeWidth="3" />
          <rect x="358" y="64" width="22" height="74" fill="#2A2A2A" />

          {/* Blueprint dimension lines */}
          <g stroke="#0B0B0B" strokeWidth="1.5">
            <line x1="250" y1="64" x2="250" y2="348" />
            <line x1="240" y1="64" x2="260" y2="64" />
            <line x1="240" y1="348" x2="260" y2="348" />
            <line x1="540" y1="138" x2="540" y2="348" />
            <line x1="530" y1="138" x2="550" y2="138" />
            <line x1="530" y1="348" x2="550" y2="348" />
          </g>
          <text x="166" y="212" fill="#0B0B0B" fontSize="12" fontWeight="700" fontFamily="monospace">
            164 MM
          </text>
          <text x="560" y="246" fill="#0B0B0B" fontSize="12" fontWeight="700" fontFamily="monospace">
            BATCH #048
          </text>

          {/* Red Seal Stamp */}
          <circle cx="628" cy="116" r="46" fill="#FF2E00" stroke="#0B0B0B" strokeWidth="3" />
          <text x="598" y="112" fill="#0B0B0B" fontSize="11" fontWeight="900" fontFamily="monospace">
            D&amp;AD
          </text>
          <text x="592" y="128" fill="#F4F2EC" fontSize="11" fontWeight="900" fontFamily="monospace">
            SHORT
          </text>
        </svg>
      );

    case "pulse-festival":
      return (
        <svg
          viewBox="0 0 800 500"
          role="img"
          aria-label={alt}
          className={`w-full h-full block ${className}`}
        >
          <rect width="800" height="500" fill="#0B0B0B" />
          {/* Ambient red haze cones */}
          <polygon points="150,0 260,0 320,400 90,400" fill="#FF2E00" fillOpacity="0.16" />
          <polygon points="360,0 440,0 500,400 300,400" fill="#FFFFFF" fillOpacity="0.09" />
          <polygon points="540,0 650,0 710,400 480,400" fill="#FF2E00" fillOpacity="0.2" />

          {/* Monolithic vertical LED bars */}
          {[
            { x: 100, w: 30, h: 310, c: "#FF2E00" },
            { x: 162, w: 18, h: 250, c: "#F4F2EC" },
            { x: 212, w: 46, h: 340, c: "#FF2E00" },
            { x: 292, w: 20, h: 210, c: "#D4FF00" },
            { x: 348, w: 58, h: 365, c: "#F4F2EC" },
            { x: 438, w: 28, h: 280, c: "#FF2E00" },
            { x: 498, w: 44, h: 330, c: "#F4F2EC" },
            { x: 576, w: 22, h: 230, c: "#D4FF00" },
            { x: 632, w: 56, h: 350, c: "#FF2E00" },
          ].map((bar, i) => (
            <g key={i}>
              <rect x={bar.x} y={40} width={bar.w} height={bar.h} fill={bar.c} />
              {/* Wet concrete floor reflection */}
              <rect
                x={bar.x}
                y={400}
                width={bar.w}
                height={Math.round(bar.h * 0.25)}
                fill={bar.c}
                fillOpacity="0.28"
              />
            </g>
          ))}

          {/* Horizon floor rule */}
          <line x1="0" y1="396" x2="800" y2="396" stroke="#F4F2EC" strokeWidth="2.5" />

          {/* Crowd bar silhouette */}
          <rect x="0" y="378" width="800" height="18" fill="#0B0B0B" />

          <text x="36" y="458" fill="#F4F2EC" fontSize="14" fontWeight="700" fontFamily="monospace" letterSpacing="2">
            MONOLITH STAGE // 134 BPM
          </text>
          <text x="580" y="458" fill="#D4FF00" fontSize="14" fontWeight="700" fontFamily="monospace" letterSpacing="2">
            30,000 LIVE
          </text>
        </svg>
      );

    case "koma-press":
      return (
        <svg
          viewBox="0 0 800 500"
          role="img"
          aria-label={alt}
          className={`w-full h-full block ${className}`}
        >
          <rect width="800" height="500" fill="#F4F2EC" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const x = 64 + i * 96;
            const colors = ["#0B0B0B", "#D4FF00", "#E8E4DA", "#FF2E00", "#0B0B0B", "#F4F2EC", "#D4FF00"];
            const txtColors = ["#F4F2EC", "#0B0B0B", "#0B0B0B", "#0B0B0B", "#D4FF00", "#0B0B0B", "#0B0B0B"];
            return (
              <g key={i}>
                <rect x={x} y={62 + (i % 2) * 34} width="78" height={376 - (i % 2) * 34} fill={colors[i]} stroke="#0B0B0B" strokeWidth="4" />
                <text
                  x={x + 45}
                  y={160}
                  fill={txtColors[i]}
                  fontSize="24"
                  fontWeight="900"
                  fontFamily="monospace"
                  transform={`rotate(90 ${x + 45} 160)`}
                >
                  VOL. 0{i + 1} — KOMA
                </text>
              </g>
            );
          })}
        </svg>
      );

    default:
      return (
        <svg
          viewBox="0 0 800 500"
          role="img"
          aria-label={alt}
          className={`w-full h-full block ${className}`}
        >
          <rect width="800" height="500" fill="#D4FF00" />
          {[40, 90, 140, 190, 240, 290, 340].map((r, i) => (
            <circle
              key={r}
              cx="400"
              cy="250"
              r={r}
              fill="none"
              stroke="#0B0B0B"
              strokeWidth={i % 2 === 0 ? 10 : 4}
            />
          ))}
          <rect x="260" y="205" width="280" height="90" fill="#0B0B0B" />
          <text x="292" y="264" fill="#D4FF00" fontSize="42" fontWeight="900" fontFamily="monospace">
            99.4 FM
          </text>
          <circle cx="690" cy="90" r="30" fill="#FF2E00" stroke="#0B0B0B" strokeWidth="4" />
        </svg>
      );
  }
}

interface TeamPortraitArtProps {
  id: string;
  backdrop: "paper" | "lime" | "concrete" | "red";
  alt: string;
  className?: string;
}

export function TeamPortraitArt({
  id,
  backdrop,
  alt,
  className = "",
}: TeamPortraitArtProps) {
  const bgMap = {
    paper: "#F4F2EC",
    lime: "#D4FF00",
    concrete: "#D6D3CB",
    red: "#FF2E00",
  };
  const bg = bgMap[backdrop];

  return (
    <svg
      viewBox="0 0 360 460"
      role="img"
      aria-label={alt}
      className={`w-full h-full block ${className}`}
    >
      <defs>
        <pattern id={`dots-${id}`} width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.4" fill="#0B0B0B" fillOpacity="0.16" />
        </pattern>
      </defs>
      <rect width="360" height="460" fill={bg} />
      <rect width="360" height="460" fill={`url(#dots-${id})`} />

      {/* Brutalist graphic halo / offset backdrop frame */}
      {id === "raya" && (
        <>
          <rect x="44" y="42" width="220" height="220" fill="#0B0B0B" />
          <circle cx="220" cy="180" r="96" fill="#D4FF00" stroke="#0B0B0B" strokeWidth="4" />
          {/* Architectural shoulder silhouette */}
          <path d="M52,460 L78,308 L282,308 L314,460 Z" fill="#0B0B0B" />
          <path d="M138,308 L180,382 L222,308 Z" fill="#F4F2EC" />
          {/* Neck & Head */}
          <rect x="158" y="254" width="44" height="62" fill="#0B0B0B" />
          <path d="M116,138 C116,74 244,74 244,138 L244,244 C244,274 116,274 116,244 Z" fill="#0B0B0B" />
          <ellipse cx="180" cy="196" rx="54" ry="68" fill="#F4F2EC" stroke="#0B0B0B" strokeWidth="4" />
          {/* Bob hair geometric cut */}
          <path d="M120,178 C120,104 240,104 240,178 L240,148 L120,162 Z" fill="#0B0B0B" />
          {/* Rimless geometric glasses */}
          <rect x="136" y="182" width="38" height="22" fill="none" stroke="#0B0B0B" strokeWidth="4" />
          <rect x="186" y="182" width="38" height="22" fill="none" stroke="#0B0B0B" strokeWidth="4" />
          <line x1="174" y1="193" x2="186" y2="193" stroke="#0B0B0B" strokeWidth="4" />
          <circle cx="155" cy="193" r="4" fill="#0B0B0B" />
          <circle cx="205" cy="193" r="4" fill="#0B0B0B" />
          <line x1="164" y1="234" x2="196" y2="232" stroke="#0B0B0B" strokeWidth="4" />
        </>
      )}

      {id === "milo" && (
        <>
          <polygon points="36,38 326,110 296,356 20,280" fill="#0B0B0B" />
          {/* Mock-neck silhouette */}
          <path d="M40,460 L82,312 L278,312 L320,460 Z" fill="#0B0B0B" stroke="#F4F2EC" strokeWidth="3" />
          <rect x="148" y="266" width="64" height="58" fill="#0B0B0B" />
          {/* Head */}
          <ellipse cx="180" cy="188" rx="58" ry="70" fill="#F4F2EC" stroke="#0B0B0B" strokeWidth="4" />
          {/* Sharp angular hair */}
          <polygon points="118,162 146,102 222,96 244,158 212,142 152,146" fill="#0B0B0B" />
          {/* Chunky acetate frames */}
          <rect x="132" y="174" width="42" height="28" fill="#D4FF00" stroke="#0B0B0B" strokeWidth="6" />
          <rect x="186" y="174" width="42" height="28" fill="#D4FF00" stroke="#0B0B0B" strokeWidth="6" />
          <line x1="174" y1="186" x2="186" y2="186" stroke="#0B0B0B" strokeWidth="6" />
          <line x1="166" y1="228" x2="198" y2="224" stroke="#0B0B0B" strokeWidth="4" />
          {/* Floating red graphic square */}
          <rect x="256" y="42" width="62" height="62" fill="#FF2E00" stroke="#0B0B0B" strokeWidth="4" />
        </>
      )}

      {id === "toma" && (
        <>
          <line x1="0" y1="140" x2="360" y2="140" stroke="#0B0B0B" strokeWidth="2.5" />
          <line x1="180" y1="0" x2="180" y2="460" stroke="#0B0B0B" strokeWidth="1.5" strokeDasharray="8 6" />
          <circle cx="180" cy="190" r="126" fill="#F4F2EC" stroke="#0B0B0B" strokeWidth="4" />
          {/* Utility Jacket */}
          <path d="M44,460 L66,304 L294,304 L316,460 Z" fill="#2A2A2A" stroke="#0B0B0B" strokeWidth="4" />
          <line x1="180" y1="304" x2="180" y2="460" stroke="#0B0B0B" strokeWidth="4" />
          <rect x="96" y="366" width="56" height="44" fill="#D4FF00" stroke="#0B0B0B" strokeWidth="3" />
          {/* Neck & Head */}
          <rect x="156" y="256" width="48" height="58" fill="#F4F2EC" stroke="#0B0B0B" strokeWidth="4" />
          <ellipse cx="180" cy="188" rx="55" ry="68" fill="#F4F2EC" stroke="#0B0B0B" strokeWidth="4" />
          {/* Hair block */}
          <path d="M122,168 C122,98 238,98 238,168 L238,144 L172,156 L122,140 Z" fill="#0B0B0B" />
          {/* Minimalist intense eyes */}
          <rect x="148" y="182" width="16" height="8" fill="#0B0B0B" />
          <rect x="196" y="182" width="16" height="8" fill="#0B0B0B" />
          <line x1="142" y1="170" x2="168" y2="173" stroke="#0B0B0B" strokeWidth="4" />
          <line x1="192" y1="173" x2="218" y2="170" stroke="#0B0B0B" strokeWidth="4" />
          <line x1="168" y1="226" x2="192" y2="226" stroke="#0B0B0B" strokeWidth="4" />
        </>
      )}

      {id === "nina" && (
        <>
          <rect x="46" y="48" width="268" height="240" fill="#0B0B0B" />
          <polygon points="180,58 310,278 50,278" fill="#D4FF00" stroke="#0B0B0B" strokeWidth="4" />
          {/* Sculptural cream collar shirt */}
          <path d="M46,460 L80,308 L280,308 L314,460 Z" fill="#F4F2EC" stroke="#0B0B0B" strokeWidth="4" />
          <polygon points="118,308 180,378 242,308" fill="#0B0B0B" />
          {/* Neck & Head */}
          <rect x="158" y="254" width="44" height="62" fill="#0B0B0B" />
          {/* Hair halo */}
          <circle cx="180" cy="158" r="76" fill="#0B0B0B" />
          <ellipse cx="180" cy="192" rx="54" ry="66" fill="#2A2A2A" stroke="#0B0B0B" strokeWidth="4" />
          {/* Geometric gold/lime hoops */}
          <circle cx="122" cy="216" r="18" fill="none" stroke="#D4FF00" strokeWidth="6" />
          <circle cx="238" cy="216" r="18" fill="none" stroke="#D4FF00" strokeWidth="6" />
          {/* Features */}
          <circle cx="159" cy="186" r="5" fill="#F4F2EC" />
          <circle cx="201" cy="186" r="5" fill="#F4F2EC" />
          <path d="M162,226 Q180,240 198,226" fill="none" stroke="#D4FF00" strokeWidth="4.5" />
        </>
      )}

      {/* Corner editorial frame marks */}
      <rect x="14" y="14" width="332" height="432" fill="none" stroke="#0B0B0B" strokeWidth="2.5" />
    </svg>
  );
}
