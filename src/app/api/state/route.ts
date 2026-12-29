import { connection, NextResponse } from "next/server";
import { getSqlClient } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatTimestampWib } from "@/lib/nexus-db";

export async function GET() {
  await connection();
  try {
    const sql = getSqlClient();
    if (!sql) {
      return NextResponse.json({ connected: false });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { connected: false, error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }
    const orgId = user.organizationId;

    const dataRows = await sql.query(
      `SELECT periode, departemen, pendapatan, biaya, utilisasi, status_validasi
       FROM business_data_rows
       WHERE organization_id = $1
       ORDER BY created_at DESC`,
      [orgId]
    );

    const recRows = await sql.query(
      `SELECT
         ar.id AS approval_id,
         ar.status AS approval_status,
         COALESCE(ar.reviewer_notes, '') AS reviewer_notes,
         ss.code AS selected_scenario_code,
         sr.instruction AS strategic_prompt
       FROM strategic_requests sr
       LEFT JOIN decision_recommendations dr ON dr.strategic_request_id = sr.id
       LEFT JOIN simulation_scenarios ss ON ss.id = dr.recommended_scenario_id
       LEFT JOIN approval_requests ar ON ar.recommendation_id = dr.id
       WHERE sr.organization_id = $1
       ORDER BY sr.created_at ASC
       LIMIT 1`,
      [orgId]
    );

    const activeApprovalId = recRows[0]?.approval_id as string | undefined;

    const taskRows = activeApprovalId
      ? await sql.query(
          `SELECT id, task_code, department_name, title, assignee_name, due_date_label, progress_percent, status
           FROM execution_tasks
           WHERE approval_request_id = $1
           ORDER BY task_code ASC`,
          [activeApprovalId]
        )
      : [];

    const auditRows = await sql.query(
      `SELECT id, actor_name, actor_role, category, action, target_object, created_at
       FROM audit_logs
       WHERE organization_id = $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [orgId]
    );

    return NextResponse.json({
      connected: true,
      strategicPrompt: (recRows[0]?.strategic_prompt as string) || undefined,
      selectedScenarioId:
        ((recRows[0]?.selected_scenario_code as string) || "C") as "A" | "B" | "C",
      approvalStatus: (recRows[0]?.approval_status as string) || "pending",
      reviewerNotes: (recRows[0]?.reviewer_notes as string) || "",
      businessRows: dataRows.map((r) => ({
        periode: r.periode as string,
        departemen: r.departemen as string,
        pendapatan: r.pendapatan as string,
        biaya: r.biaya as string,
        utilisasi: r.utilisasi as string,
        statusValidasi: r.status_validasi as "Valid" | "Perlu Cek",
      })),
      executionTasks: taskRows.map((t) => ({
        id: (t.task_code as string) || (t.id as string),
        dbId: t.id as string,
        title: t.title as string,
        department: (t.department_name as string) || "Operasional",
        assignee: t.assignee_name as string,
        dueDate: (t.due_date_label as string) || "-",
        progress: Number(t.progress_percent ?? 0),
        status: t.status as "Menunggu Persetujuan" | "Berjalan" | "Selesai",
      })),
      auditLogs: auditRows.map((a, idx) => ({
        id: `LOG-${String(auditRows.length - idx).padStart(2, "0")}`,
        timestamp: formatTimestampWib(a.created_at as string),
        actor: a.actor_name as string,
        role: a.actor_role as string,
        category: (a.category as "Manusia" | "Sistem AI") || "Manusia",
        action: a.action as string,
        target: a.target_object as string,
      })),
    });
  } catch (err) {
    console.error("GET /api/state error:", err);
    return NextResponse.json(
      { connected: false, error: "Gagal memuat state database." },
      { status: 500 }
    );
  }
}
