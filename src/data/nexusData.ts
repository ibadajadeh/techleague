export type UserRole =
  | "CEO / Executive"
  | "Manager"
  | "Department Head"
  | "Business Analyst"
  | "Auditor";

export interface RolePermission {
  role: UserRole;
  shortLabel: string;
  description: string;
  canApprove: boolean;
  canRunAgents: boolean;
  canUploadData: boolean;
  readOnly: boolean;
}

export const ROLE_PERMISSIONS: Record<UserRole, RolePermission> = {
  "CEO / Executive": {
    role: "CEO / Executive",
    shortLabel: "Direktur",
    description:
      "Melihat ringkasan perusahaan, menetapkan sasaran strategis, serta meninjau dan menyetujui keputusan.",
    canApprove: true,
    canRunAgents: true,
    canUploadData: true,
    readOnly: false,
  },
  Manager: {
    role: "Manager",
    shortLabel: "Manajer",
    description:
      "Mengajukan analisis, membandingkan skenario strategi, serta memantau progres departemen.",
    canApprove: false,
    canRunAgents: true,
    canUploadData: true,
    readOnly: false,
  },
  "Department Head": {
    role: "Department Head",
    shortLabel: "Kepala Dept",
    description:
      "Memeriksa analisis departemen, memvalidasi data operasional, dan menjalankan tugas tindak lanjut.",
    canApprove: false,
    canRunAgents: false,
    canUploadData: true,
    readOnly: false,
  },
  "Business Analyst": {
    role: "Business Analyst",
    shortLabel: "Analis Bisnis",
    description:
      "Mengunggah data CSV, memeriksa hasil perhitungan, asumsi model, dan sumber data.",
    canApprove: false,
    canRunAgents: true,
    canUploadData: true,
    readOnly: false,
  },
  Auditor: {
    role: "Auditor",
    shortLabel: "Auditor",
    description:
      "Melihat jejak aktivitas, versi data, hasil analisis, dan catatan persetujuan (mode baca saja).",
    canApprove: false,
    canRunAgents: false,
    canUploadData: false,
    readOnly: true,
  },
};

export interface MonthlyPerformance {
  month: string;
  revenue: number; // dalam Juta IDR
  opex: number; // dalam Juta IDR
  profit: number; // dalam Juta IDR
  marginPct: number;
  targetProfit: number;
}

export const HISTORICAL_PERFORMANCE: MonthlyPerformance[] = [
  { month: "Jul", revenue: 1920, opex: 1470, profit: 450, marginPct: 23.4, targetProfit: 500 },
  { month: "Agu", revenue: 1950, opex: 1485, profit: 465, marginPct: 23.8, targetProfit: 500 },
  { month: "Sep", revenue: 1980, opex: 1505, profit: 475, marginPct: 24.0, targetProfit: 500 },
  { month: "Okt", revenue: 1970, opex: 1495, profit: 475, marginPct: 24.1, targetProfit: 500 },
  { month: "Nov", revenue: 2010, opex: 1520, profit: 490, marginPct: 24.4, targetProfit: 500 },
  { month: "Des", revenue: 2000, opex: 1500, profit: 500, marginPct: 25.0, targetProfit: 550 },
];

export interface CostBreakdownItem {
  category: string;
  amountJuta: number;
  sharePercent: number;
  trend: string;
}

export const COST_BREAKDOWN: CostBreakdownItem[] = [
  { category: "Bahan Baku & Kemasan", amountJuta: 720, sharePercent: 48, trend: "+3,1% YoY" },
  { category: "Energi & Utilitas Pabrik", amountJuta: 330, sharePercent: 22, trend: "+6,4% (Tekanan Utama)" },
  { category: "Tenaga Kerja Operasional", amountJuta: 270, sharePercent: 18, trend: "Stabil (0 PHK)" },
  { category: "Logistik, Perawatan & Umum", amountJuta: 180, sharePercent: 12, trend: "+1,2% YoY" },
];

