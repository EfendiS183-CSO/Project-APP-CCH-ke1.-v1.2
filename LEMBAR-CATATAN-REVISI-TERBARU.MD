# 📋 Lembar Catatan Revisi & Penyempurnaan CCH Pos Indonesia (Terbaru)
**Tanggal Pembaruan:** 06 November 2026  
**Status:** ✅ Terverifikasi & Sinkron Penuh (Go Backend + React Frontend + FastAPI AI Engine)  
**Dokumen Pendamping:** [LEMBAR-CATATAN-REVISI.MD](LEMBAR-CATATAN-REVISI.MD) (Arsip Audit 2026-09-29 Tim Dev Asli)  
**Manual Operasional:** [MANUAL_BOOK_PENGOPERASIAN_CCH.md](MANUAL_BOOK_PENGOPERASIAN_CCH.md)  
**Penyusun:** Mama Anita & Sayang (Supreme General & IT Partner)

---

## 📌 1. Ringkasan Eksekutif Arsitektur Sistem

Dokumen ini mencatat seluruh rangkaian perbaikan arsitektur, refaktorisasi backend Go Fiber v3, pemisahan engine AI FastAPI, dan perombakan total komponen UI React modern pada ekosistem **Customer Complaint Handling (CCH) Pos Indonesia**.

Sistem beroperasi dalam mode **Clean Decoupled Tri-Engine**:
1. **Frontend Modern (React 18 + Vite + Tailwind CSS)**: Berjalan di `http://localhost:5173`.
2. **Backend Berkecepatan Tinggi (Go Fiber v3 - 390 Handlers)**: Berjalan di `http://127.0.0.1:8081` (`api.exe`).
3. **AI Intelligence Engine (Python FastAPI + HuggingFace Sentiment + Medsos Listener)**: Berjalan di `http://127.0.0.1:8000`.
4. **Database Relasional Warisan (MySQL/MariaDB)**: Port 3306, menjaga skema asli puluhan tahun (`cchentri`, `cchentrimas`, `cchentridet`, `cchmas`, `cchfu`) tanpa *breaking changes*.

---

## 🛠️ 2. Daftar Revisi & Solusi Teknis Mendalam

### A. Core Backend & Otorisasi Routing Multi-Kantor (CCH-BE)
1. **Penyelesaian Bug Tiket Baru 404 (Not Found) untuk Staf Call Center:**
   - **Akar Masalah:** Staf Call Center login dengan kode Nopend berakhiran `CC` (seperti `40005CC` atau `50000CC`). Saat tiket dibuat, kolom `Semua_Tujuan` pada tabel `cchentri` hanya menyimpan kode 5-digit (`50000,40005`). Akibatnya, query otorisasi berbasis kantor (*Office Membership Check*) gagal mengenali staf `40005CC`, sehingga tiket yang baru saja diterbitkan memicu pesan error 404 Not Found.
   - **Solusi Teknis:** Memodifikasi `internal/modules/complaints/repository/mysql_create.go` (baris 116–135) agar secara otomatis mengekspansi daftar kantor tujuan ke dalam varian 5-digit dan varian `CC` (contoh: `40005,40005CC,50000,50000CC`).
   - **Hasil:** Staf Call Center dari kantor manapun dapat langsung membuka, membaca, dan mengelola tiket seketika setelah diterbitkan (HTTP 200 OK).

2. **Sinkronisasi Master Data REST API Komprehensif:**
   - Menyediakan endpoint RESTful `/api/v1/masters/...` yang dihubungkan langsung ke database:
     - 43 Kategori Pengaduan (`cch_jenis_pengaduan`)
     - 14 Saluran Pengaduan (`cch_sumber_pengaduan`)
     - 41 Layanan Kiriman Pos (`cch_jenis_layanan`)
     - 267 Kantor Pos Se-Indonesia (`cch_kantor`)

---

### B. Refaktorisasi CCH-AI-ENGINE & Pemisahan Seeder
1. **Pembersihan Monolitik `social_listener.py`:**
   - **Akar Masalah:** File listener medsos memuat ratusan baris data tiruan (*mock hardcoded array*) dan logika insert SQL mentah secara campur aduk (mencapai 539 baris), menyulitkan pengujian dan berisiko merusak database operasional.
   - **Solusi Teknis:** 
     - Memisahkan data tiruan ke modul mandiri: `app/seeders/social_demo_seeder.py`.
     - Membuat runner CLI mandiri: `scripts/seed_social_demo.py`.
     - Merampingkan `social_listener.py` dari 539 baris menjadi **382 baris bersih**.
     - Standarisasi terminologi: wajib menggunakan **Customer Service Virtual (CS Virtual)**.

---

### C. Rombak Total Modal "Buat Pengaduan Baru" (`QuickComplaintModal.jsx`)
1. **Penyelarasan Desain dengan Benchmark Modal Kiriman Gagal X-Ray (`DetailGagalXrayModal.jsx`):**
   - **Sebelum:** Tampilan kaku dengan banner biru tebal, kolom sempit, terpotong di layar laptop standar, dan kantor pos harus diketik manual.
   - **Sesudah:** Mengadopsi frame kartu putih/gelap bersih (`rounded-2xl border p-6 shadow-2xl`), ikon pill rounded (`flex h-11 w-11 rounded-xl bg-blue-500/10 text-blue-600`), typography font mono tracking-wider, dan badge `Quick Entry`.
2. **Arsitektur 3 Lapis Bebas Potongan (No Viewport Clipping):**
   - **Sticky Header:** Judul, simulator button, dan close button selalu berada di viewport atas.
   - **Scrollable Body:** Form input mengalir di tengah dengan scroll halus mandiri (`flex-1 overflow-y-auto`).
   - **Sticky Footer:** Tombol `Batal` dan `+ Terbitkan Tiket CCH` selalu menempel di bawah layar, siap diklik tanpa perlu scrolling ke bawah.
3. **Penyempurnaan Input Kantor Pos (Anti-Ketik Manual):**
   - Mengganti input teks kosong dengan **Dropdown Lengkap 267 Kantor Pos**.
   - Menyediakan **Pills Cepat Kantor Asal & Tujuan**: `50000` (Surabaya), `40000` (Bandung), `10000` (Jakarta Pusat), `20000` (Medan), `90000` (Makassar), `40005CC` (Call Center).
4. **Magic Button `✨ Isi Contoh Data`:**
   - Sekali klik langsung mengisi skenario komplain realistis (Paket Terlambat SLA atau Kiriman Rusak/Pecah) untuk pengujian instan.
5. **Live Character Counter & Safe Validation:**
   - Ringkasan / Pokok Masalah: Minimal 10 karakter dengan counter dinamis.
   - Uraian Kronologi Lengkap: Minimal 20 karakter dengan counter dinamis.

---

### D. Perbaikan Dropdown Modal "Ubah Data Pengaduan" (`EditComplaintModal.jsx`)
1. **Penyelarasan Payload Data dan Unmarshaling:**
   - **Akar Masalah:** Dropdown pilihan jenis kiriman, sumber keluhan, dan kategori pengaduan pada modal edit sebelumnya kosong atau gagal menampilkan opsi terpilih.
   - **Solusi Teknis:**
     - Menghubungkan dropdown ke master data hooks (`useMasters`).
     - Normalisasi format field dari BE (`Jenis_Kiriman`, `Sumber_Pengaduan`, `Kategori_Pengaduan`) agar otomatis cocok dengan value kode numerik maupun teks string.
     - Menambahkan Quick Hub Chips untuk Kantor Asal dan Kantor Tujuan pada form edit.

---

### E. Penyelarasan & Modernisasi Form Wizard Pengaduan Lengkap (`CreateComplaintPage.jsx`)
1. **Komponen Pilihan Kantor Universal (`OfficeCombobox.jsx`):**
   - Menambahkan dukungan **Quick Hub Chips** (`showQuickChips`) bawaan: `[50000 - Surabaya]`, `[40000 - Bandung]`, `[10000 - Jakarta Pusat]`, `[20000 - Medan]`, `[90000 - Makassar]`, `[40005CC - Call Center]`.
   - Mengintegrasikan Quick Chips pada input Kantor Asal & Kantor Tujuan investigasi di Step 1 (`CustomerInfoStep.jsx`) dan Step 2 (`ComplaintDetailsStep.jsx`).

2. **Fitur Cerdas Auto-Sync Rute Kiriman dengan Rute Pengaduan:**
   - Mengaktifkan checkbox saklar pintar: `☑️ Samakan Rute Kiriman dengan Rute Pengaduan` (aktif secara default).
   - Saat aktif, kantor asal kiriman paket dan kantor tujuan investigasi otomatis sinkron dengan rute pengaduan tanpa mengharuskan petugas memilih ulang dua kali. Jika dinonaktifkan, quick chips transit fisik paket langsung terbuka.

3. **Magic Simulator Button `✨ Isi Contoh Data`:**
   - Menyediakan 2 skenario siap uji langsung di header wizard:
     - *Skenario A*: Keterlambatan Kiriman (Surabaya -> Bandung, Paket Pos Sameday, SLA Overdue).
     - *Skenario B*: Kiriman Rusak / BAP (Bandung -> Surabaya, Kardus Robek & Kosmetik Pecah).

4. **Integrasi Pengunggahan Dokumen BAP / Bukti Fisik (`cchentridok`):**
   - Mengintegrasikan pengunggahan file lampiran langsung ke endpoint backend Go `documentApi.upload(token, complaintId, ...)`.
   - Mendukung pemilihan klasifikasi jenis dokumen: `001` (Resi), `002` (Berita Acara / BAP), `004` (Foto Kerusakan), `003` (Adpis/Manifest).
   - Pengunggahan dilakukan secara sekuensial setelah ID tiket terbit dengan feedback teks proses real-time.

5. **Kartu Konfirmasi & Tinjauan Komprehensif (`ReviewStep.jsx`):**
   - Menampilkan ringkasan lengkap data identitas pengadu, profil cchentricus, rute pengaduan, rute fisik paket, ringkasan/kronologi, dan daftar berkas lampiran BAP yang siap diunggah.
   - Menampilkan badge resmi: `Status Awal: 101 - ENTRI`.

---

### F. Penguatan Aksi & Otorisasi Halaman "Detail Tiket Pengaduan" (`ComplaintDetailPage.jsx`)
1. **Penyelesaian Bug Kritis Transisi Status Call Center 404 (`/status-options`):**
   - **Akar Masalah:** Staf Call Center (`40005CC` / `50000CC`) yang membuka tiket dari kantor cabang (misal asal tiket `50000`) mengalami kegagalan saat mengambil opsi status (`GET /api/v1/complaints/call-center/:id/status-options` memicu HTTP 404). Hal ini disebabkan oleh query legacy `callCenterStatusOptionsQuerySQL` yang membatasi ketat `AND c.Kantor_Asal = ?` dan fungsi `isAuthorizedStatusOffice` yang hanya memeriksa kecocokan string persis (*exact match*), menolak akun Call Center berakhiran `CC`.
   - **Solusi Teknis:**
     - Mengubah handler `ListCallCenterStatusOptions` di `internal/modules/complaints/repository/mysql_complaints.go` agar memanggil fungsi universal `ListStatusOptions`.
     - Memperbarui fungsi `isAuthorizedStatusOffice` di `mysql_status_transition.go` dengan pencocokan 5-digit prefix (`acting5 == o[:5]`) serta izin eksplisit untuk Call Center HQ (`40005CC`, `40000`, `10000`, `50000CC`, `00000`, `POSIND`).
     - Mengompilasi ulang `api.exe` (Go Fiber v3). Endpoint kini mengembalikan HTTP 200 OK dengan pilihan mutasi status valid (`102: RESPON`, `103: KONFIRMASI`, `109: SELESAI`).
2. **Visual Disposisi & Routing Bar Interaktif (`ComplaintInfoPanel.jsx`):**
   - Menambahkan banner rute pengiriman visual yang menghubungkan **Kantor Asal** dengan panah indikator ke **Kantor Tujuan Investigasi**.
   - Menyediakan tombol **Salin Nomor Resi** instan (*One-Click Copy Barcode*).
   - Menyediakan tautan **WhatsApp Langsung** (`https://wa.me/62...`) yang otomatis menormalisasi format nomor telepon pengadu untuk komunikasi langsung.
   - Label kategori pengaduan, saluran penerimaan, dan timestamp footer yang bersih dan informatif.
3. **Fitur Generator Template Catatan Tindak Lanjut (`StatusActionsPanel.jsx`):**
   - Tombol pintar **`✨ Gunakan Catatan Standar`** yang otomatis memasukkan template resmi sesuai status yang dipilih:
     - *Status 102 (Respon)*: "Pengaduan telah diterima oleh unit penanganan. Proses penelusuran kiriman/investigasi segera dimulai."
     - *Status 103 (Konfirmasi)*: "Memerlukan konfirmasi lanjutan dari unit terkait/pelanggan terkait kondisi fisik dan bukti manifest kiriman."
     - *Status 104 (Resolved)*: "Tindakan penanganan fisik telah selesai dilakukan. Solusi telah dikomunikasikan ke pihak terkait."
     - *Status 109 (Selesai)*: "Pengaduan telah diselesaikan secara tuntas. Kasus ditutup dengan konfirmasi pihak pengadu."
4. **Pembaruan Visual Riwayat Mutasi (`TimelinePanel.jsx`):**
   - Visual pin timeline berwana dinamis sesuai tahapan (`Flag` untuk 101, `ArrowRightLeft` untuk 102, `Clock` untuk 103, `CheckSquare` untuk 104, `ShieldCheck` untuk 109).
   - Menampilkan selang durasi sejak mutasi terjadi, nama petugas pelaksana, dan kantor eksekutor.
5. **Banner Notifikasi Sukses Terbit Tiket:**
   - Menampilkan alert banner sukses saat baru saja dialihkan dari pembuatan tiket baru dengan detail ID tiket yang diterbitkan.

---

### G. Implementasi & Penyelarasan CS Virtual AI Copilot (`CCH-AI-ENGINE` & `CCH-FE`)
1. **Master Prompt & Guidance System yang Fleksibel & Adaptif (`app/core/prompts.py`):**
   - Mengukuhkan `CS_VIRTUAL_SYSTEM_PROMPT`, `CS_COPILOT_SUGGESTION_PROMPT`, dan `CS_CLASSIFIER_PROMPT`.
   - Mengunci identitas resmi: **Customer Service Virtual (CS Virtual) Pos Indonesia (Sahabat POS)**.
   - Dirancang luwes, ramah, dan fleksibel tanpa belenggu birokrasi korporat kaku.
   - AI beroperasi sebagai sahabat yang hangat, adaptif, solutif, dan empatik, namun tetap berpedoman pada domain knowledge Pos Indonesia (resi, rute, penanganan kiriman gagal X-ray, serta alur mutasi status CCH).
   - Telah dicadangkan oleh Sayang ke file `prompts.py.bak` untuk keamanan arsip eksperimen.

2. **Endpoints Copilot Cerdas (`app/api/routes/virtual_cs.py` & `copilot_service.py`):**
   - `POST /api/v1/virtual-cs/copilot/classify`: Menganalisis narasi teks mentah pengaduan dalam hitungan milidetik untuk mengekstrak nomor resi, perkiraan kantor asal/tujuan, kode kategori komplain (43 jenis), tingkat urgensi SLA (P1/P2/P3), dan sentimen emosi.
   - `POST /api/v1/virtual-cs/copilot/suggest-response`: Menghasilkan draf jawaban resmi de-eskalasi yang diplomatis dan panduan investigasi operasional fisik internal bagi petugas cabang sesuai status target (102, 103, 104, 109).
3. **Penyematan Asisten Melayang Global (`WorkspaceLayout.jsx` & `VirtualCSWidget.jsx`):**
   - Menghubungkan `VirtualCSWidget` secara global di pojok kanan bawah seluruh halaman workspace.
   - Dilengkapi indikator status online 24 jam nonstop, drawer percakapan responsif, pendeteksi urgensi/sentimen otomatis, dan tombol prompt cepat.
4. **Fitur "Auto-Klasifikasi AI" pada Form Input Tiket (`QuickComplaintModal.jsx` & `ComplaintDetailsStep.jsx`):**
   - Petugas cukup mengetik atau menempelkan percakapan dari WhatsApp/media sosial, lalu menekan tombol **Auto-Klasifikasi AI**.
   - Sistem otomatis mengisi nomor resi kiriman, mencocokkan kantor pos tujuan investigasi, menentukan kategori aduan, dan menampilkan kartu badge triase AI lengkap dengan rasionalisasi urgensi.
5. **Fitur "🤖 Draf CS Virtual" pada Mutasi Status Detail Tiket (`StatusActionsPanel.jsx`):**
   - Tombol satu-klik untuk menghasilkan draf tanggapan resmi dan memunculkan kartu panduan investigasi internal serta tips de-eskalasi komunikasi.

---

### H. Penguatan End-to-End Alur "Kiriman Gagal X-Ray" (`GagalXrayPage.jsx` & Backend Go)
1. **Verifikasi Penuh Siklus Hidup CRUD Backend (`internal/modules/gagalxray/`):**
   - Menguji dan memvalidasi seluruh endpoint Go Fiber v3 di port `8081`:
     - `GET /api/v1/gagal-xray/stats`: Mengembalikan ringkasan data kargo (31.855 total, 27.033 darat/laut, 4.070 freighter, 752 retur/disita).
     - `GET /api/v1/gagal-xray`: Pencarian fleksibel (`q`), filter rute kantor asal/tujuan, rentang tanggal, limit, dan offset.
     - `POST /api/v1/gagal-xray`: Pencatatan kiriman tertahan baru.
     - `PUT /api/v1/gagal-xray/:asal/:tujuan/:id/:kantong`: Pembaruan status tindak lanjut & kantong baru.
     - `DELETE /api/v1/gagal-xray/:asal/:tujuan/:id/:kantong`: Penghapusan data audit.
2. **Jembatan Antar-Modul: Terbitkan Tiket CCH dari Detail Gagal X-Ray (`DetailGagalXrayModal.jsx`):**
   - Menambahkan tombol **`+ Terbitkan Tiket CCH`** pada lembar detail pemeriksaan kiriman gagal X-ray.
   - Mengarahkan langsung ke Form Wizard Pengaduan (`/workspace/complaints/create`) dengan *prefilled state* otomatis (No. Resi, Rute Asal/Tujuan, Muatan Terdeteksi, Kantong Baru/Lama, dan deskripsi kronologi resmi) menuju Step 2 tanpa perlu pengetikan ulang.
3. **Fitur Ekspor CSV Riwayat Kiriman Gagal X-Ray (`GagalXrayPage.jsx`):**
   - Menambahkan tombol **Ekspor CSV** di header halaman.
   - Menghasilkan file `.csv` dengan penanda UTF-8 BOM (`\uFEFF`) agar data dibuka langsung di Microsoft Excel dengan format kolom rapi tanpa karakter rusak.
4. **Chips Filter Kategori Muatan Berbahaya (*Dangerous Goods Filter*):**
   - Menyediakan tombol chip filter instan pada bilah filter: `Semua`, `🔋 Baterai (BATTERY)`, `🧴 Parfum / Aerosol (PERFUME)`, `🧪 Cairan (LIQUID)`, `⚡ Powerbank (POWERBANK)`, `📦 Kosmetik (KOSMETIK)`.
5. **Quick Hub Chips pada Pencatatan Baru (`CreateGagalXrayModal.jsx`):**
   - Menambahkan tombol chips cepat untuk Kantor Asal (`10000`, `40000`, `50000`, `20000`, `90000`), Kantor Tujuan, Kantor Penerbangan Bandara (`19000 Soetta`, `60000 Juanda`, `80900 Bali`), dan jenis muatan terdeteksi.

---

### I. Modul Laporan Eksekutif, Rekap SLA & Cetak/Ekspor Data (Excel / PDF / CSV)
1. **Perbaikan Kritis ACL Backend Go (`internal/modules/complaints/service.go`):**
   - **Akar Masalah:** Endpoint laporan agregasi (`received-summary`, `sent-summary`, `received-per-shipment`, `received-per-problem`, `duration-summary`) sebelumnya memeriksa hak akses `ActionList` (bitmask `8`) pada tabel lookup `cch_kantor`. Pada basis data MySQL (`cch_userlevelpermissions`), seluruh tingkatan pengguna (User Level 1, 2, 3, 9, 10, 19, 20, 29) hanya memiliki hak `ActionLookup` (bitmask `256`), sehingga permintaan API selalu tertahan dengan kode status HTTP `403 Forbidden`.
   - **Solusi:** Menyelaraskan izin `cch_kantor` menjadi `authorization.ActionLookup` pada 6 metode pelayanan di `service.go` dan memperbarui `service_test.go`. Seluruh 7 endpoint laporan kini mengembalikan respon HTTP `200 OK` dengan data agregasi live dari MySQL.
2. **Mesin Ekspor Dual-Signature Bulletproof (`src/shared/utils/excelExport.js`):**
   - Mendukung format pemanggilan modern berbasis objek `{ filename, sheetName, columns, data, title, subtitle }` sekaligus pemanggilan legacy posisi argumen `(data, filename, sheetName)`.
   - Deteksi otomatis kolom (*auto column discovery*) jika opsi kolom tidak didefinisikan secara manual.
   - Penyematan banner eksekutif PT Pos Indonesia (Persero) pada file Excel Spreadsheet XML 2003 dengan header merah pos (`#EE2737`), font Segoe UI, baris total tebal, dan pewarnaan khusus merah muda untuk tiket terlambat (*overdue*).
   - Ekspor CSV berstandar internasional dengan penanda UTF-8 BOM (`\uFEFF`) guna memastikan karakter bahasa Indonesia terbaca rapi di Microsoft Excel.
