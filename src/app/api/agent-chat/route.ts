import { connection, NextResponse } from "next/server";
import { getSqlClient } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getDefaultOrganizationId, logAuditEvent } from "@/lib/nexus-db";
import {
  COST_BREAKDOWN,
  DEFAULT_SCENARIOS,
  DEPARTMENT_SIGNALS,
  INITIAL_EXECUTION_TASKS,
  INITIAL_RISKS,
  MULTI_AGENTS,
} from "@/data/nexusData";

export interface AgentChatRequest {
  prompt: string;
  mode: "auto" | "custom";
  selectedAgentIds: string[];
  constraints?: {
    noLayoffs?: boolean;
    keepQuality?: boolean;
  };
}

export interface ToolTraceItem {
  agentId: string;
  agentName: string;
  role: string;
  toolName: string;
  dataSource: string;
  output: string;
  durationMs: number;
}

function routeAgentsFromPrompt(prompt: string): string[] {
  const q = prompt.toLowerCase();
  const picked = new Set<string>(["orchestrator"]);

  if (
    /biaya|margin|laba|untung|rugi|uang|anggaran|opex|pendapatan|keuangan|efisiensi|hemat/.test(
      q
    )
  ) {
    picked.add("financial");
  }
  if (/jual|pasar|permintaan|pelanggan|harga|produk|lini|omzet|revenue/.test(q)) {
    picked.add("market");
  }
  if (/produksi|pabrik|mesin|energi|listrik|scrap|cacat|kualitas|qc|proses|bottleneck/.test(q)) {
    picked.add("operations");
  }
  if (/sdm|karyawan|operator|phk|stok|bahan|gudang|kapasitas|tenaga/.test(q)) {
    picked.add("resource");
  }
  if (/risiko|bahaya|kendala|fluktuasi|mitigasi|ancaman|stres|naik/.test(q)) {
    picked.add("risk");
  }
  if (/prediksi|proyeksi|simulasi|skenario|bulan|tahun|target|naikkan|tingkat/.test(q)) {
    picked.add("forecast");
  }
  if (/tugas|aksi|eksekusi|pic|departemen|tindak lanjut|jadwal|rencana kerja/.test(q)) {
    picked.add("executor");
  }

  // Jika prompt umum / strategis tanpa kata kunci sempit, jalankan tim analisis inti
  if (picked.size <= 2) {
    ["financial", "market", "operations", "risk", "forecast"].forEach((id) =>
      picked.add(id)
    );
  }

  return Array.from(picked);
}

function extractPercentTarget(prompt: string): number | null {
  const match = prompt.match(/(\d+(?:[.,]\d+)?)\s*%/);
  if (!match) return null;
  const val = Number(match[1].replace(",", "."));
  return Number.isFinite(val) ? val : null;
}

function extractMonthsHorizon(prompt: string): number | null {
  const match = prompt.match(/(\d+)\s*bulan/i);
  if (!match) return null;
  const val = Number(match[1]);
  return Number.isFinite(val) ? val : null;
}

function buildDeterministicTraces(
  agentIds: string[],
  prompt: string,
  constraints: { noLayoffs: boolean; keepQuality: boolean }
): ToolTraceItem[] {
  const targetPct = extractPercentTarget(prompt);
  const horizon = extractMonthsHorizon(prompt);

  return agentIds
    .map((id) => {
      const info = MULTI_AGENTS.find((a) => a.id === id);
      if (!info) return null;

      let dynamicOutput = info.sampleOutput;

      if (id === "orchestrator") {
        const policyText = [
          constraints.noLayoffs ? "Tanpa PHK" : null,
          constraints.keepQuality ? "Mutu Terjaga" : null,
        ]
          .filter(Boolean)
          .join(" & ");
        dynamicOutput = `Mengarahkan ${Math.max(1, agentIds.length - 1)} agent spesialis untuk menjawab instruksi${
          horizon ? ` (horizon ${horizon} bulan)` : ""
        }${policyText ? ` dengan batasan: ${policyText}` : ""}.`;
      } else if (id === "forecast" && targetPct !== null) {
        const targetProfit = Math.round(500 * (1 + targetPct / 100));
        dynamicOutput = `Target kenaikan +${targetPct}% membutuhkan laba ≥ Rp ${targetProfit} Jt/bln. Skenario C memproyeksikan Rp 574 Jt/bln (+14,8%, MAPE 3,4%).`;
      }

      return {
        agentId: info.id,
        agentName: info.name,
        role: info.role,
        toolName: info.toolUsed,
        dataSource: info.evidenceSource,
        output: dynamicOutput,
        durationMs: Math.floor(420 + Math.random() * 480),
      };
    })
    .filter((item): item is ToolTraceItem => item !== null);
}

