import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getSqlClient } from "@/lib/db";
import type { UserRole } from "@/data/nexusData";

export const SESSION_COOKIE_NAME = "nexus_session";
const SESSION_TTL_DAYS = 7;

export interface SessionUser {
  id: string;
  organizationId: string;
  organizationName: string;
  fullName: string;
  email: string;
  accountType: "admin" | "user";
  roleCode: string;
  roleName: UserRole;
  isActive: boolean;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (!stored || !stored.includes(":")) return false;
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string): Promise<string> {
  const sql = getSqlClient();
  if (!sql) {
    throw new Error("DATABASE_URL belum diatur.");
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await sql.query(
    `INSERT INTO user_sessions (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [userId, tokenHash, expiresAt.toISOString()]
  );

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return rawToken;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken) {
    const sql = getSqlClient();
    if (sql) {
      const tokenHash = hashSessionToken(rawToken);
      await sql.query(`DELETE FROM user_sessions WHERE token_hash = $1`, [
        tokenHash,
      ]);
    }
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const sql = getSqlClient();
  if (!sql) return null;

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashSessionToken(rawToken);

  const rows = await sql.query(
    `SELECT
       u.id,
       u.organization_id,
       o.name AS organization_name,
       u.full_name,
       u.email,
       u.account_type,
       u.is_active,
       r.code AS role_code,
       r.name AS role_name
     FROM user_sessions s
     JOIN users u ON u.id = s.user_id
     JOIN roles r ON r.id = u.role_id
     JOIN organizations o ON o.id = u.organization_id
     WHERE s.token_hash = $1
       AND s.expires_at > NOW()
       AND u.is_active = TRUE
     LIMIT 1`,
    [tokenHash]
  );

  if (rows.length === 0) return null;

  const row = rows[0];
  return {
    id: row.id as string,
    organizationId: row.organization_id as string,
    organizationName: row.organization_name as string,
    fullName: row.full_name as string,
    email: row.email as string,
    accountType: (row.account_type as "admin" | "user") ?? "user",
    roleCode: row.role_code as string,
    roleName: row.role_name as UserRole,
    isActive: Boolean(row.is_active),
  };
}