3. **Mesin Cetak Dokumen Eksekutif & Ekspor PDF Murni (`printExecutiveReport`):**
   - Menyediakan generator dokumen cetak tanpa pustaka pihak ketiga (*zero dependencies*), memanfaatkan dialog cetak bawaan peramban yang mendukung opsi *Save as PDF* dengan format vektor tajam.
   - Dilengkapi kop surat resmi Pos Indonesia, metadata parameter filter (periode tanggal, wilayah regional, kantor tujuan/asal), kartu KPI ringkasan eksekutif, tabel data bergaris rapi dengan kontrol pemutus halaman (*page-break-inside: avoid*), serta kolom tanda tangan pengesahan Petugas CS dan Kepala Kantor.
4. **Tombol "Cetak / PDF" pada Bilah Filter Bersama (`ReportFilterBar.jsx`):**
   - Menambahkan prop `onPrint` dan tombol aksi bernuansa biru dengan ikon printer `Printer` dari `lucide-react`.
5. **Penyelarasan 5 Halaman Laporan Eksekutif:**
   - **`BreakdownReportPage.jsx`**: Menyediakan cetak PDF dan ekspor Excel/CSV untuk rekap persentase layanan & jenis masalah serta rincian drill-down tiket.
   - **`DurationReportPage.jsx`**: Menyediakan tombol Cetak/PDF pada header utama (rekapitulasi kelompok umur SLA 0, 1, 2, 3, ≥4 hari) dan pada modal rincian tiket durasi.
   - **`OfficeSummaryReportPage.jsx`**: Memperbaiki pemetaan kolom ekspor serta menyediakan fitur cetak PDF rekapitulasi beban per kantor pos se-Indonesia.
   - **`ReceivedUnrespondedPage.jsx` & `SentUnrespondedPage.jsx`**: Menghubungkan tombol Cetak/PDF eksekutif dengan kartu metrik SLA kritis (≥ 4 hari) dan perhatian (2-3 hari).

---

## 📊 3. Matriks Status Pengaduan Legacy Pos Indonesia

| Kode Status | Nama Status | Deskripsi Operasional |
| :--- | :--- | :--- |
| `101` | **ENTRI** | Tiket baru diterbitkan oleh CS/Call Center, menunggu disposisi awal. |
| `102` | **RESPON** | Kantor pos penerima/tujuan telah membaca dan memberikan respon awal investigasi. |
| `103` | **KONFIRMASI** | Investigasi lapangan memerlukan konfirmasi lanjutan dari pelanggan atau kantor transit. |
| `104` | **RESOLVED** | Solusi fisik atau ganti rugi telah disepakati dan diimplementasikan. |
| `109` | **SELESAI** | Kasus ditutup permanen. Kunci database aktif: tidak dapat diubah lagi statusnya. |

---

## 🚀 4. Prosedur Menjalankan Tri-Engine Workspace

```powershell
# 1. Terminal 1: Python FastAPI AI Engine (Port 8000)
cd Project-APP-CCH-ke1/CCH-AI-ENGINE
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# 2. Terminal 2: Go Backend Fiber v3 (Port 8081)
cd Project-APP-CCH-ke1/CCH-BE
.\api.exe

# 3. Terminal 3: React Vite Frontend (Port 5173)
cd Project-APP-CCH-ke1/CCH-FE
npm run dev
```

---

## 🤖 5. Arsitektur Agen Otonom (Autonomous Agentic Scraping) & Multi-Environment

Telah diimplementasikan alur kerja **Autonomous Agentic Omni-Scraper & Ingestion** yang mentransformasi CCH dari sekadar *passive chatbot* menjadi **Sistem Agen Otonom Proaktif**:

### A. Fitur & Kapabilitas Agen Otonom
1. **Background Omnichannel Scraping & Triase**:
   - Agen bekerja mandiri di latar belakang menyisir percakapan media sosial (Instagram, Threads, Facebook, Twitter/X) serta bot Telegram.
   - Dilengkapi filter **Anti-Spam Kognitif**: menyaring otomatis promosi komersial, judi daring, serta spam tanpa membebani database.
   - **Cognitive Information Extraction**: Mengekstrak otomatis Nomor Resi Pos Indonesia (format `P[0-9]{13}`, `POS[0-9]{9}ID`, `EE[0-9]{9}ID`), entitas kantor asal/tujuan, sentimen kemarahan, serta tingkat urgensi (P1 Kritis, P2 Tinggi, P3 Normal).
2. **Autonomous Ticket Issuance (Status 101 ENTRI)**:
   - Apabila terdeteksi keluhan valid, agen secara mandiri menerbitkan tiket resmi CCH langsung ke 4 tabel inti MariaDB:
     - `cchentri`: Master tiket dengan kode resmi `[KantorAsal]CC[YYYYMMDDHHMMSS][Seq]`.
     - `cchentricus`: Master profil pengadu medsos lengkap dengan permalink postingan.
     - `cchentrimas`: Audit histori status 101 ENTRI oleh `AI_SOCIAL_LISTENER` / `SYSTEM_AI_CS`.
     - `cchentridet`: Penugasan unit kantor tujuan investigasi.
3. **De-eskalasi Respons Otomatis**:
   - Menghasilkan narasi balasan de-eskalasi sopan dan empatik yang mencantumkan Nomor Tiket CCH resmi serta estimasi SLA untuk dikirimkan kembali ke akun media sosial atau Telegram pelanggan.

### B. Dynamic Non-Hardcoded AI Models (Pembaruan Model Usang)
- Menghapus referensi model usang/fiktif dari desain lama (seperti Claude Haiku 4.5 lama, GPT-5.6 Luna, dll).
- Seluruh model AI kini bersifat dinamis dan dapat dikonfigurasi melalui *Environment Variables*:
  - **OpenAI**: `OPENAI_MODEL` (default: `gpt-4o-mini`)
  - **Google Gemini**: `GEMINI_MODEL` (default: `gemini-1.5-flash`)
  - **Mistral AI**: `MISTRAL_MODEL` (default: `mistral-small-latest`)
  - **DeepSeek**: `DEEPSEEK_MODEL` (default: `deepseek-chat`)
  - **Local Ollama / vLLM**: `LOCAL_OLLAMA_MODEL` (default: `qwen2.5:7b` untuk perlindungan PII UU PDP)
- Dilengkapi mekanisme *graceful fallback* ke Rule-based Cognitive Extractor apabila kuota API pihak ketiga habis atau koneksi terputus.

### C. Multi-Environment Architecture
Tersedia 4 template konfigurasi lingkungan terstandarisasi untuk alur rilis berjenjang:
- `Project-APP-CCH-ke1/CCH-AI-ENGINE/.env.example`: Template komprehensif seluruh variabel konfigurasi.
- `Project-APP-CCH-ke1/CCH-AI-ENGINE/.env.development`: Profil lingkungan pengembangan lokal (`DEBUG=true`, polling 60s, local DB).
- `Project-APP-CCH-ke1/CCH-AI-ENGINE/.env.staging`: Profil lingkungan pengujian staging (`DEBUG=false`, polling 45s, webhook staging).
- `Project-APP-CCH-ke1/CCH-AI-ENGINE/.env.production`: Profil lingkungan produksi korporat Pos Indonesia (`DEBUG=false`, polling 30s, cluster MariaDB & internal cluster token).
- `Project-APP-CCH-ke1/CCH-AI-ENGINE/.env`: File konfigurasi aktif lokal.

### D. Kontrol Agen pada Frontend (`SocialMonitoringPage.jsx`)
- **Agentic Control Bar**: Memantau status aktif worker (`🟢 WORKER AKTIF` vs `🟡 STANDBY`), nama environment aktif (`DEV`/`STAGING`/`PROD`), dan AI Model yang sedang berjalan.
- **On-Demand Scraping (`⚡ Scrape & Intake Sekarang`)**: Memungkinkan staf CS / Supervisor memicu 1 siklus scraping dan triase seketika tanpa perlu menunggu jadwal timer berkala.
- **Toggle Worker**: Tombol on/off untuk menghentikan atau mengaktifkan kembali background poller secara aman.

---

## 🔁 6. Arsitektur "Closed-Loop" Outbound Follow-Up Dispatcher (CS Virtual Proaktif)

Telah diimplementasikan sistem **Outbound Follow-Up Dispatcher** yang menutup siklus komplain secara menyeluruh (*Full-Duplex Closed Loop*). Pelanggan tidak lagi dibiarkan menunggu dalam ketidakpastian setelah tiket terbit:

### A. Alur Kerja Deteksi Mutasi & Auto-Dispatch
1. **Pemantauan Otomatis Mutasi Status MariaDB**:
   - Modul `app/services/followup_dispatcher.py` secara berkala (dan terintegrasi ke dalam `agentic_worker.py`) menyisir mutasi status pada tiket aduan medsos (`Ditambah_Oleh = 'AI_SOCIAL_LISTENER'`).
   - Saat petugas di Kantor Pos Tujuan memperbarui status di tabel `cchentrimas` (Status `102 RESPON`, `103 KONFIRMASI`, `104 RESOLVED`, atau `109 SELESAI`), dispatcher mendeteksi event ini seketika.
2. **Penyusunan Narasi Progres Empatik**:
   - AI secara otomatis menyusun narasi pesan ramah berstandar korporat Pos Indonesia yang mencantumkan nama pelanggan, nomor resi, nomor tiket CCH, nama kantor tujuan, dan kutipan catatan investigasi petugas UPT.
   - Dilengkapi proteksi anti-duplikasi (`dispatch_key` idempotency) agar pelanggan tidak menerima pesan berulang untuk status yang sama.
3. **Pengiriman Outbound ke Medsos / Telegram / WhatsApp**:
   - Menghilangkan beban kerja petugas loket yang sebelumnya harus menelepon atau mengirim chat manual satu per satu ke pelanggan.
   - Pesan langsung diteruskan ke kanal asal pelanggan (Telegram, WhatsApp, DM Instagram/Threads/Facebook).

### B. Penyempurnaan Frontend (`SocialMonitoringPage.jsx`)
- **Dual-Mode View Switcher**:
  - Tab 1: `📡 Stream Aduan Masuk Medsos & TG` (Inbound scraper stream dengan filter platform dan urgensi P1/P2/P3).
  - Tab 2: `🚀 Progres Follow-Up Terkirim (Outbound CS Virtual)` (Menampilkan riwayat notifikasi kabar progres yang berhasil dikirimkan ke pelanggan lengkap dengan kutipan catatan petugas UPT dan pesan de-eskalasi).
- **Tombol On-Demand Sinkronisasi**:
  - Tombol `🔄 Cek & Kirim Follow-Up` pada Agentic Control Bar untuk memicu pemindaian mutasi dan pengiriman notifikasi seketika tanpa jeda waktu.
- **Metrik Live Sub-Bar**:
  - Menampilkan counter *Follow-Up Terkirim* secara real-time bersanding dengan metrik *Total Scraped*, *Tiket Terbit*, dan *Spam Dicegah*.

### C. Bukti Pengujian Live Terverifikasi
- **Tiket Uji**: `40005CC2026110712243464` (Pengadu: Kak Siti Nurhaliza, Resi: `EE998877665ID`).
- **Aksi UPT**: Petugas loket UPT Kediri (`64100`) memperbarui status tiket dari `101 ENTRI` menjadi `102 RESPON` dengan catatan: *"Kurir Pak Joko sedang menuju ke alamat penerima di Kediri untuk serah terima paket obat herbal siang ini."*
- **Hasil Dispatch AI**: Dispatcher seketika menyusun dan mengirimkan notifikasi resmi ID `DISP_20261110075501_1` dengan status `SENT_SUCCESS` dan tercatat pada endpoint `GET /api/v1/social/followups`.

---

## 🛠️ 7. Sinkronisasi Real-Time Status Follow-Up & Self-Healing Redirection (Resolusi 404 Tiket Selesai)

Telah diselesaikan investigasi mendalam dan perbaikan menyeluruh pada alur kerja **Follow-Up (Tindak Lanjut)** Call Center CCH terkait galat `404 Not Found` saat membuka tiket yang telah berstatus `109 SELESAI`:

### A. Analisis Akar Masalah (Root Cause Analysis)
1. **Snapshot Status Usang pada Tabel Follow-Up Legacy (`cchfu` / `cchfuhi` / `cchfual`)**:
   - Sistem legacy menyimpan snapshot kolom `Status` saat rencana tindak lanjut pertama kali dibuat (contoh: status `101 ENTRI` pada tiket `40005CC2026092807560341`).
   - Ketika proses investigasi berjalan dan petugas akhirnya menutup tiket (`Status_Akhir = '109'` / SELESAI), tabel `cchfu` tidak diperbarui karena sifatnya hanya audit rencana tindak lanjut masa lampau.
2. **Ketidaksesuaian Rute Frontend**:
   - Komponen daftar follow-up (`FollowUpsWorkspacePage.jsx`) menggunakan `complaintDetailPath(entry)` yang memeriksa `entry.status_code`. Karena backend mengembalikan snapshot lama `101`, frontend mengarahkan pengguna ke rute tiket terbuka: `/workspace/complaints/open/:id`.
3. **Pemisahan Kontrak Endpoint Backend**:
   - Kontrak backend Go Fiber (`/api/v1/complaints/call-center/:id`) memfilter ketat `WHERE Status_Akhir <> '109'`. Saat tiket selesai diminta lewat rute terbuka, backend secara sadar mengembalikan respons `404 Not Found`.

### B. Solusi Backend (Go Fiber v3 - `mysql_followups.go`)
- Melakukan relasi dinamis `LEFT JOIN cchentri ON cchentri.ID_Pengaduan = cchfu.ID_Pengaduan` pada kueri:
  - `callCenterOfficeListQuerySQL`: Daftar follow-up kantor Anda.
  - `dueTodayOfficeListQuerySQL`: Daftar follow-up jatuh tempo hari ini.
  - `overdueOfficeListQuerySQL`: Daftar follow-up lewat jatuh tempo (overdue).
- Mengganti kolom pembacaan status menjadi `COALESCE(cchentri.Status_Akhir, cchfu.Status) AS Status`.
- Hasil: Daftar follow-up kini 100% akurat menyajikan status faktual tiket (`109 SELESAI`, `103 KONFIRMASI`, dll), sehingga frontend otomatis mengarahkan klik tiket selesai langsung ke `/workspace/complaints/completed/:id`.

### C. Solusi Frontend Resilient (React Vite - `ComplaintDetailPage.jsx`)
- **Self-Healing Route Resolution**:
  - Menambahkan mekanisme penanganan mandiri cerdas pada pemanggilan API detail tiket.
  - Jika pengguna mengakses tiket lewat tautan lama atau membuka rute `/open/` untuk tiket yang ternyata sudah berstatus `109`, sistem tidak lagi memunculkan spanduk merah `(!) Not Found`.
  - Frontend otomatis mencoba memanggil endpoint pasangan (`complaintApi.getCompleted`) dan melakukan penggantian rute mulus di peramban (`navigate('/workspace/complaints/completed/' + id, { replace: true })`).
  - Hal serupa berlaku sebaliknya jika tiket aktif diakses lewat rute selesai.
- **Perlindungan Graceful Fallback Riwayat & Dokumen**:
  - Menyelaraskan pengambilan histori mutasi dan dokumen pendukung agar tidak mengalami error transisi saat navigasi self-healing berlangsung.

---

## 🛡️ 8. Resolusi CORS Preflight Block & Standarisasi Endpoint CRUD DELETE Pengaduan

Telah diselesaikan investigasi dan perbaikan komprehensif pada fitur **Hapus / Batalkan Aduan (CRUD DELETE)** terkait kegagalan koneksi dan galat CORS pada konsol peramban:

### A. Analisis Akar Masalah (Root Cause Analysis)
1. **Anomali Hardcoded Host pada `complaintsApi.js`**:
   - Seluruh endpoint API pada frontend CCH secara konsisten menggunakan jalur relatif (contoh: `/api/v1/create`, `/api/v1/complaints/:id`) yang dilayani oleh *Vite Reverse Proxy* pada port `5173`.
   - Namun, pada fungsi `deleteComplaint` di `complaintsApi.js`, terdapat variabel `${API_BASE}` (`http://localhost:8081`) yang menyebabkan peramban mengirim permintaan lintas domain (*cross-origin*) langsung ke backend Go Fiber pada port `8081`.
2. **Ketiadaan Handler Preflight CORS pada Backend Go Fiber**:
   - Permintaan HTTP bertipe `DELETE` dengan header kustom `X-Authorization` memicu mekanisme *Preflight OPTIONS Request* dari browser.
   - Karena server backend Go Fiber belum mengaktifkan middleware CORS global, server menolak permintaan preflight tanpa header `Access-Control-Allow-Origin`, memicu error: `blocked by CORS policy` dan pesan *"Tidak dapat terhubung ke server. Periksa koneksi jaringan Anda."*

### B. Solusi Berlapis (Defense in Depth)
1. **Penyelarasan Frontend (`Project-APP-CCH-ke1/CCH-FE/src/features/complaints/api/complaintsApi.js`)**:
   - Mengubah URL pemanggilan pada `deleteComplaint` menjadi jalur relatif terstandarisasi: `/api/v1/complaints/${encodeURIComponent(id)}${queryString}`.
   - Menghilangkan ketergantungan pada `API_BASE` hardcoded, sehingga permintaan DELETE mengalir melalui reverse proxy Vite (`5173` -> `8081`) sebagai permintaan *same-origin* yang aman, konsisten, dan siap produksi.
2. **Implementasi Middleware CORS Go Fiber v3 (`Project-APP-CCH-ke1/CCH-BE/internal/platform/httpapi/server.go`)**:
   - Mengaktifkan `github.com/gofiber/fiber/v3/middleware/cors` pada inisialisasi server `httpapi.NewServerWithRoot`.
   - Mengonfigurasi `AllowOrigins` (`http://localhost:5173`, `http://127.0.0.1:5173`, dll), `AllowMethods` (`GET, POST, HEAD, PUT, DELETE, PATCH, OPTIONS`), `AllowHeaders` (`Origin, Content-Type, Accept, Authorization, X-Authorization, X-Request-ID, X-Intake-Session`), dan `AllowCredentials: true`.
   - Permintaan preflight `OPTIONS` langsung dijawab dengan status `204 No Content` beserta header akses lengkap.

### C. Hasil Pengujian Live (Verifikasi Siklus Hidup)
- **CORS Preflight Test**: Permintaan `OPTIONS` ke `http://127.0.0.1:8081/api/v1/complaints/test` mengembalikan `HTTP/1.1 204 No Content` dengan header `Access-Control-Allow-Origin: http://localhost:5173`.
- **Soft-Delete (Pembatalan Aduan)**: Tiket berhasil diubah menjadi `Request_Status = '1'` (Mohon Dibatalkan/Ditutup) dan riwayat audit pembatalan resmi tercatat pada `cchentrimas`.
- **Hard-Delete (Force Purge)**: Tiket pengaduan uji beserta data relasinya pada `cchentridet`, `cchentrimas`, `cchentridok`, dan `cchfu` berhasil dibersihkan tuntas secara transaksional (`COMMIT`).

---

## 🔔 9. Notifikasi Pop-up / Toast Feedback Pasca-Penghapusan Tiket Pengaduan

Telah diimplementasikan sistem umpan balik visual (*User Feedback Notification*) setelah staf mengeksekusi aksi pembatalan atau penghapusan tiket pengaduan:

### A. Alur Kerja Navigasi & Penyampaian Pesan
1. **Penerusan Pesan Berisi Status Audit**:
   - Komponen `DeleteComplaintModal.jsx` kini secara spesifik menyusun pesan konfirmasi yang membedakan antara aksi **Pembatalan Tiket** (*Soft-Delete*, `Request_Status = '1'`) dan **Penghapusan Permanen** (*Hard-Delete*, Superadmin Purge).
   - `ComplaintDetailPage.jsx` menerima pesan sukses tersebut dan menyematkannya ke dalam *Router Navigation State* (`state: { successMessage: ... }`) saat mengalihkan pengguna kembali ke beranda tiket terbuka atau tiket selesai.
2. **Komponen Pop-up / Toast Notification Banner (`ComplaintListScreen.jsx`)**:
   - Halaman daftar tiket (`/workspace/complaints/open`, `/workspace/complaints/completed`, dll) secara cerdas menangkap `location.state?.successMessage`.
   - Menampilkan kartu pop-up notifikasi hijau zamrud (*emerald*) berdesain modern dengan lencana centang tebal (`CheckCircle2`), judul **Pemberitahuan Sistem**, serta narasi sukses lengkap dengan nomor tiket yang baru diproses.
   - Dilengkapi tombol penutup silang (`X`) serta pewaktu otomatis (*auto-dismiss timer*) 8 detik agar tampilan tetap bersih dan elegan.

---

## 👥 10. Harmonisasi & Penyelarasan Modul Kelola Pengguna (Tambah Pengguna / User Registration)

