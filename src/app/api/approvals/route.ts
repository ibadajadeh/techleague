import { connection, NextResponse } from "next/server";
import { getSqlClient } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getDefaultOrganizationId, logAuditEvent } from "@/lib/nexus-db";

export async function POST(request: Request) {
  await connection();
  try {
    const sql = getSqlClient();
    if (!sql) {
      return NextResponse.json(
        { error: "Database Neon belum terhubung." },
        { status: 503 }
      );
    }

    const user = await getCurrentUser();
    if (user && user.accountType !== "admin" && user.roleCode !== "ceo") {
      return NextResponse.json(
        { error: "Hanya Admin / CEO yang dapat menyetujui keputusan." },
        { status: 403 }
      );
    }

    const orgId = user?.organizationId ?? (await getDefaultOrganizationId());
    if (!orgId) {
      return NextResponse.json(
        { error: "Organisasi tidak ditemukan." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as {
      decision?: "approved" | "revision_requested" | "rejected" | "pending";
      notes?: string;
      scenarioId?: string;
    };

    const allowed = new Set([
      "approved",
      "revision_requested",
      "rejected",
      "pending",
    ]);
    const decision =
      body.decision && allowed.has(body.decision) ? body.decision : "pending";
    const notes = (body.notes || "").trim();
    const scenarioCode = body.scenarioId || "C";

    const appRows = await sql.query(
      `SELECT ar.id
       FROM approval_requests ar
       JOIN decision_recommendations dr ON dr.id = ar.recommendation_id
       JOIN strategic_requests sr ON sr.id = dr.strategic_request_id
       WHERE sr.organization_id = $1
       ORDER BY sr.created_at ASC
       LIMIT 1`,
      [orgId]
    );

    if (appRows.length === 0) {
      return NextResponse.json(
        { error: "Approval request belum tersedia di database." },
        { status: 404 }
      );
    }

    const approvalId = appRows[0].id as string;

    await sql.query(
      `UPDATE approval_requests
       SET status = $1,
           reviewer_notes = $2,
           reviewed_by = $3,
           reviewed_at = CASE WHEN $1 = 'pending' THEN NULL ELSE NOW() END
       WHERE id = $4`,
      [decision, notes, user?.id ?? null, approvalId]
    );

    if (decision === "approved") {
      await sql.query(
        `UPDATE execution_tasks
         SET status = 'Berjalan',
             progress_percent = CASE WHEN progress_percent = 0 THEN 15 ELSE progress_percent END
         WHERE approval_request_id = $1`,
        [approvalId]
      );
    } else if (decision === "pending") {
      await sql.query(
        `UPDATE execution_tasks
         SET status = 'Menunggu Persetujuan',
             progress_percent = 0
         WHERE approval_request_id = $1`,
        [approvalId]
      );
    }

    const actionMap: Record<string, string> = {
      approved: `Menyetujui rekomendasi Skenario ${scenarioCode} & mengaktifkan tugas departemen`,
      revision_requested: `Meminta analisis ulang untuk rekomendasi Skenario ${scenarioCode}`,
      rejected: `Menolak rekomendasi Skenario ${scenarioCode}`,
      pending: `Mereset status persetujuan Skenario ${scenarioCode}`,
    };

    await logAuditEvent({
      organizationId: orgId,
      actorName: user?.fullName ?? "Budi Santoso (Admin)",
      actorRole: user?.roleName ?? "CEO / Executive",
      category: "Manusia",
      action: actionMap[decision],
      targetObject: `Skenario ${scenarioCode}`,
    });

    return NextResponse.json({ ok: true, status: decision });
  } catch (err) {
    console.error("POST /api/approvals error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan keputusan persetujuan." },
      { status: 500 }
    );
  }
}