export interface DepartmentSignal {
  department: string;
  kpiLabel: string;
  kpiValue: string;
  status: "Baik" | "Perhatian";
  insight: string;
}

export const DEPARTMENT_SIGNALS: DepartmentSignal[] = [
  {
    department: "Keuangan",
    kpiLabel: "Margin Operasional",
    kpiValue: "25,0%",
    status: "Perhatian",
    insight: "Target naik ke ≥26,4% (Rp 550 Jt+); biaya energi perlu ditekan.",
  },
  {
    department: "Penjualan & Pasar",
    kpiLabel: "Permintaan Lini B",
    kpiValue: "+11,2%",
    status: "Baik",
    insight: "Produk margin tinggi tumbuh konsisten di segmen B2B.",
  },
  {
    department: "Produksi & Operasi",
    kpiLabel: "Utilisasi Mesin",
    kpiValue: "81,5%",
    status: "Perhatian",
    insight: "Waktu idle antar-batch masih 9% dan scrap bahan baku 4,1%.",
  },
  {
    department: "SDM & Persediaan",
    kpiLabel: "Ketersediaan Operator",
    kpiValue: "100%",
    status: "Baik",
    insight: "6 operator Lini A dapat direalokasi ke Lini B tanpa PHK.",
  },
];

export interface ForecastPoint {
  month: string;
  baseline: number;
  optimistic: number;
  realistic: number;
  pessimistic: number;
  target: number;
}

export const SIX_MONTH_FORECAST: ForecastPoint[] = [
  { month: "Jan", baseline: 502, optimistic: 525, realistic: 518, pessimistic: 498, target: 550 },
  { month: "Feb", baseline: 505, optimistic: 542, realistic: 530, pessimistic: 501, target: 550 },
  { month: "Mar", baseline: 507, optimistic: 558, realistic: 544, pessimistic: 504, target: 550 },
  { month: "Apr", baseline: 508, optimistic: 572, realistic: 556, pessimistic: 506, target: 550 },
  { month: "Mei", baseline: 510, optimistic: 585, realistic: 565, pessimistic: 508, target: 550 },
  { month: "Jun", baseline: 512, optimistic: 598, realistic: 574, pessimistic: 511, target: 550 },
];

export interface AgentInfo {
  id: string;
  name: string;
  role: string;
  bestFor: string;
  description: string;
  capabilities: string[];
  samplePrompt: string;
  sampleOutput: string;
  evidenceSource: string;
  toolUsed: string;
  durationLabel: string;
}

