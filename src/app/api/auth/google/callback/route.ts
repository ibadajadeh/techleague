import { cookies } from "next/headers";
import { connection, NextResponse } from "next/server";
import { getSqlClient } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { getDefaultOrganizationId, logAuditEvent } from "@/lib/nexus-db";

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const origin = url.origin;

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  const cookieStore = await cookies();
  const savedState = cookieStore.get("nexus_oauth_state")?.value;
  const savedNext = cookieStore.get("nexus_oauth_next")?.value || "/dashboard";
  const safeNext =
    savedNext.startsWith("/") && !savedNext.startsWith("//")
      ? savedNext
      : "/dashboard";

  cookieStore.delete("nexus_oauth_state");
  cookieStore.delete("nexus_oauth_next");

  if (oauthError || !code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(new URL("/login?error=google_failed", origin));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/login?error=google_not_configured", origin)
    );
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL("/login?error=google_failed", origin));
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(new URL("/login?error=google_failed", origin));
    }

    const userInfoRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );

    if (!userInfoRes.ok) {
      return NextResponse.redirect(new URL("/login?error=google_failed", origin));
    }

    const profile = (await userInfoRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    };

    if (!profile.email || !profile.email_verified) {
      return NextResponse.redirect(
        new URL("/login?error=google_unverified", origin)
      );
    }

    const sql = getSqlClient();
    if (!sql) {
      return NextResponse.redirect(new URL("/login?error=db_unavailable", origin));
    }

    const email = profile.email.trim().toLowerCase();
    const fullName = (profile.name || email.split("@")[0]).trim().slice(0, 120);
    const googleId = profile.sub || null;
    const avatarUrl = profile.picture || null;

    const existing = await sql.query(
      `SELECT u.id, u.organization_id, u.full_name, u.is_active, r.name AS role_name
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE LOWER(u.email) = $1
       LIMIT 1`,
      [email]
    );

    let userId: string;
    let orgId: string;
    let actorName: string;
    let actorRole: string;

    if (existing.length > 0) {
      const row = existing[0];
      if (!row.is_active) {
        return NextResponse.redirect(
          new URL("/login?error=account_disabled", origin)
        );
      }
      userId = row.id as string;
      orgId = row.organization_id as string;
      actorName = row.full_name as string;
      actorRole = row.role_name as string;

      await sql.query(
        `UPDATE users SET google_id = COALESCE(google_id, $1), avatar_url = COALESCE($2, avatar_url) WHERE id = $3`,
        [googleId, avatarUrl, userId]
      );
    } else {
      const defaultOrgId = await getDefaultOrganizationId();
      if (!defaultOrgId) {
        return NextResponse.redirect(
          new URL("/login?error=db_unavailable", origin)
        );
      }
      const roleRows = await sql.query(
        `SELECT id, name FROM roles WHERE code = 'manager' LIMIT 1`
      );
      if (roleRows.length === 0) {
        return NextResponse.redirect(
          new URL("/login?error=db_unavailable", origin)
        );
      }

      const inserted = await sql.query(
        `INSERT INTO users (organization_id, role_id, full_name, email, password_hash, google_id, avatar_url, account_type, is_active)
         VALUES ($1, $2, $3, $4, '', $5, $6, 'user', TRUE)
         RETURNING id`,
        [defaultOrgId, roleRows[0].id, fullName, email, googleId, avatarUrl]
      );

      userId = inserted[0].id as string;
      orgId = defaultOrgId;
      actorName = fullName;
      actorRole = roleRows[0].name as string;
    }

    await createSession(userId);
    await logAuditEvent({
      organizationId: orgId,
      actorName,
      actorRole,
      category: "Manusia",
      action: "Login menggunakan Google OAuth",
      targetObject: email,
    });

    return NextResponse.redirect(new URL(safeNext, origin));
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return NextResponse.redirect(new URL("/login?error=google_failed", origin));
  }
}
