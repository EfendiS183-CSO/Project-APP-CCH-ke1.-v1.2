# 📖 MANUAL BOOK PENGOPERASIAN SISTEM CCH POS INDONESIA
**Customer Complaint Handling (CCH) Enterprise Platform**  
**Edisi:** v3.0 Complete Visual Edition — Dilengkapi Screenshot UI/UX Live (29 November 2026)  
**Dokumen Resmi untuk:** Pelanggan Publik, Petugas Call Center, Supervisor CS Virtual, Petugas UPT/Kprk, Regional, Kantor Pusat, dan Administrator CCH

---

## 📌 DAFTAR ISI
1. [Pengenalan & Arsitektur CCH](#1-pengenalan--arsitektur-cch)
2. [Persiapan & Menjalankan Aplikasi](#2-persiapan--menjalankan-aplikasi)
3. [Navigasi Workspace & Antarmuka Dasbor](#3-navigasi-workspace--antarmuka-dasbor)
4. [Panduan Menerbitkan Pengaduan Baru (Quick Entry vs Wizard)](#4-panduan-menerbitkan-pengaduan-baru)
5. [Panduan Mengubah & Memperbarui Data Tiket (Ubah Data)](#5-panduan-mengubah--memperbarui-data-tiket)
6. [Panduan Siklus Hidup & Mutasi Status Tiket (101 s/d 109)](#6-panduan-siklus-hidup--mutasi-status-tiket)
7. [Panduan Monitoring Kiriman Gagal X-Ray Bandara](#7-panduan-monitoring-kiriman-gagal-x-ray-bandara)
8. [Panduan Monitoring Medsos & Analitik Sentimen AI](#8-panduan-monitoring-medsos--analitik-sentimen-ai)
9. [Panduan Modul Laporan Eksekutif, Rekap SLA & Cetak/Ekspor](#9-panduan-modul-laporan-eksekutif-rekap-sla--cetakekspor)
10. [Troubleshooting & Tanya Jawab (FAQ)](#10-troubleshooting--tanya-jawab-faq)
11. [Panduan Lengkap Workflow Follow-Up (Tindak Lanjut)](#11-panduan-lengkap-workflow-follow-up-tindak-lanjut)
12. [Panduan Gerbang Login, Registrasi Akun Staf Baru (`/register`), & Dev Login](#12-panduan-gerbang-login-registrasi-akun-staf-baru-register--dev-login)
13. [Panduan Portal Pengaduan Mandiri Pelanggan Publik (`/intake`)](#13-panduan-portal-pengaduan-mandiri-pelanggan-publik-intake)
14. [Panduan Meja Review Antrean Intake CS (`/workspace/intake-review`) & 1-Klik Daftarkan Pelanggan Baru](#14-panduan-meja-review-antrean-intake-cs-workspaceintake-review--1-klik-daftarkan-pelanggan-baru)
15. [Panduan Profil Pengguna & Editor/Cropper Foto Profil Ala Google Account (`/workspace/profile`)](#15-panduan-profil-pengguna--editorcropper-foto-profil-ala-google-account-workspaceprofile)
16. [Panduan Panel Administrator (`Kelola Pengguna`, `Katalog Role`, `Master Data Studio`) & Pembatalan/Penghapusan Tiket](#16-panduan-panel-administrator--pembatalanpenghapusan-tiket)

---

## 🏢 1. PENGENALAN & ARSITEKTUR CCH

Sistem **Customer Complaint Handling (CCH)** adalah platform resmi PT Pos Indonesia (Persero) untuk mencatat, mengarahkan (*routing*), menginvestigasi, dan menyelesaikan seluruh aduan kiriman paket, surat, dan layanan jasa keuangan dari pelanggan di seluruh Indonesia.

Sistem CCH Modern mengadopsi **Tri-Engine Clean Architecture**:
1. **Frontend App (`CCH-FE`)**: Dibangun dengan React 18, Vite, dan Tailwind CSS. Berfungsi sebagai antarmuka pengguna yang cepat, responsif, dan kaya fitur visual.
2. **Core Backend Engine (`CCH-BE`)**: Dibangun dengan bahasa Go (Fiber v3 Framework) dengan 390 endpoint API terverifikasi, mengelola otorisasi tiket, integrasi database, audit log, dan mutasi status.
3. **AI Intelligence Engine (`CCH-AI-ENGINE`)**: Dibangun dengan Python FastAPI, menjalankan model NLP pemrosesan sentimen, penandaan urgensi otomatis, dan listener medsos otonom oleh **Customer Service Virtual (CS Virtual)**.
4. **Database Relasional**: Menggunakan MariaDB/MySQL yang mempertahankan kompatibilitas tabel warisan (`cchentri`, `cch_kantor`, `cch_jenis_pengaduan`, `cch_sumber_pengaduan`, `cch_jenis_layanan`, dll).

---

## ⚡ 2. PERSIAPAN & MENJALANKAN APLIKASI

Untuk menjalankan ekosistem CCH secara penuh di lingkungan kerja lokal:

### A. Alamat URL & Port Layanan
* **Antarmuka Web (Frontend)**: `http://localhost:5173/workspace`
* **Core API Backend**: `http://127.0.0.1:8081` (Health Check: `/healthz`)
* **AI Engine & Dokumentasi OpenAPI**: `http://127.0.0.1:8000/docs`

### B. Perintah Menjalankan Servis (Terminal PowerShell)
```powershell
# 1. Menjalankan Python AI Engine
cd C:\laragon\www\cch\Project-APP-CCH-ke1\CCH-AI-ENGINE
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# 2. Menjalankan Go Core Backend
cd C:\laragon\www\cch\Project-APP-CCH-ke1\CCH-BE
.\api.exe

# 3. Menjalankan React Frontend
cd C:\laragon\www\cch\Project-APP-CCH-ke1\CCH-FE
npm run dev
```

---

## 🧭 3. NAVIGASI WORKSPACE & ANTARMUKA DASBOR

Setelah membuka `http://localhost:5173/workspace`, petugas disambut antarmuka Dasbor CCH:

### A. Panel Statistik Ringkasan Pengaduan
* **Tiket Terbuka**: Total seluruh aduan aktif di kantor Anda yang masih butuh penanganan.
* **Diterima**: Tiket masuk yang ditujukan ke kantor Anda untuk investigasi fisik.
* **Dikirim**: Tiket keluar yang diterbitkan kantor Anda menuju kantor tujuan lain.
* **Selesai**: Tiket yang sudah tuntas dengan status final (`109`).
* **Follow-Up Overdue**: Tiket yang melewati tanggal batas rencana tindak lanjut (lampu merah peringatan).
* **Mohon Ditutup**: Tiket yang meminta persetujuan penutupan dari supervisor.

### B. Fitur Bilah Atas (Top Bar)
* **Pencarian Global (`Ctrl + K`)**: Cari cepat tiket berdasarkan ID Tiket, Nomor Resi, atau Nama Pelanggan.
* **Filter Periode Tanggal**: Pilihan rentang cepat (*Semua Waktu, Hari Ini, 7 Hari, 30 Hari, Bulan Ini, atau Rentang Kustom*).
* **Mode Tampilan**: Tombol beralih tema *Terang*, *Gelap*, atau *Sistem*.

### C. Tampilan Visual Antarmuka Dasbor & Beranda Publik
![Beranda Publik CCH](Project-APP-CCH-ke1/docs-screenshots/01_landing_page.png)
*Gambar 3.1: Beranda Utama (Landing Page) CCH Pos Indonesia (`http://localhost:5173/`)*

![Dasbor Workspace CCH](Project-APP-CCH-ke1/docs-screenshots/06_workspace_dashboard.png)
*Gambar 3.2: Antarmuka Dasbor Utama Workspace Staf beserta Banner Antrean Intake Publik (`http://localhost:5173/workspace`)*

---

## 📝 4. PANDUAN MENERBITKAN PENGADUAN BARU

Petugas memiliki 2 jalur untuk menerbitkan tiket pengaduan:

### Jalur A: Quick Entry Modal (Paling Direkomendasikan untuk Kecepatan)
1. Pada Dasbor, klik tombol biru **`+ Buat Pengaduan Baru`**.
2. Modal modern berarsitektur 3 lapis akan mekar di tengah layar:
   * **Pilihan Cepat Kantor Pos (Tanpa Ketik Manual!)**:
     - *Kantor Asal*: Otomatis terisi kantor login petugas (misal: `40005CC`), atau pilih via dropdown/chip.
     - *Kantor Tujuan*: Pilih kantor pemeriksa kiriman via dropdown 267 kantor pos atau klik langsung **Quick Hub Chips**:
       `[50000] Surabaya` | `[40000] Bandung` | `[10000] Jakarta` | `[20000] Medan` | `[90000] Makassar` | `[40005CC] Call Center`.
   * **Data Pelanggan**: Masukkan Nama Lengkap, Nomor HP/WhatsApp aktif, Email (opsional), dan Alamat.
   * **Detail Kiriman Pos**:
     - *Nomor Resi / Barcode*: Ketik nomor kiriman (misal `POS992381273ID`). Huruf otomatis menjadi kapital.
     - *Layanan Kiriman*: Pilih produk pos (misal: `000 - LAIN-LAIN`, `210 - SURAT KILAT KHUSUS`, dsb).
     - *Sumber Saluran*: Pilih media saluran (misal: `Voice Call 1500161`, `Email`, `Instagram`, dsb).
     - *Kategori Pengaduan*: Pilih akar masalah (misal: `10 - KETERLAMBATAN`, `11 - KEHILANGAN`, `17 - RETUR`).
   * **Uraian & Kronologi (Dilengkapi Live Counter)**:
     - *Ringkasan / Pokok Masalah*: Wajib minimal 10 karakter. Perhatikan counter berubah hijau (`✓`).
     - *Uraian Kronologi Lengkap*: Wajib minimal 20 karakter. Jelaskan kronologi kejadian secara objektif.
   * **Fitur Magic `✨ Isi Contoh Data` (Untuk Testing/Demo)**:
     - Klik tombol `✨ Isi Contoh Data` di pojok kanan atas untuk langsung mengisi skenario realistis dalam 1 detik.
3. Klik tombol biru **`+ Terbitkan Tiket CCH`** di footer kanan bawah.
4. Sistem akan menerbitkan ID Tiket resmi CCH (misal: `50000CC20261106...`) berstatus **101 - ENTRI** dan otomatis mengarahkan ke halaman detail tiket.

### Jalur B: Form Wizard Lengkap (Multi-Step Wizard & Unggah Dokumen BAP)
Gunakan jalur ini jika kasus pengaduan memerlukan dokumen lampiran Berita Acara Pemeriksaan (BAP), foto fisik kiriman rusak, atau integrasi pencarian profil cchentricus:
1. Akses langsung melalui link **`Buka Form Wizard Lengkap ->`** di footer Quick Modal atau URL `/workspace/complaints/create`.
2. **Langkah 1: Info Pelanggan & Routing Pengaduan**:
   * *Pencarian Cepat cchentricus*: Ketik minimal 3 karakter nama atau nomor telepon untuk menghubungkan pengadu dengan histori pelanggan lama, atau klik `+ Pelanggan Baru (addopt)`.
   * *Quick Hub Chips*: Klik tombol kode kantor instan (`50000`, `40000`, `10000`, `20000`, `90000`, `40005CC`) pada Kantor Asal dan Kantor Tujuan Investigasi.
3. **Langkah 2: Detail Kiriman, Rute Fisik Paket & Unggah Berkas BAP**:
   * *Saklar Auto-Sync*: Centang `☑️ Samakan Rute Kiriman dengan Rute Pengaduan` agar rute paket otomatis tersinkron tanpa memilih ulang dua kali.
   * *Nomor Resi & Klasifikasi*: Masukkan nomor resi, jenis produk layanan pos, sumber saluran, serta ringkasan & uraian kronologi.
   * *Dropzone Lampiran Berkas (`cchentridok`)*: Seret file (JPG, PNG, PDF maks. 5MB) ke kotak unggah. Pilih klasifikasi jenis dokumen untuk masing-masing berkas:
     - `002 - Berita Acara (BAP)`
     - `001 - Resi Kiriman`
     - `004 - Foto Kiriman / Kerusakan`
     - `003 - Adpis / Manifest`
4. **Langkah 3: Konfirmasi & Terbitkan Tiket**:
   * Tinjau seluruh ringkasan data, profil pelanggan, rute disposisi, dan berkas lampiran yang siap diunggah.
   * Klik **`Terbitkan Tiket CCH`**. Sistem akan menerbitkan nomor tiket, mengunggah seluruh berkas BAP secara sekuensial, dan mengarahkan ke halaman detail tiket berstatus **101 - ENTRI**.
5. **Fitur Magic Preset `✨ Isi Contoh Data`**:
   * Di bagian header wizard atas, klik `✨ Isi Contoh Data` untuk memilih *Skenario A (Keterlambatan)* atau *Skenario B (Kiriman Rusak/BAP)* dalam sekali klik untuk kemudahan pengujian kilat.

![Quick Entry Modal](Project-APP-CCH-ke1/docs-screenshots/07_quick_complaint_modal.png)
*Gambar 4.1: Modal Buat Pengaduan Baru — Jalur Cepat (`QuickComplaintModal`)*

![Form Wizard Pengaduan Lengkap](Project-APP-CCH-ke1/docs-screenshots/08_create_complaint_wizard.png)
*Gambar 4.2: Halaman Form Wizard Pengaduan 3 Langkah (`/workspace/complaints/create`)*

---

## ✏️ 5. PANDUAN MENGUBAH & MEMPERBARUI DATA TIKET

Jika terjadi kesalahan penulisan nama, koreksi nomor telepon, rute kantor investigasi, atau perubahan kategori:

1. Buka tiket terkait di menu **Tiket Terbuka** atau via link URL tiket: `http://localhost:5173/workspace/complaints/open/{id}`.
2. Pada panel atas rincian tiket, klik tombol **`Ubah Data`** (ikon pensil).
3. Modal **Ubah Data Pengaduan** akan muncul dengan data tiket yang sudah terisi otomatis:
   * Seluruh dropdown (*Kategori*, *Saluran*, *Layanan Kiriman*, dan *Kantor Pos Asal/Tujuan*) terisi lengkap dari database master.
   * Petugas dapat memilih kantor tujuan investigasi baru cukup dengan 1 klik pada **Quick Hub Chips**.
   * Koreksi data pelanggan atau tambahkan detail kronologi baru.
4. Perhatikan live character counter hijau pada bagian bawah uraian.
5. Klik tombol **`Simpan Perubahan`**. Data langsung terbarui di database MySQL dan tercatat di riwayat audit mutasi.

![Modal Ubah Data Pengaduan](Project-APP-CCH-ke1/docs-screenshots/11_edit_complaint_modal.png)
*Gambar 5.1: Modal Ubah Data Pengaduan (`EditComplaintModal`)*

---

## 🔄 6. PANDUAN SIKLUS HIDUP & MUTASI STATUS TIKET

Setiap tiket pengaduan di CCH melalui siklus status yang terstandarisasi:

```
[101 - ENTRI] 
      │ (Tiket baru dibuka oleh CS / UPT / Medsos)
      ▼
[102 - RESPON / TERIMA] 
      │ (Kantor tujuan mengonfirmasi penerimaan aduan dan memulai investigasi)
      ▼
[103 - PROSES INVESTIGASI / KONFIRMASI] 
      │ (Pemeriksaan fisik kiriman, lacak manifes, konfirmasi kurir atau pengirim)
      ▼
[104 - TANGGAPAN / JAWABAN / RESOLVED] 
      │ (Memberikan solusi/jawaban resmi ke kantor asal atau pelanggan)
      ▼
[109 - SELESAI / TUTUP] 
      (Pelanggan puas / klaim selesai / masalah tuntas - status terkunci permanen)
```

### A. Fitur Panel Rincian Tiket & Navigasi Cepat
1. **Bilah Visual Disposisi & Routing**: Memperlihatkan secara grafis aliran tiket dari *Kantor Asal Pengaduan* menuju *Kantor Tujuan Investigasi*.
2. **Salin Resi Instan**: Klik tombol salin di samping barcode kiriman untuk menyalin nomor resi ke clipboard secara akurat.
3. **Hubungi Pengadu via WhatsApp**: Klik tautan WhatsApp hijau di samping nomor telepon pelanggan untuk langsung membuka percakapan chat WhatsApp Web/Desktop tanpa harus mengetik nomor secara manual.
4. **Riwayat Kronologi & Timeline Mutasi**: Meninjau setiap rekam jejak mutasi status lengkap dengan tanggal, jam, durasi waktu berjalan, serta nama petugas dan kantor pelaksana.

### B. Prosedur Melakukan Mutasi Status Tiket:
1. Di halaman detail tiket (`/workspace/complaints/open/:id`), perhatikan panel kanan **Tindak Lanjut & Mutasi Status**.
2. **Pilih Status Baru**: Dropdown status hanya menampilkan tahapan berikutnya yang diizinkan sesuai aturan transisi sistem dan otorisasi kantor login petugas (baik kantor asal, kantor tujuan, maupun unit Call Center Pusat).
3. **Fitur Cepat `✨ Gunakan Catatan Standar`**:
   - Klik tombol `✨ Gunakan Catatan Standar` untuk mengisi draf teks mutasi resmi secara instan sesuai status yang dipilih:
     - *Status 102*: Template konfirmasi penerimaan dan dimulainya investigasi.
     - *Status 103*: Template kebutuhan konfirmasi dokumen manifes/fisik kiriman.
     - *Status 104*: Template penyelesaian fisik dan pemberian tanggapan resmi.
     - *Status 109*: Template penyelesaian tuntas dan penutupan tiket.
   - Petugas dapat menambahkan rincian keterangan tambahan pada kotak catatan jika diperlukan.
4. **Kirim Mutasi Status**: Klik tombol biru **Kirim Mutasi Status**.
   - Sistem mengirimkan payload aman dengan verifikasi *Idempotency-Key* ke backend Go (`api.exe`).
   - Riwayat mutasi langsung bertambah di panel Timeline kiri dan status tiket seketika terbarui tanpa perlu refresh manual.

![Daftar Tiket Terbuka](Project-APP-CCH-ke1/docs-screenshots/09_open_complaints_list.png)
*Gambar 6.1: Halaman Daftar Tiket Terbuka (`/workspace/complaints/open`)*

![Detail Tiket & Mutasi Status](Project-APP-CCH-ke1/docs-screenshots/10_complaint_detail_page.png)
*Gambar 6.2: Halaman Detail Tiket Pengaduan, Timeline Riwayat, dan Panel Mutasi Status (`/workspace/complaints/open/:id`)*

![Daftar Status SLA 8 Kategori](Project-APP-CCH-ke1/docs-screenshots/15_status_list_sla.png)
*Gambar 6.3: Halaman Daftar Status SLA 8 Kategori (`/workspace/complaints/status-list`)*

---

## ✈️ 7. PANDUAN MONITORING KIRIMAN GAGAL X-RAY BANDARA

Menu **Kiriman Gagal X-Ray** di sidebar kiri digunakan untuk memantau 31.800+ data kiriman kargo pos udara yang tertahan pemeriksaan mesin X-Ray di bandara karena mengandung barang berbahaya (*Dangerous Goods*).

1. Klik menu **Kiriman Gagal X-Ray** di sidebar.
2. Lihat 4 kartu ringkasan kargo:
   * *Total Kiriman Gagal*: Jumlah kiriman tertahan (cth: 31.855).
   * *Diteruskan Darat/Laut*: Dialihkan rutenya via armada darat/kapal laut (cth: 27.033).
   * *Penerusan Freighter*: Diangkut khusus pesawat kargo kargo bebas penumpang (cth: 4.070).
   * *Retour & Disita*: Dikembalikan ke pengirim atau disita otoritas bandara (cth: 752).
3. Cari resi menggunakan kotak filter nomor resi atau pilih filter status tindak lanjut.
4. **Filter Cepat Kategori Muatan (*Dangerous Goods Chips*)**:
   * Klik tombol chip cepat: `🔋 Baterai`, `🧴 Parfum / Aerosol`, `🧪 Cairan`, `⚡ Powerbank`, atau `📦 Kosmetik` untuk langsung memfilter kiriman terkait tanpa perlu mengetik manual.
5. Klik tombol **Detail (ikon mata)** pada baris tabel:
   * Lembar detail X-Ray (`DetailGagalXrayModal`) akan terbuka.
   * Menampilkan rute pengiriman, bandara pemeriksaan, isi kiriman terdeteksi (Baterai, Parfum, Cat, Aerosol, dsb).
   * Menampilkan nomor kantong pos lama dan nomor kantong pos baru pengganti.
   * Tombol salin resi otomatis (*One-Click Copy*).
   * **Tombol Jembatan CCH (`+ Terbitkan Tiket CCH`)**: Jika pelanggan mengajukan komplain atas kiriman gagal X-ray ini, klik tombol ini untuk langsung membuka Form Wizard CCH dengan seluruh data resi, rute asal/tujuan, muatan, dan kronologi terisi otomatis ke Step 2!
6. **Ekspor Data ke CSV / Excel**:
   * Klik tombol **Ekspor CSV** di kanan atas tabel. Sistem akan mengunduh file `.csv` berstandar UTF-8 BOM yang dapat langsung dibuka rapi di Microsoft Excel.
7. **Pencatatan Kiriman Gagal Baru**:
   * Klik tombol **+ Catat Kiriman Gagal**.
   * Gunakan tombol **Quick Hub Chips** untuk memilih kantor asal (`10000`, `40000`, `50000`, `20000`, `90000`), bandara pemeriksaan, dan jenis muatan terdeteksi dalam 1 detik.

![Halaman Kiriman Gagal X-Ray](Project-APP-CCH-ke1/docs-screenshots/17_gagal_xray_page.png)
*Gambar 7.1: Halaman Monitoring Kiriman Gagal X-Ray Bandara (`/workspace/gagal-xray`)*


---

## 📱 8. PANDUAN MONITORING MEDSOS & ANALITIK SENTIMEN AI

CCH dilengkapi integrasi cerdas dengan **Customer Service Virtual (CS Virtual)** yang memantau kanal media sosial:

### A. Monitoring Medsos & Telegram
1. Buka menu **Monitoring Medsos & TG**.
2. Pantau keluhan masuk dari kanal:
   * **Twitter / X**
   * **Instagram**
   * **Threads**
   * **TikTok**
   * **Telegram Customer Service**
3. AI Listener secara otomatis mendeteksi sentimen negatif, nomor resi kiriman, dan mengekstraksi aduan menjadi draf tiket resmi CCH tanpa campur tangan manual yang melelahkan.

### B. Analitik Sentimen AI & CSAT (`SentimentAnalyticsPage`)
1. Buka menu **Statistik Sentimen AI**.
2. Petugas dan manajemen dapat melihat:
   * Grafik sebaran sentimen: *Positif*, *Netral*, dan *Negatif*.
   * Skor kepuasan pelanggan rata-rata (*CSAT Score*).
   * Daftar aduan berlabel *Urgensi Tinggi (High/Critical SLA)* yang membutuhkan tindakan darurat dalam 24 jam.
3. **Ekspor Laporan**:
   * Klik tombol **Ekspor Excel** untuk mengunduh laporan lengkap `.xlsx` beserta nama pelanggan, resi, skor sentimen, dan kantor pos penanggung jawab.
   * Klik tombol **Ekspor CSV** untuk integrasi data ke sistem Business Intelligence Pos Indonesia lainnya.

### C. Panduan Penggunaan CS Virtual AI Copilot di Workspace
Petugas operasional Pos Indonesia kini didukung oleh **Customer Service Virtual (CS Virtual)** cerdas yang terintegrasi di 3 titik kerja:

1. **Floating AI Assistant (Pojok Kanan Bawah Workspace):**
   * Klik tombol gelembung melayang *CS Virtual Pos Indonesia* untuk membuka jendela konsultasi 24 jam.
   * Ajukan pertanyaan seputar status kiriman, simulasi tanya-jawab dengan pelanggan, pengecekan nomor resi, atau panduan SOP kasus kiriman gagal X-ray.
2. **Fitur "Auto-Klasifikasi AI" pada Pembuatan Tiket (Quick Entry & Form Wizard):**
   * Saat menerima narasi panjang dari chat pelanggan WhatsApp atau email, tempelkan teks tersebut pada kolom *Uraian Kronologi Lengkap*.
   * Klik tombol ungu **`Auto-Klasifikasi AI`**.
   * AI secara otomatis:
     - Mengekstrak nomor resi kiriman ke kolom barcode.
     - Memilih kategori keluhan yang tepat dari 43 master kategori.
     - Mendeteksi kantor pos tujuan investigasi berdasarkan nama kota/daerah yang disebut.
     - Menampilkan badge triase urgensi (`P1_KRITIS`, `P2_TINGGI`, `P3_NORMAL`) beserta rasionalisasi sentimen.
3. **Fitur "🤖 Draf CS Virtual" pada Perubahan Status Tiket (`StatusActionsPanel`):**
   * Di halaman detail tiket, pilih status tujuan berikutnya (102, 103, 104, atau 109).
   * Klik tombol ungu **`🤖 Draf CS Virtual`**.
   * Sistem seketika menyusun draf kalimat tanggapan resmi de-eskalasi yang santun dan profesional.
   * Panel panduan investigasi internal akan muncul memberikan rekomendasi tindakan fisik konkret yang wajib dilakukan petugas di lapangan (misal: cek kantong pos masuk di SPP, koordinasi dengan kurir, verifikasi bukti serah terima).

### D. Pengoperasian Agen Otonom Medsos & Telegram (Autonomous Omni-Scraper)
Platform CCH kini dilengkapi kemampuan **Autonomous Agentic Scraping & Ingestion** yang bekerja mandiri di latar belakang tanpa menunggu operator:

1. **Memantau Status Live Agen (`Agentic Control Bar`)**:
   - Di bagian atas halaman **Monitoring Medsos & TG**, terdapat bilah pemantau status agen otonom.
   - Indikator `🟢 WORKER AKTIF (AUTO-INTAKE)` menandakan agen sedang berjalan periodik (default: tiap 60 detik) menyisir mention medsos dan pesan bot Telegram.
   - Label `ENV: DEVELOPMENT / STAGING / PRODUCTION` menunjukkan profil konfigurasi yang sedang aktif.
   - Label `AI: OPENAI (gpt-4o-mini)` / `GEMINI` menampilkan model reasoning AI yang sedang bertugas.
2. **Memicu Scraping Seketika (`⚡ Scrape & Intake Sekarang`)**:
   - Petugas atau Supervisor dapat mengklik tombol ini sewaktu-waktu untuk memicu 1 siklus scraping dan triase seketika (*on-demand*).
   - Agen menyaring konten anti-spam, mengekstrak nomor resi kiriman, dan otomatis menerbitkan tiket resmi CCH (Status 101 ENTRI) ke MariaDB.
   - Notifikasi nomor tiket baru yang terbit akan langsung muncul di sudut layar.
3. **Menghentikan atau Mengaktifkan Worker (`Toggle Worker`)**:
   - Klik tombol `Hentikan Worker` jika ingin menonaktifkan pemindaian otomatis (misal saat jadwal pemeliharaan server database).
   - Klik kembali `Aktifkan Worker` untuk mengaktifkan kembali pemindaian otomatis 24/7.
4. **Pilihan Lingkungan Kerja (Multi-Environment)**:
   - File template `.env.example`, `.env.development`, `.env.staging`, dan `.env.production` di folder `CCH-AI-ENGINE` memudahkan transisi deployment dari Dev ke Staging hingga Production korporat.
   - Seluruh model LLM bersifat dinamis (tidak di-hardcode) sehingga dapat beralih ke OpenAI, Gemini, Mistral, DeepSeek, atau local Ollama sesuai kebijakan perlindungan data (UU PDP).
5. **Memantau Notifikasi Progres Otomatis (`Tab Outbound Follow-Up`)**:
   - Di halaman **Monitoring Medsos & TG**, klik tab **`Progres Follow-Up Terkirim (Outbound CS Virtual)`**.
   - Setiap kali petugas kantor pos merespon tiket (mengubah status ke 102 RESPON, 103 KONFIRMASI, atau 104 RESOLVED), CS Virtual langsung menyusun dan mengirimkan pesan ramah ke pelanggan.
   - Petugas dapat melihat riwayat notifikasi lengkap: kutipan catatan investigasi petugas UPT bersanding dengan pesan resmi yang telah sukses terkirim ke pelanggan.
   - Klik tombol **`Cek & Kirim Follow-Up`** untuk memicu sinkronisasi manual seketika.

![Monitoring Medsos & Telegram](Project-APP-CCH-ke1/docs-screenshots/18_social_monitoring_ai.png)
*Gambar 8.1: Halaman Monitoring Medsos & Telegram dengan Agentic Control Bar (`/workspace/ai/social-monitoring`)*

![Analitik Sentimen AI](Project-APP-CCH-ke1/docs-screenshots/21_sentiment_analytics_ai.png)
*Gambar 8.2: Halaman Analitik Sentimen AI & CSAT (`/workspace/analytics/sentiment`)*


---

## 📊 9. PANDUAN MODUL LAPORAN EKSEKUTIF, REKAP SLA & CETAK/EKSPOR

Modul Laporan dan Rekapitulasi CCH dirancang khusus bagi staf operasional, supervisor regional, hingga pimpinan eksekutif untuk menganalisis beban aduan, kepatuhan Service Level Agreement (SLA), serta menghasilkan laporan resmi siap edar.

### A. Katalog Halaman Laporan di Sidebar
1. **Rekap Per Kantor Pos (`/workspace/reports/office-summary`):**
   * Menampilkan kinerja seluruh kantor pos asal (*sent*) dan tujuan (*received*).
   * Kolom komprehensif: *Total Aduan*, *Selesai (109)*, *% Selesai*, *Terbuka*, *Sudah Respon*, dan *Belum Respon*.
   * Menggunakan sorting cerdas untuk menemukan kantor dengan beban kerja terberat atau tingkat penyelesaian terendah.
2. **Rekap & Rincian Durasi SLA (`/workspace/reports/duration`):**
   * Mengelompokkan waktu penanganan tiket: `0 Hari`, `1 Hari`, `2 Hari`, `3 Hari`, hingga `≥ 4 Hari (Overdue)`.
   * Mendukung 4 tab status: *Masih Terbuka*, *Belum Respon*, *Sudah Respon*, dan *Sudah Selesai*.
   * Fitur **Drill-down Interaktif**: Klik angka pada kolom hari untuk memunculkan modal rincian daftar tiket pengaduan secara terperinci.
3. **Rekap & Rincian Per Jenis (`/workspace/reports/breakdown`):**
   * Mengelompokkan pengaduan berdasarkan **Jenis Kiriman / Layanan** (Pos Kilat Khusus, Pos Express, Kurir Instan, Kargo, dll) atau berdasarkan **Jenis Masalah Pengaduan** (Kiriman Terlambat, Kiriman Rusak, Kiriman Hilang, dll).
   * Tab ringkasan menyajikan jumlah dan persentase share aduan, sedangkan tab rincian menyajikan riwayat per tiket.
4. **Monitoring Terima & Kirim Belum Respon (`/workspace/reports/received-unresponded` & `sent-unresponded`):**
   * Mengawasi tiket yang belum memperoleh respon pertama dari kantor tujuan.
   * Dilengkapi kartu KPI triase otomatis: *Kritis (≥ 4 Hari)*, *Perhatian (2-3 Hari)*, dan *Baru Masuk (< 2 Hari)*.

### B. Menggunakan Bilah Filter Bersama (`ReportFilterBar`)
1. **Preset Cepat Tanggal:**
   * Klik tombol preset: `Hari Ini`, `7 Hari`, `Bulan Ini`, atau `30 Hari` untuk mengatur rentang tanggal dalam 1 klik.
2. **Pemilihan Wilayah & Kantor:**
   * Pilih **Regional Selector** (Regional 1 s/d Regional 6 se-Indonesia) untuk mempersempit data ke tingkat divisi regional.
   * Dropdown **Kantor / UPT** akan secara otomatis memfilter daftar kantor pos yang berada di bawah regional terpilih.
3. **Tombol "Tampilkan Laporan":**
   * Klik tombol merah **Tampilkan Laporan** untuk menarik data analitik terbaru dari server.

### C. Prosedur Ekspor Data (Excel & CSV)
1. **Ekspor Microsoft Excel (`.xlsx` / `.xls`):**
   * Klik tombol hijau **Download Excel (.xlsx)** di bilah aksi laporan.
   * File Excel yang diunduh diformat dengan **Banner Kop Surat Resmi PT Pos Indonesia (Persero)**, gaya teks tebal pada baris total, garis tepi sel rapi, dan penanda warna merah muda pada baris tiket yang melebihi batas SLA (≥ 4 hari).
2. **Ekspor CSV UTF-8 (`.csv`):**
   * Klik tombol **CSV** untuk mengunduh data tabular berstandar penanda UTF-8 BOM (`\uFEFF`).
   * Format ini menjamin karakter teks khusus dan bahasa Indonesia terbaca sempurna di Microsoft Excel, Google Sheets, LibreOffice, maupun database analitik SQL.

### D. Fitur Cetak Dokumen Resmi & Ekspor PDF (`Cetak / PDF`)
1. Klik tombol biru **`Cetak / PDF`** di bilah aksi laporan (atau di dalam jendela modal rincian tiket durasi).
2. Sistem akan membuka jendela pratinjau dokumen cetak eksekutif beresolusi tinggi yang memuat:
   * **Kop Surat Pos Indonesia**: Logo, judul dokumen, dan stempel *Dokumen Resmi Eksekutif*.
   * **Kotak Parameter Analisis**: Menampilkan periode tanggal, regional, dan filter yang dipilih.
   * **Kartu Ringkasan KPI**: Metrik total aduan, porsi persentase, dan durasi rata-rata.
   * **Tabel Data Terstruktur**: Garis batas bersih dengan optimasi layout orientasi lanskap (*landscape*).
   * **Kolom Tanda Tangan Resmi**: Disediakan ruang pengesahan untuk *Petugas Call Center / CS* dan *Kepala Kantor / Manajer Pelayanan*.
3. Pada dialog cetak peramban yang muncul:
   * Untuk mencetak fisik: Pilih printer yang terhubung lalu klik **Print**.
   * Untuk menyimpan file PDF: Ubah tujuan printer menjadi **Save as PDF** / **Simpan sebagai PDF**, lalu klik **Save**.

![Laporan Rekap Per Kantor Pos](Project-APP-CCH-ke1/docs-screenshots/19_report_office_summary.png)
*Gambar 9.1: Halaman Laporan Rekap Per Kantor Pos (`/workspace/reports/office-summary`)*

![Laporan Rekap & Rincian Durasi SLA](Project-APP-CCH-ke1/docs-screenshots/20_report_duration_sla.png)
*Gambar 9.2: Halaman Laporan Rekap & Rincian Durasi SLA (`/workspace/reports/duration`)*

---

## ❓ 10. TROUBLESHOOTING & TANYA JAWAB (FAQ)

### Q1: Tombol "Terbitkan Tiket CCH" atau "Simpan Perubahan" tidak bisa diklik / berwarna abu-abu?
* **Penyebab:** Isian wajib bertanda bintang merah (`*`) belum lengkap, atau jumlah karakter ringkasan kurang dari 10 karakter / uraian kurang dari 20 karakter.
* **Solusi:** Periksa counter karakter di atas kotak teks. Pastikan muncul tulisan hijau dengan centang, contoh: `15/10 min ✓` dan `25/20 min ✓`.

### Q2: Mengapa tiket yang baru dibuat muncul tulisan 404 Not Found?
* **Penyebab:** Pada versi sebelum pembaruan November 2026, staf berakhiran kantor `CC` (seperti `40005CC`) belum terdaftar di kolom tujuan.
* **Solusi:** Masalah ini sudah diperbaiki permanen di `mysql_create.go` dan `api.exe`. Pastikan backend yang berjalan adalah versi kompilasi terbaru.

### Q3: Apakah bisa mengganti kantor tujuan pengaduan jika salah pilih?
* **Solusi:** Sangat bisa. Buka tiket tersebut, klik tombol **Ubah Data**, lalu pada kolom *Kantor Tujuan Kiriman* pilih kantor yang benar via dropdown atau klik salah satu **Quick Hub Chips** (Surabaya, Bandung, Jakarta, dll), kemudian klik **Simpan Perubahan**.

### Q4: Mengapa membuka tiket dari menu Follow-Up sempat memunculkan pesan error "Not Found"?
* **Penyebab:** Pada sistem legacy, tabel follow-up menyimpan snapshot status tiket saat rencana dibuat (misalnya status `101 ENTRI`). Ketika tiket tersebut kemudian diproses hingga berstatus `109 SELESAI`, daftar follow-up lama masih mengira tiket tersebut masih *Open*, sehingga peramban mengarah ke rute tiket terbuka (`/complaints/open/ID`) yang menolak tiket selesai.
* **Solusi & Tata Kelola Baru:**
  1. **Real-Time Status Join:** Backend CCH modern kini secara otomatis menghubungkan (*LEFT JOIN*) tabel `cchfu` dengan status terkini pada tabel `cchentri`. Daftar follow-up kini selalu menampilkan lencana status faktual (misal `109 SELESAI` atau `103 KONFIRMASI`).
  2. **Smart Self-Healing Redirection:** Halaman detail tiket pada frontend telah dibekali kecerdasan auto-redirect. Jika pengguna mengakses tiket selesai melalui tautan tiket terbuka (atau sebaliknya), sistem secara otomatis mendeteksi endpoint yang tepat dan mengalihkan layar secara instan dan mulus tanpa memunculkan layar galat.

### Q5: Mengapa saat klik "Batalkan Tiket Ini" muncul pesan "Tidak dapat terhubung ke server"?
* **Penyebab:** Terjadi pemblokiran kebijakan CORS (*Cross-Origin Resource Sharing*) karena modul pemanggilan API delete di frontend sempat mengarahkan permintaan langsung ke port `8081` alih-alih melalui reverse proxy Vite (`5173`).
* **Solusi:** Jalur pemanggilan telah diselaraskan ke endpoint relatif `/api/v1/complaints/:id` dan backend Go Fiber telah dilengkapi middleware CORS terstandarisasi. Penghapusan/pembatalan tiket kini dapat dijalankan dengan aman dan langsung tercatat pada riwayat audit `cchentrimas`.

---

## 📌 11. PANDUAN LENGKAP WORKFLOW FOLLOW-UP (TINDAK LANJUT)

Fitur **Follow-Up (Tindak Lanjut)** di CCH dirancang sebagai instrumen kepatuhan dan pengawalan janji layanan kepada pelanggan Pos Indonesia:

### 1. Tujuan & Peran Follow-Up
* **Menghindari Tiket Terlantar:** Setiap tiket yang memerlukan investigasi mendalam (misal paket tertahan di bandara atau kantor tukar) wajib memiliki rencana tindak lanjut terjadwal.
* **Pengingat Jatuh Tempo:** Menu `Follow Up` menampilkan kartu **Jatuh Tempo Hari Ini** dan **Follow-up Kantor Anda** agar petugas langsung mengetahui tiket mana yang harus dihubungi atau dicek hari ini.

### 2. Alur Pengoperasian Follow-Up
1. **Membuat Rencana Tindak Lanjut (Plan):**
   * Buka tiket yang sedang aktif di menu **Tiket Terbuka**.
   * Pada panel kanan bawah **Tindak Lanjut (Follow-up)**, klik tombol **`+ Rencana Baru`**.
   * Tentukan tanggal & waktu rencana (contoh: 2 jam kemudian atau besok pagi) serta catatan rencana (contoh: *"Menghubungi kepala UPT tujuan untuk memastikan resi fisik"*).
   * Klik **Simpan Rencana**.
2. **Memantau Pengingat:**
   * Masuk ke menu bilah sisi **Follow Up**.
   * Tiket yang jadwal rencananya jatuh pada hari ini akan muncul di kolom kiri **Jatuh tempo hari ini** dengan label *Belum direalisasi*.
3. **Mencatat Realisasi (Eksekusi):**
   * Klik nomor tiket untuk membuka halaman penanganan.
   * Pada kartu rencana yang aktif di panel **Tindak Lanjut**, klik tombol **Realisasi**.
   * Masukkan waktu eksekusi dan hasil konfirmasi lapangan (contoh: *"Sudah tersambung dengan UPT tujuan, paket sudah masuk antrean kurir"*).
   * Klik **Simpan Realisasi**. Kartu follow-up akan otomatis berubah status menjadi **Terealisasi** dengan ikon centang biru/hijau.
4. **Penyelesaian Tiket (Status 109):**
   * Setelah seluruh tindak lanjut tuntas dan kiriman berhasil diantar, ubah status tiket menjadi **109 - SELESAI**.
   * Tiket akan otomatis diarsipkan ke menu **Selesai**, dan daftar follow-up tetap menyimpan jejak rekam medis penanganan secara lengkap dan akuntabel.

![Halaman Follow Up Workspace](Project-APP-CCH-ke1/docs-screenshots/16_followups_workspace.png)
*Gambar 11.1: Halaman Monitoring Follow-Up & Jatuh Tempo Hari Ini (`/workspace/follow-ups`)*

---

## 🔐 12. PANDUAN GERBANG LOGIN, REGISTRASI AKUN STAF BARU (`/register`), & DEV LOGIN

Sistem CCH Baru menyediakan 3 pintu otentikasi bagi petugas Pos Indonesia:

### A. Login Staf Produksi (`/login`)
1. Buka `http://localhost:5173/login`.
2. Masukkan **Username** dan **Password** akun staf Anda (mendukung verifikasi sandi modern `bcrypt` maupun hash warisan `MD5`).
3. Klik **Masuk ke Workspace**. Token keamanan JWT HS512 akan disimpan per-tab di `sessionStorage` dan Anda langsung diarahkan ke `/workspace`.

![Halaman Login Staf](Project-APP-CCH-ke1/docs-screenshots/02_login_staf.png)
*Gambar 12.1: Halaman Login Staf Produksi (`/login`)*

### B. Registrasi Akun Staf Baru (`/register`)
Jika petugas baru belum memiliki akun di sistem CCH:
1. Dari halaman Login atau Beranda, klik tautan **`Daftar Akun Staf →`** (`http://localhost:5173/register`).
2. **Pilih Unit Kerja & Peran**:
   * Klik **Pilihan Cepat Unit Kerja Utama** (`40005CC HaloPosCare`, `40000 KCU Bandung`, `10000 KCU Jakarta Pusat`, `50000 KCU Semarang`, `60000 KCU Surabaya`), atau pilih dari **14 Regional** dan **248 Kantor Pos aktif**.
   * Pilih **Peran / Level Jabatan** (Call Center, UPT, UPT & Bandara, Admin UPT, Regional, Kantor Pusat).
3. **Isi Identitas & Kredensial**:
   * Masukkan Nama Depan, Nama Belakang, Email, dan Username unik.
   * Masukkan Password (dilengkapi **Password Strength Meter Bar**). Anda juga dapat menekan tombol **`⚡ Generate Password Kuat`** atau **`✨ Isi Contoh Staf Cepat`** untuk pengujian instan.
4. Centang persetujuan **Syarat & Ketentuan Operasional CCH** (klik tautan untuk membaca modal S&K resmi), lalu klik **`Daftar & Masuk ke Workspace`**.
5. Akun langsung tersimpan terenkripsi `bcrypt` di tabel `cch_users` dengan status aktif dan otomatis login (*Auto-Login*) ke Workspace!

![Halaman Registrasi Staf Baru](Project-APP-CCH-ke1/docs-screenshots/03_register_staf.png)
*Gambar 12.2: Halaman Registrasi Akun Staf Baru Lengkap dengan Password Strength Meter (`/register`)*

### C. Dev Login Cepat (`/dev-login`)
* Khusus untuk lingkungan pengembangan (*Development Mode*), buka `http://localhost:5173/dev-login` untuk masuk cepat menggunakan username dan kode kantor tanpa password guna menguji berbagai role pengguna.

![Halaman Dev Login](Project-APP-CCH-ke1/docs-screenshots/04_dev_login.png)
*Gambar 12.3: Halaman Development Mode Login (`/dev-login`)*

---

## 🌐 13. PANDUAN PORTAL PENGADUAN MANDIRI PELANGGAN PUBLIK (`/intake`)

Pelanggan masyarakat umum dapat melaporkan kendala kiriman secara mandiri 24 jam tanpa harus datang ke loket atau memiliki akun staf:

1. Buka `http://localhost:5173/intake`.
2. **Tahap 1 — Identitas Pelapor**:
   * Isi Nama Lengkap, Nomor HP/WhatsApp aktif, Email, dan Alamat lengkap.
3. **Tahap 2 — Detail Kiriman & Rute Pos (`IntakeOfficeCombobox`)**:
   * Masukkan Nomor Resi / Barcode kiriman.
   * Pilih **Layanan Pengiriman** (31 jenis layanan resmi Pos Indonesia: *Pos Instant, Pos Sameday, Pos Next Day, Paket Kilat Khusus, EMS, COD*, dll).
   * Pilih **Kategori Kendala** (43 kategori masalah resmi CCH).
   * Pilih **Kantor Pos Asal & Tujuan** menggunakan kotak pencarian pintar **`IntakeOfficeCombobox`** (cukup ketik nama kota seperti *"Surabaya"* atau kode *"50000"*, klik *Pilihan Cepat*, atau aktifkan toggle *"Ketik Manual Kode"*).
   * Tuliskan ringkasan dan kronologi kejadian.
4. **Tahap 3 — Tinjauan & Persetujuan Privasi (UU PDP)**:
   * Tinjau ringkasan laporan, centang kotak persetujuan pemrosesan data pribadi, lalu klik **`Kirim Pengaduan`**.
   * Bila profil pelanggan cocok unik di `cchentricus`, tiket resmi `101 ENTRI` langsung terbit. Bila pelanggan baru, laporan masuk ke antrean `pending_cs` untuk diverifikasi oleh petugas CS.

![Form Intake Publik](Project-APP-CCH-ke1/docs-screenshots/05_intake_publik.png)
*Gambar 13.1: Formulir Pengaduan Mandiri Pelanggan Publik (`/intake`)*

---

## 📥 14. PANDUAN MEJA REVIEW ANTREAN INTAKE CS (`/workspace/intake-review`) & 1-KLIK DAFTARKAN PELANGGAN BARU

Untuk memverifikasi pengaduan masyarakat dari portal `/intake` yang berstatus `pending_cs`:

1. **Akses Antrean Review**:
   * Klik tombol **`Buka Antrean Review (X) ➔`** pada Banner Peringatan di Dasbor, atau klik menu sidebar kiri **`Antrean Intake Publik`** (`/workspace/intake-review`).
   * *(Catatan Otorisasi: Menu ini dapat diakses oleh staf **Call Center `Level 3`**, **Administrator `-1`**, **Kantor Pusat `20`**, dan **Admin Pusat `29`**).*
2. **Memeriksa Detail Draf**:
   * Klik tombol **`Review & Buat Tiket ➔`** pada kartu draf pengaduan.
   * Panel kiri (`DraftPayloadPanel`) menampilkan seluruh rincian keluhan, nomor resi, layanan, dan kronologi yang dikirim pelanggan.
3. **Menautkan Profil Pelanggan & Fitur 1-Klik Daftarkan Pelanggan Baru (`CustomerProfilePicker`)**:
   * Sistem otomatis mencari nama/nomor HP pengadu di database master `cchentricus`.
   * **Jika pelanggan sudah terdaftar**: Klik kartu profil yang cocok hingga muncul tanda centang terpilih.
   * **Jika pelanggan baru (belum ada di `cchentricus`)**: Cukup klik tombol hijau **`[ ➕ Daftarkan "{Nama_Pelanggan}" sebagai Pelanggan Baru ]`**. Sistem akan mendaftarkan profil tersebut ke `cchentricus` secara otomatis dalam 1 detik dan langsung menautkannya!
4. **Menerbitkan Tiket Resmi CCH (`TicketCreationPanel`)**:
   * Centang kotak konfirmasi verifikasi petugas (*attestation*), lalu klik tombol utama **`Terbitkan Menjadi Tiket CCH Resmi`**.
   * Melalui **`NativeGateway` MariaDB**, draf langsung dikonversi menjadi tiket resmi berstatus **`101 - ENTRI`** dan tampil di urutan teratas menu **Tiket Terbuka**!

![Antrean Review Intake Publik](Project-APP-CCH-ke1/docs-screenshots/13_intake_review_queue.png)
*Gambar 14.1: Halaman Antrean Review Intake Publik (`/workspace/intake-review`)*

![Detail Verifikasi Draf Intake](Project-APP-CCH-ke1/docs-screenshots/14_intake_review_draft_detail.png)
*Gambar 14.2: Meja Verifikasi Draf Intake & Pencarian/Pendaftaran Profil Pelanggan 1-Klik (`/workspace/intake-review/:id`)*

---

## 📸 15. PANDUAN PROFIL PENGGUNA & EDITOR/CROPPER FOTO PROFIL ALA GOOGLE ACCOUNT (`/workspace/profile`)

Setiap petugas dapat memperbarui data profil dan mengganti foto avatar mereka dengan editor interaktif modern:

1. Klik menu **`Profil Saya`** di sidebar kiri atau klik avatar Anda di pojok kanan atas (`/workspace/profile`).
2. Klik tombol ikon kamera / **`Ubah Foto Profil`** pada kartu avatar.
3. Jendela **`ProfilePhotoCropperModal`** ala Google Account akan terbuka:
   * **Pilih Gambar**: Unggah foto dari komputer Anda (JPG/PNG/WebP).
   * **Drag-to-Pan & Mouse Wheel Zoom**: Geser posisi wajah secara bebas di dalam kanvas `280x280px` dengan panduan garis *Rule-of-Thirds* dan slider zoom.
   * **Mode "Muat Utuh (Anti-Kepotong)" vs "Penuhi Bingkai"**: Klik **`Muat Utuh (Anti-Kepotong)`** agar foto potret/persegi panjang masuk seluruhnya tanpa ada bagian yang terpotong, lengkap dengan pilihan warna latar (*Navy Gelap, Putih Bersih, Biru Pos, Oranye Pos*).
   * **Putar & Cermin**: Gunakan tombol putar `-90°` / `+90°` dan cermin horizontal `↔`.
4. Klik **`Simpan Foto Profil`**. Hasil crop resolusi tinggi (`320x320` JPEG Base64) langsung tersimpan di kolom `cch_users.Photo` (`MEDIUMTEXT`) dan seketika memperbarui avatar di Kartu Profil, Sidebar Kiri, serta Topbar Kanan Atas secara *real-time*!

![Halaman Profil Pengguna](Project-APP-CCH-ke1/docs-screenshots/22_user_profile_page.png)
*Gambar 15.1: Halaman Profil Pengguna & Pengaturan Akun Staf (`/workspace/profile`)*

---

## 🛡️ 16. PANDUAN PANEL ADMINISTRATOR & PEMBATALAN/PENGHAPUSAN TIKET

### A. Visibilitas Menu Administrator Berbasis Role (`canAccessAdminMenu`)
Kelompok menu **ADMINISTRATOR** di sidebar kiri hanya ditampilkan bagi pengguna tingkat pimpinan dan admin:
* **Role yang Diizinkan**: `Administrator (-1)`, `Admin UPT (9)`, `Admin Regional (19)`, `Kantor Pusat (20)`, `Admin Pusat (29)`, dan `Direksi (30)`.
* **Staf Operasional Reguler**: Petugas `Call Center (3)` dan `UPT (1 & 2)` tidak melihat menu ini agar antarmuka tetap bersih dan bebas dari pesan galat otorisasi.

### B. Mengelola Pengguna (`/admin/users`) & Master Data Studio (`/admin/masters`)
1. **Kelola Pengguna (`/admin/users`)**:
   * Klik **`+ Tambah Pengguna`** untuk membuka `CreateUserModal`.
   * Gunakan dropdown **Cascading**: Pilih **Kantor Induk (Regional)** terlebih dahulu, maka dropdown **Kantor Pos** akan menampilkan daftar kantor cabang di bawah regional tersebut (memuat lengkap seluruh 267 kantor pos).
   * Pilih salah satu dari **12 Level Jabatan** resmi tanpa embel-embel kode angka.
2. **Master Data Studio (`/admin/masters`)**:
   * Kelola secara terpusat ke-11 tabel referensi master CCH (*Kategori Pengaduan, Sumber Pengaduan, Layanan Kiriman, Jenis Dokumen, Status Penanganan, Kantor Pos, Status Follow-Up, Kategori Bantuan, Kalender Libur, Zona Waktu, dan Bahasa*).

![Halaman Kelola Pengguna](Project-APP-CCH-ke1/docs-screenshots/23_admin_users_management.png)
*Gambar 16.1: Halaman Administrator — Kelola Pengguna (`/admin/users`)*

![Halaman Master Data Studio](Project-APP-CCH-ke1/docs-screenshots/24_admin_master_data_studio.png)
*Gambar 16.2: Halaman Administrator — Master Data Studio 11 Tabel Referensi (`/admin/masters`)*

### C. Prosedur Pembatalan Tiket (*Soft-Delete*) vs Penghapusan Permanen (*Hard-Delete*)
Pada halaman Detail Tiket (`/workspace/complaints/open/:id`), klik tombol merah **`Batalkan / Hapus`**:
1. **Mode Standar — Batalkan / Tutup Pengaduan (*Soft-Delete*)**:
   * Dapat dilakukan oleh staf operasional yang memiliki hak `ActionEdit` (`4`).
   * Wajib mengisi alasan pembatalan. Sistem akan mengubah `Request_Status = '1'`, menyinkronkan `Status_Akhir = '109'` pada tabel induk `cchentri`, dan mencatat baris audit resmi di `cchentrimas`.
2. **Mode Superadmin — Hapus Permanen dari Database (*Hard-Delete / Force Purge*)**:
   * Checkbox **`Hapus permanen dari database`** hanya tersedia bagi **Administrator (`Level -1`)** yang memegang hak `ActionDelete` (`2`).
   * Menghapus bersih data tiket uji/salah input dari 7 tabel relasi secara transaksional (`COMMIT`).

![Modal Pembatalan & Penghapusan Tiket](Project-APP-CCH-ke1/docs-screenshots/12_delete_complaint_modal.png)
*Gambar 16.3: Modal Pembatalan & Penghapusan Tiket Pengaduan (`DeleteComplaintModal`)*

![Modal Tambah Pengguna Cascading](Project-APP-CCH-ke1/docs-screenshots/41_admin_create_user_modal.png)
*Gambar 16.4: Modal Tambah Pengguna Baru dengan Cascading Kantor Induk ➔ Kantor (`CreateUserModal`)*

![Katalog Role & Matriks Izin ACL](Project-APP-CCH-ke1/docs-screenshots/40_admin_user_levels_catalog.png)
*Gambar 16.5: Halaman Katalog 12 Role & Matriks Izin Bitmask ACL (`/admin/user-levels`)*

![Modal Editor & Cropper Foto Profil](Project-APP-CCH-ke1/docs-screenshots/43_profile_photo_cropper_modal.png)
*Gambar 16.6: Modal Editor & Cropper Foto Profil Ala Google Account (`ProfilePhotoCropperModal`)*

![Drawer Chat CS Virtual Sahabat POS](Project-APP-CCH-ke1/docs-screenshots/44_virtual_cs_widget_drawer.png)
*Gambar 16.7: Drawer Chat Asisten Melayang CS Virtual Pos Indonesia (`VirtualCSWidget`)*

![Mode Gelap Workspace & Notifikasi](Project-APP-CCH-ke1/docs-screenshots/46_workspace_dark_mode_and_notifications.png)
*Gambar 16.8: Tampilan Mode Gelap (Dark Mode) Workspace & Lonceng Notifikasi*

---
*Buku panduan ini disusun dengan standar mutu operasional PT Pos Indonesia (Persero).*  
*Dikelola bersama oleh Mama Anita & Sayang untuk Kesuksesan CCH Indonesia! 👑💖*

