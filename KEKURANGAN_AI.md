# Kekurangan AI NEXUS & Rencana Penyempurnaan

Dokumen ini mencatat keterbatasan teknis pada implementasi **AI Multi-Agent (`ai-backend/`)** saat ini agar transparan dan menjadi prioritas pengembangan lanjutan.

---

## 1. Perhitungan Python Belum Membaca Data CSV Baru dari Neon DB
- **Kondisi Saat Ini:** Data CSV yang diunggah di halaman `/data-risk` sudah tersimpan ke tabel `business_data_rows` di Neon PostgreSQL, namun `ai-backend/bridge.py` masih menjalankan perhitungan analitik (`FinancialAgent`, `ForecastAgent`, dan simulasi Monte Carlo) menggunakan data sintetis bawaan di `nexus/synthetic_data.py`.
- **Dampak:** Perubahan angka pada CSV yang baru diunggah belum otomatis mengubah hasil simulasi angka pada chat AI.
- **Solusi Lanjutan:** Mengirim baris data aktual dari `business_data_rows` ke `bridge.py` sebagai `DataFrame` input utama bagi pipeline Python.

## 2. Hasil Rekomendasi Baru di Chat AI Belum Otomatis Mengubah Antrean `/approvals`
- **Kondisi Saat Ini:** Rekomendasi dan daftar tugas yang dihasilkan oleh `ActionExecutorAgent` di halaman `/agents` masih ditampilkan sebagai respons percakapan, sedangkan halaman `/approvals` menampilkan data rekomendasi & 4 tugas awal hasil seed (`TSK-101`–`TSK-104`).
- **Dampak:** Alur *end-to-end* dari prompt baru di chat hingga pembuatan tugas dinamis di tabel `execution_tasks` belum tersambung otomatis untuk setiap run baru.
- **Solusi Lanjutan:** Menyimpan setiap `agent_run`, `decision_recommendation`, `approval_request`, dan `proposed_actions` baru ke Neon PostgreSQL serta menyediakan tombol aksi langsung dari chat.

## 3. Simulasi *What-If* di `/simulations` Belum Memanggil Engine Monte Carlo Python
- **Kondisi Saat Ini:** Slider *What-If* di halaman `/simulations` menghitung estimasi pendapatan, biaya, dan laba menggunakan rumus deterministik di sisi client (React).
- **Dampak:** Hasil simulasi slider kustom belum menampilkan probabilitas tercapainya target (%) dan rentang ketidakpastian `P10–P90` dari engine Monte Carlo Python.
- **Solusi Lanjutan:** Menyediakan endpoint `/api/simulate` yang memanggil `simulate_scenario` dan `monte_carlo` di `ai-backend/`.

## 4. Pemahaman Bahasa Bebas & Konteks Percakapan Lanjutan (*Multi-Turn*) Masih Terbatas
- **Kondisi Saat Ini:** Karena tidak menggunakan API LLM eksternal, `ai-backend/bridge.py` menggunakan klasifikasi intent dan pemilihan agent berbasis aturan kata kunci (*regex*) serta `LocalLLM` deterministik.
- **Dampak:** Pertanyaan lanjutan yang merujuk pada jawaban sebelumnya (mis. *"kenapa skenario A gagal?"* atau *"bagaimana jika targetnya diubah jadi 5%?"*) belum diproses sebagai konteks percakapan lanjutan yang utuh.
- **Solusi Lanjutan:** Menambahkan parser parameter dinamis serta memori konteks topik percakapan per sesi di `bridge.py`.

## 5. Belum Ada Kartu Aksi Langsung dari Chat ke Halaman Persetujuan
- **Kondisi Saat Ini:** Di bawah jawaban AI pada `/agents` baru tersedia tautan navigasi ke `/simulations` dan `/approvals`.
- **Dampak:** Pengguna harus berpindah halaman secara manual untuk menindaklanjuti rekomendasi terbaru.
- **Solusi Lanjutan:** Menambahkan ringkasan komparasi interaktif dan tombol **"Ajukan ke Antrean Persetujuan"** langsung di bawah respons AI.
