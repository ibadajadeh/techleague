import { connection, NextResponse } from "next/server";
import { getSqlClient } from "@/lib/db";
import { createSession, hashPassword } from "@/lib/auth";
import { getDefaultOrganizationId, logAuditEvent } from "@/lib/nexus-db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  await connection();
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak percobaan pendaftaran. Coba lagi dalam ${rl.retryAfterSec} detik.` },
        { status: 429 }
      );
    }

    const sql = getSqlClient();
    if (!sql) {
      return NextResponse.json(
        { error: "Database Neon belum terhubung." },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      fullName?: string;
      email?: string;
      password?: string;
      roleCode?: string;
    };

    const fullName = (body.fullName || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const allowedRoleCodes = new Set(["manager", "dept_head", "analyst", "auditor"]);
    const roleCode =
      body.roleCode && allowedRoleCodes.has(body.roleCode)
        ? body.roleCode
        : "manager";

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!fullName || fullName.length > 120 || !emailValid || password.length < 6 || password.length > 128) {
      return NextResponse.json(
        { error: "Nama, format email valid, dan password (6–128 karakter) wajib diisi." },
        { status: 400 }
      );
    }

    const existing = await sql.query(
      `SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1`,
      [email]
    );
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan login." },
        { status: 409 }
      );
    }

    const orgId = await getDefaultOrganizationId();
    if (!orgId) {
      return NextResponse.json(
        { error: "Organisasi default belum di-seed." },
        { status: 500 }
      );
    }

    const roleRows = await sql.query(
      `SELECT id, name FROM roles WHERE code = $1 LIMIT 1`,
      [roleCode]
    );
    if (roleRows.length === 0) {
      return NextResponse.json(
        { error: "Peran tidak ditemukan." },
        { status: 400 }
      );
    }

    const inserted = await sql.query(
      `INSERT INTO users (organization_id, role_id, full_name, email, password_hash, account_type, is_active)
       VALUES ($1, $2, $3, $4, $5, 'user', TRUE)
       RETURNING id`,
      [orgId, roleRows[0].id, fullName, email, hashPassword(password)]
    );

    const userId = inserted[0].id as string;
    await createSession(userId);

    const orgRows = await sql.query(
      `SELECT name FROM organizations WHERE id = $1`,
      [orgId]
    );

    await logAuditEvent({
      organizationId: orgId,
      actorName: fullName,
      actorRole: roleRows[0].name as string,
      category: "Manusia",
      action: "Mendaftarkan akun user baru",
      targetObject: email,
    });

    return NextResponse.json({
      user: {
        id: userId,
        organizationId: orgId,
        organizationName: orgRows[0]?.name ?? "Manufaktur Nusantara",
        fullName,
        email,
        accountType: "user",
        roleCode,
        roleName: roleRows[0].name,
        isActive: true,
      },
    });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Gagal mendaftarkan akun." },
      { status: 500 }
    );
  }
}
