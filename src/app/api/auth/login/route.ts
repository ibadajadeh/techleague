import { connection, NextResponse } from "next/server";
import { getSqlClient } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { logAuditEvent } from "@/lib/nexus-db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  await connection();
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak percobaan login. Coba lagi dalam ${rl.retryAfterSec} detik.` },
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
      email?: string;
      password?: string;
    };

    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!email || !password || password.length > 128) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi dengan benar." },
        { status: 400 }
      );
    }

    const rows = await sql.query(
      `SELECT
         u.id,
         u.organization_id,
         o.name AS organization_name,
         u.full_name,
         u.email,
         u.password_hash,
         u.account_type,
         u.is_active,
         r.code AS role_code,
         r.name AS role_name
       FROM users u
       JOIN roles r ON r.id = u.role_id
       JOIN organizations o ON o.id = u.organization_id
       WHERE LOWER(u.email) = $1
       LIMIT 1`,
      [email]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    const user = rows[0];
    if (!user.is_active) {
      return NextResponse.json(
        { error: "Akun ini sedang dinonaktifkan oleh admin." },
        { status: 403 }
      );
    }

    const valid = verifyPassword(password, user.password_hash as string);
    if (!valid) {
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    await sql.query(`DELETE FROM user_sessions WHERE expires_at < NOW()`);
    await createSession(user.id as string);

    await logAuditEvent({
      organizationId: user.organization_id as string,
      actorName: user.full_name as string,
      actorRole: user.role_name as string,
      category: "Manusia",
      action: `Login ke platform sebagai ${user.account_type === "admin" ? "Admin" : "User"}`,
      targetObject: user.email as string,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        organizationId: user.organization_id,
        organizationName: user.organization_name,
        fullName: user.full_name,
        email: user.email,
        accountType: user.account_type,
        roleCode: user.role_code,
        roleName: user.role_name,
        isActive: Boolean(user.is_active),
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat proses login." },
      { status: 500 }
    );
  }
}