export const MULTI_AGENTS: AgentInfo[] = [
  {
    id: "orchestrator",
    name: "Orchestrator Agent",
    role: "Koordinator Utama",
    bestFor: "Memecah masalah bisnis kompleks dan mengoordinasikan semua agent secara otomatis.",
    description:
      "Memahami instruksi bebas, memecah tujuan menjadi subtask paralel, memilih agent spesialis yang relevan, serta menjaga batasan kebijakan.",
    capabilities: [
      "Merencanakan alur analisis multi-departemen",
      "Menjaga kepatuhan kebijakan (mis. tanpa PHK)",
      "Menggabungkan temuan dari seluruh agent",
    ],
    samplePrompt:
      "Saya ingin menaikkan margin perusahaan 10% dalam 6 bulan tanpa PHK dan tanpa menurunkan kualitas produk. Susun analisis dan skenarionya.",
    sampleOutput:
      "Membagi sasaran optimasi margin +10% (6 bulan) menjadi 5 analisis departemen dan 3 skenario simulasi dengan guardrail kebijakan aktif.",
    evidenceSource: "strategic_requests (REQ-2026-001)",
    toolUsed: "plan_strategic_workflow()",
    durationLabel: "0,7 dtk",
  },
  {
    id: "financial",
    name: "Financial Agent",
    role: "Analisis Keuangan & Biaya",
    bestFor: "Membedah pendapatan, struktur biaya, margin laba, dan efisiensi anggaran.",
    description:
      "Menganalisis pendapatan, biaya operasional, margin laba, arus kas, dan struktur anggaran pabrik secara deterministik.",
    capabilities: [
      "Audit struktur biaya & rasio opex",
      "Identifikasi pos pengeluaran yang menekan margin",
      "Hitung dampak penghematan terhadap laba bersih",
    ],
    samplePrompt:
      "Pos biaya mana yang paling menekan margin kita saat ini, dan berapa penghematan realistis yang bisa dicapai?",
    sampleOutput:
      "Biaya energi (22% opex) dan pemborosan bahan baku menyumbang tekanan terbesar terhadap margin operasional saat ini (25,0%).",
    evidenceSource: "financial_records (Jul–Des 2026)",
    toolUsed: "calculate_margin_breakdown()",
    durationLabel: "0,9 dtk",
  },
  {
    id: "market",
    name: "Market Agent",
    role: "Analisis Pasar & Penjualan",
    bestFor: "Membaca tren permintaan, bauran produk, strategi harga, dan peluang pendapatan.",
    description:
      "Menganalisis tren penjualan, bauran produk, elastisitas harga, dan peluang permintaan pelanggan di berbagai segmen.",
    capabilities: [
      "Deteksi lini produk dengan margin & pertumbuhan tertinggi",
      "Simulasi penyesuaian harga & bauran penjualan",
      "Identifikasi segmen pelanggan potensial",
    ],
    samplePrompt:
      "Produk mana yang permintaannya paling kuat dan bagaimana strategi menaikkan penjualan tanpa merusak loyalitas pelanggan?",
    sampleOutput:
      "Produk Lini B (margin tinggi) memiliki pertumbuhan permintaan +11,2% dengan ruang pergeseran bauran penjualan +4% hingga +5,5%.",
    evidenceSource: "sales_records (B2B Q3–Q4)",
    toolUsed: "query_sales_demand_trends()",
    durationLabel: "0,8 dtk",
  },
  {
    id: "operations",
    name: "Operations Agent",
    role: "Produksi & Efisiensi Proses",
    bestFor: "Menemukan bottleneck produksi, waktu idle mesin, scrap bahan, dan kualitas QC.",
    description:
      "Menganalisis produktivitas lini produksi, utilisasi mesin, bottleneck, jadwal shift, dan tingkat cacat produk.",
    capabilities: [
      "Deteksi bottleneck dan waktu tunggu mesin",
      "Optimasi jadwal batch ke tarif energi non-puncak",
      "Penurunan scrap bahan baku dengan mutu QC tetap",
    ],
    samplePrompt:
      "Di mana bottleneck produksi kita sekarang dan bagaimana mengurangi pemborosan energi tanpa menurunkan kualitas?",
    sampleOutput:
      "Penjadwalan ulang batch ke jam tarif non-puncak menurunkan biaya energi 5–8% dan memangkas waktu idle 9% dengan defect rate tetap ≤1,2%.",
    evidenceSource: "operational_records (Pabrik A & B)",
    toolUsed: "inspect_production_bottlenecks()",
    durationLabel: "1,0 dtk",
  },
  {
    id: "resource",
    name: "Resource Agent",
    role: "Stok, Kapasitas & SDM",
    bestFor: "Mengatur alokasi tenaga kerja, beban kerja, bahan baku, dan kapasitas gudang.",
    description:
      "Memastikan kebutuhan bahan baku, kapasitas gudang, dan alokasi tenaga kerja terpenuhi secara adil tanpa PHK.",
    capabilities: [
      "Rencana realokasi operator antar-lini",
      "Cek kecukupan kapasitas bahan baku & gudang",
      "Validasi beban kerja agar terhindar dari lembur berlebih",
    ],
    samplePrompt:
      "Jika kita menaikkan produksi Lini B sebesar 10%, apakah jumlah operator dan stok bahan baku kita mencukupi tanpa rekrutmen atau PHK?",
    sampleOutput:
      "Realokasi 6 operator terlatih dari Lini A ke Lini B memenuhi target output tanpa PHK dan tanpa menambah lembur berlebih.",
    evidenceSource: "departments & workforce_capacity",
    toolUsed: "validate_workforce_capacity()",
    durationLabel: "0,8 dtk",
  },
  {
    id: "risk",
    name: "Risk Agent",
    role: "Evaluasi Risiko & Mitigasi",
    bestFor: "Menilai potensi bahaya strategi, skor dampak (5×5), dan menyusun rencana mitigasi.",
    description:
      "Menghitung skor risiko tiap strategi, dampak terhadap kualitas produk dan operasional, serta menyusun langkah mitigasi.",
    capabilities: [
      "Skoring kemungkinan × dampak (matriks 5×5)",
      "Identifikasi risiko pasokan, harga, dan operasional",
      "Rekomendasi mitigasi beserta penanggung jawabnya",
    ],
    samplePrompt:
      "Apa risiko terbesar jika harga bahan baku naik 5% bulan depan, dan apa mitigasi yang harus kita siapkan?",
    sampleOutput:
      "Risiko tertinggi ada pada fluktuasi harga bahan baku (Skor 12/25); dimitigasi dengan kontrak pasokan harga tetap 3–6 bulan.",
    evidenceSource: "risk_assessments & supplier_logs",
    toolUsed: "evaluate_risk_matrix()",
    durationLabel: "0,9 dtk",
  },
  {
    id: "forecast",
    name: "Forecast Agent",
    role: "Prediksi & Simulasi Skenario",
    bestFor: "Membuat proyeksi angka ke depan, menguji skenario optimistis/pesimistis, dan sensitivitas.",
    description:
      "Menjalankan model prediksi time-series deterministik dan membandingkan skenario A, B, serta C lengkap dengan metrik akurasi.",
    capabilities: [
      "Prediksi pendapatan, biaya, dan laba 3–12 bulan",
      "Bandingkan skenario A (Efisiensi), B (Penjualan), C (Kombinasi)",
      "Tampilkan rentang ketidakpastian & akurasi MAPE",
    ],
    samplePrompt:
      "Proyeksikan laba perusahaan untuk 6 bulan ke depan dan bandingkan hasil antara efisiensi biaya vs optimalisasi penjualan.",
    sampleOutput:
      "Skenario C (Kombinasi) memproyeksikan laba Rp 574 Jt/bulan (+14,8%), melampaui target Rp 550 Jt dengan error uji MAPE 3,4%.",
    evidenceSource: "predictions & simulation_results",
    toolUsed: "run_deterministic_forecast()",
    durationLabel: "1,1 dtk",
  },
  {
    id: "executor",
    name: "Action Executor Agent",
    role: "Penyusun Tugas & Tindak Lanjut",
    bestFor: "Mengubah strategi yang disetujui menjadi daftar tugas konkret, PIC, dan tenggat waktu.",
    description:
      "Menyusun rencana aksi, pembagian tugas departemen, PIC, tenggat, dan notifikasi setelah mendapat otorisasi pejabat berwenang.",
    capabilities: [
      "Memecah keputusan menjadi tugas tiap departemen",
      "Menetapkan penanggung jawab (PIC) & tenggat",
      "Mengunci eksekusi sebelum ada persetujuan manusia",
    ],
    samplePrompt:
      "Buatkan draft pembagian tugas lintas departemen beserta PIC dan tenggatnya untuk menjalankan strategi kombinasi.",
    sampleOutput:
      "4 tugas lintas departemen siap dibuat segera setelah Direktur menekan tombol Setujui di pusat persetujuan.",
    evidenceSource: "approval_requests & execution_tasks",
    toolUsed: "create_approved_tasks()",
    durationLabel: "0,6 dtk",
  },
];

