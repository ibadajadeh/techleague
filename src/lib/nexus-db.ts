import { getSqlClient } from "@/lib/db";

export async function getDefaultOrganizationId(): Promise<string | null> {
  const sql = getSqlClient();
  if (!sql) return null;
  const rows = await sql.query(
    `SELECT id FROM organizations ORDER BY created_at ASC LIMIT 1`
  );
  return rows.length > 0 ? (rows[0].id as string) : null;
}

export async function logAuditEvent(params: {
  organizationId: string;
  actorName: string;
  actorRole: string;
  category: "Manusia" | "Sistem AI";
  action: string;
  targetObject: string;
  details?: Record<string, unknown>;
}): Promise<void> {
  const sql = getSqlClient();
  if (!sql) return;
  await sql.query(
    `INSERT INTO audit_logs (organization_id, actor_name, actor_role, category, action, target_object, details)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
    [
      params.organizationId,
      params.actorName,
      params.actorRole,
      params.category,
      params.action,
      params.targetObject,
      JSON.stringify(params.details ?? {}),
    ]
  );
}

export function formatTimestampWib(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  const datePart = d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
  const timePart = d.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
  return `${datePart}, ${timePart} WIB`;
}
