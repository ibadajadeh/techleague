import { getSqlClient } from "@/lib/db";
import { formatTimestampWib } from "@/lib/nexus-db";

export interface LiveNewsItem {
  title: string;
  source: string;
  publishedAt: string;
}

export interface LiveCompanyContext {
  fetchedAt: string;
  organizationName: string;
  latestDataRowsCount: number;
  latestDataSummary: string[];
  approvalStatus: string;
  recommendedScenario: string;
  tasksSummary: string[];
  recentActivities: string[];
  liveNews: LiveNewsItem[];
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .trim();
}

export async function getLiveBusinessNews(): Promise<LiveNewsItem[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(
      "https://news.google.com/rss/headlines/section/TOPIC/BUSINESS?hl=id&gl=ID&ceid=ID:id",
      {
        signal: controller.signal,
        headers: { "User-Agent": "NEXUS-Decision-Platform/1.0" },
        cache: "no-store",
      }
    );
    clearTimeout(timer);

    if (!res.ok) return [];
    const xml = await res.text();
    const items: LiveNewsItem[] = [];
    const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];

    for (const rawItem of itemMatches.slice(0, 5)) {
      const titleMatch = rawItem.match(/<title>([\s\S]*?)<\/title>/);
      const pubMatch = rawItem.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
      const sourceMatch = rawItem.match(/<source[^>]*>([\s\S]*?)<\/source>/);

      if (titleMatch?.[1]) {
        items.push({
          title: decodeXmlEntities(titleMatch[1]),
          source: sourceMatch?.[1] ? decodeXmlEntities(sourceMatch[1]) : "Berita Bisnis",
          publishedAt: pubMatch?.[1] ? pubMatch[1].trim() : "",
        });
      }
    }
    return items;
  } catch {
    return [];
  }
}

export async function getLiveCompanyContext(
  organizationId: string,
  organizationName: string
): Promise<LiveCompanyContext> {
  const sql = getSqlClient();
  const fetchedAt = formatTimestampWib(new Date());

  const context: LiveCompanyContext = {
    fetchedAt,
    organizationName,
    latestDataRowsCount: 0,
    latestDataSummary: [],
    approvalStatus: "pending",
    recommendedScenario: "C",
    tasksSummary: [],
    recentActivities: [],
    liveNews: [],
  };

  const newsPromise = getLiveBusinessNews();

  if (sql) {
    try {
      const [dataRows, recRows, auditRows] = await Promise.all([
        sql.query(
          `SELECT periode, departemen, pendapatan, biaya, utilisasi, status_validasi
           FROM business_data_rows
           WHERE organization_id = $1
           ORDER BY created_at DESC
           LIMIT 6`,
          [organizationId]
        ),
        sql.query(
          `SELECT
             ar.id AS approval_id,
             ar.status AS approval_status,
             ss.code AS scenario_code
           FROM strategic_requests sr
           LEFT JOIN decision_recommendations dr ON dr.strategic_request_id = sr.id
           LEFT JOIN simulation_scenarios ss ON ss.id = dr.recommended_scenario_id
           LEFT JOIN approval_requests ar ON ar.recommendation_id = dr.id
           WHERE sr.organization_id = $1
           ORDER BY sr.created_at ASC
           LIMIT 1`,
          [organizationId]
        ),
        sql.query(
          `SELECT actor_name, action, target_object, created_at
           FROM audit_logs
           WHERE organization_id = $1
           ORDER BY created_at DESC
           LIMIT 5`,
          [organizationId]
        ),
      ]);

      context.latestDataRowsCount = dataRows.length;
      context.latestDataSummary = dataRows.map(
        (r) =>
          `${r.periode} | ${r.departemen}: Pendapatan ${r.pendapatan}, Biaya ${r.biaya}, Utilisasi ${r.utilisasi} (${r.status_validasi})`
      );

      if (recRows.length > 0) {
        context.approvalStatus = (recRows[0].approval_status as string) || "pending";
        context.recommendedScenario = (recRows[0].scenario_code as string) || "C";

        if (recRows[0].approval_id) {
          const taskRows = await sql.query(
            `SELECT task_code, department_name, title, progress_percent, status
             FROM execution_tasks
             WHERE approval_request_id = $1
             ORDER BY task_code ASC`,
            [recRows[0].approval_id]
          );
          context.tasksSummary = taskRows.map(
            (t) =>
              `[${t.task_code}] ${t.title} (${t.department_name}): ${t.progress_percent}% - ${t.status}`
          );
        }
      }

      context.recentActivities = auditRows.map(
        (a) =>
          `${formatTimestampWib(a.created_at as string)} — ${a.actor_name}: ${a.action}`
      );
    } catch (err) {
      console.error("Error fetching live company context:", err);
    }
  }

  context.liveNews = await newsPromise;
  return context;
}