export interface SimulationScenario {
  id: "A" | "B" | "C";
  code: string;
  name: string;
  summary: string;
  recommended?: boolean;
  revenueJuta: number;
  opexJuta: number;
  profitJuta: number;
  marginPercent: number;
  marginGainPercent: number;
  energyReductionPercent: number;
  salesMixLiftPercent: number;
  qualityMaintained: boolean;
  zeroLayoffs: boolean;
  riskLevel: "Rendah" | "Sedang" | "Tinggi";
  paybackMonths: number;
  assumptions: string[];
}

export const DEFAULT_SCENARIOS: SimulationScenario[] = [
  {
    id: "A",
    code: "Skenario A",
    name: "Efisiensi Biaya Operasional",
    summary:
      "Mengurangi pemborosan energi listrik, scrap bahan baku, dan waktu tunggu proses tanpa mengurangi standar mutu.",
    revenueJuta: 2000,
    opexJuta: 1445,
    profitJuta: 555,
    marginPercent: 27.8,
    marginGainPercent: 11.0,
    energyReductionPercent: 8,
    salesMixLiftPercent: 0,
    qualityMaintained: true,
    zeroLayoffs: true,
    riskLevel: "Rendah",
    paybackMonths: 3,
    assumptions: [
      "Optimasi jadwal mesin non-puncak menghemat biaya energi 8%",
      "Perbaikan SOP pemotongan bahan menekan scrap sebesar 2,5%",
      "Tidak ada pengurangan tenaga kerja maupun standar QC",
    ],
  },
  {
    id: "B",
    code: "Skenario B",
    name: "Optimalisasi Bauran Penjualan",
    summary:
      "Memfokuskan kapasitas pada produk dengan margin lebih tinggi dan penyesuaian harga selektif sesuai permintaan.",
    revenueJuta: 2110,
    opexJuta: 1555,
    profitJuta: 555,
    marginPercent: 26.3,
    marginGainPercent: 11.0,
    energyReductionPercent: 0,
    salesMixLiftPercent: 5.5,
    qualityMaintained: true,
    zeroLayoffs: true,
    riskLevel: "Sedang",
    paybackMonths: 4,
    assumptions: [
      "Pergeseran 12% volume penjualan ke lini produk margin tinggi",
      "Permintaan pasar tetap stabil dengan elastisitas harga moderat",
      "Kapasitas produksi mencukupi tanpa investasi mesin baru",
    ],
  },
  {
    id: "C",
    code: "Skenario C",
    name: "Kombinasi Efisiensi & Penjualan",
    summary:
      "Menggabungkan efisiensi proses bertahap dan peningkatan bauran produk dengan pengawasan kapasitas produksi.",
    recommended: true,
    revenueJuta: 2080,
    opexJuta: 1506,
    profitJuta: 574,
    marginPercent: 27.6,
    marginGainPercent: 14.8,
    energyReductionPercent: 5,
    salesMixLiftPercent: 4.0,
    qualityMaintained: true,
    zeroLayoffs: true,
    riskLevel: "Rendah",
    paybackMonths: 2,
    assumptions: [
      "Efisiensi energi & bahan baku moderat (5%) lebih realistis dicapai dalam 6 bulan",
      "Peningkatan pendapatan +4% dari produk prioritas tanpa membebani lini produksi",
      "Buffer margin +Rp 24 Jt di atas target minimal Rp 550 Jt",
    ],
  },
];

