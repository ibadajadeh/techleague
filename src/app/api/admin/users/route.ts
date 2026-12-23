import { connection, NextResponse } from "next/server";
import { getSqlClient } from "@/lib/db";
import { getCurrentUser, hashPassword } from "@/lib/auth";
import { logAuditEvent } from "@/lib/nexus-db";

export async function GET() {
  await connection();
  const user = await getCurrentUser();
  if (!user || user.accountType !== "admin") {
    return NextResponse.json(
      { error: "Akses khusus Admin." },
      { status: 403 }
    );
  }

  const sql = getSqlClient();
  if (!sql) {
    return NextResponse.json(
      { error: "Database Neon belum terhubung." },
      { status: 503 }
    );
  }

  const rows = await sql.query(
    `SELECT
       u.id,
       u.full_name,
       u.email,
       u.account_type,
       u.is_active,
       u.created_at,
       r.code AS role_code,
       r.name AS role_name
     FROM users u
     JOIN roles r ON r.id = u.role_id
     WHERE u.organization_id = $1
     ORDER BY u.created_at ASC`,
    [user.organizationId]
  );

  return NextResponse.json({
    users: rows.map((r) => ({
      id: r.id,
      fullName: r.full_name,
      email: r.email,
      accountType: r.account_type,
      isActive: Boolean(r.is_active),
      roleCode: r.role_code,
      roleName: r.role_name,
      createdAt: r.created_at,
    })),
  });
}

export async function POST(request: Request) {
  await connection();
  const user = await getCurrentUser();
  if (!user || user.accountType !== "admin") {
    return NextResponse.json(
      { error: "Akses khusus Admin." },
      { status: 403 }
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
    action?: "create" | "toggle";
    userId?: string;
    isActive?: boolean;
    fullName?: string;
    email?: string;
    password?: string;
    roleCode?: string;
    accountType?: "admin" | "user";
  };

  if (body.action === "toggle" && body.userId) {
    if (body.userId === user.id) {
      return NextResponse.json(
        { error: "Tidak dapat menonaktifkan akun sendiri." },
        { status: 400 }
      );
    }
    await sql.query(
      `UPDATE users SET is_active = $1 WHERE id = $2 AND organization_id = $3`,
      [Boolean(body.isActive), body.userId, user.organizationId]
    );
    await logAuditEvent({
      organizationId: user.organizationId,
      actorName: user.fullName,
      actorRole: user.roleName,
      category: "Manusia",
      action: `${body.isActive ? "Mengaktifkan" : "Menonaktifkan"} akun pengguna`,
      targetObject: body.userId,
    });
    return NextResponse.json({ ok: true });
  }

  const fullName = (body.fullName || "").trim();
  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";
  const accountType = body.accountType === "admin" ? "admin" : "user";
  const roleCode = body.roleCode || (accountType === "admin" ? "ceo" : "manager");

  if (!fullName || !email || password.length < 6) {
    return NextResponse.json(
      { error: "Nama, email, dan password minimal 6 karakter wajib diisi." },
      { status: 400 }
    );
  }

  const existing = await sql.query(
    `SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1`,
    [email]
  );
  if (existing.length > 0) {
    return NextResponse.json(
      { error: "Email sudah terdaftar." },
      { status: 409 }
    );
  }

  const roleRows = await sql.query(
    `SELECT id, name FROM roles WHERE code = $1 LIMIT 1`,
    [roleCode]
  );
  if (roleRows.length === 0) {
    return NextResponse.json(
      { error: "Peran tidak valid." },
      { status: 400 }
    );
  }

  await sql.query(
    `INSERT INTO users (organization_id, role_id, full_name, email, password_hash, account_type, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, TRUE)`,
    [
      user.organizationId,
      roleRows[0].id,
      fullName,
      email,
      hashPassword(password),
      accountType,
    ]
  );

  await logAuditEvent({
    organizationId: user.organizationId,
    actorName: user.fullName,
    actorRole: user.roleName,
    category: "Manusia",
    action: `Membuat akun ${accountType} baru (${roleRows[0].name})`,
    targetObject: email,
  });

  return NextResponse.json({ ok: true });
}