function buildLocalAgentAnswer(
  prompt: string,
  traces: ToolTraceItem[],
  constraints: { noLayoffs: boolean; keepQuality: boolean }
): string {
  const q = prompt.toLowerCase();
  const targetPct = extractPercentTarget(prompt);
  const horizon = extractMonthsHorizon(prompt) ?? 6;
  const activeIds = new Set(traces.map((t) => t.agentId));

  const sections: string[] = [];

  sections.push(
    `Berikut hasil analisis dari **${traces.length} agent** untuk permintaan Anda: _"${prompt.trim()}"_`
  );

  if (activeIds.has("financial")) {
    const topCosts = COST_BREAKDOWN.slice(0, 2)
      .map((c) => `${c.category} (${c.sharePercent}% / Rp ${c.amountJuta} Jt)`)
      .join(" dan ");
    sections.push(
      `### Analisis Keuangan\n- Pendapatan saat ini **Rp 2,00 M/bulan**, biaya operasional **Rp 1,50 M/bulan**, laba **Rp 500 Jt/bulan** (margin **25,0%**).\n- Pos biaya terbesar ada pada ${topCosts}. Penghematan energi 5%–8% berpotensi menekan biaya hingga **Rp 75–120 Jt/bulan**.`
    );
  }

  if (activeIds.has("market")) {
    const salesSignal = DEPARTMENT_SIGNALS.find(
      (d) => d.department === "Penjualan & Pasar"
    );
    sections.push(
      `### Analisis Pasar & Penjualan\n- ${salesSignal?.insight ?? "Permintaan Lini B tumbuh positif."}\n- Menggeser sebagian bauran penjualan ke produk margin tinggi dapat menambah pendapatan **+4% hingga +5,5%** (Rp 80–110 Jt/bulan) tanpa menurunkan harga jual rata-rata.`
    );
  }

  if (activeIds.has("operations") || activeIds.has("resource")) {
    const opsNote = activeIds.has("operations")
      ? "- Penjadwalan ulang mesin berat ke jam tarif non-puncak menurunkan biaya energi sekaligus memangkas waktu idle **9%** dengan tingkat cacat tetap **≤1,2%**."
      : "";
    const resNote = activeIds.has("resource")
      ? `- Kapasitas SDM mencukupi melalui realokasi **6 operator terlatih** dari Lini A ke Lini B${
          constraints.noLayoffs ? " (**0 PHK tetap terjaga**)" : ""
        }.`
      : "";
    sections.push(
      `### Operasional & Sumber Daya\n${[opsNote, resNote].filter(Boolean).join("\n")}`
    );
  }

  if (activeIds.has("forecast")) {
    const requiredProfit = targetPct
      ? Math.round(500 * (1 + targetPct / 100))
      : 550;
    const scenarioLines = DEFAULT_SCENARIOS.map(
      (s) =>
        `- **${s.code} (${s.name})**: Laba **Rp ${s.profitJuta} Jt/bln** (+${s.marginGainPercent}%), Risiko **${s.riskLevel}**`
    ).join("\n");
    sections.push(
      `### Proyeksi & Perbandingan Skenario (${horizon} Bulan)\nTarget laba Anda: **Rp ${requiredProfit} Jt/bulan**.\n${scenarioLines}\n\n**Rekomendasi utama:** **Skenario C (Kombinasi)** karena memberi margin paling aman (+Rp ${
        574 - requiredProfit >= 0 ? 574 - requiredProfit : 0
      } Jt di atas target) dengan risiko rendah.`
    );
  }

  if (activeIds.has("risk")) {
    const riskLines = INITIAL_RISKS.slice(0, 3)
      .map(
        (r) =>
          `- **${r.title}** (Skor ${r.likelihood * r.impact}/25 → Sisa ${r.residualScore}/25): ${r.mitigation}`
      )
      .join("\n");
    sections.push(`### Evaluasi Risiko & Mitigasi\n${riskLines}`);
  }

  if (activeIds.has("executor")) {
    const taskLines = INITIAL_EXECUTION_TASKS.map(
      (t) => `- **${t.title}** — PIC: ${t.assignee} (Tenggat ${t.dueDate})`
    ).join("\n");
    sections.push(
      `### Rencana Tugas Lintas Departemen (Menunggu Persetujuan)\n${taskLines}\n\n_Catatan tata kelola: Tugas ini baru aktif setelah disetujui oleh CEO / Executive di halaman Persetujuan._`
    );
  }

  if (/halo|hai|siapa|apa itu|bantu|jelaskan/.test(q) && traces.length <= 2) {
    sections.push(
      `### Panduan Cepat\nAnda bebas mengetik pertanyaan atau skenario apa pun (misalnya efisiensi biaya, proyeksi penjualan, kapasitas SDM, atau simulasi risiko). Anda juga bisa memilih agent tertentu di panel sebelah kanan.`
    );
  }

  const guardrailNotes: string[] = [];
  if (constraints.noLayoffs) guardrailNotes.push("Tanpa PHK");
  if (constraints.keepQuality) guardrailNotes.push("Kualitas Produk Terjaga");
  if (guardrailNotes.length > 0) {
    sections.push(
      `> **Batasan Kebijakan Aktif:** ${guardrailNotes.join(" • ")}`
    );
  }

  return sections.join("\n\n");
}