export interface RiskItem {
  id: string;
  title: string;
  department: string;
  scenario: string;
  likelihood: number; // 1 - 5
  impact: number; // 1 - 5
  mitigation: string;
  owner: string;
  residualScore: number;
}

export const INITIAL_RISKS: RiskItem[] = [
  {
    id: "RSK-01",
    title: "Fluktuasi harga bahan baku utama",
    department: "Pengadaan & Keuangan",
    scenario: "Skenario C",
    likelihood: 3,
    impact: 4,
    mitigation: "Kontrak pasokan harga tetap 3–6 bulan dengan dua pemasok cadangan.",
    owner: "Manajer Keuangan",
    residualScore: 6,
  },
  {
    id: "RSK-02",
    title: "Penyesuaian SOP operator saat transisi jadwal batch",
    department: "Produksi & SDM",
    scenario: "Skenario A & C",
    likelihood: 2,
    impact: 3,
    mitigation: "Pelatihan singkat 2 hari per shift dan inspeksi QC berlapis di minggu awal.",
    owner: "Kepala Pabrik",
    residualScore: 3,
  },
  {
    id: "RSK-03",
    title: "Resistensi pelanggan pada penyesuaian harga produk",
    department: "Penjualan & Pemasaran",
    scenario: "Skenario B",
    likelihood: 3,
    impact: 3,
    mitigation: "Fokuskan penyesuaian harga hanya pada paket bernilai tambah dan kontrak baru.",
    owner: "Kepala Penjualan",
    residualScore: 4,
  },
  {
    id: "RSK-04",
    title: "Overload kapasitas lini produk prioritas",
    department: "Operasional",
    scenario: "Skenario B & C",
    likelihood: 2,
    impact: 4,
    mitigation: "Batasi pergeseran bauran produk maksimal 12% serta pantau utilisasi harian.",
    owner: "Kepala Produksi",
    residualScore: 4,
  },
];

