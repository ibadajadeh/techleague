import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { neon } from "@neondatabase/serverless";

function loadDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    throw new Error(".env.local tidak ditemukan.");
  }
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed.startsWith("DATABASE_URL=")) {
      return trimmed.slice("DATABASE_URL=".length).replace(/^["']|["']$/g, "");
    }
  }
  throw new Error("DATABASE_URL tidak ditemukan di .env.local.");
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function run() {
  const dbUrl = loadDatabaseUrl();
  const sql = neon(dbUrl);

  console.log("1. Menjalankan migrasi skema Neon PostgreSQL...");
  const schemaPath = path.join(process.cwd(), "db", "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");

  // Pisahkan statement berdasarkan semicolon di akhir baris
  const statements = schemaSql
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"));

  for (const stmt of statements) {
    // Hapus komentar awal bila ada
    const cleaned = stmt
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith("--"))
      .join("\n")
      .trim();
    if (cleaned) {
      await sql.query(cleaned);
    }
  }

  // Pastikan kolom tambahan tersedia jika tabel sudah pernah dibuat sebelumnya
  await sql.query(
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT NOT NULL DEFAULT ''`
  );
  await sql.query(
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS account_type TEXT NOT NULL DEFAULT 'user'`
  );
  await sql.query(
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE`
  );
  await sql.query(
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id TEXT`
  );
  await sql.query(
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT`
  );
  await sql.query(
    `ALTER TABLE execution_tasks ADD COLUMN IF NOT EXISTS task_code TEXT`
  );
  await sql.query(
    `ALTER TABLE execution_tasks ADD COLUMN IF NOT EXISTS department_name TEXT`
  );
  await sql.query(
    `ALTER TABLE execution_tasks ADD COLUMN IF NOT EXISTS due_date_label TEXT`
  );
  await sql.query(
    `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Manusia'`
  );

  console.log("2. Seed organisasi, peran, dan departemen...");
  let orgRows = await sql.query(
    `SELECT id FROM organizations WHERE name = $1 LIMIT 1`,
    ["Manufaktur Nusantara"]
  );
  let orgId;
  if (orgRows.length === 0) {
    const inserted = await sql.query(
      `INSERT INTO organizations (name, industry) VALUES ($1, $2) RETURNING id`,
      ["Manufaktur Nusantara", "Manufaktur"]
    );
    orgId = inserted[0].id;
  } else {
    orgId = orgRows[0].id;
  }

  const rolesSeed = [
    { code: "ceo", name: "CEO / Executive", permissions: ["approve", "run_agents", "upload_data", "admin"] },
    { code: "manager", name: "Manager", permissions: ["run_agents", "upload_data"] },
    { code: "dept_head", name: "Department Head", permissions: ["upload_data"] },
    { code: "analyst", name: "Business Analyst", permissions: ["run_agents", "upload_data"] },
    { code: "auditor", name: "Auditor", permissions: ["read_only"] },
  ];

  const roleIds = {};
  for (const r of rolesSeed) {
    await sql.query(
      `INSERT INTO roles (code, name, permissions)
       VALUES ($1, $2, $3::jsonb)
       ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name, permissions = EXCLUDED.permissions`,
      [r.code, r.name, JSON.stringify(r.permissions)]
    );
    const res = await sql.query(`SELECT id FROM roles WHERE code = $1`, [r.code]);
    roleIds[r.code] = res[0].id;
  }

  const departmentsSeed = [
    { name: "Keuangan & Pengadaan", head_name: "A. Wijaya" },
    { name: "Penjualan & Pemasaran", head_name: "S. Kartika" },
    { name: "Produksi & Operasi", head_name: "R. Pratama" },
    { name: "SDM & Persediaan", head_name: "D. Lestari" },
  ];

  const deptIds = {};
  for (const d of departmentsSeed) {
    const existing = await sql.query(
      `SELECT id FROM departments WHERE organization_id = $1 AND name = $2 LIMIT 1`,
      [orgId, d.name]
    );
    if (existing.length > 0) {
      deptIds[d.name] = existing[0].id;
    } else {
      const ins = await sql.query(
        `INSERT INTO departments (organization_id, name, head_name) VALUES ($1, $2, $3) RETURNING id`,
        [orgId, d.name, d.head_name]
      );
      deptIds[d.name] = ins[0].id;
    }
  }

  console.log("3. Seed akun Admin & User...");
  const accountsSeed = [
    {
      email: "admin@nexus.id",
      full_name: "Budi Santoso (Admin)",
      role_code: "ceo",
      account_type: "admin",
      password: process.env.SEED_ADMIN_PASSWORD || "Admin123!",
      dept: "Keuangan & Pengadaan",
    },
    {
      email: "user@nexus.id",
      full_name: "Rina Wijaya (User)",
      role_code: "manager",
      account_type: "user",
      password: process.env.SEED_USER_PASSWORD || "User123!",
      dept: "Penjualan & Pemasaran",
    },
    {
      email: "analyst@nexus.id",
      full_name: "Nadia Kusuma",
      role_code: "analyst",
      account_type: "user",
      password: process.env.SEED_ANALYST_PASSWORD || "Analyst123!",
      dept: "Keuangan & Pengadaan",
    },
    {
      email: "auditor@nexus.id",
      full_name: "Hendra Saputra",
      role_code: "auditor",
      account_type: "user",
      password: process.env.SEED_AUDITOR_PASSWORD || "Auditor123!",
      dept: "Produksi & Operasi",
    },
  ];

  const userIds = {};
  for (const acc of accountsSeed) {
    const existing = await sql.query(`SELECT id FROM users WHERE email = $1`, [
      acc.email,
    ]);
    if (existing.length === 0) {
      const ins = await sql.query(
        `INSERT INTO users (organization_id, department_id, role_id, full_name, email, password_hash, account_type, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)
         RETURNING id`,
        [
          orgId,
          deptIds[acc.dept] || null,
          roleIds[acc.role_code],
          acc.full_name,
          acc.email,
          hashPassword(acc.password),
          acc.account_type,
        ]
      );
      userIds[acc.email] = ins[0].id;
    } else {
      userIds[acc.email] = existing[0].id;
      await sql.query(
        `UPDATE users SET full_name = $1, role_id = $2, account_type = $3 WHERE id = $4`,
        [acc.full_name, roleIds[acc.role_code], acc.account_type, existing[0].id]
      );
    }
  }

  console.log("4. Seed data operasional, skenario, risiko, tugas & audit log...");
  const existingRows = await sql.query(
    `SELECT COUNT(*)::int AS cnt FROM business_data_rows WHERE organization_id = $1`,
    [orgId]
  );
  if (existingRows[0].cnt === 0) {
    const initialRows = [
      ["2026-12", "Produksi Lini A", "Rp 1.150.000.000", "Rp 870.000.000", "84%", "Valid", "dataset_manufaktur_2026.csv"],
      ["2026-12", "Produksi Lini B (Margin Tinggi)", "Rp 850.000.000", "Rp 630.000.000", "78%", "Valid", "dataset_manufaktur_2026.csv"],
      ["2026-11", "Produksi Lini A", "Rp 1.170.000.000", "Rp 890.000.000", "85%", "Valid", "dataset_manufaktur_2026.csv"],
      ["2026-11", "Produksi Lini B (Margin Tinggi)", "Rp 840.000.000", "Rp 630.000.000", "76%", "Valid", "dataset_manufaktur_2026.csv"],
      ["2026-10", "Produksi Lini A", "Rp 1.140.000.000", "Rp 880.000.000", "83%", "Valid", "dataset_manufaktur_2026.csv"],
      ["2026-10", "Produksi Lini B (Margin Tinggi)", "Rp 830.000.000", "Rp 615.000.000", "75%", "Valid", "dataset_manufaktur_2026.csv"],
    ];
    for (const row of initialRows) {
      await sql.query(
        `INSERT INTO business_data_rows (organization_id, periode, departemen, pendapatan, biaya, utilisasi, status_validasi, source_file)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [orgId, ...row]
      );
    }
  }

  let reqRows = await sql.query(
    `SELECT id FROM strategic_requests WHERE organization_id = $1 LIMIT 1`,
    [orgId]
  );
  let reqId;
  if (reqRows.length === 0) {
    const ins = await sql.query(
      `INSERT INTO strategic_requests (organization_id, requested_by, title, instruction, target_kpi, horizon_months, constraints, status)
       VALUES ($1, $2, $3, $4, $5, 6, $6::jsonb, 'in_review')
       RETURNING id`,
      [
        orgId,
        userIds["admin@nexus.id"],
        "Optimasi Margin Keuntungan +10%",
        "Analisis performa perusahaan selama enam bulan terakhir. Identifikasi faktor utama yang menekan margin keuntungan. Buat minimal tiga skenario untuk meningkatkan margin sebesar 10% dalam enam bulan. Jangan mengusulkan PHK atau penurunan standar kualitas. Tampilkan asumsi, sumber data, proyeksi, risiko, dan mitigasi. Jangan menjalankan tindakan sebelum saya menyetujui rekomendasi.",
        "Margin +10% (≥ Rp 550 Jt/bulan)",
        JSON.stringify(["Tanpa PHK", "Jaga Standar Kualitas"]),
      ]
    );
    reqId = ins[0].id;
  } else {
    reqId = reqRows[0].id;
  }

  const existingSc = await sql.query(
    `SELECT id, code FROM simulation_scenarios WHERE strategic_request_id = $1`,
    [reqId]
  );
  const scenarioIds = {};
  if (existingSc.length === 0) {
    const scList = [
      { code: "A", name: "Efisiensi Biaya Operasional", summary: "Mengurangi pemborosan energi listrik, scrap bahan baku, dan waktu tunggu proses tanpa mengurangi standar mutu.", rev: 2000, cost: 1445, profit: 555, gain: 11.0 },
      { code: "B", name: "Optimalisasi Bauran Penjualan", summary: "Memfokuskan kapasitas pada produk dengan margin lebih tinggi dan penyesuaian harga selektif sesuai permintaan.", rev: 2110, cost: 1555, profit: 555, gain: 11.0 },
      { code: "C", name: "Kombinasi Efisiensi & Penjualan", summary: "Menggabungkan efisiensi proses bertahap dan peningkatan bauran produk dengan pengawasan kapasitas produksi.", rev: 2080, cost: 1506, profit: 574, gain: 14.8 },
    ];
    for (const sc of scList) {
      const ins = await sql.query(
        `INSERT INTO simulation_scenarios (strategic_request_id, code, name, strategy_summary, parameters)
         VALUES ($1, $2, $3, $4, '{}'::jsonb) RETURNING id`,
        [reqId, sc.code, sc.name, sc.summary]
      );
      scenarioIds[sc.code] = ins[0].id;
      await sql.query(
        `INSERT INTO simulation_results (scenario_id, projected_revenue, projected_cost, projected_profit, margin_gain_percent, meets_constraints)
         VALUES ($1, $2, $3, $4, $5, TRUE)`,
        [ins[0].id, sc.rev * 1000000, sc.cost * 1000000, sc.profit * 1000000, sc.gain]
      );
    }
  } else {
    for (const row of existingSc) scenarioIds[row.code] = row.id;
  }

  let recRows = await sql.query(
    `SELECT id FROM decision_recommendations WHERE strategic_request_id = $1 LIMIT 1`,
    [reqId]
  );
  let recId;
  if (recRows.length === 0) {
    const ins = await sql.query(
      `INSERT INTO decision_recommendations (strategic_request_id, recommended_scenario_id, rationale, supporting_evidence, confidence_level)
       VALUES ($1, $2, $3, $4::jsonb, 'high') RETURNING id`,
      [
        reqId,
        scenarioIds["C"],
        "Skenario C memberikan buffer margin terbesar (+Rp 24 Jt di atas target) dengan risiko operasional rendah.",
        JSON.stringify(["MAPE prediksi 3,4%", "0 PHK terjaga", "Standar mutu tetap"]),
      ]
    );
    recId = ins[0].id;
  } else {
    recId = recRows[0].id;
  }

  let appRows = await sql.query(
    `SELECT id FROM approval_requests WHERE recommendation_id = $1 LIMIT 1`,
    [recId]
  );
  let appId;
  if (appRows.length === 0) {
    const ins = await sql.query(
      `INSERT INTO approval_requests (recommendation_id, status, reviewer_notes)
       VALUES ($1, 'pending', '') RETURNING id`,
      [recId]
    );
    appId = ins[0].id;
  } else {
    appId = appRows[0].id;
  }

  const existingTasks = await sql.query(
    `SELECT COUNT(*)::int AS cnt FROM execution_tasks WHERE approval_request_id = $1`,
    [appId]
  );
  if (existingTasks[0].cnt === 0) {
    const tasksSeed = [
      ["TSK-101", "Operasional", "Audit konsumsi energi & jadwal mesin non-puncak", "Kepala Pabrik (R. Pratama)", "15 Jan 2027"],
      ["TSK-102", "Produksi & SDM", "Realokasi 6 operator ke Lini B (+10% kapasitas)", "Kepala Produksi (D. Lestari)", "22 Jan 2027"],
      ["TSK-103", "Pengadaan & Keuangan", "Negosiasi kontrak harga tetap bahan baku Q1–Q2", "Manajer Keuangan (A. Wijaya)", "30 Jan 2027"],
      ["TSK-104", "Penjualan", "Kampanye paket penjualan produk margin tinggi", "Kepala Penjualan (S. Kartika)", "05 Feb 2027"],
    ];
    for (const [code, dept, title, assignee, due] of tasksSeed) {
      await sql.query(
        `INSERT INTO execution_tasks (approval_request_id, task_code, department_name, title, assignee_name, due_date_label, progress_percent, status)
         VALUES ($1, $2, $3, $4, $5, $6, 0, 'Menunggu Persetujuan')`,
        [appId, code, dept, title, assignee, due]
      );
    }
  }

  const existingLogs = await sql.query(
    `SELECT COUNT(*)::int AS cnt FROM audit_logs WHERE organization_id = $1`,
    [orgId]
  );
  if (existingLogs[0].cnt === 0) {
    const logsSeed = [
      ["Budi Santoso", "CEO / Executive", "Manusia", "Membuat instruksi strategis: Optimasi margin +10% tanpa PHK", "REQ-2026-001"],
      ["Nadia Kusuma", "Business Analyst", "Manusia", "Mengunggah dan memvalidasi data kinerja manufaktur (6 bulan)", "dataset_manufaktur_2026.csv"],
      ["Orchestrator Agent", "Sistem AI", "Sistem AI", "Menjalankan 5 agent analisis lintas departemen secara paralel", "RUN-8821"],
      ["Forecast Agent", "Sistem AI", "Sistem AI", "Menghasilkan 3 skenario simulasi dan rekomendasi Skenario C", "REQ-2026-001"],
    ];
    for (const [actor, role, category, action, target] of logsSeed) {
      await sql.query(
        `INSERT INTO audit_logs (organization_id, actor_name, actor_role, category, action, target_object)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [orgId, actor, role, category, action, target]
      );
    }
  }

  console.log("✅ Migrasi & seed Neon PostgreSQL selesai!");
  console.log("   Akun Admin : admin@nexus.id / Admin123!");
  console.log("   Akun User  : user@nexus.id  / User123!");
  console.log("   Akun Analis: analyst@nexus.id / Analyst123!");
  console.log("   Akun Audit : auditor@nexus.id / Auditor123!");
}

run().catch((err) => {
  console.error("Gagal menjalankan seed:", err);
  process.exit(1);
});