async function tryGeminiSynthesis(
  prompt: string,
  traces: ToolTraceItem[],
  constraints: { noLayoffs: boolean; keepQuality: boolean }
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const contextSummary = traces
    .map((t) => `- ${t.agentName} [${t.toolName}]: ${t.output}`)
    .join("\n");

  const systemInstruction = `Anda adalah sistem Multi-Agent NEXUS (Strategic Decision Intelligence) berbahasa Indonesia yang profesional, ringkas, dan akurat.
Gunakan data hasil tool analitik berikut (jangan mengarang angka baru yang bertentangan):
- Pendapatan awal: Rp 2,00 M/bulan | Biaya operasional: Rp 1,50 M/bulan | Laba awal: Rp 500 Jt/bulan (margin 25%).
- Target studi kasus: naik +10% (Rp 550 Jt+) dalam 6 bulan.
- Skenario A (Efisiensi): Rp 555 Jt (+11%) | Skenario B (Penjualan): Rp 555 Jt (+11%) | Skenario C (Kombinasi): Rp 574 Jt (+14,8%).
- Batasan aktif: ${constraints.noLayoffs ? "Tanpa PHK" : "Fleksibel"}, ${
    constraints.keepQuality ? "Wajib menjaga standar kualitas" : "Fleksibel"
  }.

Temuan Tool Agent yang baru berjalan:
${contextSummary}

Jawab pertanyaan pengguna secara terstruktur menggunakan markdown rapi.`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemInstruction}\n\nPertanyaan pengguna:\n${prompt}` }],
            },
          ],
        }),
      }
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return text && text.trim().length > 0 ? text : null;
  } catch {
    return null;
  }
}

export async function GET() {
  await connection();
  try {
    const sql = getSqlClient();
    if (!sql) return NextResponse.json({ messages: [] });
    const user = await getCurrentUser();
    const orgId = user?.organizationId ?? (await getDefaultOrganizationId());
    if (!orgId) return NextResponse.json({ messages: [] });

    const rows = await sql.query(
      `SELECT id, sender, message_text, traces, agent_ids, engine, created_at
       FROM agent_chat_messages
       WHERE organization_id = $1
       ORDER BY created_at ASC
       LIMIT 60`,
      [orgId]
    );

    return NextResponse.json({
      messages: rows.map((r) => ({
        id: r.id as string,
        sender: r.sender as "user" | "agent",
        text: r.message_text as string,
        traces: (r.traces as ToolTraceItem[]) ?? [],
        agentIds: (r.agent_ids as string[]) ?? [],
        engine: (r.engine as string) || undefined,
        timestamp: new Date(r.created_at as string).toLocaleTimeString(
          "id-ID",
          { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }
        ),
      })),
    });
  } catch (err) {
    console.error("GET /api/agent-chat error:", err);
    return NextResponse.json({ messages: [] });
  }
}

export async function DELETE() {
  await connection();
  try {
    const sql = getSqlClient();
    if (!sql) return NextResponse.json({ ok: true });
    const user = await getCurrentUser();
    const orgId = user?.organizationId ?? (await getDefaultOrganizationId());
    if (orgId) {
      await sql.query(
        `DELETE FROM agent_chat_messages WHERE organization_id = $1`,
        [orgId]
      );
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export async function POST(request: Request) {
  await connection();
  try {
    const body = (await request.json()) as AgentChatRequest;
    const prompt = (body.prompt || "").trim();

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt tidak boleh kosong." },
        { status: 400 }
      );
    }

    const constraints = {
      noLayoffs: Boolean(body.constraints?.noLayoffs ?? true),
      keepQuality: Boolean(body.constraints?.keepQuality ?? true),
    };

    const agentIds =
      body.mode === "custom" &&
      Array.isArray(body.selectedAgentIds) &&
      body.selectedAgentIds.length > 0
        ? body.selectedAgentIds
        : routeAgentsFromPrompt(prompt);

    const traces = buildDeterministicTraces(agentIds, prompt, constraints);

    const geminiAnswer = await tryGeminiSynthesis(prompt, traces, constraints);
    const answer =
      geminiAnswer ?? buildLocalAgentAnswer(prompt, traces, constraints);
    const engine = geminiAnswer ? "gemini" : "deterministic-local";

    // Simpan percakapan & audit log ke Neon PostgreSQL
    try {
      const sql = getSqlClient();
      if (sql) {
        const user = await getCurrentUser();
        const orgId = user?.organizationId ?? (await getDefaultOrganizationId());
        if (orgId) {
          await sql.query(
            `INSERT INTO agent_chat_messages (organization_id, user_id, sender, message_text, traces, agent_ids, engine)
             VALUES ($1, $2, 'user', $3, '[]'::jsonb, $4::jsonb, NULL)`,
            [orgId, user?.id ?? null, prompt, JSON.stringify(agentIds)]
          );
          await sql.query(
            `INSERT INTO agent_chat_messages (organization_id, user_id, sender, message_text, traces, agent_ids, engine)
             VALUES ($1, $2, 'agent', $3, $4::jsonb, $5::jsonb, $6)`,
            [
              orgId,
              user?.id ?? null,
              answer,
              JSON.stringify(traces),
              JSON.stringify(agentIds),
              engine,
            ]
          );
          const snippet =
            prompt.length > 60 ? `${prompt.slice(0, 60)}...` : prompt;
          await logAuditEvent({
            organizationId: orgId,
            actorName: user?.fullName ?? "Pengguna Lokal",
            actorRole: user?.roleName ?? "Manager",
            category: "Manusia",
            action: `Mengirim prompt ke ${agentIds.length} agent: "${snippet}"`,
            targetObject: agentIds.join(", "),
          });
        }
      }
    } catch (dbErr) {
      console.error("Failed persisting agent chat to Neon:", dbErr);
    }

    return NextResponse.json({
      answer,
      traces,
      agentIds,
      engine,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses permintaan agent." },
      { status: 500 }
    );
  }
}