export interface DataPreviewRow {
  periode: string;
  departemen: string;
  pendapatan: string;
  biaya: string;
  utilisasi: string;
  statusValidasi: "Valid" | "Perlu Cek";
}

export const SAMPLE_BUSINESS_DATA: DataPreviewRow[] = [
  {
    periode: "2026-12",
    departemen: "Produksi Lini A",
    pendapatan: "Rp 1.150.000.000",
    biaya: "Rp 870.000.000",
    utilisasi: "84%",
    statusValidasi: "Valid",
  },
  {
    periode: "2026-12",
    departemen: "Produksi Lini B (Margin Tinggi)",
    pendapatan: "Rp 850.000.000",
    biaya: "Rp 630.000.000",
    utilisasi: "78%",
    statusValidasi: "Valid",
  },
  {
    periode: "2026-11",
    departemen: "Produksi Lini A",
    pendapatan: "Rp 1.170.000.000",
    biaya: "Rp 890.000.000",
    utilisasi: "85%",
    statusValidasi: "Valid",
  },
  {
    periode: "2026-11",
    departemen: "Produksi Lini B (Margin Tinggi)",
    pendapatan: "Rp 840.000.000",
    biaya: "Rp 630.000.000",
    utilisasi: "76%",
    statusValidasi: "Valid",
  },
  {
    periode: "2026-10",
    departemen: "Produksi Lini A",
    pendapatan: "Rp 1.140.000.000",
    biaya: "Rp 880.000.000",
    utilisasi: "83%",
    statusValidasi: "Valid",
  },
  {
    periode: "2026-10",
    departemen: "Produksi Lini B (Margin Tinggi)",
    pendapatan: "Rp 830.000.000",
    biaya: "Rp 615.000.000",
    utilisasi: "75%",
    statusValidasi: "Valid",
  },
];

export interface ExecutionTask {
  id: string;
  title: string;
  department: string;
  assignee: string;
  dueDate: string;
  progress: number;
  status: "Menunggu Persetujuan" | "Berjalan" | "Selesai";
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  category: "Manusia" | "Sistem AI";
  action: string;
  target: string;
}

export const DEFAULT_STRATEGIC_PROMPT =
  "Analisis performa perusahaan selama enam bulan terakhir. Identifikasi faktor utama yang menekan margin keuntungan. Buat minimal tiga skenario untuk meningkatkan margin sebesar 10% dalam enam bulan. Jangan mengusulkan PHK atau penurunan standar kualitas. Tampilkan asumsi, sumber data, proyeksi, risiko, dan mitigasi. Jangan menjalankan tindakan sebelum saya menyetujui rekomendasi.";

