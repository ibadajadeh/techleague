# NEXUS — Strategic Decision Intelligence Platform

Prototipe awal platform **NEXUS** berbasis **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Recharts**, dan font **Poppins**, siap disambungkan ke **Neon PostgreSQL**.

## Modul yang Tersedia
1. **Ringkasan Eksekutif (`/`)**: KPI perusahaan, grafik tren keuangan 6 bulan, status rekomendasi aktif, dan pemilih peran (CEO, Manager, Department Head, Business Analyst, Auditor).
2. **Instruksi & AI Agents (`/agents`)**: Input instruksi strategis + batasan kebijakan (*Tanpa PHK*, *Jaga Standar Kualitas*) serta simulasi orkestrasi 8 agent.
3. **Simulasi & Prediksi (`/simulations`)**: Proyeksi laba 6 bulan, perbandingan Skenario A / B / C, dan Lab Simulasi *What-If* interaktif.
4. **Data & Risiko (`/data-risk`)**: Impor CSV data bisnis lintas departemen dan evaluasi skor risiko beserta rencana mitigasi.
5. **Persetujuan & Audit (`/approvals`)**: Persetujuan berbasis peran (*Human-in-the-Loop*), pelacakan tugas tindak lanjut, dan jejak audit (*Audit Log*).

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.

## Menyambungkan ke Neon PostgreSQL
1. Salin `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Isi `DATABASE_URL` dengan *connection string* dari dashboard Neon Anda.
3. Jalankan skema SQL di `db/schema.sql` pada SQL Editor Neon Anda.
4. Cek endpoint `/api/health` atau lihat kartu **Status Database** di sidebar untuk memastikan status berubah menjadi **Neon Aktif**.