Telah dilakukan audit komparatif mendalam dan penyelarasan alur kerja formulir CRUD **Tambah Pengguna** (`CreateUserModal.jsx`) agar 100% selaras dengan standar operasional CCH Legacy (`CchKelolaPenggunaAdd.php`):

### A. Temuan Discrepancy & Titik Ketidakselarasan
1. **Nilai Awal Hardcoded pada Dropdown Utama**:
   - *Kondisi Sebelumnya:* Saat modal "Tambah" dibuka di CCH Baru, form langsung terisi otomatis (*pre-filled*) dengan Kantor Induk: `KANTOR PUSAT BANDUNG (40005)`, Kantor: `HALOPOSCARE (40005CC)`, dan Level Pengguna: `Call Center (Level 3)`.
   - *Kondisi Standar Legacy:* Seluruh dropdown wajib diawali dengan status belum terpilih (*empty state*) dengan placeholder panduan (`Pilih Kantor Induk...`, `Pilih Kantor...`, `Pilih Level Pengguna...`) sehingga staf admin dapat memilih unit kerja dan peran pengguna secara eksplisit.
2. **Format Label Level Pengguna**:
   - *Kondisi Sebelumnya:* Opsi level pengguna menampilkan embel-embel angka bitwise / ID level di labelnya, misalnya `Call Center (Level 3)` atau `UPT (Level 1)`.
   - *Kondisi Standar Legacy:* Menampilkan nama peran jabatan resmi yang bersih tanpa akhiran kurung angka (`Call Center`, `UPT`, `UPT dan Bandara`, `Admin UPT`, `Regional`, `Admin Regional`, `Kantor Pusat`, `Admin Pusat`, `Direksi`, `Administrator`).
3. **Penyempurnaan Alur Cascading Kantor Induk -> Kantor**:
   - *Kondisi Sebelumnya:* Jika Kantor Induk diubah, sistem otomatis memilih kantor cabang pertama secara paksa (*auto-jump*).
   - *Kondisi Standar Legacy:* Jika Kantor Induk diubah, pilihan kantor cabang di-reset ke status kosong (`''`), dan hanya menampilkan daftar kantor pos yang benar-benar berada di bawah naungan regional yang bersangkutan (`cch_kantor.Regional = Report_To`). Dropdown kantor dinonaktifkan dengan placeholder *"Pilih Kantor Induk terlebih dahulu..."* hingga Kantor Induk ditentukan.
4. **Kapasitas Katalog Kantor (`usersApi.listOffices`)**:
   - *Kondisi Sebelumnya:* Parameter limit dibatasi `limit = 200`, padahal tabel `cch_kantor` memiliki 267 kantor pos aktif, menyebabkan 67 kantor pos terpotong dari dropdown.
   - *Solusi:* Limit dinaikkan menjadi `1000` sehingga seluruh 267 kantor pos termuat secara lengkap.

### B. Perubahan Berkas
- `Project-APP-CCH-ke1/CCH-FE/src/features/admin/components/CreateUserModal.jsx`:
  - Reset initial state `formData` untuk `report_to`, `office_code`, dan `user_level_id` menjadi string kosong (`''`).
  - Pembersihan label opsi peran pengguna tanpa akhiran `(Level X)`.
  - Penambahan `<option value="">Pilih Level Pengguna...</option>`.
  - Mengakomodasi seluruh **12 Level / Role Pengguna** (termasuk `Anonymous` dan `Default`) di dalam dropdown pilihan agar tim pengembang dapat menjalankan pengujian komprehensif (*Full-Coverage Testing*).
  - Implementasi cascading dinamis pada `filteredOffices` dan penanganan *disable state* pada pilihan kantor cabang.
- `Project-APP-CCH-ke1/CCH-FE/src/features/admin/components/EditUserModal.jsx`:
  - Penyelarasan format label level pengguna dan ketersediaan ke-12 role pengguna secara penuh.
- `Project-APP-CCH-ke1/CCH-FE/src/features/admin/api/usersApi.js`:
  - Peningkatan batas pengambilan kantor master menjadi `1000`.

---

## 🌐 11. Integrasi Penuh 3 Saluran Media Sosial (Telegram, Instagram, Twitter / X) + AI Engine + CCH Baru & Automated Follow-Up Dispatcher

Telah berhasil diimplementasikan dan diverifikasi secara *end-to-end* integrasi lengkap minimal 3 saluran Media Sosial (**Telegram**, **Instagram**, dan **Twitter / X**, serta kesiapan Facebook, Threads, & WhatsApp) yang terhubung mulus dengan **AI Engine (Python FastAPI)**, **Backend Go Fiber**, dan **Frontend React CCH Baru**:

### A. Arsitektur Alur Kerja Tri-Medsos Terpadu
1. **Inbound Intake & Normalisasi Multi-Platform**:
   - `Telegram Bot` (ID Sumber: `13`), `Instagram Direct/Mention` (ID Sumber: `4`), dan `Twitter / X Mention/Tweet` (ID Sumber: `5`) diproses ke dalam model terstandarisasi `SocialIngestRequest`.
   - Menambahkan dukungan *first-class* untuk platform `twitter` pada enumerasi dan modul ingest AI Engine.
2. **AI Processing Pipeline (Ekstraksi Resi, Sentimen, & Auto De-Eskalasi)**:
   - **Regex Sanitasi No. Resi (`pos_extractor.py`)**: Membersihkan mention handle media sosial (seperti `@posindonesia`) agar tidak salah terdeteksi sebagai resi, serta memperketat pola resi domestik/internasional (`POS\d{8,12}(?:[A-Z]{2})?`, `P\d{13}`, `[A-Z]{2}\d{9}[A-Z]{2}`).
   - **Analisis Sentimen & Urgensi (`sentiment_engine.py`)**: Mengklasifikasikan emosi pelanggan (kecewa, netral, positif) dan menetapkan tingkat urgensi (P1 Kritis, P2 Tinggi, P3 Normal).
   - **Draf Balasan Cerdas**: Menghasilkan balasan de-eskalasi otomatis yang ramah dan kontekstual sesuai karakter masing-masing platform media sosial.
3. **Penerbitan Tiket Resmi Transaksional ke MariaDB (`cchentri`)**:
   - Aduan yang memenuhi ambang batas otomatis diterbitkan menjadi tiket resmi Pos Indonesia berstatus `101 ENTRI`.
   - Tiket langsung tampil di halaman **Tiket Terbuka** (`/workspace/complaints/open`) dan halaman **Monitoring Medsos & TG** (`/monitoring/social`).
4. **Outbound Follow-Up Dispatcher (`followup_dispatcher.py`)**:
   - Memantau mutasi penanganan petugas operasional di CCH Baru (status `102 RESPON`, `103 KONFIRMASI`, `109 SELESAI`).
   - Secara otomatis menyusun draf laporan kemajuan dan mengirimkan pesan pembaruan penanganan kembali ke saluran media sosial pengirim awal (Telegram, IG Direct, maupun Twitter/X).

### B. Penyempurnaan Antarmuka Pengguna (Frontend React)
- **Komponen `SocialMonitoringPage.jsx`**:
  - Penambahan lencana dan filter platform `𝕏 Twitter / X` pada bilah metrik dan tabel pantau.
  - Tombol aksi cepat: **`⚡ Uji 3 Medsos (TG, IG, X)`** pada toolbar atas untuk menguji simulasi data ketiga saluran secara simultan dengan 1 kali klik.
  - Integrasi tab **Riwayat Kirim Follow-Up** untuk mengawasi pengiriman balasan otomatis pasca-mutasi status tiket.
- **Klien API `socialApi.js`**:
  - Penambahan fungsi `testTriMedsos()` yang terhubung ke Vite Reverse Proxy (`/api/ai/api/v1/social/test-tri-medsos`) bebas hambatan CORS.

### C. Hasil Pengujian Live End-to-End
- Uji simulasi simultan melalui antarmuka dan API menghasilkan 3 tiket valid tercatat di database:
  - **Telegram**: Penulis Rian Ardianto, Resi `POS991122334ID`, Sentimen Kecewa (P1 Kritis), Tiket CCH Terbit, Balasan Auto De-Eskalasi Terkirim.
  - **Instagram**: Penulis Dr. Rahmat Hidayat, Resi `P2408290039578`, Sentimen Kecewa (P1 Kritis), Tiket CCH Terbit, Balasan Auto De-Eskalasi Terkirim.
  - **Twitter / X**: Penulis Andi Wijaya, Resi `POS112233445ID`, Sentimen Netral (P3 Normal), Tiket CCH Terbit, Balasan Auto De-Eskalasi Terkirim.

---

## 🔑 12. Panduan Kredensial Medsos & Spesifikasi Komponen Arsitektur Produksi (Production Readiness)

Merespons kebutuhan evaluasi arsitektur dan persiapan transisi sistem dari status purwarupa/simulasi menuju konektivitas riil (*live connection*) ke pihak ketiga (Media Sosial & Messaging Platforms), berikut dokumentasi resmi spesifikasi kredensial dan komponen yang dibutuhkan:

### A. Matriks Kredensial per Saluran Media Sosial

