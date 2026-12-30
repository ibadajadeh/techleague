"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Bot,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Send,
  Wrench,
  X,
} from "lucide-react";
import { useNexus } from "@/context/NexusContext";
import { MULTI_AGENTS } from "@/data/nexusData";
import type { ToolTraceItem } from "@/app/api/agent-chat/route";

interface StrategyComparisonRow {
  scenario: string;
  name: string;
  avg_monthly_profit: number;
  margin_pct: number;
  meets_target: boolean;
  prob_meet_target: number;
  p10: number;
  p90: number;
  one_off_cost: number;
  risk_index: number;
  feasible: boolean;
  score: number;
}

interface StrategyRecommendation {
  scenario: string;
  name: string;
  meets_target?: boolean;
  evidence?: {
    metrics?: StrategyComparisonRow;
    assumptions?: string[];
    risks?: Array<{ risk?: string; score?: number; level?: string }>;
    sources?: string[];
  };
  limitations?: string[];
}

interface ChatMessage {
  id: string;
  sender: "user" | "agent";
  text: string;
  traces?: ToolTraceItem[];
  agentIds?: string[];
  engine?: string;
  comparison?: StrategyComparisonRow[];
  recommendation?: StrategyRecommendation | null;
  timestamp: string;
}

const formatIdrShort = (value: number) =>
  `Rp${Math.round(value / 1e6).toLocaleString("id-ID")} jt`;

const formatPercent = (value: number, digits = 0) =>
  `${(value * 100).toFixed(digits)}%`;

