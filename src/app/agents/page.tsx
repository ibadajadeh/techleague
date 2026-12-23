"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bot,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Send,
  Wrench,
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
    title: "Audit Biaya Energi & Bahan",
    prompt:
      "Pos biaya mana yang paling menekan margin saat ini dan bagaimana langkah efisiensi operasional yang aman?",
  },
  {
    title: "Uji Risiko Pasokan",
    prompt:
      "Apa risiko utama jika harga bahan baku naik 5% di kuartal depan, dan apa rencana mitigasinya?",
  },
  {
    title: "Rencana Tugas Departemen",
    prompt:
      "Susun rencana tugas tindak lanjut lintas departemen lengkap dengan PIC dan tenggatnya untuk Skenario C.",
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
              className="border-l-2 border-zinc-300 pl-3 py-0.5 text-xs text-zinc-600 bg-zinc-50 rounded-r"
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
  const [expandedInfoId, setExpandedInfoId] = useState<string | null>(
    "orchestrator"
  );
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
          text: "Terjadi kendala saat menghubungi server agent. Pastikan server Next.js berjalan normal.",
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
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-zinc-500">
            Workspace Multi-Agent Interaktif
          </p>
          <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 mt-0.5">
            Tanya & Tugaskan AI Agent Secara Bebas
          </h1>
        </div>
        <div className="flex items-center gap-2">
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
              Chat Baru
            </button>
          )}
          <Link
            href="/simulations"
            className="px-3.5 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            Buka Simulasi →
          </Link>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Chat & Prompt Workspace */}
        <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-lg flex flex-col min-h-[600px] max-h-[760px]">
          {/* Chat Top Bar */}
          <div className="px-5 py-3.5 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-2 bg-zinc-50/70 rounded-t-lg">
            <div className="flex items-center gap-2 text-xs">
              <Bot className="w-4 h-4 text-zinc-700" />
              <span className="font-semibold text-zinc-900">
                {mode === "auto"
                  ? "Otomatis Multi-Agent"
                  : `Pilihan Agent Manual (${selectedAgentIds.length} aktif)`}
              </span>
            </div>
            <span className="text-[11px] text-zinc-500">
              {mode === "auto"
                ? "Orchestrator mengatur semua agent yang relevan"
                : "Hanya menjalankan agent yang Anda centang"}
            </span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {messages.length === 0 ? (
              <div className="py-4 space-y-6">
                <div className="space-y-1.5">
                  <h2 className="text-base font-semibold text-zinc-900">
                    Mulai dengan prompt bebas atau pilih contoh tugas
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                    Anda bisa menanyakan apa saja—analisis biaya, proyeksi
                    pendapatan, risiko pasokan, hingga penyusunan tugas
                    departemen. Pilih agent secara manual di kanan atau biarkan
                    Orchestrator memilihkannya otomatis.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STARTER_PROMPTS.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      disabled={!permissions.canRunAgents}
                      onClick={() => void sendPrompt(item.prompt)}
                      className="text-left p-3.5 rounded-lg border border-zinc-200 hover:border-zinc-400 bg-zinc-50/50 transition-colors disabled:opacity-50"
                    >
                      <div className="text-xs font-semibold text-zinc-900">
                        {item.title}
                      </div>
                      <div className="text-xs text-zinc-600 mt-1 line-clamp-2 leading-relaxed">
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
                      <div className="max-w-[85%] rounded-lg bg-zinc-900 text-white px-4 py-3 text-sm leading-relaxed">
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
                  <div
                    key={msg.id}
                    className="border border-zinc-200 rounded-lg p-4 space-y-3 bg-white"
                  >
                    {/* Involved Agents Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-zinc-100">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(msg.traces ?? []).map((t) => (
                          <span
                            key={t.agentId}
                            className="text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-100 text-zinc-800 border border-zinc-200"
                          >
                            {t.agentName.replace(" Agent", "")}
                          </span>
                        ))}
                      </div>
                      <span className="text-[11px] text-zinc-400">
                        {msg.timestamp}
                      </span>
                    </div>

                    {/* Collapsible Tool Trace */}
                    {msg.traces && msg.traces.length > 0 && (
                      <div className="border border-zinc-200 rounded-md bg-zinc-50 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleTrace(msg.id)}
                          className="w-full px-3 py-2 flex items-center justify-between text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Wrench className="w-3.5 h-3.5 text-zinc-500" />
                            Proses & Tool Agent ({msg.traces.length} langkah)
                          </span>
                          {tracesOpen ? (
                            <ChevronUp className="w-3.5 h-3.5 text-zinc-500" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                          )}
                        </button>

                        {tracesOpen && (
                          <div className="divide-y divide-zinc-200 border-t border-zinc-200 bg-white">
                            {msg.traces.map((tr) => (
                              <div
                                key={tr.agentId}
                                className="p-3 text-xs space-y-1"
                              >
                                <div className="flex items-center justify-between">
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
                      </div>
                    )}

                    {/* Formatted Response */}
                    <FormattedAgentText content={msg.text} />

                    {/* Action Shortcuts */}
                    <div className="pt-2 border-t border-zinc-100 flex flex-wrap items-center gap-4 text-xs">
                      <Link
                        href="/simulations"
                        className="font-medium text-blue-700 hover:underline"
                      >
                        Uji di Lab Simulasi →
                      </Link>
                      <Link
                        href="/approvals"
                        className="font-medium text-zinc-700 hover:underline"
                      >
                        Ajukan ke Persetujuan →
                      </Link>
                    </div>
                  </div>
                );
              })
            )}

            {isSending && (
              <div className="border border-zinc-200 rounded-lg p-4 text-xs text-zinc-500 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-zinc-900 animate-pulse" />
                <span>Agent sedang menganalisis dan memanggil tool data...</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Prompt Composer */}
          <div className="p-4 border-t border-zinc-200 bg-zinc-50/70 rounded-b-lg space-y-3">
            {!permissions.canRunAgents && (
              <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-3 py-2">
                Peran saat ini tidak memiliki izin menjalankan agent. Ganti
                peran di sidebar ke CEO, Manager, atau Business Analyst.
              </div>
            )}

            <div className="flex gap-2 items-end">
              <textarea
                rows={2}
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={!permissions.canRunAgents || isSending}
                placeholder="Tulis prompt bebas Anda di sini... (Enter untuk kirim)"
                className="flex-1 rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 resize-none disabled:bg-zinc-100"
              />
              <button
                type="button"
                onClick={() => void sendPrompt()}
                disabled={
                  !promptInput.trim() || isSending || !permissions.canRunAgents
                }
                aria-label="Kirim prompt"
                className="h-10 px-4 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed inline-flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim</span>
              </button>
            </div>

            {mode === "custom" && (
              <div className="flex flex-wrap items-center gap-1.5">
                {MULTI_AGENTS.map((agent) => {
                  const checked = selectedAgentIds.includes(agent.id);
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => toggleAgent(agent.id)}
                      className={`px-2 py-1 rounded text-[11px] font-medium border transition-colors ${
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

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
              <div className="flex flex-wrap items-center gap-3">
                <select
                  aria-label="Mode AI Agent"
                  value={mode}
                  onChange={(e) =>
                    setMode(e.target.value as "auto" | "custom")
                  }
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
                Shift + Enter baris baru
              </span>
            </div>
          </div>
        </div>

        {/* Right: Complete Agent Picker & Directory */}
        <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-zinc-200 space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">
                Pilihan Agent & Kegunaannya
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Pilih otomatis oleh Orchestrator atau centang sendiri agent
                yang ingin dipakai.
              </p>
            </div>

            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-1.5 bg-zinc-100 p-1 rounded-md text-xs">
              <button
                type="button"
                onClick={() => setMode("auto")}
                className={`py-1.5 px-2 rounded font-medium transition-colors ${
                  mode === "auto"
                    ? "bg-white text-zinc-900 shadow-xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Otomatis Multi-Agent
              </button>
              <button
                type="button"
                onClick={() => setMode("custom")}
                className={`py-1.5 px-2 rounded font-medium transition-colors ${
                  mode === "custom"
                    ? "bg-white text-zinc-900 shadow-xs"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Pilih Agent Manual ({selectedAgentIds.length})
              </button>
            </div>

            {mode === "custom" && (
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-500">
                  Centang agent yang ingin dilibatkan:
                </span>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedAgentIds(MULTI_AGENTS.map((a) => a.id))
                    }
                    className="font-medium text-zinc-800 hover:underline"
                  >
                    Pilih Semua
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedAgentIds(["orchestrator"])}
                    className="text-zinc-500 hover:underline"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Complete List of 8 Agents */}
          <div className="divide-y divide-zinc-200 max-h-[590px] overflow-y-auto">
            {MULTI_AGENTS.map((agent) => {
              const isChecked = selectedAgentIds.includes(agent.id);
              const isExpanded = expandedInfoId === agent.id;

              return (
                <div key={agent.id} className="p-3.5 space-y-2">
                  <div className="flex items-start gap-2.5">
                    {mode === "custom" && (
                      <input
                        type="checkbox"
                        aria-label={`Pilih ${agent.name}`}
                        checked={isChecked}
                        onChange={() => toggleAgent(agent.id)}
                        className="mt-1 w-4 h-4 accent-zinc-900 cursor-pointer shrink-0"
                      />
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedInfoId(isExpanded ? null : agent.id)
                          }
                          className="text-left flex-1"
                        >
                          <div className="text-xs sm:text-sm font-semibold text-zinc-900">
                            {agent.name}
                          </div>
                          <div className="text-[11px] text-zinc-500">
                            {agent.role}
                          </div>
                        </button>
                        <button
                          type="button"
                          aria-label={`Detail ${agent.name}`}
                          onClick={() =>
                            setExpandedInfoId(isExpanded ? null : agent.id)
                          }
                          className="p-1 text-zinc-400 hover:text-zinc-700"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                        <span className="font-medium text-zinc-800">
                          Untuk:{" "}
                        </span>
                        {agent.bestFor}
                      </p>

                      {isExpanded && (
                        <div className="mt-2.5 pt-2.5 border-t border-zinc-100 space-y-2 text-xs">
                          <div className="space-y-1">
                            <div className="font-medium text-zinc-800">
                              Kemampuan utama:
                            </div>
                            <ul className="list-disc list-inside text-zinc-600 space-y-0.5">
                              {agent.capabilities.map((cap) => (
                                <li key={cap}>{cap}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <span className="font-mono text-[11px] text-zinc-400">
                              {agent.toolUsed}
                            </span>
                            <button
                              type="button"
                              disabled={!permissions.canRunAgents}
                              onClick={() => {
                                if (mode === "custom" && !isChecked) {
                                  toggleAgent(agent.id);
                                }
                                setPromptInput(agent.samplePrompt);
                              }}
                              className="text-xs font-medium text-blue-700 hover:underline disabled:opacity-50"
                            >
                              Gunakan contoh prompt
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
