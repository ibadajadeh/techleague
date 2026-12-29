import { spawn } from "node:child_process";
import path from "node:path";
import { connection, NextResponse } from "next/server";
import { getSqlClient } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { logAuditEvent } from "@/lib/nexus-db";
import { getLiveCompanyContext } from "@/lib/realtime-context";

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

interface PythonBridgeResult {
  answer?: string;
  traces?: ToolTraceItem[];
  agentIds?: string[];
  comparison?: Array<Record<string, unknown>>;
  recommendation?: Record<string, unknown> | null;
  engine?: string;
  auditCount?: number;
  error?: string;
}

async function callPythonBackend(
  payload: Record<string, unknown>
): Promise<PythonBridgeResult> {
  const remoteUrl = process.env.AI_BACKEND_URL?.trim();
  if (remoteUrl) {
    const endpoint = `${remoteUrl.replace(/\/$/, "")}/run`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const backendSecret = process.env.AI_BACKEND_SECRET?.trim();
    if (backendSecret) {
      headers["X-AI-Backend-Secret"] = backendSecret;
    }
    const res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as PythonBridgeResult;
    if (!res.ok) {
      throw new Error(data.error || `AI backend HTTP ${res.status}`);
    }
    return data;
  }

  const aiDir = path.join(process.cwd(), "ai-backend");
  const scriptPath = path.join(aiDir, "bridge.py");
  const pythonBin = process.env.PYTHON_BIN || "python";

  return await new Promise<PythonBridgeResult>((resolve, reject) => {
    const child = spawn(/*turbopackIgnore: true*/ pythonBin, [scriptPath], {
      cwd: aiDir,
      env: { ...process.env, PYTHONIOENCODING: "utf-8" },
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    const timer = setTimeout(() => {
      child.kill();
      reject(new Error("AI backend timeout setelah 30 detik."));
    }, 30000);

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString("utf8");
    });

    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf8");
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      try {
        const parsed = JSON.parse(stdout || "{}") as PythonBridgeResult;
        if (code !== 0 || parsed.error) {
          reject(new Error(parsed.error || stderr || `Python exit code ${code}`));
          return;
        }
        resolve(parsed);
      } catch {
        reject(new Error(stderr || `Gagal membaca output AI backend: ${stdout}`));
      }
    });

    child.stdin.write(JSON.stringify(payload));
    child.stdin.end();
  });
}

export async function GET() {
  await connection();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu." },
      { status: 401 }
    );
  }

  try {
    const sql = getSqlClient();
    if (!sql) return NextResponse.json({ messages: [] });

    const rows = await sql.query(
      `SELECT id, sender, message_text, traces, agent_ids, engine, created_at
       FROM agent_chat_messages
       WHERE organization_id = $1 AND user_id = $2
       ORDER BY created_at ASC
       LIMIT 60`,
      [user.organizationId, user.id]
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
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu." },
      { status: 401 }
    );
  }

  try {
    const sql = getSqlClient();
    if (!sql) return NextResponse.json({ ok: true });
    await sql.query(
      `DELETE FROM agent_chat_messages WHERE organization_id = $1 AND user_id = $2`,
      [user.organizationId, user.id]
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export async function POST(request: Request) {
  await connection();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu." },
      { status: 401 }
    );
  }

  if (user.roleCode === "auditor" || user.roleCode === "dept_head") {
    return NextResponse.json(
      { error: "Peran Anda tidak memiliki izin menjalankan AI agent." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as AgentChatRequest;
    const prompt = (body.prompt || "").trim();

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt tidak boleh kosong." },
        { status: 400 }
      );
    }
    if (prompt.length > 4000) {
      return NextResponse.json(
        { error: "Prompt terlalu panjang (maksimal 4000 karakter)." },
        { status: 400 }
      );
    }

    const validAgents = new Set([
      "orchestrator",
      "financial",
      "market",
      "operations",
      "forecast",
      "risk",
      "resource",
      "executor",
    ]);
    const safeSelected = Array.isArray(body.selectedAgentIds)
      ? body.selectedAgentIds.filter((id) => validAgents.has(id))
      : [];

    const constraints = {
      noLayoffs: Boolean(body.constraints?.noLayoffs ?? true),
      keepQuality: Boolean(body.constraints?.keepQuality ?? true),
    };

    const sql = getSqlClient();
    const liveContext = await getLiveCompanyContext(
      user.organizationId,
      user.organizationName
    );

    const result = await callPythonBackend({
      prompt,
      mode: body.mode === "custom" ? "custom" : "auto",
      selectedAgentIds: safeSelected,
      constraints,
      requestedBy: user.email,
      userName: user.fullName,
      organizationId: user.organizationId,
      liveContext,
    });

    const answer = result.answer || "Tidak ada output dari AI backend.";
    const engine = result.engine || "nexus-python-multi-agent";
    const traces = result.traces || [];
    const agentIds = result.agentIds || [];

    // Simpan percakapan & audit log ke Neon PostgreSQL
    try {
      if (sql) {
        await sql.query(
          `INSERT INTO agent_chat_messages (organization_id, user_id, sender, message_text, traces, agent_ids, engine)
           VALUES ($1, $2, 'user', $3, '[]'::jsonb, $4::jsonb, NULL)`,
          [user.organizationId, user.id, prompt, JSON.stringify(agentIds)]
        );
        await sql.query(
          `INSERT INTO agent_chat_messages (organization_id, user_id, sender, message_text, traces, agent_ids, engine)
           VALUES ($1, $2, 'agent', $3, $4::jsonb, $5::jsonb, $6)`,
          [
            user.organizationId,
            user.id,
            answer,
            JSON.stringify(traces),
            JSON.stringify(agentIds),
            engine,
          ]
        );
        const snippet =
          prompt.length > 60 ? `${prompt.slice(0, 60)}...` : prompt;
        await logAuditEvent({
          organizationId: user.organizationId,
          actorName: user.fullName,
          actorRole: user.roleName,
          category: "Manusia",
          action: `Menjalankan AI Agent (${agentIds.length} agent): "${snippet}"`,
          targetObject: agentIds.join(", "),
        });
      }
    } catch (dbErr) {
      console.error("Failed persisting agent chat to Neon:", dbErr);
    }

    return NextResponse.json({
      answer,
      traces,
      agentIds,
      comparison: result.comparison ?? [],
      recommendation: result.recommendation ?? null,
      engine,
    });
  } catch (err) {
    console.error("POST /api/agent-chat error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Gagal menjalankan AI backend: ${err.message}`
            : "Gagal memproses permintaan agent.",
      },
      { status: 500 }
    );
  }
}
