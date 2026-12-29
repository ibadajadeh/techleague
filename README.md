# NEXUS — Strategic Decision Intelligence Platform

**From Business Data to Intelligent Decisions**  
Karya cabang **Software Development — Tech League 2026 (GDGoC IPB University)** dengan tema *"Agentic Era: Human-AI Collaboration in the Digital Economy"*.

NEXUS adalah platform web pengambilan keputusan strategis berbasis **Multi-Agent AI**, analitik deterministik, simulasi skenario (*What-If* & Monte Carlo), serta kendali manusia (*Human-in-the-Loop*) sebelum tugas departemen dieksekusi.

---

## Key Features

1. **Executive Intelligence Dashboard (`/dashboard`)** — KPI perusahaan, grafik tren keuangan & margin, sinyal lintas departemen, struktur biaya, serta status alur keputusan.
2. **Interactive Multi-Agent Workspace (`/agents`)** — Orkestrasi 8 agent spesialis (`Orchestrator`, `Financial`, `Market`, `Operations`, `Forecast`, `Risk`, `Resource`, `Action Executor`) dengan *tool calling* terstruktur, kueri real-time Neon DB, berita bisnis terkini, serta pilihan mode **Otomatis Multi-Agent** atau **Pilih Agent Manual**.
3. **Predictive & Simulation Lab (`/simulations`)** — Proyeksi 6 bulan dengan evaluasi akurasi (`MAPE`), perbandingan 3 skenario strategi (A, B, C), dan *Lab What-If* interaktif.
4. **Business Data & Risk Center (`/data-risk`)** — Unggah & validasi CSV data bisnis yang tersimpan langsung ke Neon PostgreSQL, daftar risiko, serta peta matriks risiko 5×5.
5. **Human-in-the-Loop Approval & Audit Center (`/approvals`)** — Gerbang persetujuan berbasis RBAC (hanya CEO/Admin yang dapat menyetujui), pelacakan progres tugas departemen, dan *Audit Log* lengkap.
6. **Authentication & Admin Panel (`/login`, `/admin`)** — Autentikasi berbasis sesi (`scrypt` password hashing + HttpOnly cookie) dan manajemen akun Admin/User.

---

## Tech Stack

- **Frontend & API Gateway:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Recharts, Lucide Icons, Font Poppins
- **AI Multi-Agent Engine (`ai-backend/`):** Python 3, NumPy, Pandas (DAG task decomposition, allowlist tool calling, regresi linear, simulasi Monte Carlo, dan `LocalLLM` deterministik tanpa API eksternal)
- **Database:** Neon PostgreSQL (`@neondatabase/serverless`) dengan 20+ tabel relasional multi-tenant

---

## System Prerequisites

- **Node.js** v20+ & **npm**
- **Python** 3.11+ dengan package `numpy` dan `pandas` (`pip install -r ai-backend/requirements.txt`)
- Akun/database **Neon PostgreSQL**

---

## Environment Variables

Salin `.env.example` menjadi `.env.local` lalu isi variabel berikut:

```env
DATABASE_URL="postgresql://username:password@ep-example.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
AUTH_SECRET="ganti-dengan-string-acak-yang-panjang"

# Opsional untuk login Google OAuth 2.0 (Redirect URI: https://domain-anda/api/auth/google/callback):
# GOOGLE_CLIENT_ID=""
# GOOGLE_CLIENT_SECRET=""

# Wajib diisi saat deploy terpisah (Frontend Vercel + AI Backend di Render/Railway/Cloud Run):
# AI_BACKEND_URL="https://nexus-ai-backend.onrender.com"
# AI_BACKEND_SECRET="secret-acak-untuk-validasi-request"
```

---

## Getting Started

1. **Install dependencies frontend & Python AI backend:**
   ```bash
   npm install
   pip install -r ai-backend/requirements.txt
   ```
2. **Konfigurasi `.env.local`**, lalu jalankan migrasi & seed database Neon:
   ```bash
   npm run db:seed
   ```
3. **Jalankan aplikasi:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

*(Opsional)* Jika ingin menjalankan `ai-backend` sebagai server terpisah:
```bash
python ai-backend/server.py
```

---

## Usage Example

1. Buka `/login` dan masuk dengan akun demo **Admin (CEO)** atau **User (Manager)**.
2. Masuk ke menu **AI Agent** (`/agents`), lalu kirim instruksi strategis:
   > *"Analisis performa 6 bulan terakhir. Buat 3 skenario untuk menaikkan margin 10% dalam 6 bulan tanpa PHK dan tanpa menurunkan kualitas."*
3. Buka panel **Proses & Tool Agent** untuk melihat *tool calling* nyata dari `ai-backend` Python dan data Neon DB.
4. Bandingkan Skenario A, B, dan C di menu **Simulasi** (`/simulations`).
5. Buka menu **Persetujuan** (`/approvals`) menggunakan akun Admin/CEO, lalu klik **Setujui & Aktifkan Tugas** untuk membuka kunci *Action Executor* dan mencatatnya ke *Audit Log*.

---

## Demo Credentials

Seluruh data perusahaan menggunakan data sintetis (*Manufaktur Nusantara*). Akun demo yang tersedia:

| Tipe | Peran | Email | Password |
| :--- | :--- | :--- | :--- |
| **Admin** | CEO / Executive | `admin@nexus.id` | `Admin123!` |
| **User** | Manager | `user@nexus.id` | `User123!` |
| **User** | Business Analyst | `analyst@nexus.id` | `Analyst123!` |
| **User** | Auditor | `auditor@nexus.id` | `Auditor123!` |

---

## License & Acknowledgments

- **Lisensi:** MIT License
- **Pengembang:** Tim NEXUS — Tech League 2026 (GDGoC IPB University)
- **Pustaka Open-Source:** Next.js, React, Tailwind CSS, Recharts, Lucide React, `@neondatabase/serverless`, NumPy, dan Pandas.