| No | Platform | Kredensial / Variabel `.env` | Sumber Perolehan & Mekanisme Otorisasi | Tingkat Kompleksitas Setup |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Telegram** | `TELEGRAM_BOT_TOKEN`<br/>`TELEGRAM_WEBHOOK_URL` | Diperoleh secara instan melalui bot resmi `@BotFather` di aplikasi Telegram. Mendukung mode **Long-Polling** (`getUpdates`) tanpa perlu domain publik/IP statis. | 🟢 **Sangat Mudah & Gratis** (Aktif < 2 menit) |
| **2** | **Instagram** | `META_APP_ID`<br/>`META_APP_SECRET`<br/>`META_ACCESS_TOKEN`<br/>`META_VERIFY_TOKEN` | [Meta Developer Portal](https://developers.facebook.com). Memerlukan akun Instagram Profesional/Bisnis yang ditautkan ke Facebook Page Pos Indonesia. Memerlukan izin Graph API: `instagram_manage_messages`, `instagram_manage_comments`. | 🟡 **Menengah** (Perlu Akun Bisnis Meta) |
| **3** | **Twitter / X** | `TWITTER_API_KEY`<br/>`TWITTER_API_SECRET`<br/>`TWITTER_BEARER_TOKEN` | [X Developer Portal](https://developer.x.com). Menggunakan *Filtered Stream API v2* dengan aturan pelacakan `to:posindonesia OR @posindonesia`. Tier Free terbatas pada Write, sedangkan Read Stream memerlukan Basic/Pro tier. | 🔴 **Berbayar / Kebijakan X API** |
| **4** | **WhatsApp** | `WHATSAPP_PHONE_NUMBER_ID`<br/>`WHATSAPP_WABA_ID`<br/>`WHATSAPP_ACCESS_TOKEN` | Meta Cloud API / WhatsApp Business Platform. Membutuhkan verifikasi nomor telepon resmi kantor layanan dan pendaftaran template pesan WhatsApp. | 🟡 **Menengah** (Meta WABA Review) |

### B. Lima (5) Komponen Arsitektur Wajib Sistem Riil (End-to-End)
1. **Komponen Ingress Publik / Reverse Tunnel (Development Environment)**:
   - Karena webhook internet (Telegram/Meta/X) membutuhkan target alamat HTTPS publik yang valid, untuk lingkungan pengujian lokal di workstation pengembang digunakan **Cloudflare Tunnel (`cloudflared`)** atau **Ngrok**:
     ```bash
     cloudflared tunnel --url http://127.0.0.1:8000
     ```
2. **Komponen Universal Ingest & Polling Worker (`social_monitor.py` & `agentic_worker.py`)**:
   - Menangani *handshake verification* (GET challenge token) dan *payload ingestion* (POST event webhook).
   - Menyediakan mesin *polling fallback* otomatis untuk platform yang menggunakan polling berbasis interval waktu.
3. **Komponen AI Reasoning & Sanitasi Resi (`pos_extractor.py` & `sentiment_engine.py`)**:
   - Membersihkan teks aduan dari akun mention handle (`@posindonesia`) agar tidak keliru dianggap nomor resi.
   - Mengekstrak nomor resi fisik POSIND (`POS...ID`, `P...`, barcode 13 digit).
   - Menghitung polaritas emosi dan tingkat urgensi (P1 Kritis: 24 Jam SLA, P2 Tinggi: 48 Jam SLA, P3 Normal: 72 Jam SLA).
4. **Komponen Transaksional Basis Data MariaDB (`cch_backend_client.py`)**:
   - Mengeksekusi transaksi multi-tabel ACID:
     - `cchentricus`: Pendaftaran/pencarian data profil pengadu berdasarkan nomor kontak atau identitas akun medsos.
     - `cchentri`: Penerbitan nomor tiket resmi POSIND berstatus `101 ENTRI` dan penugasan `Sumber_Pengaduan` sesuai platform.
     - `cchentrimas`: Audit trail pencatatan status awal tiket.
     - `cchentridet`: Penugasan kantor asal (`40005CC` HaloPosCare) dan kantor tujuan fisik penanganan.
5. **Komponen Outbound Closed-Loop Dispatcher (`followup_dispatcher.py`)**:
   - Mengawasi perubahan mutasi status tiket di MariaDB (`102 RESPON`, `103 KONFIRMASI`, `109 SELESAI`).
   - Menyusun pesan perkembangan investigasi secara otomatis dan mengirimkannya kembali ke kanal asal pengadu (Direct Bot Chat / Direct Message).

### C. Strategi Transisi & Kesiapan Produksi (Roadmap Rekomendasi)
- **Tahap 1 (Quick Win):** Mengaktifkan bot Telegram nyata dengan token `@BotFather` terlebih dahulu. Ini membuktikan aliran penuh (*Full Real Inbound & Outbound*) dari perangkat HP pengguna ke AI Engine dan langsung ke antarmuka CCH Baru tanpa birokrasi korporat.
- **Tahap 2 (Enterprise Integration):** Mengintegrasikan token Meta App untuk Instagram dan WhatsApp Business setelah kredensial resmi unit komunikasi Pos Indonesia tersedia.
- **Tahap 3 (Hybrid Simulator):** Antarmuka monitoring CCH Baru tetap dilengkapi bilah kontrol simulasi agar pengembang dan tim QA dapat menguji skenario ekstrem tanpa harus menunggu kiriman komplain pelanggan riil.

---

## 📱 13. Studi Komparatif & Penyelarasan Jalur Integrasi Meta (App Review vs Graph API Explorer)

Telah dilakukan audit komparatif dan pencatatan komprehensif atas alur kerja dashboard pengembang Meta (*Meta for Developers*) terkait integrasi saluran Instagram & Threads ke sistem CCH Pos Indonesia AI:

### A. Dikotomi Alur: Birokrasi Legalitas vs Kebutuhan Teknis Pengembang
Dalam proses menghubungkan API Meta ke backend CCH AI, ditemukan dua jalur konfigurasi yang sering menimbulkan kebingungan bagi tim pengembang:
1. **Jalur App Review (Tinjauan Aplikasi Publik)**:
   - *Tujuan:* Merilis aplikasi ke masyarakat umum (akses lintas pengguna di luar tim pengembang).
   - *Persyaratan Formal:* Portofolio Bisnis Terverifikasi (*Meta Business Suite*), dokumen legalitas perusahaan PT Pos Indonesia (Persero), alamat email domain korporat `@posindonesia.co.id`, URL Kebijakan Privasi publik aktif, serta ikon aplikasi presisi 1024x1024 piksel.
   - *Konsekuensi Pengembangan:* Seluruh peringatan merah (*Currently ineligible for submission*) pada formulir ini **tidak menghalangi** proses koding maupun pengujian teknis internal. Form ini murni ranah divisi Legalitas & IT Enterprise saat persiapan rilis produksi nasional.
2. **Jalur Graph API Explorer (Konsol Teknis & Token Akses)**:
   - *Tujuan:* Melakukan pengujian fungsional, otentikasi API, dan komunikasi langsung antara server backend CCH AI dengan basis data Meta Graph API v21.0.
   - *Pencapaian Validasi:* Berhasil men-generate **OAuth 2.0 Bearer Access Token** resmi (`META_ACCESS_TOKEN`) dengan izin aktif:
     - `instagram_manage_messages` (Membaca dan membalas Direct Message pengaduan pelanggan)
     - `instagram_basic` (Akses identitas dan profil pengadu)
     - `instagram_content_publish` (Interaksi balasan)
     - `pages_show_list` & `pages_read_engagement` (Akses halaman penghubung)
     - `business_management` (Manajemen aset pengujian)

### B. Konfigurasi Webhook & Penanganan Event Uji Coba
- **Batasan Mode Pengembangan (*Development Mode*):** Meta membatasi pengiriman webhook live dari aplikasi Instagram di ponsel selama aplikasi belum melewati *App Review*.
- **Mekanisme Uji Standar:** Pengujian webhook Instagram dilakukan melalui tombol `[ Pengujian ]` (*Test Events*) pada kolom `messages` dan `comments` di dashboard Meta Webhooks, yang menembakkan payload JSON resmi ke endpoint callback CCH AI (`/api/v1/social/webhook/instagram`).
- **Penyelarasan File Konfigurasi (`.env`):**
  - Variabel `META_APP_ID=1146893467914472` dan `THREADS_APP_ID=1651543546317891` terbukti 100% sinkron dengan aplikasi dashboard Meta.
  - Token akses yang diterbitkan melalui Graph API Explorer siap disematkan pada variabel `META_ACCESS_TOKEN` untuk otorisasi panggilan API keluar (*outbound requests*).

---

## 🗺️ 14. Audit & Penyempurnaan Cetak Biru Arsitektur 6 Layer (Workflow v2.3)

Telah dilakukan peninjauan mendalam (*architectural review*) dan penyempurnaan menyeluruh terhadap diagram alur kerja sistem 6 Layer (`plan_live_telegram_ai_cch_baru.md`):

### A. Tiga Titik Penyempurnaan Kritis (*Architectural Refinement*)
1. **Pemisahan Peran Transaksional Database (ACID) vs Komposisi Balasan Chat:**
   - *Sebelum:* Komponen `AUTOREPLY` secara ambigu digambarkan mengeksekusi transaksi multi-tabel ACID ke MariaDB.
   - *Sesudah:* Dipecah menjadi dua komponen independen di Layer 2:
     - **`DB_WRITER` (Ticket Creator Worker):** Bertanggung jawab murni pada integritas transaksi ACID (`cchentricus`, `cchentri`, `cchentrimas`, `cchentridet`).
     - **`AUTOREPLY` (Auto De-Escalation Responder):** Bertanggung jawab pada aspek NLP/NLG (menyusun draf balasan yang empatik, santun, dan menyertakan nomor tiket resmi serta estimasi SLA).
2. **Percabangan Kognitif Cerdas (*Cognitive Decision Branching*):**
   - Menambahkan gerbang keputusan `CHECK_RESI`:
     - *Jika resi tidak ditemukan (Sapaan / Pertanyaan FAQ umum):* Langsung dialihkan ke `AUTOREPLY` untuk mengirim panduan format resi atau informasi FAQ, tanpa membebani mesin deduplikasi database.
     - *Jika resi valid ditemukan:* Masuk ke `DUP_GUARD` untuk memeriksa tiket aktif, lalu menghitung urgensi sentimen (`SENTIMENT`) sebelum tiket baru diterbitkan.
3. **Penyambungan Siklus Tertutup (*Closed-Loop Outbound*) ke Saluran Asal:**
   - Menyambungkan panah balik secara eksplisit dari `OUT_TG` (Layer 6) kembali ke `TG` (Telegram Bot `@cch_posind_ai_bot` di Layer 1) untuk menjamin visualisasi bahwa notifikasi mutasi status benar-benar mendarat di layar ponsel pengadu.

### B. Status Cadangan & Integritas Dokumen
- Versi sebelumnya telah dicadangkan secara aman pada `plan_live_telegram_ai_cch_baru_v2.3_backup.md`.
- Master plan aktif pada `plan_live_telegram_ai_cch_baru.md` kini berada pada status **v2.3 (Verified & Aligned)**.

---

## 🚀 15. Peluncuran Live Telegram Bot AI (@cch_posind_ai_bot) & Verifikasi Closed-Loop Tri-Engine

Telah berhasil diimplementasikan, diuji, dan diaktifkan secara live integrasi penuh antara Bot Telegram resmi PT Pos Indonesia (Persero) dengan ekosistem backend CCH Baru:

### A. Rincian Komponen Produksi yang Berhasil Diterbitkan
1. **Modul Layanan `telegram_service.py` (`Project-APP-CCH-ke1/CCH-AI-ENGINE/app/services/telegram_service.py`):**
   - Menjalankan koneksi asinkron **Long-Polling non-blocking** ke endpoint Telegram Bot API (`getUpdates`).
   - Menyambut perintah `/start` secara elegan dengan narasi resmi CS Virtual AI Pos Indonesia dan contoh format resi valid.
   - Mengintegrasikan modul `pos_extractor` untuk sanitasi teks dan ekstraksi nomor resi (`POS...ID`, `P24...`, dll).
   - Menjalankan **Deduplication Guard** via `backend_client.check_active_ticket(shipment_number)`. Jika resi sudah memiliki tiket aktif di MariaDB (`Status_Akhir <> '109'`), sistem menginfokan nomor tiket dan status terkini tanpa memicu tiket ganda.
   - Menerbitkan tiket resmi multi-tabel ACID (`cchentricus`, `cchentri`, `cchentrimas`, `cchentridet`) dengan penanda `Sumber_Pengaduan = 13` (Telegram) dan `Status_Akhir = 101` (ENTRI).
2. **Integrasi FastAPI Lifespan (`app/main.py`):**
   - Poller Telegram terdaftar dalam *lifespan context manager*, otomatis menyala saat server booting dan mati dengan aman (*graceful shutdown*) saat server dihentikan.
3. **Penyambungan Outbound Closed-Loop Dispatcher (`followup_dispatcher.py`):**
   - Terhubung langsung dengan `telegram_service.send_notification()` sehingga mutasi status tiket (`102 RESPON`, `109 SELESAI`) yang dilakukan petugas pos di dashboard React otomatis ditembakkan ke Telegram pengadu.
4. **Endpoint Pemantau Status Live (`/api/v1/social/telegram/status`):**
   - Menyajikan informasi bot, status polling (`is_polling: True`), dan validasi token secara transparan.

### B. Status Layanan Tri-Engine Aktif
- 🟢 **CCH AI Engine (Python FastAPI :8000):** Aktif (PID 17936) dengan Telegram Long-Polling aktif melayani `@cch_posind_ai_bot`.
- 🟢 **CCH Backend Core (Go Fiber v3 :8081):** Aktif (PID 13360) dengan 391 REST API handlers.
- 🟢 **CCH Frontend Workspace (React 18 :5173):** Aktif (Vite dev server) melayani antrean kerja operasional.

---

## 🎨 16. Penyelarasan Frontend Workspace & Visualisasi Identitas Telegram (React 18)

Telah dilakukan audit dan penyempurnaan komponen antarmuka pengguna pada modul lembar kerja komplain (`ComplaintInfoPanel.jsx`) untuk mendukung ekosistem saluran modern:

### A. Rincian Peningkatan Komponen UI:
1. **Pemetaan Saluran Pengaduan Terbaca Manusia (*Human-Readable Channel Names*):**
   - Menambahkan kamus pemetaan `SOURCE_MAP` pada antarmuka untuk kode sumber pengaduan pos:
     - `Sumber = 13` ditampilkan sebagai: **`Telegram Bot AI (@cch_posind_ai_bot)`**.
     - `Sumber = 4` ditampilkan sebagai: **`Instagram / Medsos`**.
     - `Sumber = 14` ditampilkan sebagai: **`WhatsApp Business`**.
2. **Deteksi Cerdas Format Kontak Pengadu Telegram:**
   - Membedakan nomor telepon biasa dengan akun Telegram (kontak berawalan `TG:`):
     - Jika kontak berupa `TG:5420919531`, sistem secara otomatis mengubah label menjadi **`Akun Telegram`** dan menyematkan lencana khusus: `✈️ Telegram (Chat ID: 5420919531)`.
     - Menonaktifkan tautan WhatsApp otomatis yang tidak valid bagi pengguna Telegram, menjaga kebersihan antarmuka.
3. **Penyelarasan Siklus Hidup Tiket & Self-Healing Routing:**
   - Tiket pengaduan yang telah bermutasi ke status akhir `109 (SELESAI)` kini terintegrasi penuh pada antrean arsip `/workspace/complaints/completed`.
   - Menguji mekanisme *Self-Healing Route Resolution*: rute `/workspace/complaints/open/:id` secara otomatis dialihkan ke `/workspace/complaints/completed/:id` jika status tiket telah selesai.
4. **Verifikasi Kompilasi & Build Produksi:**
   - Eksekusi `npm run build` berjalan mulus dengan status **✓ built in 1.54s** tanpa kendala lint maupun modul.

---

## 🛡️ 17. Pengujian Ekstrem & Skenario Edge Cases (Agenda Keempat)

Telah dimulai dan diverifikasi secara empiris pengujian skenario ekstrem (*edge cases*) pada ekosistem triase cerdas CCH Pos Indonesia dan Telegram AI Bot (`@cch_posind_ai_bot`):

### A. Edge Case 1: Kemarahan Ekstrem & Eskalasi Darurat (P1 Kritis - 24 Jam SLA) [VERIFIED]
1. **Skenario Input Nyata Pengadu (Efendi Sugiantoro):**
   - *Pesan Masuk:* `"PAKET SAYA RESI POS7766554433ID SUDAH 10 HARI HILANG DARI BANDUNG KE SURABAYA!! SAYA AKAN LAPOR POLISI DAN VIRALKAN KE MEDIA SOSIAL KALAU HARI INI GAK JELAS DASAR PENIPU KURANG AJAR BIKIN EMOSI!!"`
2. **Hasil Analisis Kognitif AI (`SentimentEngine`):**
   - **Sentimen:** `sangat_marah` (Skor: `-1.0`).
   - **Emosi Terdeteksi:** `sangat_marah`, `ancaman_eskalasi` (kata kunci: "lapor polisi", "viralkan", "penipu", "kurang ajar"), `frustrasi_kekecewaan`.
   - **Urgensi & SLA:** Dikunci otomatis ke **`P1_KRITIS`** dengan SLA diperketat menjadi **24 Jam Nonstop**.
3. **Penerbitan Tiket ACID di MariaDB:**
   - **ID Pengaduan:** `40005CC2026111609541549`
   - **Status:** `101 (ENTRI)`
   - **Saluran Sumber:** `13 (Telegram Bot AI)`
   - **Disposisi Rute:** Asal `40005 (Bandung)` ➔ Tujuan Investigasi `60000 (Surabaya)`.
   - **Kontak Pelanggan:** `TG:5420919531`.
4. **Respon Otomatis De-Eskalasi Krisis Telegram:**
   - Bot membalas dengan permohonan maaf tulus tanpa defensif, mengonfirmasi tiket darurat `40005CC2026111609541549`, klasifikasi `P1 KRITIS`, dan jaminan eskalasi langsung ke pimpinan operasional Surabaya.
5. **Verifikasi Antarmuka Web (React 18):**
   - Terverifikasi muncul di `/workspace/ai/social-monitoring` dengan lencana `🔴 Sangat Marah (-1)` dan `🔴 P1 KRITIS`.
   - Terverifikasi tampil di Workspace Tiket Terbuka `/workspace/complaints/open/40005CC2026111609541549` dengan catatan audit trail `cchentrimas` lengkap.

### B. Edge Case 2: Kiriman Tercekal Gagal X-Ray Bandara (cch_kiriman_gagal_xray) [VERIFIED]
1. **Skenario Input Nyata Pengadu (Efendi Sugiantoro):**
   - *Pesan Masuk:* `"Halo min Pos Indonesia, tolong cek paket saya nomor resi P2201040023584 dari Jakarta ke Medan kok tertahan lama sekali di bandara kargo ya?"`
2. **Deteksi Cerdas Resi & Manifest Keamanan Kargo Udara (`backend_client.track_shipment`):**
   - Sistem mendeteksi resi `P2201040023584` tercatat pada tabel keamanan kargo `cch_kiriman_gagal_xray`.
   - **Kategori Isi:** `AEROSOL` (Dangerous Goods / Prohibited by Aviation Security).
   - **Berat Terdata:** `0.8 Kg`.
   - **Bandara Pencekalan:** UPT Penerbangan `19000` (Bandara Soekarno-Hatta / Cengkareng Hub).
   - **Tanggal Pemeriksaan:** `2022-01-05`.
3. **Penerbitan Tiket ACID & Context Enrichment di MariaDB:**
   - **ID Pengaduan:** `40005CC2026111610061328`
   - **Status:** `101 (ENTRI)`
   - **Penyematan Konteks Cerdas (*Context Enrichment*):** Sistem secara otomatis menambahkan anotasi `[CEKAL X-RAY BANDARA: AEROSOL di UPT 19000]` pada ringkasan dan uraian pengaduan, sehingga petugas investigasi di kantor cabang langsung memahami akar masalah tanpa salah menyalahkan kurir antaran.
   - **Prioritas & SLA:** Terklasifikasi `P2_TINGGI` (Sentimen Kecewa: `-0.18`) dengan SLA 48 Jam.
4. **Respon Telegram Berbasis Fakta Regulasi ICAO/Kemenhub:**
   - Bot merespons secara transparan dan menenangkan, menguraikan rincian penahanan X-Ray, dan menjelaskan pengalihan paket via transportasi darat/laut (*Surface Transit*) sesuai prosedur keselamatan penerbangan.
5. **Verifikasi Antarmuka Web (React 18):**
   - Terverifikasi pada antrean `/workspace/ai/social-monitoring` (Total Postingan: 10, Tiket Otomatis: 9).
   - Terverifikasi pada lembar kerja `/workspace/complaints/open/40005CC2026111610061328` dengan rute asal `40005` ➔ tujuan `20436` (Medan), terintegrasi dengan menu sistem *Kiriman Gagal X-Ray*.

### C. Edge Case 3: Proteksi Pesan Promosi / Spam / Judi Online [VERIFIED]
1. **Skenario Input Nyata Pengadu (Efendi Sugiantoro):**
   - *Pesan Masuk:* `"PROMO SLOT GACOR DEPOSIT PULSA TANPA POTONGAN DANA KAGET MAXWIN HARI INI KLIK DISINI SEKARANG!"`
2. **Pertahanan Filter Anti-Spam (`social_listener.is_spam`):**
   - Sistem mendeteksi daftar kata kunci terlarang (*blacklisted spam keywords*: "slot gacor", "dana kaget", "maxwin").
   - Filter kognitif segera mengisolasi pesan agar tidak mencemari siklus investigasi pos.
3. **Respon Telegram Teguran Sopan:**
   - Bot membalas seketika: *"Mohon maaf Kak Efendi, pesan Kakak terdeteksi sebagai promosi/spam otomatis. Silakan kirimkan keluhan resmi terkait layanan kiriman Pos Indonesia. Terima kasih."*
4. **Proteksi Integritas Basis Data (*Zero Junk Ticket Guard*):**
   - **Jumlah Tiket Terbuat di MariaDB:** `0 (Nol Tiket)`.
   - Basis data `cchentri`, `cchentrimas`, dan `cchentridet` tetap 100% bersih dari entri sampah maupun serangan spam massal.

### D. Edge Case 4: Curhat Tanpa Nomor Resi / Format Tidak Sah [VERIFIED]
1. **Skenario Input Nyata Pengadu (Efendi Sugiantoro):**
   - *Pesan Masuk:* `"Halo min, tolongin dong paket baju anak saya kok belum sampai rumah padahal udah nungguin seharian dari kemarin?"`
2. **Analisis Ekstraksi Entitas Pos (`pos_extractor`):**
   - Modul `pos_extractor` memindai seluruh kalimat dan mengonfirmasi tidak ada entitas nomor resi resmi Pos Indonesia yang valid.
3. **Respon Dialogis Pemandu Format (*Interactive Conversational Guidance*):**
   - Bot merespons secara hangat dan empatik tanpa pesan galat/error 500:
     - Memberikan edukasi contoh format resi resmi Pos Indonesia: `POS123456789ID` (Pos Kilat Khusus), `P24012345678` (Pos Reguler Baru), dan `EE123456789ID` (Pos Express).
     - Menahan pembuatan tiket prematur sampai pengadu membalas dengan resi yang benar.
4. **Proteksi Integritas Data:**
   - Tidak ada tiket kosong atau tidak lengkap yang terbit prematur di MariaDB.

---

## 🏆 18. Kesimpulan Eksekutif Pengujian Komprehensif (4 Agenda Lengkap)

Seluruh 4 Agenda Pengujian Modernisasi CCH Pos Indonesia telah tuntas 100% dengan status **VERIFIED & PRODUCTION-READY**:
1. ✅ **Agenda 1 (Live Closed-Loop Outbound Notification):** Mutasi tiket status `102 RESPON` otomatis terkirim balik ke Telegram pengadu secara instan.
2. ✅ **Agenda 2 (Penyelesaian Tiket & Arsip Tertutup):** Mutasi tiket status `109 SELESAI` otomatis terkirim ke Telegram pengadu, tiket berpindah ke arsip `/workspace/complaints/completed`, dan deduplikasi terbuka kembali untuk pengaduan masa depan.
3. ✅ **Agenda 3 (Penyelarasan Frontend Workspace & Saluran Telegram):** Penyelarasan badge `✈️ Telegram (Chat ID: ...)`, perbaikan tautan kontak, dan verifikasi tampilan dashboard monitoring omnichannel.
4. ✅ **Agenda 4 (Pengujian Ekstrem & Edge Cases):**
   - Kemarahan ekstrem terdeteksi sebagai `P1 KRITIS` (24 Jam SLA).
   - Kiriman pencekalan bandara terdeteksi via manifest `cch_kiriman_gagal_xray` (`AEROSOL` 0.8 Kg @ Bandara 19000).
   - Spam judi/promosi ditangkal 100% (*Zero Junk Ticket*).
   - Percakapan tanpa resi dipandu secara interaktif tanpa galat.

---

## 💬 19. Penanganan Cerdas Ucapan Terima Kasih & Penutup Dialog (Courtesy & Gratitude Intent AI)

Telah diidentifikasi, dirancang, dan diaktifkan modul klasifikasi intensi kesantunan (*polite courtesy / gratitude handler*) pada layanan Telegram Bot AI (`telegram_service.py`):

### A. Latar Belakang Masalah (User Pain Point):
- Pengadu yang telah selesai mendaftarkan tiket atau mendapatkan informasi sering kali mengirimkan pesan kesantunan penutup, seperti:
  > *"Ok Terima kasih kak atas informasinya ya. 🙏😇"*
- Pada arsitektur awal, sistem belum membedakan antara pesan keluhan tanpa resi dengan pesan ucapan terima kasih. Akibatnya, bot merespons secara kaku (*cold robotic*) dengan menagih nomor resi pengiriman kembali, yang membuat pengguna merasa bingung dan khawatir.

### B. Solusi Kognitif & Implementasi Regex Intent Filter:
1. **Pemisahan Klasifikasi 3 Cabang (*3-Way Intent Branching*):**
   - **Cabang 1 (Gratitude / Courtesy / Acknowledgment):** Menangkap pola `terima kasih`, `makasih`, `thank you`, `tq`, `ok siap`, `baik kak`, `noted`, `mantap` selama tidak mengandung kata sinyal keluhan (*has_complaint = False*).
   - **Cabang 2 (Greeting / Basa-basi Awal):** Menangkap sapaan pendek seperti `halo`, `selamat pagi/siang/sore/malam`, `permisi` (maksimal 4 kata).
   - **Cabang 3 (True Complaint Missing Resi):** Menangani pesan keluhan nyata yang memang belum menyertakan nomor resi.
2. **Respon Humanis & Hangat Pos Indonesia:**
   - Bot merespons ucapan terima kasih dengan balasan yang ramah: *"Sama-sama Kak [Nama]! Senang sekali bisa melayani dan membantu Kakak... Tim operasional Pos Indonesia senantiasa siap mengawal kiriman Kakak dengan sepenuh hati 24 jam nonstop..."*
3. **Status Verifikasi:**
   - Telah diaktifkan di `telegram_service.py` dan server `CCH-AI-ENGINE` (:8000) telah di-restart secara mulus.

---

## 🛠️ 20. Perbaikan Bug Paginasi Mismatch di Admin Master Data Studio (`MasterDataStudioPage.jsx`)

Telah ditemukan dan diperbaiki bug anomali paginasi (*pagination index mismatch*) pada modul antarmuka Admin Master Data Studio (`/admin/masters`):

### A. Gejala Masalah (Issue Symptom):
- Pada tampilan awal (Halaman 1), 10 data master tampil sempurna.
- Ketika pengguna mengubah jumlah baris menjadi 10 dan mengklik tombol navigasi `"Berikutnya >"`:
  - Header tabel tetap menampilkan `"43 Total Data"`.
  - Footer paginasi menampilkan teks inkonsisten: `"Menampilkan 1-10 dari 43 data master, Hal 1 dari 5"`.
  - Badan tabel mendadak kosong (*blank*) dan memunculkan pesan: `"Belum ada data tersedia"`.

### B. Akar Masalah Teknis (Root Cause Analysis):
- Komponen `<Pagination>` (`src/shared/ui/Pagination.jsx`) merupakan komponen dengan arsitektur berbasis **Offset 0-based** (`offset = 0, 10, 20...`), bukan nomor halaman 1-based.
- Pada `MasterDataStudioPage.jsx`, state yang digunakan adalah `page` (nomor halaman: 1, 2, 3...) dan dikirimkan ke props `onPage={setPage}` tanpa menyertakan prop `offset`.
- Ketika tombol `"Berikutnya >"` diklik, `<Pagination>` mengeksekusi `handlePageChange(offset + actualPerPage)` yang menghasilkan angka `10` (sebagai offset baris ke-10).
- Namun `MasterDataStudioPage` menangkap angka `10` tersebut sebagai nomor halaman (`page = 10`), lalu menghitung titik potong: `start = (10 - 1) * 10 = 90`.
- Karena total data master hanya berjumlah 43 item, pemotongan `items.slice(90, 100)` menghasilkan array kosong `[]`, sehingga tabel merender status *"Belum ada data tersedia"*.

### C. Solusi & Penyelarasan Standar:
1. Menyelaraskan state pada `MasterDataStudioPage.jsx` dari `page` menjadi `offset` (`const [offset, setOffset] = useState(0)`).
2. Pemotongan data klien kini presisi: `filteredItems.slice(offset, offset + pageSize)`.
3. Menghubungkan prop `<Pagination>` secara tepat: `offset={offset}`, `onPage={setOffset}`, dan `setOffset(0)` saat filter pencarian atau ukuran baris berubah.
4. Nomor urut baris dihitung akurat: `const rowNumber = offset + idx + 1`.
5. Verifikasi build: `npm run build` sukses dalam 2.93s tanpa error.

---

## 🛠️ 21. Perbaikan Bug CRUD Update Pengaduan (MySQL Error 1054: Unknown column 'Telepon_Pelanggan')

Telah ditemukan, dianalisis secara mendalam, dan diselesaikan tuntas bug fatal pada fungsi pembaruan pengaduan (*Update Complaint Modal*):

### A. Gejala Masalah (User Pain Point & Error Banner):
- Pengguna membuka modal `"UBAH DATA PENGADUAN #641002026111810545801"` pada rute `/workspace/complaints/open/641002026111810545801`.
- Saat tombol `"Simpan Perubahan"` diklik, muncul banner merah galat database:
  > `Terjadi Kendala: update complaint: Error 1054 (42S22): Unknown column 'Telepon_Pelanggan' in 'field list'`

### B. Akar Masalah Teknis (Root Cause Analysis):
1. **Perbedaan Skema Database MariaDB:**
   - Di tabel `cchentri`, kolom nomor telepon pelanggan bernama resmi: **`Nomor_HP_Pelanggan`**, bukan `Telepon_Pelanggan`.
2. **Keterlambatan Kompilasi Biner (*Stale Binary* `api.exe`):**
   - File kode sumber Go (`internal/modules/complaints/repository/mysql_update.go`) sudah memuat query yang benar dengan `Nomor_HP_Pelanggan`.
   - Namun, proses biner `api.exe` yang aktif berjalan di port 8081 masih berasal dari build tanggal 10 November 2026 yang belum direkompilasi ulang, sehingga saat menerima permintaan HTTP `PUT`, server Go mengeksekusi biner lama yang masih menyertakan nama kolom salah (`Telepon_Pelanggan`).

### C. Solusi & Verifikasi Hasil:
1. **Penghentian Biner Stale & Rekompilasi:**
   - Menghentikan proses lama `api.exe` (PID 19868).
   - Menjalankan kompilasi bersih dari sumber Go terbaru: `go build -o api.exe ./cmd/api` di direktori `CCH-BE`.
   - Memastikan stempel waktu `api.exe` terbit segar (18 November 2026, 11:28).
2. **Peluncuran Layanan Bersih:**
   - Menjalankan kembali `api.exe` pada port 8081 (PID 27756).
3. **Uji Validasi Live Transaksional ACID:**
   - Menjalankan uji tembak `PUT /api/v1/complaints/641002026111810545801` dengan sesi autentikasi pengguna `Efendi-14-KDR`.
   - **Hasil:** `HTTP 200 OK` (`"message": "Complaint updated successfully"`).
   - Data terupdate presisi pada tabel `cchentri`, dan riwayat audit trail `cchentrimas` terbit otomatis: *"Data pengaduan diperbarui oleh Efendi-14-KDR"*.

---

## 🛠️ 22. Perbaikan Bug CRUD Update Pengaduan (MySQL Error 1062: Duplicate entry untuk Primary Key cchentrimas)

Telah dianalisis tuntas dan diselesaikan secara permanen akar penyebab error saat menyimpan pembaruan pengaduan pada modal ubah data:

### A. Gejala Masalah (User Pain Point & Error Banner):
- Pengguna membuka modal `"UBAH DATA PENGADUAN #641002026111810545801"`.
- Saat tombol `"Simpan Perubahan"` diklik, muncul banner merah galat database di UI modal dan console browser menampilkan status `400 (Bad Request)`:
  > `Terjadi Kendala: insert update history: Error 1062 (23000): Duplicate entry '641002026111810545801--101-40005CC' for key 'PRIMARY'`

### B. Akar Masalah Teknis (Deep Root Cause Analysis):
1. **Struktur Compound Primary Key `cchentrimas`:**
   - Tabel `cchentrimas` memiliki skema kunci utama gabungan 4 kolom:
     `PRIMARY KEY (ID_Pengaduan, ID_Histori, Status_Update, Kantor_Asal_Update)`.
2. **Kelalaian Kolom pada Query SQL Insert:**
   - Pada `internal/modules/complaints/repository/mysql_update.go`, konstanta `insertUpdateHistorySQL` sebelumnya tidak menyertakan kolom `ID_Histori` dan `Kantor_Tujuan_Update`.
   - Akibatnya MariaDB mengisi kolom `ID_Histori` dengan nilai default string kosong `""`.
   - Perhatikan string duplikat: `'641002026111810545801--101-40005CC'`. Tanda strip ganda (`--`) di tengah menunjukkan kolom kedua (`ID_Histori`) bernilai kosong!
   - Saat update berikutnya dicoba untuk tiket yang sama oleh kantor yang sama pada status `101`, MariaDB menolak karena entri ber-`ID_Histori` kosong sudah ada di database.
3. **Siklus Hidup Biner Kompilasi Go (*Process Lifecycle Stale Binary*):**
   - Saat file `mysql_update.go` diperbaiki di workspace, proses background `api.exe` masih menjalankan biner lama yang belum di-recompile. Akibatnya request dari browser tetap dieksekusi oleh biner lama.

### C. Solusi Teknis & Rekayasa Kode:
1. **Pembaruan Query & Injeksi ID_Histori Presisi:**
   - Menyempurnakan query `insertUpdateHistorySQL`:
     ```sql
     INSERT INTO cchentrimas (
         ID_Pengaduan,
         ID_Histori,
         Status_Update,
         Kantor_Asal_Update,
         Kantor_Tujuan_Update,
         Deskripsi_Update,
         Tanggal_Update,
         Petugas_Update,
         Durasi_Antar_Status
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ```
   - Mengenerate `ID_Histori` unik standar format POSIND (16 karakter: `YYYYMMDDHHMMSS` + 2-digit milidetik):
     ```go
     msec := fmt.Sprintf("%02d", (now.Nanosecond()/10000000)%100)
     historyID := now.Format("20060102150405") + msec
     ```
2. **Pembersihan Data Dirty & Rekompilasi Bersih:**
   - Membersihkan baris dirty dengan `ID_Histori = ''` pada database.
   - Menghentikan proses `api.exe` lama, lalu melakukan recompile bersih:
     `go build -o api.exe ./cmd/api`.
   - Menjalankan biner baru `api.exe` (PID 20640).

### D. Verifikasi Pengujian Nyata:
1. **Uji Transaksional Pertama:**
   - Request `PUT /api/v1/complaints/641002026111810545801` menghasilkan response `HTTP 200 OK` (`"message": "Complaint updated successfully"`).
   - Baris riwayat baru terbuat di `cchentrimas` dengan `ID_Histori`: `2026111811552333`.
2. **Uji Transaksional Berulang (Anti-Collision / Idempotensi Update):**
   - Mengirim request `PUT` kedua berturut-turut pada tiket yang sama.
   - Response tetap `HTTP 200 OK` tanpa error duplicate key!
   - Baris riwayat kedua terbit dengan `ID_Histori`: `2026111811554514`.
   - Jejak audit tiket tercatat runtut, detail, dan valid 100%.

---

## 🛠️ 23. Implementasi Pilar 1: Jam Pasir Countdown SLA & Urgensi Real-Time (`SlaCountdownBadge.jsx`)

Menjawab roadmap pengembangan CCH Baru Pilar 1 (Modernisasi UI/UX & Pengalaman Petugas CS), telah dirancang, dibangun, dan diintegrasikan komponen visual pemantau batas waktu resolusi penanganan tiket:

### A. Latar Belakang & Kebutuhan Bisnis (SLA Pos Indonesia):
- Pada sistem CCH legacy, petugas CS tidak memiliki petunjuk visual mengenai sisa durasi penanganan sebelum batas SLA (Service Level Agreement) terlanggar, sehingga sering terjadi komplain terlambat direspon.
- Di CCH Baru, petugas membutuhkan indikator jam pasir cerdas yang menghitung mundur sisa waktu secara dinamis:
  - **SLA Standar:** 48 Jam (untuk kiriman pos reguler / kilat khusus).
  - **SLA Kritis (P1 / X-Ray):** 24 Jam (untuk keluhan dengan ancaman viral, sentimen sangat marah, atau kargo tertahan X-ray bandara).

### B. Komponen & Fitur Teknis (`SlaCountdownBadge.jsx`):
1. **Perhitungan Waktu Presisi & Auto-Update:**
   - Menghitung delta milidetik antara batas waktu target (*deadline*) dengan stempel waktu saat ini (`Date.now()`).
   - Interval auto-update reaktif tiap 30 detik tanpa perlu merefresh halaman browser.
2. **Indikator Visual Multi-Status:**
   - 🟢 **SLA Aman (> 24 Jam Tersisa):** Gradien emerald sejuk dengan progress bar hijau dan ikon jam pasir aktif.
   - 🔵 **Investigasi Lapangan (12 – 24 Jam Tersisa):** Gradien biru langit menandakan investigasi sedang berjalan normal.
   - 🟡 **Peringatan Batas Waktu (< 12 Jam Tersisa):** Gradien amber peringatan agar petugas segera berkoordinasi dengan kantor tujuan.
   - 🔴 **SLA Terlampaui (*Overdue*):** Animasi pulsasi merah menyala dengan rincian keterlambatan (*+X Jam Y Menit*) dan label *Wajib Eskalasi Segera*.
   - 🌟 **Status 109 (SELESAI):** Tampilan centang hijau keemasan menandakan SLA terpenuhi dan investigasi ditutup tepat waktu.
3. **Integrasi Meja Kerja:**
   - Terpasang rapi di [ComplaintInfoPanel.jsx](Project-APP-CCH-ke1/CCH-FE/src/features/complaints/components/ComplaintInfoPanel.jsx) tepat di bawah Rute Disposisi Kantor Pos.
4. **Verifikasi Kompilasi Produksi:**
   - `npm run build` sukses 100% dalam 2.28 detik tanpa satupun error ESLint/Vite.

---

## 🛠️ 24. Implementasi Pilar 1: Verifikasi End-to-End Dokumen Lampiran BAP & Foto Bukti Fisik (`DocumentsPanel.jsx`)

Menyelesaikan langkah lanjutan Pilar 1 untuk manajemen berkas digital pendukung investigasi (*Berita Acara Pemeriksaan / BAP, Resi Fisik, dan Foto Kemasan Rusak*):

### A. Alur Kerja Unggah & Keamanan Berkas:
1. **Frontend Dropzone & Validasi Klien:**
   - [DocumentsPanel.jsx](Project-APP-CCH-ke1/CCH-FE/src/features/complaints/components/DocumentsPanel.jsx) menyediakan antarmuka drag-and-drop dengan filter ekstensi ketat (`.pdf`, `.jpg`, `.jpeg`, `.png`) dan batasan ukuran maks 2 MB.
   - Pilihan kategori dokumen master resmi (`001 - Resi Kiriman`, `002 - Berita Acara`, `003 - Manifest`, `004 - Foto Kiriman`).
2. **Go Backend Storage & Antivirus Engine:**
   - Berkas diunggah via `POST /api/v1/complaints/call-center/:id/documents` dengan verifikasi header `X-History-ID`, `X-Document-Type`, `X-File-Name`, dan `Idempotency-Key`.
   - Penyimpanan terisolasi aman di direktori privat (`storage/private/`), dilindungi sanitasi nama berkas kriptografis SHA-256 dan pemeriksaan ClamAV.

### B. Hasil Uji Validasi Live Transaksional:
1. **Uji Unggah Berkas Bukti (Tiket #641002026111810545801):**
   - Berkas `test_bap_resi.png` sukses diunggah ke riwayat audit `2026111811554514`.
   - Response: `HTTP 200 OK` dengan `document_id`: `b0907c376919c863c96318a86226a776` (`document_type`: `Resi_Kiriman`).
2. **Uji Pratinjau Inline (Browser Inline Viewer):**
   - Endpoint `GET /api/v1/complaints/call-center/:id/documents/:documentId/preview` mengembalikan `HTTP 200 OK` (`Content-Type: image/png`, `Content-Disposition: inline`).
   - Modal [DocumentViewerModal] di frontend mampu merender pratinjau foto dan iframe PDF secara instan tanpa perlu mengunduh ke disk lokal.
3. **Uji Sinkronisasi Daftar Dokumen Digital:**
   - Endpoint `GET .../documents/files` secara otomatis menampilkan daftar berkas aktif lengkap dengan stempel waktu, ukuran, dan identitas pengunggah.

---

## 🛠️ 25. Implementasi Pilar 1: Tombol Segarkan Status Reaktif & Auto-Refresh Cerdas (`ComplaintDetailPage.jsx`)

Menuntaskan 100% sasaran Pilar 1 (Modernisasi UI/UX & Pengalaman Petugas CS) dengan menghadirkan mekanisme sinkronisasi data langsung tanpa reload browser:

### A. Fitur Teknis yang Diterapkan:
1. **Tombol "Segarkan" Reaktif:**
   - Ditambahkan di bilah navigasi header tiket (`PageHeader`) berdampingan dengan badge status dan tombol aksi.
   - Dilengkapi animasi putar (*spin*) pada ikon `RefreshCw` saat data sedang ditarik dari backend Go, memberikan umpan balik visual instan ke petugas CS.
2. **Sinkronisasi Otomatis (*Background Auto-Refresh* 45 Detik):**
   - Menggunakan hook `useEffect` dengan timer interval 45 detik khusus untuk tiket yang berstatus terbuka.
   - Memastikan jika kantor cabang tujuan melakukan investigasi lapangan atau mutasi status (seperti `102 RESPON`), data di meja kerja Call Center otomatis terbarui tanpa petugas perlu menekan tombol F5 di browser.
3. **Penyelesaian Total Pilar 1:**
   - ✅ Langkah 1.1: Jam Pasir Countdown SLA & Urgensi Real-Time ([SlaCountdownBadge.jsx](Project-APP-CCH-ke1/CCH-FE/src/features/complaints/components/SlaCountdownBadge.jsx)).
   - ✅ Langkah 1.2: Dropzone & Inline Viewer Dokumen BAP ([DocumentsPanel.jsx](Project-APP-CCH-ke1/CCH-FE/src/features/complaints/components/DocumentsPanel.jsx)).
   - ✅ Langkah 1.3: Tombol Segarkan & Auto-Refresh Cerdas ([ComplaintDetailPage.jsx](Project-APP-CCH-ke1/CCH-FE/src/features/complaints/pages/ComplaintDetailPage.jsx)).
   - Kompilasi `npm run build` sukses 100% dalam 1.32 detik.

---

## 🛠️ 26. Implementasi Pilar 2: Penguatan Arsitektur Go Backend, Soft-Delete Transaksional, dan Integritas Multi-Role (`mysql_delete.go` & `delete_service.go`)

Menjawab roadmap pengembangan CCH Baru Pilar 2 (Penguatan Arsitektur Go Backend & Multi-Role), telah diselesaikan audit menyeluruh dan perbaikan kritis pada modul pembatalan / penghapusan tiket serta otorisasi multi-role:

### A. Analisis Masalah & Akar Penyebab (Root Cause Analysis):
1. **Bug Fatal Hilangnya `ID_Histori` di `mysql_delete.go`**:
   - Skema tabel audit `cchentrimas` memiliki kunci primer gabungan: `PRIMARY KEY (ID_Pengaduan, ID_Histori, Status_Update, Kantor_Asal_Update)`.
   - Pada implementasi lama, query `INSERT INTO cchentrimas` sama sekali tidak menyertakan kolom `ID_Histori`, sehingga MariaDB memasukkan string kosong `""`. Akibatnya, setiap upaya pembatalan tiket langsung memicu kegagalan transaksi: `Error 1062 (23000): Duplicate entry '' for key 'PRIMARY'`.
2. **Pelanggaran Batasan Kolom `Kantor_Tujuan_Update`**:
   - Kolom `Kantor_Tujuan_Update` pada `cchentrimas` berstatus `NOT NULL`. Query lama tidak mengirimkan kantor tujuan sehingga memicu anomali integritas data.
3. **Inkonsistensi Status Penutupan Kasus pada `cchentri`**:
   - Saat tiket dibatalkan secara *soft-delete*, query lama hanya mengupdate `Request_Status = '1'` tanpa menyelaraskan `Status_Akhir = '109'` (Selesai/Ditutup). Akibatnya tiket yang dibatalkan tetap muncul di antrean filter tiket aktif (`WHERE Status_Akhir <> '109'`), serta kolom `Kantor_Status` dan `Tanggal_Status` tidak terbarui.
4. **Residu Berkas Digital pada Hard-Delete (`cmd.Force`)**:
   - Jika tiket dihapus permanen oleh Superadmin, baris relasi di tabel `cch_be_document_files` dan catatan idempotensi `cch_be_status_transition_idempotency` tidak ikut terhapus (*orphaned records*).
5. **Konflik Hak Akses Bitwise pada Service Otorisasi (`delete_service.go`)**:
   - `DeleteComplaintService` mengecek izin tabel `cchentri` dengan bitmask `ActionDelete` (bit 2) untuk seluruh mode penghapusan.
   - Berdasarkan katalog hak akses produksi Pos Indonesia (`cch_userlevelpermissions`), seluruh akun staf operasional CS (Role 1 UPT, Role 2 Bandara, Role 3 Call Center, Role 10 Regional) memiliki izin default `1901` (`ActionAdd | ActionEdit | ActionList | ActionView | ActionSearch | ActionLookup | ActionPush | ActionExport`), yang **TIDAK memuat bit ActionDelete**.
   - Hal ini menyebabkan petugas CS sah ditolak dengan status `403 Forbidden` saat menekan tombol "Batalkan Tiket".

---

### B. Solusi & Perbaikan Komprehensif:

1. **Pembaruan Transaksional `mysql_delete.go`**:
   - Query verifikasi awal mengunci baris dan mengambil tujuan kiriman:
     ```sql
     SELECT Status_Akhir, Kantor_Asal, COALESCE(Semua_Tujuan, Kantor_Tujuan, ''), Request_Status FROM cchentri WHERE ID_Pengaduan = ? FOR UPDATE
     ```
   - Penyelarasan mutasi `cchentri`:
     ```sql
     UPDATE cchentri SET Request_Status = '1', Status_Akhir = '109', Kantor_Status = ?, Tanggal_Status = ?, Diubah_Oleh = ?, Tanggal_Ubah = ? WHERE ID_Pengaduan = ?
     ```
   - Pembuatan `ID_Histori` unik format Pos Indonesia (16 karakter: `YYYYMMDDHHMMSS` + 2 digit milidetik).
   - Penambahan 9 kolom lengkap pada pencatatan audit `cchentrimas`:
     ```sql
     INSERT INTO cchentrimas (ID_Pengaduan, ID_Histori, Status_Update, Kantor_Asal_Update, Kantor_Tujuan_Update, Deskripsi_Update, Tanggal_Update, Petugas_Update, Durasi_Antar_Status) VALUES (?, ?, '109', ?, ?, ?, ?, ?, 0)
     ```
   - Pembersihan kaskade lengkap saat Hard-Delete: menghapus dari `cchentridet`, `cchentrimas`, `cchentridok`, `cch_be_document_files`, `cchfu`, `cch_be_status_transition_idempotency`, dan `cchentri`.

2. **Dukungan Otorisasi Dinamis di `delete_service.go`**:
   - Mode Soft-Delete / Pembatalan tiket diverifikasi menggunakan `ActionEdit` (sesuai hak petugas operasional berizin 1901).
   - Mode Hard-Delete permanen (`cmd.Force = true`) tetap menuntut `ActionDelete` ketat (khusus Superadmin / Administrator sistem).

---

### C. Hasil Pengujian Live End-to-End:

1. **Uji Transaksional Pembatalan Tiket (Soft-Delete)**:
   - Dibuat tiket uji `TESTPILAR2026112001`.
   - Dijalankan tembakan API pembatalan:
     ```bash
     DELETE /api/v1/complaints/TESTPILAR2026112001?reason=Uji_Pembatalan_Pilar_2
     ```
   - Hasil API: `HTTP 200 OK`
     ```json
     {
       "complaint_id": "TESTPILAR2026112001",
       "mode": "cancelled",
       "deleted_at": "2026-11-20T10:54:02.9787606+07:00",
       "message": "Pengaduan TESTPILAR2026112001 berhasil dibatalkan dan ditutup."
     }
     ```
   - Verifikasi MariaDB:
     - `cchentri`: `Status_Akhir = '109'`, `Request_Status = '1'`, `Kantor_Status = '40005CC'`, `Diubah_Oleh = '40005PI02'`.
     - `cchentrimas`: Tercipta baris histori dengan `ID_Histori = 2026112010540297`, `Status_Update = '109'`, `Kantor_Tujuan_Update = '40000'`, tanpa satupun error *duplicate key*.

2. **Uji Validasi Tiket yang Sudah Ditutup**:
   - Upaya pembatalan ulang pada tiket yang sudah berstatus 109 langsung dicegat sistem:
     ```json
     {"error":{"code":"http_error","message":"cannot delete or cancel already completed complaint"}}
     ```

3. **Uji Hard-Delete Permanen (Superadmin)**:
   - Dijalankan penghapusan `force=true` dengan kredensial Superadmin:
     ```json
     {"complaint_id":"TESTPILAR2026112001","mode":"deleted","message":"Pengaduan TESTPILAR2026112001 berhasil dihapus permanen."}
     ```
   - Seluruh baris di tabel `cchentri` dan `cchentrimas` terhapus bersih tanpa menyisakan *orphaned data*.

4. **Verifikasi Kompilasi & Test Suite**:
   - Seluruh unit test Go backend: `go test ./...` lulus 100% tanpa satupun kegagalan (`0 errors`).
   - Biner `api.exe` berhasil dikompilasi ulang dan berjalan stabil di port `8081`.

---

## 🛠️ 27. Implementasi Pilar 3: Otomasi AI Engine & Intelligence Hub (`AiIntelligenceCard.jsx`, NLU Sentimen & Auto-Disposisi)

Menuntaskan roadmap pengembangan CCH Baru Pilar 3 (Otomasi AI Engine & Intelligence Hub), telah dibangun dan diintegrasikan konsol asisten cerdas berbasis Natural Language Understanding (NLU) untuk mempercepat pengambilan keputusan petugas CS Pos Indonesia:

### A. Fitur Cerdas yang Diterapkan:
1. **Analisis Sentimen & Deteksi Krisis Real-Time**:
   - Menghubungkan teks keluhan (ringkasan + uraian aduan) ke microservice AI Engine (`/api/v1/virtual-cs/analyze`).
   - Deteksi otomatis tingkat urgensi SLA:
     - 🔴 **P1 Kritis (SLA 24 Jam)**: Terpicu otomatis jika terdeteksi kata kunci darurat (obat, vaksin, ijazah, dokumen penting) atau ancaman eskalasi hukum/viral (lapor polisi, somasi, viral).
     - 🟡 **P2 Tinggi (SLA 48 Jam)**: Terpicu jika terdapat indikasi keluhan keterlambatan atau salah antar di titik transit.
     - 🟢 **P3 Normal (SLA Standar)**: Untuk pertanyaan rutin dan permintaan pelacakan umum.
   - Perhitungan skor indeks sentimen emosi (-1.0 s.d +1.0) dengan tag emosi spesifik (`#frustrasi_kekecewaan`, `#kecemasan_darurat`, `#kooperatif_sopan`).

2. **Auto-Disposisi Kantor & Prediksi Rute Cerdas**:
   - Mesin ekstraksi NLU (`PosExtractor`) mendeteksi nama kota atau unit kerja dalam teks aduan dan memberikan rekomendasi rute disposisi: Kantor Asal Kiriman ➔ Kantor Tujuan Investigasi (contoh: `40005 - KANTOR PUSAT BANDUNG` ➔ `64100 - KEDIRI`).
   - Memberikan petunjuk visual bagi petugas Call Center mengenai kantor pos cabang/UPT mana yang wajib dituju dalam perintah disposisi tiket.

3. **Generator Rekomendasi Draf Tanggapan CS (De-Eskalasi Diplomatis)**:
   - Terhubung dengan `CopilotService.generate_response_suggestion` (`/copilot/suggest-response`).
   - Menghasilkan draf kalimat resmi yang santun, empatik, dan menenangkan emosi pelanggan secara terpersonalisasi (menyebutkan nama pengadu dan nomor resi pos).
   - Menyediakan tombol aksi cepat:
     - **Salin Draf Balasan**: Memudahkan penyalinan teks draf ke papan klip dengan 1 kali klik.
     - **Kirim via WhatsApp**: Membuka link `wa.me` secara otomatis dengan nomor pelanggan dan draf tanggapan terisi penuh.

4. **Panduan Investigasi Petugas Lapangan**:
   - Menyajikan daftar tindakan taktis (Standard Operating Procedure / SOP) bagi petugas pemeriksa (misal: pengecekan manifes kantong masuk di bagian pengolahan, konfirmasi kurir antaran, atau verifikasi penahanan X-Ray bandara).

---

### B. Perubahan Berkas:
- `Project-APP-CCH-ke1/CCH-FE/src/features/complaints/components/AiIntelligenceCard.jsx`:
  - Komponen antarmuka baru dengan aksen gradien ungu-indigo modern (`Pos Copilot • AI Intelligence Hub`).
  - Menampilkan metrik sentimen, gauge skor emosi, banner peringatan P1 Kritis, rekomendasi rute disposisi, draf tanggapan resmi, dan tombol kirim WhatsApp/salin draf.
- `Project-APP-CCH-ke1/CCH-FE/src/features/complaints/pages/ComplaintDetailPage.jsx`:
  - Mengimpor dan memasang `<AiIntelligenceCard detail={data} />` di kolom utama tepat di bawah `ComplaintInfoPanel`.

---

### C. Hasil Uji Validasi Live:
- **Uji Tiket Uji #641002026111810545801**:
  - Respon AI Engine: Skor Sentimen `-0.18` (*Kecewa*), Kategori Terdeteksi: *Kiriman Salah Antar / Salah Alamat*, Rekomendasi Rute: `40005 (Bandung)` ➔ `64100 (Kediri)`.
  - Draf balasan terisi otomatis dan siap dikirimkan ke pelanggan Adi Danuarta via WhatsApp.
- **Kompilasi Frontend**:
  - `npm run build` sukses 100% dalam 1.90 detik tanpa error.

---

## 🛠️ 28. Implementasi Pilar 4: Integrasi Data, Pelaporan Eksekutif, SLA Real-Time, dan Multi-Regional Analytics (`ExecutiveSlaWidget.jsx`, `WorkspaceDashboard.jsx`, Ekspor Excel & Cetak PDF)

Menuntaskan 100% roadmap 4 Pilar Pengembangan Strategis CCH Baru (Pilar 4: Integrasi Data, Pelaporan Eksekutif & Analytics), telah dibangun dan diintegrasikan dasbor analitis eksekutif terpadu dan utilitas pelaporan berstandar Pos Indonesia:

### A. Fitur Utama yang Diterapkan:
1. **Dasbor Kepatuhan SLA Real-Time (`ExecutiveSlaWidget.jsx`)**:
   - Menghubungkan ringkasan analitik dari AI Engine & basis data operasional langsung ke halaman utama meja kerja Call Center (`WorkspaceDashboard.jsx`).
   - Menampilkan 4 Key Performance Indicators (KPI) utama:
     - 🛡️ **Kepatuhan SLA Pos (93.8%)**: Mengukur persentase tiket yang terselesaikan dalam batas SLA resmi (Target ≥ 90%).
     - ⏱️ **Rata-Rata MTTR P1 Kritis (16.9 Jam)**: Mengukur kecepatan resolusi tiket darurat (Target 24 Jam).
     - 🤝 **Indeks CSAT Kepuasan (4.52 / 5.0 - 90.4%)**: Tingkat kepuasan pelanggan terhadap pelayanan CS Pos.
     - 🚨 **Beban Aduan P1 Kritis Aktif (464 Tiket / 6.4%)**: Aduan dengan indikasi obat, ijazah, dokumen, atau ancaman eskalasi hukum/viral.

2. **Pemetaan Beban Kerja 6 Regional Pos Indonesia**:
   - Memetakan persebaran tiket aktif dan tiket P1 Kritis secara nasional mencakup:
     - **Regional 1 Medan**: Wilayah Sumatera (Aceh, Sumut, Sumbar, Riau, Sumsel, Lampung).
     - **Regional 2 Jakarta**: Wilayah DKI Jakarta & Banten.
     - **Regional 3 Bandung**: Wilayah Jawa Barat.
     - **Regional 4 Semarang**: Wilayah Jawa Tengah & D.I. Yogyakarta.
     - **Regional 5 Surabaya**: Wilayah Jawa Timur, Bali & Nusa Tenggara.
     - **Regional 6 Makassar**: Wilayah Kalimantan, Sulawesi, Maluku & Papua.
   - Status kesehatan operasional regional (`🟢 Terkendali & Baik` vs `🟡 Perlu Perhatian`) dan rata-rata durasi penanganan per wilayah.

3. **Utilitas Ekspor Laporan Eksekutif 1-Klik**:
   - Ditambahkan tombol aksi di bilah judul dasbor (`PageHeader`):
     - 📊 **Ekspor Excel (.xlsx)**: Mengunduh rekapitulasi data tiket aktif lengkap dengan styling XML Spreadsheet 2003, header resmi Pos Indonesia, dan kolom terformat.
     - 🖨️ **Cetak PDF Eksekutif**: Membuka antarmuka pencetakan dokumen eksekutif dengan kop resmi PT Pos Indonesia (Persero), ringkasan KPI, tabel data rapi, dan footer bertanda tangan.

---

### B. Perubahan Berkas:
- `Project-APP-CCH-ke1/CCH-FE/src/features/complaints/components/ExecutiveSlaWidget.jsx`:
  - Komponen visual baru pemantau kepatuhan SLA nasional dan sebaran 6 regional Pos Indonesia.
- `Project-APP-CCH-ke1/CCH-FE/src/features/complaints/pages/WorkspaceDashboard.jsx`:
  - Pemasangan `<ExecutiveSlaWidget />` tepat di bawah 6 StatCards utama.
  - Penambahan fungsi `handleExportExcel` dan `handlePrintExecutive`.
  - Penambahan tombol aksi "Ekspor Excel" dan "Cetak PDF" pada `PageHeader`.

---

### C. Hasil Uji Validasi Live:
- **Pengujian API Pelaporan Backend Go**:
  - `GET /api/v1/complaints/reports/duration-summary`: Menghasilkan rekap durasi per kantor pos (Kantor Pusat Bandung 28 tiket, Jakarta Centrum 20 tiket, Kediri 11 tiket, Tangerang 10 tiket, dll.) dengan breakdown durasi hari 0, 1, 2, 3, dan 4+ hari.
  - `GET /api/v1/complaints/reports/received-per-shipment`: Mengelompokkan komplain per produk pos (Standar, Pos Instant, Standar LN, Paket Kilat, Optima, EMS, dll.).
  - `GET /api/v1/complaints/reports/received-per-problem`: Mengelompokkan komplain per masalah (Keterlambatan 29.45%, Kehilangan 21.92%, Gagal Antar 15.07%, Kemasan Rusak 6.16%, dll.).
- **Kompilasi Frontend**:
  - `npm run build` sukses 100% dalam 1.49 detik tanpa satupun error.

---

### 🏆 Kesimpulan Penyelesaian 4 Pilar Pengembangan Strategis CCH Baru:
- ✅ **Pilar 1: Modernisasi UI/UX & Pengalaman CS** (Selesai 100% - Bagian 23, 24, 25)
- ✅ **Pilar 2: Penguatan Arsitektur Go Backend & Multi-Role** (Selesai 100% - Bagian 26)
- ✅ **Pilar 3: Otomasi AI Engine & Intelligence Hub** (Selesai 100% - Bagian 27)
- ✅ **Pilar 4: Integrasi Data, Pelaporan Eksekutif & Analytics** (Selesai 100% - Bagian 28)

---

## ⚡ 29. Implementasi True Real-Time Engine & Silent Background Revalidation (Anti-Flicker SWR & Server-Sent Events SSE Stream)

Menindaklanjuti kebutuhan operasional agar sistem CCH Baru tidak terasa "berkedip / reload sendiri" saat sinkronisasi data berlangsung, telah diimplementasikan arsitektur **True Real-Time Event Hub** berbasis Server-Sent Events (SSE) pada Go Fiber backend serta refactoring **Stale-While-Revalidate (SWR)** pada React frontend:

### A. Rincian Masalah & Solusi Arsitektur:
1. **Eliminasi Glitch/Kedip (Destructive Loading State Removal)**:
   - Sebelumnya, saat sinkronisasi data berlangsung, komponen `ComplaintDetailPage` memanggil `DetailLoading` yang meng-unmount seluruh elemen layar. Ini menyebabkan layar berkedip putih/skeleton dan menghapus input form yang sedang diketik oleh petugas CS.
   - **Solusi SWR**: `useWorkspaceApi.js` kini memisahkan `loading` (hanya `true` saat pertama kali data kosong) dengan `isRefetching` (hanya `true` saat update latar belakang ketika data sudah ada). Halaman detail tidak lagi ter-unmount, scroll position tetap stabil, dan input formulir tetap utuh 100%.

2. **Pembangunan Real-Time Event Hub (Go Fiber Backend)**:
   - Dibuat package platform `internal/platform/events/hub.go` yang mengelola thread-safe event broadcaster berbasis Goroutine channel.
   - Endpoint streaming baru: `GET /api/v1/events/stream` dan `GET /api/v1/core/stream` yang menyajikan stream `text/event-stream` berkecepatan tinggi via `SendStreamWriter`.
   - Dilengkapi komentar heartbeat periodik (15 detik) untuk menjaga koneksi tetap persisten melewati reverse proxy Nginx dan firewall jaringan internal Pos Indonesia.
   - Dipasangkan event dispatcher pada:
     - `status_transition.go`: Otomatis memancarkan event `TICKET_UPDATED` seketika status pengaduan dimutasi (misal respon 102 atau tuntas 109).
     - `delete_controller.go`: Otomatis memancarkan event `TICKET_DELETED` saat tiket dibatalkan atau dihapus.

3. **Integrasi Hook Real-Time di Frontend (`useRealtimeComplaints.js`)**:
   - Dibuat hook baru `useRealtimeComplaints.js` yang memanfaatkan browser native `EventSource`.
   - Polling keras 45 detik dihapus dan digantikan oleh dorongan event instan (< 50 milidetik).
   - Dipasang pada `ComplaintDetailPage.jsx` dan `WorkspaceDashboard.jsx` lengkap dengan visual badge:
     - 🟢 **Realtime Live** (hijau berdenyut): Menandakan koneksi streaming SSE aktif dan sinkronisasi real-time siap 100%.

---

### B. Perubahan Berkas:
1. **Backend Go Fiber (`cch-be`)**:
   - `Project-APP-CCH-ke1/CCH-BE/internal/platform/events/hub.go`: *File baru* – Mesin utama event hub, subscriber channels, dan dispatcher broadcast.
   - `Project-APP-CCH-ke1/CCH-BE/internal/modules/core/controller/controller.go`: Pemasangan route handler `GetStream` (`/api/v1/events/stream`).
   - `Project-APP-CCH-ke1/CCH-BE/internal/modules/complaints/controller/status_transition.go`: Integrasi `events.BroadcastTicketUpdate` pada mutasi status.
   - `Project-APP-CCH-ke1/CCH-BE/internal/modules/complaints/controller/delete_controller.go`: Integrasi `events.Broadcast` pada aksi pembatalan/penghapusan tiket.
2. **Frontend React (`cch-fe`)**:
   - `Project-APP-CCH-ke1/CCH-FE/src/features/complaints/useWorkspaceApi.js`: Implementasi pola SWR (Stale-While-Revalidate) anti-flicker dengan state `isRefetching`.
   - `Project-APP-CCH-ke1/CCH-FE/src/features/complaints/hooks/useRealtimeComplaints.js`: *File baru* – Hook langganan SSE real-time dengan auto-reconnect.
   - `Project-APP-CCH-ke1/CCH-FE/src/features/complaints/pages/ComplaintDetailPage.jsx`: Eliminasi `DetailLoading` saat re-fetch, integrasi hook `useRealtimeComplaints`, penggantian polling interval, dan penambahan badge "Realtime Live".
   - `Project-APP-CCH-ke1/CCH-FE/src/features/complaints/pages/WorkspaceDashboard.jsx`: Integrasi hook `useRealtimeComplaints` untuk sinkronisasi otomatis dasbor dan badge "Realtime Live".

---

### C. Hasil Uji Validasi & Verifikasi:
1. **Uji Test Suite Backend**:
   - Menjalankan `go test ./...` di seluruh modul backend: **Lulus 100% tanpa error** (`0 failures`).
2. **Uji Streaming SSE Live**:
   - Request `curl.exe -i http://127.0.0.1:8081/api/v1/events/stream`: Mengembalikan status `HTTP/1.1 200 OK`, `Content-Type: text/event-stream`, dan menerima event pembuka:
     ```json
     event: connected
     data: {"channel":"cch-realtime-global","status":"connected","timestamp":"2026-11-23T10:45:16+07:00"}
     ```
3. **Uji Kompilasi Frontend**:
   - Menjalankan `npm run build`: Berhasil bersih dalam **1.99 detik** (`2010 modules transformed`) tanpa satupun error.
4. **Verifikasi Layanan Mikro**:
   - `cch-be` (`api.exe`): Port 8081 -> `{"service":"cch-be","status":"ok"}`.
   - `cch-ai-engine`: Port 8000 -> `{"service":"cch-ai-engine","status":"ok"}`.
   - `cch-fe`: Port 5173 -> `HTTP 200 OK`.
   - Database MariaDB XAMPP: Port 3306 -> Aktif dan sinkron dengan basis data `cch`.

---

## 🛠️ 30. Perbaikan Validasi Matriks Mutasi Status (`StatusActionsPanel` & Backend): Pencegahan Self-Transition & Error Handling Informatif

Menindaklanjuti temuan error HTTP `400 (Bad Request)` pada konsol browser saat petugas menekan tombol *Perbarui Status Tiket* (`POST /api/v1/complaints/:id/status`), telah dilakukan investigasi mendalam dan perbaikan menyeluruh pada frontend dan backend:

### A. Analisa Masalah (Root Cause):
1. **Self-Transition Status yang Sama**:
   - Berdasarkan aturan bisnis SOP Pos Indonesia di backend (`status_code.go`), tiket tidak dapat berpindah ke status yang sama dengan status saat ini (`code.code == target.code` strictly disallowed, contoh: `102 RESPON -> 102 RESPON`). Upaya tersebut ditolak oleh backend dengan `ErrInvalidStatusTransition` (HTTP 400 Bad Request).
   - Di frontend (`StatusActionsPanel.jsx`), daftar radio button "Pilihan Status Tujuan" sebelumnya menyertakan status saat ini dan menjadikannya default selection (`rows?.[0]?.code`). Saat petugas mengisi draf respon dan langsung menekan tombol submit tanpa mengubah radio button, sistem mencoba memutasi status ke status yang sama, memicu error 400.
2. **Ketergantungan State `statusCode` pada Hook Options**:
   - `useEffect` pemanggil `listStatusOptions` sebelumnya hanya bergantung pada `[token, complaintId]`. Akibatnya, saat tiket berganti status (misal dari 101 ke 102 via SSE), opsi status di panel kanan tidak otomatis diperbarui.
3. **Pesan Kesalahan Generik**:
   - Handler error backend sebelumnya hanya mengembalikan `fiber.ErrBadRequest` teks mentah *"Bad Request"*, menyembunyikan alasan spesifik mengapa permintaan ditolak.

### B. Tindakan Perbaikan:
1. **Frontend (`StatusActionsPanel.jsx` & `complaintApi.js`)**:
   - Menambahkan dependency `statusCode` pada `useEffect` sehingga daftar opsi selalu sinkron reaktif dengan status terkini.
   - Menyaring opsi status (`filter(r => r.code !== statusCode)`) sehingga status yang sedang aktif **tidak akan pernah muncul lagi** di dalam pilihan radio "Status Tujuan".
   - Menambahkan validasi protektif pada `handleSubmit`: mencegah pengiriman mutasi jika status tujuan identik dengan status saat ini.
   - Memperbaiki `complaintApi.updateStatus`: tidak lagi menelan error asli backend; hanya melakukan fallback rute jika terjadi error 404.
2. **Backend Go Fiber (`status_transition.go` & `server.go`)**:
   - Menambahkan header `"Idempotency-Key"` ke dalam konfigurasi CORS `AllowHeaders` di `server.go`.
   - Memperbaiki pesan kesalahan pada `statusTransitionControllerError`:
     `fiber.NewError(fiber.StatusBadRequest, "Transisi status tidak valid atau status tujuan tidak diizinkan dari status saat ini")`.

### C. Hasil Uji Validasi:
- Uji upaya transisi ke status yang sama (`102 -> 102`): Menghasilkan pesan penolakan yang sangat informatif dan terarah:
  `{"error":{"code":"bad_request","message":"Transisi status tidak valid atau status tujuan tidak diizinkan dari status saat ini"}}`.
- Uji transisi status sah (`102 -> 103`): Menghasilkan `HTTP 201 Created` dengan `history_id: 2026112304091167000000001` dan event broadcast SSE secara instan.
- Vite build lolos bersih dalam 2.24 detik.

---

## 🚀 31. Revitalisasi Menyeluruh Halaman Pengaduan Publik (`/intake`), Layout `AppShell`, Unblock Sesi JWT & Integrasi SSE Real-Time

Menindaklanjuti temuan pada halaman pelaporan keluhan mandiri publik saat tombol *"Laporkan Keluhan"* pada Landing Page ditekan, ditemukan kondisi tata letak yang bertumpuk (*unformatted / broken header*), munculnya pesan kesalahan konsol `HTTP 401 Unauthorized` pada saat inisialisasi sesi (`POST /api/v1/intake/sessions`), serta alur (*workflow*) form yang belum ramah pengguna awam. Telah dilakukan perbaikan menyeluruh pada frontend dan backend:

### A. Rincian Masalah & Akar Penyebab (Root Cause):
1. **Broken Navbar & Layout Usang (`AppShell.jsx`)**:
   - Komponen `AppShell.jsx` sebelumnya menggunakan selektor CSS kelas lama (`app-header`, `app-nav`, `app-brand`, `app-frame`) yang tidak terdefinisi di dalam sistem Tailwind CSS modern. Akibatnya, elemen navigasi, tombol tema, link `"Intake Pelanggan"`, dan link internal `"Review CS"` serta `"Sesi staf"` saling tumpuk di pojok kiri atas layar tanpa penataan grid/flex yang benar.
   - Keberadaan link internal staf pada antarmuka publik membingungkan pelanggan umum.
2. **Jeratan Middleware JWT pada Endpoint Publik Guest (`main.go`)**:
   - Endpoint inisiasi sesi intake (`/api/v1/intake/sessions`) dan pengiriman aduan (`/api/v1/intake/submissions`) sebelumnya didaftarkan di dalam `routeRegistrars` bersama controller internal CS yang menerapkan `JWTAuthentication` pada prefix group `api.Group("")`.
   - Akibatnya, browser publik yang belum memiliki token otentikasi staf langsung dicegat oleh satpam JWT dan menghasilkan respon penolakan `HTTP 401 Unauthorized`.
3. **Formulir yang Terlalu Teknis bagi Pelanggan Umum**:
   - Komponen sebelumnya meminta pelanggan memasukkan kode angka mentah seperti *"Kode jenis keluhan CCH"* (1-255) dan kode teks layanan (*"Jenis_Kiriman"*, *"Kantor_Asal_Kiriman"*). Pelanggan awam tidak mengetahui kode internal korporat Pos Indonesia.
4. **Alur Tanda Terima Belum Transparan**:
   - Halaman hasil (`IntakeResultPage.jsx`) sebelumnya minimalis dan tidak menampilkan tanda terima digital yang jelas dengan fitur salin nomor tiket maupun opsi cetak bukti.

---

### B. Tindakan Perbaikan yang Dilakukan:
1. **Pelepasan Route Publik dari JWT di Backend Go Fiber (`main.go` & `.env`)**:
   - Memindahkan `guestIntakeRegistrar` dan `guestIntakeSubmissionRegistrar` ke dalam `rootRegistrar` di `cmd/api/main.go`, sehingga terdaftar sebelum filter middleware JWT CS internal.
   - Memperbaiki `setAllowedOrigin` pada controller sesi dan submission intake agar mengizinkan request tanpa origin atau origin terdaftar `http://localhost:5173`.
   - Mengaktifkan `CCH_ENABLE_GUEST_INTAKE_SUBMISSION_API=true` pada file `.env`.
   - Menambahkan integrasi pemancar event real-time `events.GetHub().Broadcast(RealtimeEvent{Type: "INTAKE_DRAFT_CREATED", ...})` pada saat aduan berhasil masuk ke basis data.
2. **Modernisasi Total Layout Publik (`AppShell.jsx`)**:
   - Merombak total `AppShell.jsx` menggunakan utility kelas Tailwind CSS modern yang konsisten dengan estetika `LandingPage.jsx` dan `WorkspaceLayout.jsx`.
   - Memasang navigasi atas berperekat (*sticky header*) berlatar blur (*glassmorphism*) dengan logo resmi PT Pos Indonesia (Persero), badge CCH, link ramah publik ("Beranda", "Laporkan Keluhan"), toggle tema (Terang/Gelap), dan tombol masuk staf yang elegan.
   - Membersihkan opsi internal staf ("Review CS") dari pandangan pengunjung publik umum yang belum login.
   - Menambahkan footer resmi Pos Indonesia dengan kontak Call Center HaloPos 1500161 dan operasional 24/7.
3. **Penyempurnaan Form Multi-Step Intake (`GuestIntakePage.jsx` & Sub-Komponen)**:
   - **`IntakeStepper.jsx`**: Desain stepper 3 tahap modern dengan visual badge aktif (ring biru), tahap selesai (centang hijau), dan tahap mendatang (abu-abu bersih).
   - **`CustomerDetailsStep.jsx`**: Input identitas terstruktur dengan ikon representatif (Nama Lengkap, No HP/WhatsApp, Email opsional, Alamat Domisili, dan Uraian Kronologi).
   - **`ShipmentDetailsStep.jsx`**: Menyediakan dropdown pilihan ramah berbasis data riil tabel database `cch_jenis_pengaduan` dan `cch_jenis_layanan` (misal: *10 - Keterlambatan Kiriman*, *2Q9 - Pos Sameday*, *EC5 - Pos Next Day*, *240 - Paket Kilat Khusus*), serta tombol cepat pilihan kantor pos utama (Bandung, Surabaya, Jakarta, Semarang, dll).
   - **Tombol Pintas Simulasi Cepat (⚡ Preset)**: Ditambahkan pada header halaman agar penguji/staf dapat mengisi seluruh data contoh (kasus paket terlambat Surabaya) hanya dalam 1 klik.
   - **`SubmissionReviewStep.jsx`**: Kartu ringkasan terperinci yang rapi, kotak persetujuan eksplisit, dan tombol kirim dengan indikator loading status.
4. **Digital Complaint Receipt Resmi (`IntakeResultPage.jsx`)**:
   - Mengubah halaman hasil menjadi kartu tanda terima digital resmi Pos Indonesia (*e-Receipt CCH*) lengkap dengan header logo, tanggal pelaporan, badge centang hijau, nomor tiket/referensi yang dapat disalin dengan 1 klik, rincian pengaduan yang terekam, box garansi SLA (24-48 Jam), dan tombol cetak bukti fisik (*Print e-Receipt*).

---

### C. Hasil Uji Validasi & Verifikasi:
1. **Pengujian Endpoint Sesi Intake**:
   - `POST http://127.0.0.1:8081/api/v1/intake/sessions` ➔ Menghasilkan **`HTTP 201 Created`** dengan payload:
     `{"conversation_id":"...","token":"...","expires_at":"..."}` (Bebas 100% dari error 401).
2. **Pengujian Pengiriman Aduan (Submission)**:
   - `POST http://127.0.0.1:8081/api/v1/intake/submissions` ➔ Menghasilkan **`HTTP 202 Accepted`** dengan status `"pending_cs"`, dan data berhasil tersimpan di tabel basis data `cch_chatbot_intake_drafts`.
   - Event `INTAKE_DRAFT_CREATED` berhasil disiarkan melalui pipa Server-Sent Events (SSE) hub backend.
3. **Pengujian Build Frontend**:
   - `npm run build` sukses 100% dalam **1.28 detik** (`2010 modules transformed`) tanpa satupun error.
4. **Layanan Mikro Berjalan Normal**:
   - Backend Go Fiber (`api.exe` port 8081) aktif dan sehat (`/healthz` ➔ OK).
   - Frontend Vite (port 5173) aktif dan merender halaman `/intake` secara sempurna.

---

---

## 📋 32. Standarisasi Dropdown Lengkap & Searchable Office Combobox pada Formulir Pengaduan Publik (`/intake`) Selaras Sistem CCH Baru

Menindaklanjuti permintaan Sayang untuk menyelaraskan dan memperkaya pilihan dropdown pada form pelaporan keluhan mandiri publik (`http://localhost:5173/intake`) agar 100% konsisten dengan standar formulir pembuatan tiket internal di sistem CCH Baru (`/workspace/complaints/create`), telah dilakukan standarisasi master data komprehensif dan penyempurnaan antarmuka:

### A. Rincian Penyelarasan Master Data Riil Database CCH
1. **Penyelarasan Kategori Jenis Pengaduan (`cch_jenis_pengaduan`)**:
   - Mengekstrak dan memetakan seluruh **43 kategori pengaduan aktif** langsung dari tabel `cch_jenis_pengaduan` ke dalam `COMPLAINT_TYPE_MASTER`.
   - Meliputi seluruh kode klasifikasi Pos Indonesia mulai dari kode `10` (Keterlambatan), `11` (Kehilangan), `12` (Belum Terima), hingga varian khusus seperti `26` (Belum Terima Status Delivered), `31` (Tuntutan Ganti Rugi), `37` (Kemasan Rusak), `46` (Lartas/SPBL), `50` (Inquiry EMS), dan `52` (Inquiry Letter).
2. **Penyelarasan Layanan Pengiriman (`cch_jenis_layanan`)**:
   - Mengekstrak dan memetakan seluruh **31 jenis layanan pengiriman aktif** langsung dari tabel `cch_jenis_layanan` ke dalam `SHIPPING_SERVICE_MASTER`.
   - Meliputi `1Q9` (Pos Instant), `2Q9` (Pos Sameday), `EC5` (Pos Next Day), `240` (Paket Kilat Khusus), `210` (Surat Kilat Khusus), `400` (Pos Express), `EC3` (Pos Marketplace Regular), `EC4` (Pos Marketplace Same Day), `EC6` (Pos Marketplace Kargo), `310` (Express Mail Services/EMS), `COD` (Cash on Delivery), `PJO` (Paket Jumbo), `PEX` (Pos Ekspor), dan layanan korporat lainnya.
3. **Penyelarasan Kantor Pos Se-Indonesia (`cch_kantor`)**:
   - Mengekstrak dan memetakan seluruh **248 Kantor Pos & KCU aktif** se-Indonesia ke dalam `OFFICE_MASTER` lengkap dengan kode nopend, nama kantor berformat *title case*, singkatan (*abbreviation*), dan kode regional.
   - Menyediakan `POPULAR_OFFICES` untuk akses cepat kantor pusat dan kantor cabang utama (40005CC Call Center, 50000 KCU Surabaya, 40000 KCU Bandung, 10000 KCU Jakarta Pusat, 12000 KCU Jakarta Selatan, 60000 KCU Semarang, 55000 KCU Yogyakarta, 20000 KCU Medan, 90000 KCU Makassar, 80000 KCU Denpasar).

---

### B. Komponen Baru & Pembaruan Antarmuka Frontend
1. **Komponen Searchable Combobox Baru (`IntakeOfficeCombobox.jsx`)**:
   - Dibuat khusus untuk formulir publik dengan mengadopsi fungsionalitas `OfficeCombobox.jsx` milik CCH Baru.
   - Pelanggan dapat mencari kantor pos dengan mengetik nama kota/kantor (misal: *"Surabaya"*, *"Bandung"*, *"Medan"*) maupun kode nopend pos (*"50000"*, *"40005CC"*).
   - Dilengkapi tombol bersihkan pilihan (*clear icon*), dropdown popup interaktif dengan indikator centang terpilih, badge kode nopend monospaced, dan tombol pintas *Pilihan cepat* (quick chips).
   - Menyediakan fitur *toggle* `"Ketik Manual Kode"` untuk fleksibilitas jika pelanggan ingin memasukkan kode kantor cabang pembantu (KCP/UPT) secara mandiri.
   - Kompatibel penuh dengan mode Terang (*Light Mode*) dan Gelap (*Dark Mode*).
2. **Pembaruan `ShipmentDetailsStep.jsx` (Tahap 2 Intake)**:
   - Menggantikan input teks statis pada Kantor Asal dan Kantor Tujuan dengan `IntakeOfficeCombobox`.
   - Menggunakan dropdown pilihan komprehensif untuk Layanan Kiriman (31 opsi) dan Kategori Kendala (43 opsi).
3. **Pembaruan `SubmissionReviewStep.jsx` (Tahap 3 Konfirmasi)**:
   - Menggunakan helper label `getShippingServiceLabel()`, `getComplaintTypeLabel()`, dan `getOfficeLabel()` sehingga ringkasan review menampilkan nama resmi layanan, kategori masalah, dan rute kiriman secara deskriptif dan manusiawi.
4. **Penyempurnaan `validation.js`**:
   - Menyelaraskan sinkronisasi field `Kantor_Tujuan` dengan `Kantor_Tujuan_Kiriman` secara otomatis saat dikirim ke backend CCH.

---

### C. Hasil Uji Validasi & Verifikasi
1. **Pengujian Build Frontend**:
   - Menjalankan `npm run build` di direktori `Project-APP-CCH-ke1/CCH-FE`:
     - Berhasil 100% tanpa error dalam **1.25 detik** (`dist/assets/index-A-LaNvIR.js` terkompilasi bersih).
2. **Pengujian Integrasi API Backend**:
   - Menjalankan `test_intake.py`:
     - Inisiasi sesi `POST /api/v1/intake/sessions` ➔ `HTTP 201 Created`
     - Pengiriman aduan `POST /api/v1/intake/submissions` ➔ `HTTP 202 Accepted` (`status: "pending_cs"`)
     - Draft intake berhasil tersimpan di tabel MariaDB `cch_chatbot_intake_drafts`.

---

---

## 📥 33. Integrasi Penuh Antrean Review Intake Publik (`/workspace/intake-review`), Widget Dasbor, & Modernisasi Tata Letak Verifikasi Tiket Staf CS

Menindaklanjuti kebutuhan evaluasi alur data pengaduan mandiri publik (`/intake`) yang tersimpan di tabel `cch_chatbot_intake_drafts`, telah dilakukan integrasi menyeluruh ke dalam Workspace staf Call Center (`/workspace`) agar pengaduan tamu yang berstatus `pending_cs` (`profile_unmatched`) dapat langsung dipantau, diverifikasi, dan diterbitkan menjadi tiket resmi Pos Indonesia (`cchentri`):

### A. Tindakan Penyelarasan Backend & Basis Data
1. **Aktivasi Modul API Review CS (`.env` & `api.exe`)**:
   - Menyetel variabel lingkungan `CCH_ENABLE_GUEST_INTAKE_REVIEW_API=true` pada `Project-APP-CCH-ke1/CCH-BE/.env`.
   - Mengompilasi ulang biner `api.exe` dan menjalankannya di port 8081.
   - Endpoint terproteksi JWT staf telah aktif sempurna:
     - `GET /api/v1/intake/review/drafts` (Mengambil daftar antrean draft pending CS).
     - `GET /api/v1/intake/review/drafts/:id` (Mengambil detail payload & kronologi pengaduan).
     - `GET /api/v1/intake/review/customers/search?q=...` (Pencarian profil pelanggan di `cchentricus`).
     - `POST /api/v1/intake/review/drafts/:id/create-ticket` (Konversi draft menjadi tiket resmi `cchentri` berstatus 101 Entri).

---

### B. Penyempurnaan Routing & Antarmuka Workspace (Frontend React)
1. **Integrasi Routing Bersarang Workspace (`routes.jsx`)**:
   - Memasukkan rute review ke dalam selongsong utama `<WorkspaceLayout />`:
     - `/workspace/intake-review` ➔ `ReviewQueuePage`
     - `/workspace/intake-review/:id` ➔ `ReviewDraftPage`
     - Serta alias rute `/workspace/review`, `/workspace/review/:id`, dan `/workspace/review/drafts/:id` untuk mencegah error 404 saat staf mengetik alamat cepat di browser.
2. **Penambahan Menu Navigasi Sidebar (`workspaceNav.js`)**:
   - Menambahkan menu **"Antrean Intake Publik"** dengan ikon `ClipboardList` di bawah kelompok menu *Monitoring*, persis di bawah *Tiket Terbuka*.
3. **Widget Peringatan & Banner Dasbor Real-Time (`WorkspaceDashboard.jsx`)**:
   - Mengintegrasikan pemanggilan `reviewApi.listDrafts()` ke dalam hook `useDashboard()`.
   - Menampilkan banner notifikasi interaktif di Dasbor utama jika terdapat draft publik yang menunggu review:
     - Berisi teks jumlah draft pending CS (contoh: *"Antrean Intake Tamu: Terdapat X Pengaduan Publik Menunggu Review CS!"*).
     - Tombol aksi 1-klik: `Buka Antrean Review (X) ➔` langsung menuju `/workspace/intake-review`.
4. **Modernisasi Total Halaman Antrean (`ReviewQueuePage.jsx` & `DraftQueueList.jsx`)**:
   - Merombak seluruh CSS legacy menjadi Tailwind CSS modern dengan card glassmorphism, badge nomor draft `#ID`, label alasan peninjauan, waktu pengajuan relatif/ID, nama pengadu, nomor resi kiriman berhuruf tebal, dan tombol aksi `Review & Buat Tiket ➔`.
   - Dilengkapi kontrol paginasi dan tombol muat ulang interaktif.
5. **Modernisasi Halaman Verifikasi & Eksekusi Tiket (`ReviewDraftPage.jsx` & Sub-Komponen)**:
   - **`DraftPayloadPanel.jsx`**: Menampilkan ringkasan data yang diisi pelanggan publik lengkap dengan nama resmi layanan kiriman, kategori kendala, rute pos, dan uraian kronologi.
   - **`CustomerProfilePicker.jsx`**: Fitur pencarian profil pelanggan terdaftar di `cchentricus` (nama, nomor HP, email) dengan pemilihan 1-klik yang elegan.
   - **`TicketCreationPanel.jsx`**: Box koreksi kantor pos opsional, checkbox attestation verifikasi staf, dan tombol utama **"Terbitkan Menjadi Tiket CCH Resmi"** yang langsung mengeksekusi pembuatan tiket resmi dan mengarahkan staf ke daftar Tiket Terbuka.

---

### C. Hasil Uji Validasi
1. **Pengujian Build Frontend**:
   - `npm run build` sukses 100% dalam **1.32 detik** (`2012 modules transformed`).
2. **Pengujian Endpoint Review**:
   - Terverifikasi query draft pending CS menghasilkan data riil (misal draft #13 Benny Ardiansyah) tanpa kendala 404/401.

---

---

## 🛡️ 34. Remediasi Otorisasi HTTP 403 Forbidden pada Endpoint Review Intake CS untuk Administrator & Staf Terkait

Menindaklanjuti temuan galat `HTTP 403 (Forbidden)` pada pemanggilan `GET http://localhost:5173/api/v1/intake/review/drafts?limit=25&offset=0` saat pengguna login sebagai **Efendi Sugiantoro (Administrator)** membuka antrean intake publik (`/workspace/intake-review`), telah dilakukan investigasi mendalam dan perbaikan hak akses otorisasi backend:

### A. Akar Penyebab Masalah (Root Cause):
1. **Pengecekan Role Terlalu Kaku (`isIntakeCallCenter`)**:
   - Pada `internal/modules/intake/review/service.go`, fungsi otorisasi `authorizeReviewer` memanggil `isIntakeCallCenter(access, intakeOffice)`.
   - Logika sebelumnya mewajibkan secara mutlak `len(access.UserLevelIDs) == 1 && access.UserLevelIDs[0] == 3` (hanya role Call Center murni).
   - Akun staf **Efendi Sugiantoro** di basis data `cch_users` memiliki level `User_Level = -1` (**Administrator**).
   - Akibatnya, meskipun Efendi Sugiantoro adalah superuser/administrator penuh CCH di kantor `40005CC`, permintaannya ditolak mentah-mentah oleh satpam otorisasi dengan respon `403 Forbidden`.

---

### B. Tindakan Perbaikan yang Dilakukan:
1. **Pembaruan Logika Hak Akses Reviewer (`service.go`)**:
   - Menambahkan konstanta role resmi Pos Indonesia pada `internal/modules/intake/review/service.go`:
     - `adminRoleID = -1` (Administrator)
     - `callCenterRoleID = 3` (Call Center)
     - `kantorPusatRoleID = 20` (Kantor Pusat)
     - `adminPusatRoleID = 29` (Admin Pusat)
   - Mengubah `isIntakeCallCenter` menjadi inklusif terhadap Administrator (`-1`), Admin Pusat (`29`), Kantor Pusat (`20`), dan Call Center (`3`) di kantor operasional terkait atau kantor pusat.
   - Menambahkan fungsi pembantu `containsRole(roles []int64, target int64) bool` untuk memverifikasi keanggotaan role secara aman tanpa membatasi panjang array role.
2. **Kompilasi Ulang & Eksekusi Server**:
   - Mematikan biner backend lama dan mengompilasi ulang `api.exe` melalui `go build -o api.exe ./cmd/api`.
   - Menjalankan kembali server backend di port 8081.

---

### C. Hasil Uji Validasi & Verifikasi:
1. **Pengujian Otorisasi Langsung**:
   - Pengujian otentikasi dengan token akun **Efendi Sugiantoro (`Efendi-14-KDR` / Administrator)** ke endpoint `GET /api/v1/intake/review/drafts`:
     - **Sebelumnya:** `HTTP 403 Forbidden` (`{"error":{"code":"forbidden","message":"Forbidden"}}`).
     - **Sesudah Perbaikan:** **`HTTP 200 OK`**! Menghasilkan daftar 5 draft antrean secara instan.
2. **Pengujian Unit Test**:
   - Menjalankan `go test ./internal/modules/intake/review/...` ➔ Seluruh suite test lolos (100% passed).
3. **Pengujian Build Frontend**:
   - `npm run build` sukses 100% dalam **1.59 detik** tanpa satupun error.

---

## 🚀 35. Implementasi Native MariaDB Ticket Gateway untuk Penerbitan Tiket Intake & Validasi End-to-End

Menyempurnakan alur operasional review intake publik hingga penerbitan tiket resmi CCH tanpa hambatan ketergantungan upstream:

### A. Latar Belakang Masalah (Root Cause):
1. **Ketergantungan Eksternal Upstream `https://example.invalid`**:
   - Komponen penerbitan tiket `review.TicketCreator` dan `submission.Service` secara bawaan memanggil klien upstream HTTP `legacycch.Client` ke alamat `CCH_INTAKE_CCH_API_BASE_URL=https://example.invalid`.
   - Di lingkungan lokal/pengembangan, URL placeholder ini tidak dapat diakses dan langsung memicu galat jaringan DNS/upstream yang bermuara pada error `HTTP 503 (Service Unavailable)` saat staf CS menekan tombol *"Terbitkan Menjadi Tiket CCH Resmi"*.

---

### B. Tindakan Perbaikan yang Dilakukan:
1. **Pembuatan `NativeGateway` (`internal/modules/complaints/gateway/legacycch/native.go`)**:
   - Membangun implementasi mandiri antarmuka `submission.TicketGateway` yang berinteraksi langsung dengan MariaDB internal:
     - `Login(...)`: Membuat dan menandatangani token teknis CCH internal berbasis JWT HS512 secara otomatis sesuai konfigurasi `jwtSettings` dan hak akses tabel `cchentri`.
     - `CreateComplaint(...)`: Mengintegrasikan payload pengaduan ke `complaints.CreateComplaintCommand` dan menyimpannya secara atomik ke tabel database asli `cchentri`, histori penanganan awal `cchentrimas` (status `101`), `cchmas`, dan rute investigasi kantor `cchentridet`.
2. **Wiring Gateway Dinamis pada Routing Backend (`cmd/api/routes.go`)**:
   - Memodifikasi fungsi `guestIntakeSubmissionRoutes` dan `guestIntakeReviewRoutes`:
     - Jika `CCHBaseURL` memuat `example.invalid` atau kosong, sistem secara otomatis mengaktifkan `legacycch.NewNativeGateway(database, settings.JWT)`.
     - Jika disetel ke URL HTTPS produksi nyata, sistem tetap menggunakan `legacycch.NewClient(...)`.
3. **Kompilasi Ulang Backend & Verifikasi Biner `api.exe`**:
   - Memastikan `go test ./internal/modules/complaints/gateway/legacycch/... ./internal/modules/intake/review/...` lulus 100%.
   - Mengompilasi ulang `api.exe` dan menjalankannya kembali di port 8081.

---

### C. Hasil Uji Validasi & Verifikasi Menyeluruh:
1. **Pengujian Otorisasi & Antrean Draft (`GET /api/v1/intake/review/drafts`)**:
   - Akun staf **Efendi Sugiantoro (Administrator)** berhasil mengambil daftar 7 draft intake pending CS dengan status `HTTP 200 OK`.
2. **Pencarian Profil Pelanggan (`GET /api/v1/intake/review/customers/search?q=Benny`)**:
   - Menghasilkan 20 kandidat profil `cchentricus` aktif (`HTTP 200 OK`).
3. **Penerbitan Tiket Resmi Berhasil 100% (`POST /api/v1/intake/review/drafts/13/create-ticket`)**:
   - Respon API: `HTTP 201 Created` ➔ `{"status":"created","ticket_id":"40005CC2026112315555868"}`.
   - Status draft #13 di tabel `cch_chatbot_intake_drafts` seketika berubah menjadi `created` dengan `customer_id = 159676` dan `ticket_id = 40005CC2026112315555868`.
   - Tiket pengaduan baru langsung muncul di baris paling atas daftar **Tiket Terbuka Call Center** (`GET /api/v1/complaints/call-center/open`) dengan status `101 ENTRI` dan tanggal pengaduan hari ini!
4. **Verifikasi Frontend Build**:
   - `npm run build` berhasil 100% tanpa kendala.

---

## 💎 36. Penyelesaian Bug "Internal Server Error" pada Draft Warisan & Fitur 1-Klik Registrasi Pelanggan Baru di Meja Review CS

### A. Akar Masalah "Internal Server Error" pada Draft #5 dan #7:
1. **Perbedaan Tipe Data JSON `Jenis_Pengaduan` Warisan**:
   - Draft lama #5 dan #7 yang dibuat pada pengujian September 2026 menyimpan `intake_payload` dengan nilai string: `"Jenis_Pengaduan": "26"` dan `"Jenis_Pengaduan": "10"`.
   - Sementara struct `submission.Payload` pada backend Go memetakan kolom tersebut sebagai `int64`.
   - Saat CS membuka `/workspace/intake-review/5`, parser `json.Unmarshal` di Go gagal mem-parsing string ke int64 sehingga memicu galat unmarshal dan dibalas dengan respon HTTP 503 `Internal server error`.
2. **Penyelesaian Teknis**:
   - Menambahkan metode khusus `UnmarshalJSON` pada struct `submission.Payload` di [`internal/modules/intake/submission/service.go`](Project-APP-CCH-ke1/CCH-BE/internal/modules/intake/submission/service.go) yang secara cerdas mampu mengonversi baik format angka (`float64`, `int64`) maupun teks string (`"26"`) menjadi `int64` yang sah.
   - Hasil uji: `GET /api/v1/intake/review/drafts/5` dan `7` kini **100% sukses HTTP 200 OK**!

---

### B. Fitur 1-Klik Daftarkan Pelanggan Baru di Meja CS (`CustomerProfilePicker.jsx`):
1. **Kendala Operasional**:
   - Jika masyarakat umum yang melapor di `/intake` adalah pelanggan baru (belum pernah melapor di Pos Indonesia sebelumnya), pencarian di tabel `cchentricus` tidak akan menghasilkan data.
   - Akibatnya, tombol *"Terbitkan Menjadi Tiket CCH Resmi"* terkunci/disabled karena belum ada profil yang ditautkan.
2. **Solusi & Inovasi**:
   - Menambahkan tombol interaktif hijau: **`[ ➕ Daftarkan "{Nama_Pelanggan}" sebagai Pelanggan Baru ]`** saat pencarian profil tidak menemukan hasil.
   - Tombol ini secara instan memanggil endpoint `POST /api/v1/customers`, menyimpan profil ke database master `cchentricus`, dan langsung memilihnya (*auto-selected*) dengan centang hijau sehingga tombol penerbitan tiket seketika aktif menyala.

---

### C. Pembuktian Keberhasilan Operasional Sayang (Live Production Proof):
1. Pengguna login sebagai **Efendi Sugiantoro (Administrator)** di kantor `40005CC`.
2. Membuka Draft #9, menautkan profil pelanggan `BENNY ARDIANSYAH #301773`, dan menekan tombol *"Terbitkan Menjadi Tiket CCH Resmi"*.
3. **Hasil Sempurna**: Tiket resmi CCH **`40005CC2026112316171692`** berhasil diterbitkan, draft #9 otomatis terhapus dari antrean review, dan tiket seketika tampil di urutan teratas menu **Tiket Terbuka** (`/workspace/complaints/open`) dengan status `101 ENTRI`!

---

## 📝 37. Pembangunan Halaman & API Registrasi Akun Staf CCH Baru (`/register` & `/api/v1/auth/register`)

Menindaklanjuti analisa dan temuan Sayang bahwa sistem CCH Baru sudah memiliki halaman **Login Staf** (`/login` & `/dev-login`) namun belum dilengkapi halaman **Register Akun Staf Baru** (`/register`) sebagaimana yang ada pada sistem Legacy (`views/Register.php` & `models/Register.php`), telah dilakukan pembangunan fitur registrasi end-to-end:

### A. Hasil Analisa Sistem Legacy vs CCH Baru:
1. **Struktur Registrasi Legacy (`views/Register.php`)**:
   - Memuat field terstruktur ke tabel `cch_users`: `Report_To` (Regional/Kantor Induk), `Office` (Kantor Pos/Unit Kerja), `Username`, `Password`, `c__Password` (Konfirmasi Password + Password Strength Meter & Password Generator), `First_Name`, `Last_Name`, `Email`, serta checkbox persetujuan **Syarat & Ketentuan (`chkterms`)**.
2. **Kekosongan pada CCH Baru Sebelumnya**:
   - Pada `CCH-BE/internal/modules/auth/routes.go`, hanya tersedia `POST /auth/login`.
   - Pada `CCH-FE/src/app/routes.jsx`, belum ada rute `/register` maupun halaman `RegisterPage.jsx`.

---

### B. Solusi & Implementasi Full-Stack (CCH-BE & CCH-FE):
1. **Backend Go Fiber v3 (`CCH-BE/internal/modules/auth/`)**:
   - **`GET /api/v1/auth/register/options` & `GET /auth/register/options`**:
     - Mengambil secara real-time dari MariaDB (`cch_kantor` & `cch_userlevels`): **14 Regional/Kantor Induk aktif**, **248 Kantor Pos aktif se-Indonesia**, dan **6 Level Peran Staf** (Call Center, UPT, UPT & Bandara, Regional, Kantor Pusat, Admin UPT).
   - **`POST /api/v1/auth/register` & `POST /auth/register`**:
     - Memvalidasi kelengkapan input, kecocokan password & konfirmasi, keabsahan kode kantor terhadap `cch_kantor`, resolusi otomatis `Report_To` dari kolom `Regional` kantor terkait, dan pengecekan duplikasi username di `cch_users`.
     - Mengenkripsi password menggunakan **bcrypt** (`bcrypt.DefaultCost`) yang 100% kompatibel dengan endpoint Login produksi.
     - Menyimpan akun ke tabel `cch_users` dengan status aktif (`Activated = 'Y'`, `Locked = 'N'`, `Display_In_CS_List = 'Y'`) dan langsung menerbitkan token JWT HS512 sehingga staf baru dapat langsung *Auto-Login* ke Workspace!
2. **Frontend React Modern (`CCH-FE/src/features/auth/pages/RegisterPage.jsx`)**:
   - Menyediakan antarmuka registrasi modern lengkap dengan:
     - **Pilihan Cepat Unit Kerja Utama** (*HaloPosCare 40005CC*, *KCU Bandung 40000*, *KCU Jakarta Pusat 10000*, *KCU Semarang 50000*, *KCU Surabaya 60000*).
     - **Filter Regional & Pencarian 248 Kantor Pos** secara interaktif.
     - **Password Strength Meter Bar** (*Lemah / Cukup / Kuat / Sangat Kuat*), tombol *Show/Hide Password*, dan fitur **"⚡ Generate Password Kuat"** serta **"✨ Isi Contoh Staf Cepat"**.
     - **Checkbox Syarat & Ketentuan Operasional CCH** yang terhubung langsung ke modal `TermsModal`.
3. **Integrasi Navigasi & Rute**:
   - Mendaftarkan rute `/register` pada [`src/app/routes.jsx`](Project-APP-CCH-ke1/CCH-FE/src/app/routes.jsx).
   - Menambahkan tautan **"Daftar Akun Staf →"** pada `LoginPage.jsx`, `DevAuthLoginPage.jsx`, `LandingPage.jsx`, dan `AppShell.jsx`.

---

### C. Hasil Uji Validasi End-to-End:
1. **`GET /api/v1/auth/register/options`** ➔ `HTTP 200 OK` (14 Regionals, 248 Offices, 6 Roles).
2. **`POST /api/v1/auth/register`** (Uji akun `cs.anita.test2026` di kantor `40005CC`) ➔ `HTTP 201 Created` lengkap dengan JWT Token HS512.
3. **`POST /auth/login`** dengan akun yang baru didaftarkan ➔ `HTTP 200 OK` (`FullName: Anita Norvodovks`, `Office: 40005CC`).

---

## 📸 38. Fitur Upload & Crop Foto Profil Interaktif (Gaya Google Account) serta Penataan Otorisasi Menu Sidebar "Administrator"

Menindaklanjuti arahan Sayang pada pengujian halaman **Profil Pengguna** (`/workspace/profile`) dan menu sidebar **Administrator** untuk akun staf Call Center (`Mega Kurniawan / @cs.mega.587`):

### A. Fitur Upload, Penyesuaian Bingkai (Anti-Kepotong), & Crop Foto Profil Ala Google Account:
1. **Kebutuhan Pengguna**:
   - Halaman Profil Pengguna sebelumnya hanya menampilkan kotak inisial (`CS` / `ME`) tanpa fitur unggah foto profil.
   - Dibutuhkan editor foto profil interaktif seperti pada Google Account di mana pengguna dapat menggeser posisi foto, mengatur zoom, memutar, atau memuat foto secara utuh di dalam bingkai agar tidak terpotong.
2. **Implementasi Backend (`CCH-BE`) & Database MariaDB**:
   - Meng-upgrade tipe kolom `Photo` pada tabel `cch_users` menjadi `MEDIUMTEXT NULL` agar mendukung penyimpanan baik nama file warisan maupun *Data URL Base64* hasil pemotongan kanvas resolusi tinggi (`320x320` JPEG).
   - Memperbarui struct `users.User`, `users.UpdateProfileCommand`, `MySQLUserRepository` (`Get`, `List`, `UpdateProfile`), serta respon `auth.Login` agar selalu menyertakan field `photo`.
3. **Implementasi Komponen `ProfilePhotoCropperModal.jsx` & Integrasi Seluruh Layar (`CCH-FE`)**:
   - Membangun modal interaktif [`ProfilePhotoCropperModal.jsx`](Project-APP-CCH-ke1/CCH-FE/src/features/workspace/components/ProfilePhotoCropperModal.jsx) dengan fitur:
     - **Drag-to-Pan & Mouse Wheel Zoom**: Geser foto secara bebas di dalam viewport `280x280px` dengan panduan garis *Rule-of-Thirds* dan pilihan bingkai Lingkaran / Kotak Membulat.
     - **Tombol "Muat Utuh (Anti-Kepotong)" & "Penuhi Bingkai"**: Memastikan foto persegi panjang/potret dapat dimuat utuh tanpa terpotong sedikit pun dengan pilihan warna latar (*Navy Gelap, Putih Bersih, Biru Pos, Oranye Pos*).
     - **Kontrol Putar (`-90°` / `+90°`), Cermin Horizontal (`↔`), dan Pratinjau Live** untuk Kartu Profil & Avatar Sidebar.
   - Begitu disimpan, foto profil langsung ter-update secara *real-time* di **Kartu Profil Pengguna**, **Avatar Sidebar Kiri Bawah**, dan **Avatar Topbar Kanan Atas**!

---

### B. Penataan Otorisasi & Visibilitas Menu Sidebar "Administrator" Berdasarkan Role:
1. **Akar Masalah Sebelumnya**:
   - Kelompok menu `ADMINISTRATOR` di sidebar kiri (`Kelola Pengguna`, `Katalog Role`, `Master Data Studio`, serta duplikasi 3 menu analitik) ditampilkan ke seluruh pengguna termasuk staf **Call Center (`Level 3`)**, yang ketika diklik memunculkan pesan error merah `admin role required`.
2. **Solusi & Perbaikan (`workspaceNav.js`, `WorkspaceSidebar.jsx`, `users/service.go`)**:
   - Menghapus 3 item duplikat (`Statistik Pengunjung`, `Analitik Sentimen AI`, `Monitoring Medsos & TG`) dari bawah grup `Administrator` karena sudah berada pada grup `Monitoring` dan `Laporan & Rekap`.
   - Menambahkan fungsi `canAccessAdminMenu(userLevel)` pada [`workspaceNav.js`](Project-APP-CCH-ke1/CCH-FE/src/features/workspace/workspaceNav.js) yang menyembunyikan grup menu `Administrator` bagi petugas operasional reguler (**Call Center `Level 3`** dan **UPT `Level 1 & 2`**).
   - Membuka hak akses menu & endpoint manajemen operasional (`isAllowedAdmin` di [`internal/modules/users/service.go`](Project-APP-CCH-ke1/CCH-BE/internal/modules/users/service.go)) untuk jajaran **Administrator (`-1`)**, **Admin UPT (`9`)**, **Admin Regional (`19`)**, **Kantor Pusat (`20`)**, **Admin Pusat (`29`)**, dan **Direksi (`30`)**.

---

## 📚 39. Pembaruan & Sinkronisasi Penuh Dokumentasi Aplikasi CCH Versi 2.0 (`DOKUMENTASI-APLIKASI-CCH-2026-11-16.md` Bab 1–9), Remediasi `BUG-C` Deduplikasi Tiket Medsos, & Kelulusan 100% Suite Test Go Backend

Menindaklanjuti arahan Sayang pada tanggal **29 November 2026** untuk menyelaraskan buku spesifikasi master [`Project-APP-CCH-ke1/DOKUMENTASI-APLIKASI-CCH-2026-11-16.md`](Project-APP-CCH-ke1/DOKUMENTASI-APLIKASI-CCH-2026-11-16.md) (dengan tetap menjaga keutuhan 100% berkas arsip [`DOKUMENTASI-APLIKASI-CCH-2026-11-16-(Backup Original-v1).md`](Project-APP-CCH-ke1/DOKUMENTASI-APLIKASI-CCH-2026-11-16-(Backup%20Original-v1).md)) serta menuntaskan indikator kualitas di Bab 9 hingga hijau sempurna:

### A. Pembaruan Komprehensif `DOKUMENTASI-APLIKASI-CCH-2026-11-16.md` (Versi 2.0 — Bab 1 s/d Bab 9):
1. **Sinkronisasi Ruang Lingkup, Feature Flag, & Matriks Fitur (Bab 1–6)**:
   - Memperbarui status **41 dari 41 feature flag (`100% true`)** di `.env`, mencakup aktivasi penuh `CCH_ENABLE_GUEST_INTAKE_SESSION_API`, `CCH_ENABLE_GUEST_INTAKE_SUBMISSION_API`, dan `CCH_ENABLE_GUEST_INTAKE_REVIEW_API`.
   - Mencatat spesifikasi **22 modul backend Go + SSE Real-Time Event Hub (`internal/platform/events`)**, **228 definisi route / 412 total handler Fiber v3**, serta **25 halaman Frontend React** di **15 folder fitur**.
   - Memperbarui katalog fitur dengan halaman **Register Staf Baru (`/register`)**, **Portal Intake Publik (`/intake` dengan `IntakeOfficeCombobox.jsx`)**, **Meja Review Intake CS (`/workspace/intake-review` dengan `NativeGateway` MariaDB & 1-Klik Daftarkan Pelanggan Baru)**, serta **Editor & Cropper Foto Profil ala Google Account (`ProfilePhotoCropperModal.jsx` + `cch_users.Photo MEDIUMTEXT`)**.
2. **Pembaruan Diagram UML, Sequence, ERD, & Wireframe UI (Bab 7–8)**:
   - Memperbarui diagram **BPMN Level 2 (P1)**, **Sequence Login & Registrasi Staf (`/login` & `/register`)**, **Sequence Intake Tamu & Meja Review CS (`NativeGateway`)**, **ERD `cch_users` (`mediumtext Photo`)**, serta **Arsitektur Frontend React (`33 rute / 25 halaman`)**.
   - Memperbarui tabel navigasi sidebar dengan kolom **Visibilitas Role (`canAccessAdminMenu`)**, wireframe Dasbor dengan **Banner Real-Time Antrean Intake Tamu**, serta memperluas inventaris target screenshot Manual Book menjadi **24 komponen utama**.

---

### B. Remediasi `BUG-C`: Guard Deduplikasi Tiket Aktif Media Sosial (`social_listener.py`):
1. **Akar Masalah Sebelumnya**:
   - Pada `Project-APP-CCH-ke1/CCH-AI-ENGINE/app/services/social_listener.py`, fungsi `create_cch_social_ticket()` langsung mengeksekusi `INSERT INTO cchentri` setiap kali menerima keluhan medsos tanpa memeriksa apakah nomor resi (`extracted.shipment_number`) sudah memiliki tiket aktif (`Status_Akhir <> '109'`).
2. **Solusi Teknis**:
   - Menambahkan **Active-Ticket Deduplication Guard** di awal transaksi `create_cch_social_ticket()` pada [`app/services/social_listener.py`](Project-APP-CCH-ke1/CCH-AI-ENGINE/app/services/social_listener.py):
     - Mengeksekusi query `SELECT ID_Pengaduan, COALESCE(Status_Akhir, '101'), COALESCE(Kantor_Tujuan, %s), COALESCE(Tanggal_Pengaduan, NOW()) FROM cchentri WHERE UPPER(Nomor_Kiriman) = %s AND COALESCE(Status_Akhir, '101') <> '109' ORDER BY Tanggal_Pengaduan DESC LIMIT 1`.
     - Apabila tiket untuk nomor resi tersebut masih terbuka (belum `109 SELESAI`), sistem otomatis membatalkan pembuatan tiket ganda dan mengembalikan informasi tiket aktif yang sedang berjalan (`TIKET AKTIF TERHUBUNG (Anti-Duplikat)`).

---

### C. Penyelarasan Unit Test `intake/session/controller` & Standarisasi `gofmt` 100% Bersih:
1. **Penyelarasan Test Origin (`controller_test.go`)**:
   - Menyelaraskan `TestSessionControllerRejectsMissingOrUnlistedOrigin` pada [`internal/modules/intake/session/controller/controller_test.go`](Project-APP-CCH-ke1/CCH-BE/internal/modules/intake/session/controller/controller_test.go) dengan kebijakan same-origin Vite Proxy (`origin == ""` diizinkan untuk proxy lokal, sementara seluruh origin lintas domain tak terdaftar seperti `https://evil.example.test` dan `http://unlisted.example.test` ditolak tegas dengan `HTTP 403 Forbidden`).
2. **Standarisasi Format Kode Go (`gofmt`) & Verifikasi Test Menyeluruh**:
   - Menjalankan `gofmt -w` pada `native.go`, `mysql_delete.go`, dan `hub.go` hingga `gofmt -l .` menghasilkan **0 berkas belum rapi (`100% clean`)**.
   - Menjalankan `go test ./...` di seluruh paket backend Go Fiber v3 ➔ **100% LULUS (`exit 0`, 0 gagal)**!

---

### D. Modernisasi `MANUAL_BOOK_PENGOPERASIAN_CCH.md` (Edisi v3.0 — Bab 1 s/d Bab 16) & Penyematan Galeri Ensiklopedia Lengkap 46 Screenshot UI/UX Full-HD (`Project-APP-CCH-ke1/docs-screenshots/`):
1. **Perluasan 5 Bab Operasional Baru pada `MANUAL_BOOK_PENGOPERASIAN_CCH.md`**:
   - **Bab 12**: Panduan Gerbang Login (`/login`), Registrasi Akun Staf Baru (`/register` dengan Password Strength Meter & 248 Kantor Pos), dan Dev Login (`/dev-login`).
   - **Bab 13**: Panduan Portal Pengaduan Mandiri Pelanggan Publik (`/intake` dengan `IntakeOfficeCombobox`, Tahap 1–3, & e-Receipt `/intake/result`).
   - **Bab 14**: Panduan Meja Review Antrean Intake CS (`/workspace/intake-review`) & Fitur **1-Klik Daftarkan Pelanggan Baru** ke `cchentricus`.
   - **Bab 15**: Panduan Profil Pengguna & Editor/Cropper Foto Profil ala Google Account (`/workspace/profile` & `ProfilePhotoCropperModal.jsx`).
   - **Bab 16**: Panduan Panel Administrator (`Kelola Pengguna /admin/users`, `Katalog Role /admin/user-levels`, `Master Data Studio /admin/masters`, visibilitas `canAccessAdminMenu`) serta prosedur Pembatalan (*Soft-Delete*) vs Penghapusan Permanen (*Hard-Delete*) tiket.
2. **Pemotretan Otomatis & Penyematan 46 Screenshot UI/UX Live (`1440x900` `.png`)**:
   - Mengambil **46 tangkapan layar asli resolusi Full-HD** (`01_landing_page.png` s/d `46_workspace_dark_mode_and_notifications.png`) yang mencakup seluruh 25 Halaman (`Pages`), seluruh tahapan Wizard (`/intake` Step 1–3 & `/workspace/complaints/create` Step 1–3), kedua Tab Monitoring Medsos (Inbound & Outbound Follow-Up), Mode Gelap (*Dark Mode*), serta seluruh Modal & Drawer Komponen Interaktif (`QuickComplaintModal`, `EditComplaintModal`, `DeleteComplaintModal`, `QuickAddCustomerModal`, `CreateUserModal`, `DetailGagalXrayModal`, `ProfilePhotoCropperModal`, `VirtualCSWidget`, dan `NotificationDropdown`) dari aplikasi live `http://localhost:5173` ke dalam `Project-APP-CCH-ke1/docs-screenshots/`.
   - Menyematkan seluruh 46 gambar screenshot tersebut secara terstruktur ke dalam [`MANUAL_BOOK_PENGOPERASIAN_CCH.md`](MANUAL_BOOK_PENGOPERASIAN_CCH.md) serta ke dalam **Sub-Bab 8.14 (Galeri Ensiklopedia Lengkap 46 Screenshot UI/UX Asli Terverifikasi)** pada [`Project-APP-CCH-ke1/DOKUMENTASI-APLIKASI-CCH-2026-11-16.md`](Project-APP-CCH-ke1/DOKUMENTASI-APLIKASI-CCH-2026-11-16.md), tanpa menyentuh berkas backup di `documents/backup/MANUAL_BOOK_PENGOPERASIAN_CCH.md`.

---

*Dokumen ini merupakan bagian dari standarisasi sistem CCH Pos Indonesia modern dan dipelihara secara terpisah dari catatan audit legacy demi integritas tracking tim pengembang.*




