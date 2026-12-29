import { connection, NextResponse } from "next/server";
import { getSqlClient } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { logAuditEvent } from "@/lib/nexus-db";

interface IncomingRow {
  periode: string;
  departemen: string;
  pendapatan: string;
  biaya: string;
  utilisasi: string;
  statusValidasi: "Valid" | "Perlu Cek";
}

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

    const orgId = user.organizationId;

    const body = (await request.json()) as {
      rows?: IncomingRow[];
      fileName?: string;
    };

    const rows = body.rows ?? [];
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada baris data yang dikirim." },
        { status: 400 }
      );
    }
    if (rows.length > 500) {
      return NextResponse.json(
        { error: "Maksimal 500 baris data per unggahan." },
        { status: 400 }
      );
    }

    const fileName = String(body.fileName || "upload.csv").slice(0, 120);

    for (const r of rows) {
      await sql.query(
        `INSERT INTO business_data_rows
           (organization_id, periode, departemen, pendapatan, biaya, utilisasi, status_validasi, source_file)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          orgId,
          r.periode || "2026-12",
          r.departemen || "Operasional Umum",
          r.pendapatan || "Rp 0",
          r.biaya || "Rp 0",
          r.utilisasi || "80%",
          r.statusValidasi === "Perlu Cek" ? "Perlu Cek" : "Valid",
          fileName,
        ]
      );
    }

    await logAuditEvent({
      organizationId: orgId,
      actorName: user?.fullName ?? "Pengguna Lokal",
      actorRole: user?.roleName ?? "Business Analyst",
      category: "Manusia",
      action: `Mengunggah & menyimpan ${rows.length} baris data bisnis ke Neon`,
      targetObject: fileName,
    });

    return NextResponse.json({ ok: true, count: rows.length });
  } catch (err) {
    console.error("POST /api/data-rows error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan data CSV ke database." },
      { status: 500 }
    );
  }
}
