# Kekurangan AI NEXUS & Rencana Penyempurnaan

Dokumen ini mencatat keterbatasan teknis pada implementasi **AI Multi-Agent (`ai-backend/`)** saat ini agar transparan dan menjadi prioritas pengembangan lanjutan.

> Catatan: setiap poin di bawah sudah diverifikasi langsung terhadap kode terkini (`ai-backend/`, `src/`) agar tidak menyesatkan — baik ke arah melebih-lebihkan maupun menyepelekan. Tiap poin memuat apa yang **belum** jalan sekaligus apa yang **sudah** jalan.

---

## 1. Perhitungan Python Belum Membaca Data CSV Baru dari Neon DB
- **Kondisi Saat Ini:** Data CSV yang diunggah di halaman `/data-risk` sudah tersimpan ke tabel `business_data_rows` di Neon PostgreSQL. Namun, mesin perhitungan analitik di `ai-backend/bridge.py` (`FinancialAgent`, `ForecastAgent`, dan simulasi Monte Carlo) masih memakai data sintetis bawaan `nexus/synthetic_data.py` (`make_manufacturing_data()`), bukan isi tabel tersebut.
- **Yang Sudah Jalan:** `bridge.py` memang menerima `liveContext` (nama organisasi, status approval, ringkasan tugas, aktivitas terbaru, dan berita bisnis live) dan memakainya untuk menyusun narasi jawaban. Kekurangannya spesifik: baris data asli (`latestDataSummary`) sudah disediakan `realtime-context.ts` tetapi belum diolah menjadi perhitungan angka.
- **Dampak:** Perubahan angka pada CSV yang baru diunggah belum mengubah angka/simulasi pada jawaban chat AI (hanya konteks naratif yang ikut berubah).
- **Solusi Lanjutan:** Mengirim baris data aktual dari `business_data_rows` ke `bridge.py` sebagai `DataFrame` input utama bagi pipeline Python.

## 2. Hasil Rekomendasi Baru di Chat AI Belum Otomatis Mengubah Antrean `/approvals`
- **Kondisi Saat Ini:** Rekomendasi dan daftar tugas yang dihasilkan `ActionExecutorAgent` di halaman `/agents` masih ditampilkan sebagai respons percakapan. Sementara itu `/approvals` menampilkan rekomendasi & 4 tugas awal (`TSK-101`–`TSK-104`).
- **Yang Sudah Jalan:** `/approvals` **tidak** memakai data hardcode — ia membaca tabel asli dari Neon lewat `/api/state` (`execution_tasks` difilter per `approval_request_id`). Kekurangannya: halaman itu terikat pada *strategic_request* pertama yang di-seed, sehingga run chat baru belum menambah baris `approval_requests`/`execution_tasks` baru.
- **Dampak:** Alur *end-to-end* dari prompt baru di chat hingga pembuatan tugas dinamis di tabel `execution_tasks` belum tersambung otomatis untuk setiap run baru.
- **Solusi Lanjutan:** Menyimpan setiap `agent_run`, `decision_recommendation`, `approval_request`, dan `proposed_actions` baru ke Neon PostgreSQL serta menyediakan tombol aksi langsung dari chat.

## 3. Simulasi *What-If* di `/simulations` Belum Memanggil Engine Monte Carlo Python
- **Kondisi Saat Ini:** Slider *What-If* di halaman `/simulations` menghitung estimasi pendapatan, biaya, dan laba dengan rumus deterministik di sisi client (React, `useMemo`), tanpa memanggil `ai-backend/`.
- **Yang Sudah Jalan:** Analisis Monte Carlo Python tetap berjalan dan tampil di chat `/agents` (`ForecastAgent`). Halaman `/simulations` juga sudah menampilkan bar transparansi model (baseline *Moving Average + Regresi*). Kekurangannya spesifik: slider kustom tidak tersambung ke engine Python.
- **Dampak:** Hasil simulasi slider kustom belum menampilkan probabilitas tercapainya target (%) dan rentang ketidakpastian `P10–P90` dari engine Monte Carlo Python.
- **Solusi Lanjutan:** Menyediakan endpoint `/api/simulate` yang memanggil `simulate_scenario` dan `monte_carlo` di `ai-backend/`.

## 4. Pemahaman Bahasa Bebas & Konteks Percakapan Lanjutan (*Multi-Turn*) Masih Terbatas
- **Kondisi Saat Ini:** `ai-backend/bridge.py` memakai klasifikasi intent & pemilihan agent berbasis aturan kata kunci (*regex*) serta `LocalLLM` deterministik (`nexus/llm.py`) — tanpa API LLM eksternal, sehingga tidak ada pemahaman bahasa natural maupun memori sesi.
- **Yang Sudah Jalan:** Berita bisnis live tetap diambil (Google News RSS di `realtime-context.ts`) dan disuntikkan sebagai konteks, serta ada jalur sapaan/obrolan singkat (`_classify_conversational_intent()`). Jadi keterbatasan ini murni soal pemahaman bahasa & memori sesi, bukan soal data eksternal.
- **Dampak:** Pertanyaan lanjutan yang merujuk pada jawaban sebelumnya (mis. *"kenapa skenario A gagal?"* atau *"bagaimana jika targetnya diubah jadi 5%?"*) belum diproses sebagai konteks percakapan lanjutan yang utuh.
- **Solusi Lanjutan:** Menambahkan parser parameter dinamis serta memori konteks topik percakapan per sesi di `bridge.py`.

## 5. Belum Ada Kartu Aksi Langsung dari Chat ke Halaman Persetujuan
- **Kondisi Saat Ini:** Di bawah jawaban AI pada `/agents` baru tersedia tautan navigasi ke `/simulations` dan `/approvals`.
- **Yang Sudah Jalan:** API `/api/agent-chat` sudah mengembalikan `comparison` dan `recommendation` dari backend Python; kekurangannya, data itu belum dirender di frontend menjadi kartu aksi interaktif.
- **Dampak:** Pengguna harus berpindah halaman secara manual untuk menindaklanjuti rekomendasi terbaru.
- **Solusi Lanjutan:** Menambahkan ringkasan komparasi interaktif dan tombol **"Ajukan ke Antrean Persetujuan"** langsung di bawah respons AI.