export const PROMPT_PRESETS = [
  {
    label: "Optimasi Margin +10% (MVP Manufaktur)",
    prompt: DEFAULT_STRATEGIC_PROMPT,
  },
  {
    label: "Mitigasi Kenaikan Tarif Energi Q1",
    prompt:
      "Evaluasi dampak kenaikan biaya energi 8% terhadap margin pabrik selama 6 bulan ke depan. Susun 3 alternatif penghematan jadwal produksi dan bauran produk tanpa PHK serta tanpa menurunkan standar kualitas.",
  },
  {
    label: "Ekspansi Kapasitas Produk Lini B",
    prompt:
      "Simulasikan pengalihan kapasitas 10% dari Lini A ke Lini B yang bermargin lebih tinggi. Tampilkan kebutuhan operator, risiko bottleneck mesin, proyeksi laba bulanan, dan langkah mitigasinya.",
  },
];

export const INITIAL_EXECUTION_TASKS: ExecutionTask[] = [
  {
    id: "TSK-101",
    title: "Audit konsumsi energi & jadwal mesin non-puncak",
    department: "Operasional",
    assignee: "Kepala Pabrik (R. Pratama)",
    dueDate: "15 Jan 2027",
    progress: 0,
    status: "Menunggu Persetujuan",
  },
  {
    id: "TSK-102",
    title: "Realokasi 6 operator ke Lini B (+10% kapasitas)",
    department: "Produksi & SDM",
    assignee: "Kepala Produksi (D. Lestari)",
    dueDate: "22 Jan 2027",
    progress: 0,
    status: "Menunggu Persetujuan",
  },
  {
    id: "TSK-103",
    title: "Negosiasi kontrak harga tetap bahan baku Q1–Q2",
    department: "Pengadaan & Keuangan",
    assignee: "Manajer Keuangan (A. Wijaya)",
    dueDate: "30 Jan 2027",
    progress: 0,
    status: "Menunggu Persetujuan",
  },
  {
    id: "TSK-104",
    title: "Kampanye paket penjualan produk margin tinggi",
    department: "Penjualan",
    assignee: "Kepala Penjualan (S. Kartika)",
    dueDate: "05 Feb 2027",
    progress: 0,
    status: "Menunggu Persetujuan",
  },
];

export const INITIAL_AUDIT_LOGS: AuditEntry[] = [
  {
    id: "LOG-04",
    timestamp: "19 Des 2026, 18:10 WIB",
    actor: "Forecast Agent",
    role: "Sistem AI",
    category: "Sistem AI",
    action: "Menghasilkan 3 skenario simulasi dan rekomendasi Skenario C",
    target: "REQ-2026-001",
  },
  {
    id: "LOG-03",
    timestamp: "19 Des 2026, 18:08 WIB",
    actor: "Orchestrator Agent",
    role: "Sistem AI",
    category: "Sistem AI",
    action: "Menjalankan 5 agent analisis lintas departemen secara paralel",
    target: "RUN-8821",
  },
  {
    id: "LOG-02",
    timestamp: "19 Des 2026, 18:05 WIB",
    actor: "Nadia Kusuma",
    role: "Business Analyst",
    category: "Manusia",
    action: "Mengunggah dan memvalidasi data kinerja manufaktur (6 bulan)",
    target: "dataset_manufaktur_2026.csv",
  },
  {
    id: "LOG-01",
    timestamp: "19 Des 2026, 18:02 WIB",
    actor: "Budi Santoso",
    role: "CEO / Executive",
    category: "Manusia",
    action: "Membuat instruksi strategis: Optimasi margin +10% tanpa PHK",
    target: "REQ-2026-001",
  },
];

export function formatRupiahJuta(valueJuta: number): string {
  if (valueJuta >= 1000) {
    const miliar = valueJuta / 1000;
    return `Rp ${miliar.toLocaleString("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} M`;
  }
  return `Rp ${Math.round(valueJuta).toLocaleString("id-ID")} Jt`;
}