function StrategyComparisonCard({
  comparison,
  recommendation,
}: {
  comparison?: StrategyComparisonRow[];
  recommendation?: StrategyRecommendation | null;
}) {
  if (!comparison || comparison.length === 0) return null;

  const bestMetrics = recommendation?.evidence?.metrics;

  return (
    <div className="pt-3 mt-3 border-t-2 border-[#09090b] space-y-3">
      <div className="nb-mono text-[11px] font-bold uppercase text-[#09090b]/70">
        Komparasi Strategi
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-2 border-[#09090b] text-xs">
          <thead>
            <tr className="bg-[#c4b5fd] text-[#09090b]">
              <th className="border-b-2 border-r-2 border-[#09090b] px-2 py-1.5 text-left">
                Skenario
              </th>
              <th className="border-b-2 border-r-2 border-[#09090b] px-2 py-1.5 text-right">
                Laba/bln
              </th>
              <th className="border-b-2 border-r-2 border-[#09090b] px-2 py-1.5 text-right">
                Margin
              </th>
              <th className="border-b-2 border-r-2 border-[#09090b] px-2 py-1.5 text-center">
                Target
              </th>
              <th className="border-b-2 border-r-2 border-[#09090b] px-2 py-1.5 text-right">
                P(target)
              </th>
              <th className="border-b-2 border-r-2 border-[#09090b] px-2 py-1.5 text-right">
                P10–P90
              </th>
              <th className="border-b-2 border-r-2 border-[#09090b] px-2 py-1.5 text-right">
                Risiko
              </th>
              <th className="border-b-2 border-[#09090b] px-2 py-1.5 text-right">
                Skor
              </th>
            </tr>
          </thead>
          <tbody className="nb-mono">
            {comparison.map((row) => {
              const isBest = row.scenario === recommendation?.scenario;
              return (
                <tr
                  key={row.scenario}
                  className={isBest ? "bg-[#00e59b]/40" : "bg-white"}
                >
                  <td className="border-t-2 border-r-2 border-[#09090b] px-2 py-1.5 font-bold">
                    {row.scenario} — {row.name}
                    {isBest && (
                      <span className="ml-2 inline-block border border-[#09090b] bg-[#ffe500] px-1 text-[9px] font-bold">
                        Rekomendasi
                      </span>
                    )}
                  </td>
                  <td className="border-t-2 border-r-2 border-[#09090b] px-2 py-1.5 text-right">
                    {formatIdrShort(row.avg_monthly_profit)}
                  </td>
                  <td className="border-t-2 border-r-2 border-[#09090b] px-2 py-1.5 text-right">
                    {row.margin_pct.toFixed(2)}%
                  </td>
                  <td className="border-t-2 border-r-2 border-[#09090b] px-2 py-1.5 text-center">
                    {row.meets_target ? "Tercapai" : "Belum"}
                  </td>
                  <td className="border-t-2 border-r-2 border-[#09090b] px-2 py-1.5 text-right">
                    {formatPercent(row.prob_meet_target)}
                  </td>
                  <td className="border-t-2 border-r-2 border-[#09090b] px-2 py-1.5 text-right">
                    {formatIdrShort(row.p10)}–{formatIdrShort(row.p90)}
                  </td>
                  <td className="border-t-2 border-r-2 border-[#09090b] px-2 py-1.5 text-right">
                    {formatPercent(row.risk_index)}
                  </td>
                  <td className="border-t-2 border-[#09090b] px-2 py-1.5 text-right font-bold">
                    {row.score}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="nb-mono text-[10px] font-bold text-[#09090b]/50">
        Sumber angka: engine analitik deterministik (berbasis data demo/sintetis,
        bukan data bisnis asli).
      </div>

      {recommendation && (
        <div className="nb-box-sm bg-[#ffe500] px-3.5 py-3">
          <div className="nb-mono text-[11px] font-bold uppercase text-[#09090b]/70">
            Rekomendasi Strategi Terbaik
          </div>
          <div className="text-sm font-bold text-[#09090b] mt-1">
            Skenario {recommendation.scenario} — {recommendation.name}
          </div>

          {bestMetrics && (
            <div className="text-xs font-medium text-[#09090b]/85 mt-1.5">
              Peluang capai target{" "}
              <strong>{formatPercent(bestMetrics.prob_meet_target)}</strong> •
              Margin <strong>{bestMetrics.margin_pct.toFixed(2)}%</strong> •
              Indeks risiko <strong>{formatPercent(bestMetrics.risk_index)}</strong>{" "}
              • Skor kelayakan <strong>{bestMetrics.score}</strong>
            </div>
          )}

          {recommendation.evidence?.risks &&
            recommendation.evidence.risks.length > 0 && (
              <div className="mt-2">
                <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/60">
                  Risiko Utama
                </div>
                <ul className="mt-1 space-y-1">
                  {recommendation.evidence.risks.map((risk, i) => (
                    <li
                      key={i}
                      className="text-xs font-medium text-[#09090b]/85 flex items-start gap-2"
                    >
                      <span className="nb-mono font-bold text-[#2563eb] mt-0.5">
                        ■
                      </span>
                      <span>
                        {risk.risk}
                        {typeof risk.score === "number" &&
                          ` (skor ${risk.score}${risk.level ? `, ${risk.level}` : ""})`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          {recommendation.limitations &&
            recommendation.limitations.length > 0 && (
              <div className="mt-2">
                <div className="nb-mono text-[10px] font-bold uppercase text-[#09090b]/60">
                  Keterbatasan
                </div>
                <ul className="mt-1 space-y-1">
                  {recommendation.limitations.map((item, i) => (
                    <li
                      key={i}
                      className="text-xs font-medium text-[#09090b]/85 flex items-start gap-2"
                    >
                      <span className="nb-mono font-bold text-[#09090b]/40 mt-0.5">
                        –
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
        </div>
      )}
    </div>
  );
}

const STARTER_PROMPTS = [
  {
    title: "Optimasi Margin +10%",
    prompt:
      "Analisis performa 6 bulan terakhir. Buat 3 skenario untuk menaikkan margin 10% dalam 6 bulan tanpa PHK dan tanpa menurunkan kualitas.",
  },
  {
    title: "Kondisi & Berita Terkini",
    prompt: "Gimana kondisi perusahaan dan berita bisnis sekarang?",
  },
  {
    title: "Audit Biaya & Tekanan Margin",
    prompt:
      "Pos biaya mana yang paling menekan margin saat ini dan langkah efisiensi apa yang paling aman?",
  },
  {
    title: "Evaluasi Risiko Pasokan",
    prompt:
      "Apa risiko utama jika harga bahan baku naik 5% di kuartal depan, dan apa rencana mitigasinya?",
  },
];

function FormattedAgentText({ content }: { content: string }) {
  const lines = content.split("\n");

  const renderInlineBold = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-bold text-[#09090b]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-2 text-sm font-medium text-[#09090b]/90 leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        if (trimmed.startsWith("### ")) {
          return (
            <h4
              key={idx}
              className="text-sm font-bold uppercase text-[#09090b] pt-2 first:pt-0"
            >
              {trimmed.replace("### ", "")}
            </h4>
          );
        }

        if (trimmed.startsWith("- ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="nb-mono font-bold text-[#2563eb] mt-0.5">■</span>
              <span>{renderInlineBold(trimmed.slice(2))}</span>
            </div>
          );
        }

        if (trimmed.startsWith("> ")) {
          return (
            <div
              key={idx}
              className="border-l-[3px] border-[#09090b] pl-3 py-1.5 text-xs font-semibold text-[#09090b] bg-[#ffe500]/60"
            >
              {renderInlineBold(trimmed.slice(2))}
            </div>
          );
        }

        return <p key={idx}>{renderInlineBold(trimmed)}</p>;
      })}
    </div>
  );
}

export default function AgentsPage() {
  const {
    permissions,
    noLayoffs,
    setNoLayoffs,
    keepQuality,
    setKeepQuality,
    recordAgentChatRun,
  } = useNexus();

  const [mode, setMode] = useState<"auto" | "custom">("auto");
  const [selectedAgentIds, setSelectedAgentIds] = useState<string[]>([
    "orchestrator",
    "financial",
    "forecast",
  ]);
  const [showGuide, setShowGuide] = useState(false);
  const [promptInput, setPromptInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [openTraceIds, setOpenTraceIds] = useState<Record<string, boolean>>({});
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const msgCounterRef = useRef(0);

  useEffect(() => {
    let active = true;
    fetch("/api/agent-chat", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { messages?: ChatMessage[] }) => {
        if (active && Array.isArray(data.messages) && data.messages.length > 0) {
          setMessages(data.messages);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const toggleAgent = (id: string) => {
    setSelectedAgentIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const toggleTrace = (msgId: string) => {
    setOpenTraceIds((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const sendPrompt = async (customText?: string) => {
    const textToSend = (customText ?? promptInput).trim();
    if (!textToSend || isSending || !permissions.canRunAgents) return;

    const nowLabel = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });

    msgCounterRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${msgCounterRef.current}`,
      sender: "user",
      text: textToSend,
      timestamp: nowLabel,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setPromptInput("");
    setIsSending(true);

    try {
      const res = await fetch("/api/agent-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textToSend,
          mode,
          selectedAgentIds,
          constraints: { noLayoffs, keepQuality },
        }),
      });

      const data = (await res.json()) as {
        answer?: string;
        traces?: ToolTraceItem[];
        agentIds?: string[];
        engine?: string;
        comparison?: StrategyComparisonRow[];
        recommendation?: StrategyRecommendation | null;
        error?: string;
      };

      msgCounterRef.current += 1;
      const agentMsgId = `a-${msgCounterRef.current}`;
      const agentMsg: ChatMessage = {
        id: agentMsgId,
        sender: "agent",
        text:
          data.answer ||
          data.error ||
          "Tidak ada respons dari agent. Silakan coba lagi.",
        traces: data.traces || [],
        agentIds: data.agentIds || [],
        engine: data.engine,
        comparison: data.comparison || [],
        recommendation: data.recommendation ?? null,
        timestamp: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, agentMsg]);
      setOpenTraceIds((prev) => ({ ...prev, [agentMsgId]: false }));

      if (data.agentIds && data.agentIds.length > 0) {
        recordAgentChatRun(data.agentIds, textToSend);
      }
    } catch {
      msgCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${msgCounterRef.current}`,
          sender: "agent",
          text: "Terjadi kendala saat menghubungi server agent. Pastikan server berjalan normal.",
          timestamp: nowLabel,
        },
      ]);
    } finally {
      setIsSending(false);
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 80);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendPrompt();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Neo-Brutalist Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="nb-badge bg-[#00e59b] text-[#09090b] px-2.5 py-0.5 text-[11px]">
            8 AI Agent &amp; Orkestrasi
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#09090b] mt-2 tracking-tight">
            NEXUS AI Agent
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#09090b]/80 mt-0.5">
            Tanya kondisi bisnis, jalankan simulasi, atau pilih agent secara
            manual.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="nb-btn bg-[#ffe500] text-[#09090b] px-3.5 py-2 text-xs"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{showGuide ? "Tutup Daftar Agent" : "Lihat 8 Agent"}</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                void fetch("/api/agent-chat", { method: "DELETE" });
              }}
              className="nb-btn bg-white text-[#09090b] px-3.5 py-2 text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Chat Baru</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Agent Directory */}
      {showGuide && (
        <div className="nb-box-lg bg-white p-5 space-y-4">
          <div className="flex items-center justify-between border-b-[3px] border-[#09090b] pb-3">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#09090b]">
                Daftar 8 Agent Spesialis NEXUS
              </h2>
              <p className="text-xs font-medium text-[#09090b]/75 mt-0.5">
                Klik &ldquo;Pakai Contoh&rdquo; untuk langsung mengisi prompt ke
                kotak chat.
              </p>
            </div>
            <button
              type="button"
              aria-label="Tutup daftar agent"
              onClick={() => setShowGuide(false)}
              className="p-1.5 border-2 border-[#09090b] bg-[#f4f0e4] text-[#09090b] hover:bg-[#ffe500]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {MULTI_AGENTS.map((agent) => (
              <div
                key={agent.id}
                className="nb-box-sm p-3.5 bg-[#fffdf5] flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#09090b]">
                      {agent.name}
                    </span>
                    <span className="nb-badge bg-[#c4b5fd] text-[#09090b] px-1.5 py-0.5 text-[10px]">
                      {agent.role}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#09090b]/80 mt-1.5 leading-relaxed">
                    {agent.bestFor}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#09090b]/25">
                  <span className="nb-mono text-[10px] font-bold text-[#09090b]/65 truncate max-w-[180px]">
                    {agent.toolUsed}
                  </span>
                  <button
                    type="button"
                    disabled={!permissions.canRunAgents}
                    onClick={() => {
                      setPromptInput(agent.samplePrompt);
                      setShowGuide(false);
                    }}
                    className="nb-mono text-xs font-bold text-[#2563eb] hover:bg-[#ffe500] hover:text-[#09090b] px-2 py-0.5 border border-transparent hover:border-[#09090b] shrink-0"
                  >
                    Pakai Contoh
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Single-Column Chat Container */}
      <div className="nb-box-lg bg-white flex flex-col min-h-[560px] max-h-[76vh]">
        {/* Brutalist Status Strip */}
        <div className="px-5 py-3 bg-[#09090b] text-white border-b-[3px] border-[#09090b] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-[#ffe500]" />
            <span className="nb-mono font-bold uppercase text-[#ffe500]">
              {mode === "auto"
                ? "Otomatis Multi-Agent"
                : `Mode Manual (${selectedAgentIds.length} agent dipilih)`}
            </span>
          </div>
          <span className="nb-mono text-[11px] font-bold text-[#00e59b]">
            TERHUBUNG: NEON DB &amp; LIVE NEWS
          </span>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6 bg-[#fffdf5]">
          {messages.length === 0 ? (
            <div className="max-w-2xl mx-auto py-8 space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-xl font-bold text-[#09090b]">
                  Ada yang bisa dibantu analisis hari ini?
                </h2>
                <p className="text-xs sm:text-sm font-medium text-[#09090b]/75">
                  Ketik pertanyaan bebas di bawah atau pilih salah satu topik
                  cepat ini.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {STARTER_PROMPTS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    disabled={!permissions.canRunAgents}
                    onClick={() => void sendPrompt(item.prompt)}
                    className="nb-card-interactive text-left p-4 bg-white hover:bg-[#ffe500] disabled:opacity-50"
                  >
                    <div className="text-xs font-bold uppercase text-[#09090b]">
                      {item.title}
                    </div>
                    <div className="text-xs font-medium text-[#09090b]/80 mt-1.5 line-clamp-2 leading-relaxed">
                      {item.prompt}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              if (msg.sender === "user") {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[80%] nb-box-sm bg-[#2563eb] text-white px-4 py-3 text-sm font-medium leading-relaxed">
                      <div>{msg.text}</div>
                      <div className="nb-mono text-[10px] font-bold text-[#ffe500] mt-1.5 text-right">
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                );
              }

              const tracesOpen = Boolean(openTraceIds[msg.id]);

              return (
                <div key={msg.id} className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="nb-badge bg-[#ffe500] text-[#09090b] px-2 py-0.5 text-[10px]">
                      NEXUS
                    </span>
                    <span className="nb-mono text-[11px] font-bold text-[#09090b]/70">
                      {msg.timestamp}
                    </span>
                    {msg.traces && msg.traces.length > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleTrace(msg.id)}
                        className="nb-badge bg-white text-[#09090b] px-2 py-0.5 text-[10px] hover:bg-[#c4b5fd]"
                      >
                        <Wrench className="w-3 h-3" />
                        <span>{msg.traces.length} proses agent</span>
                        {tracesOpen ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                      </button>
                    )}
                  </div>

                  {tracesOpen && msg.traces && msg.traces.length > 0 && (
                    <div className="nb-box-sm bg-[#f4f0e4] divide-y-[2px] divide-[#09090b] overflow-hidden">
                      {msg.traces.map((tr) => (
                        <div key={tr.agentId} className="p-3 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#09090b]">
                              {tr.agentName}
                            </span>
                            <span className="nb-mono text-[11px] font-bold text-[#2563eb]">
                              {tr.toolName} • {tr.durationMs} ms
                            </span>
                          </div>
                          <div className="font-medium text-[#09090b]/85">
                            {tr.output}
                          </div>
                          <div className="nb-mono text-[10px] font-bold text-[#09090b]/60">
                            Sumber: {tr.dataSource}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="nb-box-sm bg-white px-4 py-4">
                    <FormattedAgentText content={msg.text} />

                    <StrategyComparisonCard
                      comparison={msg.comparison}
                      recommendation={msg.recommendation}
                    />

                    {msg.engine !== "nexus-python-conversational" && (
                      <div className="pt-3 mt-3 border-t-2 border-[#09090b] flex flex-wrap items-center gap-3 text-xs">
                        <Link
                          href="/simulations"
                          className="nb-mono font-bold text-[#2563eb] hover:bg-[#ffe500] hover:text-[#09090b] px-2 py-0.5 border border-transparent hover:border-[#09090b]"
                        >
                          Buka Lab Simulasi →
                        </Link>
                        <Link
                          href="/approvals"
                          className="nb-mono font-bold text-[#09090b] hover:bg-[#00e59b] px-2 py-0.5 border border-transparent hover:border-[#09090b]"
                        >
                          Ajukan ke Persetujuan →
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {isSending && (
            <div className="nb-badge bg-[#ffe500] text-[#09090b] px-3 py-1.5 text-xs">
              <span className="w-2.5 h-2.5 bg-[#09090b] nb-blink" />
              <span>Sedang memproses dengan NEXUS Multi-Agent...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Brutalist Composer */}
        <div className="p-4 border-t-[3px] border-[#09090b] bg-[#f4f0e4] space-y-3">
          {!permissions.canRunAgents && (
            <div className="text-xs font-bold text-[#09090b] bg-[#ff6b9d] border-2 border-[#09090b] px-3 py-2">
              Peran Anda ({permissions.role}) tidak memiliki izin menjalankan
              agent.
            </div>
          )}

          {mode === "custom" && (
            <div className="flex flex-wrap items-center gap-2">
              {MULTI_AGENTS.map((agent) => {
                const checked = selectedAgentIds.includes(agent.id);
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => toggleAgent(agent.id)}
                    className={`nb-tab px-2.5 py-1 text-xs font-bold ${
                      checked ? "nb-tab-active" : "nb-tab-inactive"
                    }`}
                  >
                    {agent.name.replace(" Agent", "")}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex gap-2.5 items-end">
            <textarea
              rows={2}
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={!permissions.canRunAgents || isSending}
              placeholder="Tulis pertanyaan atau instruksi Anda di sini..."
              className="nb-input flex-1 px-4 py-2.5 text-sm font-medium resize-none"
            />
            <button
              type="button"
              onClick={() => void sendPrompt()}
              disabled={
                !promptInput.trim() || isSending || !permissions.canRunAgents
              }
              aria-label="Kirim prompt"
              className="nb-btn h-11 px-5 bg-[#2563eb] text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>Kirim</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#09090b]">
            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Mode AI Agent"
                value={mode}
                onChange={(e) => setMode(e.target.value as "auto" | "custom")}
                disabled={!permissions.canRunAgents}
                className="nb-input text-xs font-bold px-2.5 py-1 cursor-pointer"
              >
                <option value="auto">Otomatis Multi-Agent</option>
                <option value="custom">
                  Pilih Agent Manual ({selectedAgentIds.length})
                </option>
              </select>

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noLayoffs}
                  onChange={(e) => setNoLayoffs(e.target.checked)}
                  disabled={!permissions.canRunAgents}
                  className="w-4 h-4 accent-[#09090b]"
                />
                <span>Tanpa PHK</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={keepQuality}
                  onChange={(e) => setKeepQuality(e.target.checked)}
                  disabled={!permissions.canRunAgents}
                  className="w-4 h-4 accent-[#09090b]"
                />
                <span>Jaga Mutu</span>
              </label>
            </div>

            <span className="nb-mono text-[11px] font-bold text-[#09090b]/70">
              Enter kirim • Shift+Enter baris baru
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
