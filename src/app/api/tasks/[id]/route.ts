import { connection, NextResponse } from "next/server";
import { getSqlClient } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { logAuditEvent } from "@/lib/nexus-db";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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
    if (!user) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }
    if (user.roleCode === "auditor") {
      return NextResponse.json(
        { error: "Auditor hanya memiliki akses baca." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = (await request.json()) as { progress?: number };
    const rawProgress = Number(body.progress ?? 0);
    if (!Number.isFinite(rawProgress)) {
      return NextResponse.json(
        { error: "Nilai progres tidak valid." },
        { status: 400 }
      );
    }
    const progress = Math.max(0, Math.min(100, Math.round(rawProgress)));
    const status = progress >= 100 ? "Selesai" : "Berjalan";

    const updated = await sql.query(
      `UPDATE execution_tasks et
       SET progress_percent = $1,
           status = $2
       FROM approval_requests ar
       JOIN decision_recommendations dr ON dr.id = ar.recommendation_id
       JOIN strategic_requests sr ON sr.id = dr.strategic_request_id
       WHERE et.approval_request_id = ar.id
         AND sr.organization_id = $3
         AND (et.task_code = $4 OR et.id::text = $4)
       RETURNING et.task_code, et.title`,
      [progress, status, user.organizationId, id]
    );

    if (updated.length === 0) {
      return NextResponse.json(
        { error: "Tugas tidak ditemukan." },
        { status: 404 }
      );
    }

    await logAuditEvent({
      organizationId: user.organizationId,
      actorName: user.fullName,
      actorRole: user.roleName,
      category: "Manusia",
      action: `Memperbarui progres tugas menjadi ${progress}% (${status})`,
      targetObject: (updated[0].task_code as string) || id,
    });

    return NextResponse.json({ ok: true, id, progress, status });
  } catch (err) {
    console.error("PATCH /api/tasks/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui progres tugas." },
      { status: 500 }
    );
  }
}
