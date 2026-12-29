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

interface ChatMessage {
  id: string;
  sender: "user" | "agent";
  text: string;
  traces?: ToolTraceItem[];
  agentIds?: string[];
  engine?: string;
  timestamp: string;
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
          <strong key={i} className="font-semibold text-zinc-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-2 text-sm text-zinc-700 leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        if (trimmed.startsWith("### ")) {
          return (
            <h4
              key={idx}
              className="text-sm font-semibold text-zinc-900 pt-2 first:pt-0"
            >
              {trimmed.replace("### ", "")}
            </h4>
          );
        }

        if (trimmed.startsWith("- ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-zinc-400 mt-1">•</span>
              <span>{renderInlineBold(trimmed.slice(2))}</span>
            </div>
          );
        }

        if (trimmed.startsWith("> ")) {
          return (
            <div
              key={idx}
              className="border-l-2 border-zinc-300 pl-3 py-1 text-xs text-zinc-600 bg-zinc-50 rounded-r"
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
      {/* Clean Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900">
            NEXUS AI Agent
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
            Tanya kondisi bisnis, jalankan simulasi, atau pilih agent secara
            manual.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-50"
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Chat Baru</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Clean Agent Directory */}
      {showGuide && (
        <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">
                Daftar 8 Agent Spesialis NEXUS
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Klik &ldquo;Pakai Contoh&rdquo; untuk langsung mengisi prompt ke
                kotak chat.
              </p>
            </div>
            <button
              type="button"
              aria-label="Tutup daftar agent"
              onClick={() => setShowGuide(false)}
              className="p-1 rounded text-zinc-400 hover:text-zinc-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {MULTI_AGENTS.map((agent) => (
              <div
                key={agent.id}
                className="rounded-lg border border-zinc-200 p-3.5 bg-zinc-50/50 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-900">
                      {agent.name}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      {agent.role}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                    {agent.bestFor}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono text-[10px] text-zinc-400 truncate max-w-[180px]">
                    {agent.toolUsed}
                  </span>
                  <button
                    type="button"
                    disabled={!permissions.canRunAgents}
                    onClick={() => {
                      setPromptInput(agent.samplePrompt);
                      setShowGuide(false);
                    }}
                    className="text-xs font-medium text-blue-700 hover:underline shrink-0"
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
      <div className="bg-white border border-zinc-200 rounded-xl flex flex-col min-h-[560px] max-h-[76vh]">
        {/* Subtle Status Strip */}
        <div className="px-5 py-3 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-zinc-700" />
            <span className="font-medium text-zinc-800">
              {mode === "auto"
                ? "Otomatis Multi-Agent"
                : `Mode Manual (${selectedAgentIds.length} agent dipilih)`}
            </span>
          </div>
          <span>Terhubung: Neon DB &amp; Live News</span>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
          {messages.length === 0 ? (
            <div className="max-w-2xl mx-auto py-8 space-y-6">
              <div className="text-center space-y-1.5">
                <h2 className="text-lg font-semibold text-zinc-900">
                  Ada yang bisa dibantu analisis hari ini?
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500">
                  Ketik pertanyaan bebas di bawah atau pilih salah satu topik
                  cepat ini.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STARTER_PROMPTS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    disabled={!permissions.canRunAgents}
                    onClick={() => void sendPrompt(item.prompt)}
                    className="text-left p-4 rounded-xl border border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50/70 transition-colors disabled:opacity-50"
                  >
                    <div className="text-xs font-semibold text-zinc-900">
                      {item.title}
                    </div>
                    <div className="text-xs text-zinc-500 mt-1 line-clamp-2 leading-relaxed">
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
                    <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-zinc-900 text-white px-4 py-2.5 text-sm leading-relaxed">
                      <div>{msg.text}</div>
                      <div className="text-[10px] text-zinc-400 mt-1 text-right">
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                );
              }

              const tracesOpen = Boolean(openTraceIds[msg.id]);

              return (
                <div key={msg.id} className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-zinc-500">
                    <span className="font-semibold text-zinc-900">NEXUS</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                    {msg.traces && msg.traces.length > 0 && (
                      <>
                        <span>•</span>
                        <button
                          type="button"
                          onClick={() => toggleTrace(msg.id)}
                          className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-900 font-medium"
                        >
                          <Wrench className="w-3 h-3" />
                          <span>
                            {msg.traces.length} proses agent
                          </span>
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
                    <div className="rounded-lg border border-zinc-200 bg-zinc-50 divide-y divide-zinc-200 overflow-hidden">
                      {msg.traces.map((tr) => (
                        <div key={tr.agentId} className="p-3 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-zinc-900">
                              {tr.agentName}
                            </span>
                            <span className="font-mono text-[11px] text-zinc-500">
                              {tr.toolName} • {tr.durationMs} ms
                            </span>
                          </div>
                          <div className="text-zinc-600">{tr.output}</div>
                          <div className="text-[11px] text-zinc-400">
                            Sumber: {tr.dataSource}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="rounded-2xl rounded-tl-sm border border-zinc-200 bg-zinc-50/40 px-4 py-3.5">
                    <FormattedAgentText content={msg.text} />

                    {msg.engine !== "nexus-python-conversational" && (
                      <div className="pt-3 mt-3 border-t border-zinc-200/70 flex flex-wrap items-center gap-4 text-xs">
                        <Link
                          href="/simulations"
                          className="font-medium text-blue-700 hover:underline"
                        >
                          Buka Lab Simulasi →
                        </Link>
                        <Link
                          href="/approvals"
                          className="font-medium text-zinc-700 hover:underline"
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
            <div className="text-xs text-zinc-500 flex items-center gap-2 py-2">
              <span className="w-2 h-2 rounded-full bg-zinc-900 animate-pulse" />
              <span>Sedang memproses dengan NEXUS Multi-Agent...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Clean Composer */}
        <div className="p-4 border-t border-zinc-200 bg-zinc-50/50 rounded-b-xl space-y-3">
          {!permissions.canRunAgents && (
            <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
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
                        ? "bg-zinc-900 text-white border-zinc-900"
                        : "bg-white text-zinc-600 border-zinc-300 hover:border-zinc-400"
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
              className="flex-1 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 resize-none disabled:bg-zinc-100"
            />
            <button
              type="button"
              onClick={() => void sendPrompt()}
              disabled={
                !promptInput.trim() || isSending || !permissions.canRunAgents
              }
              aria-label="Kirim prompt"
              className="h-11 px-4 rounded-xl bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Kirim</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Mode AI Agent"
                value={mode}
                onChange={(e) => setMode(e.target.value as "auto" | "custom")}
                disabled={!permissions.canRunAgents}
                className="text-xs font-medium bg-white border border-zinc-300 rounded-md px-2.5 py-1 text-zinc-800 focus:outline-none focus:border-zinc-900 cursor-pointer"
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
                  className="w-3.5 h-3.5 accent-zinc-900"
                />
                <span>Tanpa PHK</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={keepQuality}
                  onChange={(e) => setKeepQuality(e.target.checked)}
                  disabled={!permissions.canRunAgents}
                  className="w-3.5 h-3.5 accent-zinc-900"
                />
                <span>Jaga Mutu</span>
              </label>
            </div>

            <span className="text-[11px] text-zinc-400">
              Enter kirim • Shift+Enter baris baru
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
