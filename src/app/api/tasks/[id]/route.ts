import { connection, NextResponse } from "next/server";
import { getSqlClient } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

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
    if (user && user.roleCode === "auditor") {
      return NextResponse.json(
        { error: "Auditor hanya memiliki akses baca." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = (await request.json()) as { progress?: number };
    const progress = Math.max(0, Math.min(100, Number(body.progress ?? 0)));
    const status = progress >= 100 ? "Selesai" : "Berjalan";

    await sql.query(
      `UPDATE execution_tasks
       SET progress_percent = $1,
           status = $2
       WHERE task_code = $3 OR id::text = $3`,
      [progress, status, id]
    );

    return NextResponse.json({ ok: true, id, progress, status });
  } catch (err) {
    console.error("PATCH /api/tasks/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui progres tugas." },
      { status: 500 }
    );
  }
}
