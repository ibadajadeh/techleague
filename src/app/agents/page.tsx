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
    <div className="pt-4 mt-4 border-t border-[#E2E8F0] space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Komparasi Strategi
        </span>
        <span className="text-[11px] text-[#64748B]">
          Engine analitik deterministik (data demo/sintetis)
        </span>
      </div>

      <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
              <th className="px-3 py-2 text-left font-medium">Skenario</th>
              <th className="px-3 py-2 text-right font-medium">Laba/bln</th>
              <th className="px-3 py-2 text-right font-medium">Margin</th>
              <th className="px-3 py-2 text-center font-medium">Target</th>
              <th className="px-3 py-2 text-right font-medium">P(target)</th>
              <th className="px-3 py-2 text-right font-medium">P10–P90</th>
              <th className="px-3 py-2 text-right font-medium">Risiko</th>
              <th className="px-3 py-2 text-right font-medium">Skor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] bi-tabular">
            {comparison.map((row) => {
              const isBest = row.scenario === recommendation?.scenario;
              return (
                <tr
                  key={row.scenario}
                  className={isBest ? "bg-[#10B981]/[0.05]" : "bg-white"}
                >
                  <td className="px-3 py-2 font-medium text-[#0F172A]">
                    {row.scenario} — {row.name}
                    {isBest && (
                      <span className="ml-2 inline-block rounded bg-[#10B981]/15 text-[#047857] px-1.5 py-0.5 text-[10px] font-medium">
                        Rekomendasi
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right text-[#0F172A]">
                    {formatIdrShort(row.avg_monthly_profit)}
                  </td>
                  <td className="px-3 py-2 text-right text-[#0F172A]">
                    {row.margin_pct.toFixed(2)}%
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span
                      className={
                        row.meets_target
                          ? "text-[#10B981] font-medium"
                          : "text-[#64748B]"
                      }
                    >
                      {row.meets_target ? "Tercapai" : "Belum"}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right text-[#0F172A]">
                    {formatPercent(row.prob_meet_target)}
                  </td>
                  <td className="px-3 py-2 text-right text-[#64748B]">
                    {formatIdrShort(row.p10)}–{formatIdrShort(row.p90)}
                  </td>
                  <td className="px-3 py-2 text-right text-[#64748B]">
                    {formatPercent(row.risk_index)}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-[#0F172A]">
                    {row.score}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {recommendation && (
        <div className="rounded-md border border-[#10B981]/40 bg-white p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
              Rekomendasi Strategi Terbaik
            </span>
            {bestMetrics && (
              <span className="text-xs font-semibold text-[#10B981] bi-tabular">
                Skor {bestMetrics.score}
              </span>
            )}
          </div>
          <div className="text-sm font-semibold text-[#0F172A]">
            Skenario {recommendation.scenario} — {recommendation.name}
          </div>

          {bestMetrics && (
            <div className="text-xs text-[#64748B] bi-tabular">
              Peluang capai target{" "}
              <strong className="text-[#0F172A]">
                {formatPercent(bestMetrics.prob_meet_target)}
              </strong>{" "}
              • Margin{" "}
              <strong className="text-[#0F172A]">
                {bestMetrics.margin_pct.toFixed(2)}%
              </strong>{" "}
              • Indeks risiko{" "}
              <strong className="text-[#0F172A]">
                {formatPercent(bestMetrics.risk_index)}
              </strong>
            </div>
          )}

          {recommendation.evidence?.risks &&
            recommendation.evidence.risks.length > 0 && (
              <div className="pt-1">
                <div className="text-[11px] font-medium text-[#64748B]">
                  Risiko Utama:
                </div>
                <ul className="mt-1 space-y-1 text-xs text-[#64748B]">
                  {recommendation.evidence.risks.map((risk, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#F59E0B] mt-0.5">•</span>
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
              <div className="pt-1 text-[11px] text-[#64748B]">
                Keterbatasan: {recommendation.limitations.join(" • ")}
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
          <strong key={i} className="font-semibold text-[#0F172A]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-2 text-sm text-[#0F172A]/85 leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        if (trimmed.startsWith("### ")) {
          return (
            <h4
              key={idx}
              className="text-sm font-semibold text-[#0F172A] pt-2 first:pt-0"
            >
              {trimmed.replace("### ", "")}
            </h4>
          );
        }

        if (trimmed.startsWith("- ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-[#2563EB] mt-0.5">•</span>
              <span>{renderInlineBold(trimmed.slice(2))}</span>
            </div>
          );
        }

        if (trimmed.startsWith("> ")) {
          return (
            <div
              key={idx}
              className="border-l-2 border-[#2563EB] pl-3 py-1 text-xs text-[#0F172A] bg-[#2563EB]/[0.05] rounded-r"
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
        comparison: data.comparison,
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
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#E2E8F0]">
        <div>
          <div className="text-xs font-medium text-[#64748B]">
            Workspace Multi-Agent
          </div>
          <h1 className="text-2xl font-semibold text-[#0F172A] tracking-tight mt-0.5">
            NEXUS AI Agent
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2E8F0] bg-white text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#64748B]" />
            <span>{showGuide ? "Tutup Daftar Agent" : "Lihat 8 Agent"}</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                void fetch("/api/agent-chat", { method: "DELETE" });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2E8F0] bg-white text-xs font-medium text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Chat Baru</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Agent Directory */}
      {showGuide && (
        <div className="bi-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Daftar 8 Agent Spesialis NEXUS
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Klik &ldquo;Pakai Contoh&rdquo; untuk langsung mengisi prompt ke
                kotak chat.
              </p>
            </div>
            <button
              type="button"
              aria-label="Tutup daftar agent"
              onClick={() => setShowGuide(false)}
              className="p-1.5 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {MULTI_AGENTS.map((agent) => (
              <div
                key={agent.id}
                className="rounded-md border border-[#E2E8F0] p-3.5 bg-[#F8FAFC] flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0F172A]">
                      {agent.name}
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      {agent.role}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                    {agent.bestFor}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-[#E2E8F0]">
                  <span className="font-mono text-[10px] text-[#64748B] truncate max-w-[190px]">
                    {agent.toolUsed}
                  </span>
                  <button
                    type="button"
                    disabled={!permissions.canRunAgents}
                    onClick={() => {
                      setPromptInput(agent.samplePrompt);
                      setShowGuide(false);
                    }}
                    className="text-xs font-medium text-[#2563EB] hover:underline shrink-0"
                  >
                    Pakai Contoh
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Chat Surface */}
      <div className="bi-card flex flex-col min-h-[560px] max-h-[75vh]">
        {/* Top Status Bar */}
        <div className="px-5 py-3 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-[#2563EB]" />
            <span className="font-medium text-[#0F172A]">
              {mode === "auto"
                ? "Otomatis Multi-Agent"
                : `Mode Manual (${selectedAgentIds.length} agent aktif)`}
            </span>
          </div>
          <span>Terhubung: Neon DB &amp; Live News</span>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
          {messages.length === 0 ? (
            <div className="max-w-2xl mx-auto py-8 space-y-6">
              <div className="text-center space-y-1.5">
                <h2 className="text-lg font-semibold text-[#0F172A]">
                  Ada yang ingin dianalisis hari ini?
                </h2>
                <p className="text-xs sm:text-sm text-[#64748B]">
                  Ajukan pertanyaan strategis atau pilih salah satu skenario
                  cepat di bawah ini.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STARTER_PROMPTS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    disabled={!permissions.canRunAgents}
                    onClick={() => void sendPrompt(item.prompt)}
                    className="text-left p-4 rounded-md border border-[#E2E8F0] bg-white hover:border-[#2563EB]/50 hover:bg-[#F8FAFC] transition-colors disabled:opacity-50"
                  >
                    <div className="text-xs font-semibold text-[#0F172A]">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#64748B] mt-1 line-clamp-2 leading-relaxed">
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
                    <div className="max-w-[80%] rounded-lg bg-[#0F172A] text-white px-4 py-2.5 text-sm leading-relaxed">
                      <div>{msg.text}</div>
                      <div className="text-[10px] text-[#94A3B8] mt-1 text-right">
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                );
              }

              const tracesOpen = Boolean(openTraceIds[msg.id]);

              return (
                <div key={msg.id} className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span className="font-semibold text-[#0F172A]">NEXUS</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                    {msg.traces && msg.traces.length > 0 && (
                      <>
                        <span>•</span>
                        <button
                          type="button"
                          onClick={() => toggleTrace(msg.id)}
                          className="inline-flex items-center gap-1 text-[#2563EB] hover:underline font-medium"
                        >
                          <Wrench className="w-3 h-3" />
                          <span>{msg.traces.length} proses agent</span>
                          {tracesOpen ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                      </>
                    )}
                  </div>

                  {tracesOpen && msg.traces && msg.traces.length > 0 && (
                    <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] divide-y divide-[#E2E8F0] overflow-hidden">
                      {msg.traces.map((tr) => (
                        <div key={tr.agentId} className="p-3 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#0F172A]">
                              {tr.agentName}
                            </span>
                            <span className="font-mono text-[11px] text-[#64748B]">
                              {tr.toolName} • {tr.durationMs} ms
                            </span>
                          </div>
                          <div className="text-[#0F172A]/80">{tr.output}</div>
                          <div className="text-[11px] text-[#64748B]">
                            Sumber: {tr.dataSource}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-4">
                    <FormattedAgentText content={msg.text} />

                    {msg.engine !== "nexus-python-conversational" && (
                      <>
                        <StrategyComparisonCard
                          comparison={msg.comparison}
                          recommendation={msg.recommendation}
                        />
                        <div className="pt-3 mt-4 border-t border-[#E2E8F0] flex flex-wrap items-center gap-5 text-xs">
                          <Link
                            href="/simulations"
                            className="font-medium text-[#2563EB] hover:underline"
                          >
                            Buka Lab Simulasi →
                          </Link>
                          <Link
                            href="/approvals"
                            className="font-medium text-[#0F172A] hover:underline"
                          >
                            Ajukan ke Persetujuan →
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {isSending && (
            <div className="text-xs text-[#64748B] flex items-center gap-2 py-2">
              <span className="w-2 h-2 rounded-full bg-[#2563EB] bi-pulse" />
              <span>Sedang memproses dengan NEXUS Multi-Agent...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Composer */}
        <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] rounded-b-lg space-y-3">
          {!permissions.canRunAgents && (
            <div className="text-xs text-[#B45309] bg-[#F59E0B]/10 border border-[#F59E0B]/30 rounded-md px-3 py-2">
              Peran Anda ({permissions.role}) tidak memiliki izin menjalankan
              agent.
            </div>
          )}

          {mode === "custom" && (
            <div className="flex flex-wrap items-center gap-1.5">
              {MULTI_AGENTS.map((agent) => {
                const checked = selectedAgentIds.includes(agent.id);
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => toggleAgent(agent.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                      checked
                        ? "bg-[#2563EB] text-white border-[#2563EB]"
                        : "bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]"
                    }`}
                  >
                    {agent.name.replace(" Agent", "")}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex gap-2 items-end">
            <textarea
              rows={2}
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={!permissions.canRunAgents || isSending}
              placeholder="Tulis pertanyaan atau instruksi Anda di sini..."
              className="flex-1 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 resize-none disabled:bg-[#F1F5F9]"
            />
            <button
              type="button"
              onClick={() => void sendPrompt()}
              disabled={
                !promptInput.trim() || isSending || !permissions.canRunAgents
              }
              aria-label="Kirim prompt"
              className="h-10 px-4 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#94A3B8] text-white text-sm font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Kirim</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
            <div className="flex flex-wrap items-center gap-4">
              <select
                aria-label="Mode AI Agent"
                value={mode}
                onChange={(e) => setMode(e.target.value as "auto" | "custom")}
                disabled={!permissions.canRunAgents}
                className="text-xs font-medium bg-white border border-[#E2E8F0] rounded-md px-2.5 py-1 text-[#0F172A] focus:outline-none focus:border-[#2563EB] cursor-pointer"
              >
                <option value="auto">Otomatis Multi-Agent</option>
                <option value="custom">
                  Pilih Agent Manual ({selectedAgentIds.length})
                </option>
              </select>

              <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={noLayoffs}
                  onChange={(e) => setNoLayoffs(e.target.checked)}
                  disabled={!permissions.canRunAgents}
                  className="w-3.5 h-3.5 accent-[#2563EB]"
                />
                <span>Tanpa PHK</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={keepQuality}
                  onChange={(e) => setKeepQuality(e.target.checked)}
                  disabled={!permissions.canRunAgents}
                  className="w-3.5 h-3.5 accent-[#2563EB]"
                />
                <span>Jaga Mutu</span>
              </label>
            </div>

            <span className="text-[11px] text-[#94A3B8]">
              Enter kirim • Shift+Enter baris baru
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
