import { connection, NextResponse } from "next/server";
import { getSqlClient } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getDefaultOrganizationId } from "@/lib/nexus-db";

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

    const body = (await request.json()) as { scenarioId?: string };
    const code = ["A", "B", "C"].includes(body.scenarioId || "")
      ? (body.scenarioId as "A" | "B" | "C")
      : "C";

    const user = await getCurrentUser();
    const orgId = user?.organizationId ?? (await getDefaultOrganizationId());
    if (!orgId) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const scRows = await sql.query(
      `SELECT ss.id, ss.strategic_request_id
       FROM simulation_scenarios ss
       JOIN strategic_requests sr ON sr.id = ss.strategic_request_id
       WHERE sr.organization_id = $1 AND ss.code = $2
       LIMIT 1`,
      [orgId, code]
    );

    if (scRows.length > 0) {
      await sql.query(
        `UPDATE decision_recommendations
         SET recommended_scenario_id = $1
         WHERE strategic_request_id = $2`,
        [scRows[0].id, scRows[0].strategic_request_id]
      );
    }

    return NextResponse.json({ ok: true, scenarioId: code });
  } catch (err) {
    console.error("POST /api/scenario error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui skenario." },
      { status: 500 }
    );
  }
}
