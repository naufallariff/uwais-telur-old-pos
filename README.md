<div align="center">

# Uwais Telur — Web POS & Inventory System (v1.x Legacy / Learning Edition)

**Aplikasi Point of Sale (POS), manajemen stok, dan pencatatan utang-piutang berbasis web untuk UMKM agen telur — dibangun dengan Node.js, Express.js, EJS, dan SQLite menggunakan arsitektur Model-View-Controller (MVC).**

[![Node.js](https://img.shields.io/badge/Runtime-Node.js%20%3E%3D18-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Backend-Express%204-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![EJS](https://img.shields.io/badge/Frontend-EJS%20%2B%20Bootstrap%205-B4CA65)](https://ejs.co/)
[![SQLite](https://img.shields.io/badge/Database-SQLite%203-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Version](https://img.shields.io/badge/Version-1.1.0-blue.svg)](#changelog--perbaikan-v110)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC%20BY--SA%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by-sa/4.0/)

</div>

---

## Ringkasan Proyek

Repositori ini merupakan **versi pertama (v1.x)** dari sistem transaksi **Toko Uwais Telur** yang dikembangkan sebagai proyek Tugas Akhir Program Studi Sistem Informasi (Sekolah Tinggi Teknologi Terpadu Nurul Fikri, 2025) dengan metode **Rapid Application Development (RAD)** dan telah dipublikasikan di *The Indonesian Journal of Computer Science (IJCS)*.

Repositori ini dipertahankan dan dirapikan secara terbuka sebagai **referensi belajar** (*open educational archive*) untuk memahami:
1. Bagaimana merancang aplikasi CRUD & transaksi POS multi-tabel menggunakan pola **MVC klasik** (`Express.js + EJS + SQLite`).
2. Bagaimana struktur kode awal bekerja di lingkungan UMKM nyata, keterbatasan arsitektural apa yang muncul saat skala data membesar, dan bagaimana sistem ini **berevolusi menjadi aplikasi desktop native berbasis Tauri v2 + Rust + React 19 (v2.x)**.

> **Catatan Navigasi:** Untuk laporan showcase UI, metrik pengujian performa lengkap, dan studi kasus perbandingannya dengan arsitektur v2.x (Rust), lihat direktori [`../case-study/`](../case-study/README.md) pada workspace utama, atau jalankan `npm run bench` langsung dari repositori ini ([`naufallariff/uwais-telur-old-pos`](https://github.com/naufallariff/uwais-telur-old-pos)).

---

## Fitur Utama

- **Autentikasi & Manajemen Admin:** Login berbasis sesi (`express-session`) dengan hashing `bcryptjs`, validasi password admin aktif saat tambah/ubah/hapus admin, serta proteksi akun superadmin (`A00000001`).
- **Transaksi Penjualan (`/`):** Pembuatan ID transaksi otomatis (`SELLxxxDDMMYY`), pencarian & paginasi AJAX (`_table.ejs`), detail item order dinamis, kalkulasi subtotal/total otomatis, pemotongan/rollback stok, serta status pembayaran (*Lunas* / *Belum Lunas*).
- **Transaksi Pembelian (`/purchases`):** Pencatatan pembelian ke supplier (`BUYxxxDDMMYY`), penambahan stok otomatis saat order masuk, riwayat cicilan pembayaran, dan rollback stok saat item/transaksi dihapus.
- **Manajemen Master Data:** Modul **Pelanggan** (`/customers`), **Supplier** (`/suppliers`), dan **Stok Barang** (`/items`) dengan fitur pencarian dan batas tampilan (*limit*) dinamis.
- **Export Laporan Excel:** Ekspor multi-sheet (Transaksi, Rincian Order, Pembayaran) menggunakan `exceljs`.
- **Preview & Cetak Nota PDF:** Pembuatan faktur penjualan/pembelian berformat PDF menggunakan `pdfkit` (`/nota-preview/:id`) serta integrasi cetak langsung melalui `pdf-to-printer`.

---

## Arsitektur & Struktur Proyek

Aplikasi ini menerapkan pola **Model-View-Controller (MVC)** dengan pemisahan lapisan rute, kontroler, model SQLite, dan *server-side rendered* views (`EJS`):

```text
uwais-telur-old/
├── app.js                          # Entry point Express, middleware global (Helmet, Session, Morgan), routing, error handler
├── config/
│   ├── config.js                   # Konfigurasi environment (PORT, SESSION_SECRET, DB_STORAGE)
│   ├── db.js                       # Koneksi SQLite Promise-based (sqlite + sqlite3)
│   └── printer-config.json         # Preferensi printer default
├── backend/
│   ├── middleware/                 # authMiddleware, loggerMiddleware, errorMiddleware
│   ├── routes/                     # Definisi endpoint per modul (auth, sales, purchases, items, customers, suppliers, admins)
│   ├── controllers/                # Logika bisnis, generator PDF/Excel, rendering EJS & JSON API
│   └── models/                     # Query SQLite terparameterisasi per entitas
├── frontend/
│   ├── views/                      # Template EJS (NiceAdmin Bootstrap 5, layout partials, & tabel AJAX)
│   └── assets/                     # CSS, JS klien, Select2, jQuery, dan aset gambar
├── scripts/
│   ├── schema.sql                  # DDL 10 tabel relasional SQLite
│   ├── init-db.js                  # Inisialisasi schema & seed data demo awal
│   └── benchmark.js                # Suite pengujian performa terisolasi (SQLite query & HTTP load)
├── tests/
│   └── app.contract.test.js        # Contract & regression tests (Jest)
└── utils/
    └── time.js                     # Helper timestamp zona waktu WIB (DD-MM-YYYY HH:mm:ss)
```

### Skema Database (10 Tabel Relasional SQLite)
- **Master:** `admins`, `customers`, `suppliers`, `items`
- **Penjualan:** `sales_transactions` → `sales_orders` & `sales_payments`
- **Pembelian:** `purchase_transactions` → `purchase_orders` & `purchase_payments`

---

## Cara Menjalankan (Setup Lokal untuk Belajar)

### Prasyarat
- **Node.js** `>= 18` (teruji pada `v26.14.0`) & **npm**

### Langkah Instalasi

```bash
# 1. Masuk ke folder proyek
cd uwais-telur-old

# 2. Install seluruh dependensi
npm install

# 3. Salin konfigurasi environment contoh (opsional, ada fallback dev)
cp .env.example .env

# 4. Inisialisasi database SQLite + data demo awal (username: admin, pass: admin123)
npm run db:init

# 5. Jalankan server pengembangan
npm start
```

Akses aplikasi melalui browser di `http://localhost:3000`.

### Perintah Verifikasi & Pengujian

```bash
# Cek kualitas kode (ESLint)
npm run lint

# Jalankan contract & unit tests (Jest)
npm test

# Jalankan benchmark performa pada database SQLite terisolasi (1.200+ transaksi)
npm run bench
```

---

## Evolusi Arsitektur: Dari Web Express.js + EJS ke Desktop Tauri v2 + Rust + React 19

Seiring penggunaan nyata di toko grosir dan eceran telur, pendekatan aplikasi web v1.x menghadapi sejumlah batasan operasional yang mendorong **perombakan penuh arsitektur ke v2.x (`uwais-telur`)**:

| Aspek | v1.x Legacy (`uwais-telur-old`) | v2.x Desktop ERP (`uwais-telur`) |
| :--- | :--- | :--- |
| **Platform & Runtime** | Web Server Lokal (`Node.js` + `Express.js`) | Desktop Native Offline-First (`Tauri v2` + `Rust`) |
| **Antarmuka (UI)** | Server-Side Rendering (`EJS` + `Bootstrap 5` + `jQuery`) | SPA Modern (`React 19` + `TypeScript` + `Tailwind CSS v4`, Design System *Modern Heritage v2.0*) |
| **Arsitektur Backend** | MVC 2-lapis (`routes → controllers → models`) | Layered **Separation of Concerns** (`commands → services → repositories → db/models`) |
| **Database & Skalabilitas** | SQLite mode default, 1 indeks (`username`), *correlated subqueries* pada daftar transaksi | SQLite **WAL Mode**, FK aktif, **14+ composite indexes**, `VACUUM INTO` auto-backup, migrasi idempoten v1→v2 |
| **Mekanisme Cetak** | `PDFKit` (generate A4 PDF) + `pdf-to-printer` | **Raw ESC/P (`winspool.drv`)** langsung ke printer dot-matrix **EPSON LX-310** (*continuous form* 2-ply) & thermal 58/80mm + *Visual Receipt Designer* |
| **Integritas & Keamanan** | `express-session` *MemoryStore*, hard-delete pembayaran & transaksi | `bcrypt` + login rate limiter (lockout 5x gagal), RBAC (`Superadmin`/`Owner`/`Cashier`), proteksi IDOR, *soft-delete/Void* pembayaran dengan alasan wajib + *Audit Trail* |
| **Kinerja & Pengambilan Data** | Terdapat endpoint `LIMIT 1000` (`/api`) dengan correlated subquery (~1.4 detik/request pada 1.200 transaksi) | Zero unbounded `getAll`, paginasi SQL ketat, `tokio::task::spawn_blocking` untuk operasi DB/Excel berat |
| **Domain Bisnis UMKM** | CRUD penjualan, pembelian, stok tunggal, pelanggan, supplier | Tambahan **Multi-UOM** (*butir ↔ kg/peti/tray*), **AR/AP Aging**, batas kredit pelanggan, *stock opname*, biaya operasional, i18n (`id`/`en`), & *auto-updater* |

### Mengapa Arsitektur Dirombak ke Rust + Tauri?
1. **Ketergantungan Operasional Toko (Zero-Setup Desktop):** Kasir toko tidak perlu menyalakan terminal `node app.js` secara manual atau khawatir soal proses background Node.js yang berhenti. Tauri membungkus backend Rust dan UI React dalam satu executable Windows yang ringan.
2. **Kecepatan Cetak Dot-Matrix:** Pencetakan via PDF di v1.x menghasilkan font rasterisasi yang lambat dan kurang tajam pada kertas karbon rangkap dua (*continuous form*). Sub-sistem `winspool.drv` + ESC/P di Rust mengirim perintah karakter mentah langsung ke spooler Windows sehingga jauh lebih cepat dan tajam.
3. **Skalabilitas Query & Konsistensi Transaksional:** Pengujian performa pada 1.200 transaksi menunjukkan endpoint `/api` v1.x yang memuat hingga 1.000 baris dengan *correlated subquery* mencatat rata-rata **1.402,82 ms** (~7,11 req/s) dan konsumsi memori Node.js mencapai **405,59 MB RSS**. Di v2.x, lapisan `services` membungkus operasi multi-tabel dalam transaksi atomik SQLite (WAL), mengganti kalkulasi *on-the-fly* dengan kolom terdenormalisasi yang terjaga konsistensinya, serta menambahkan 14+ indeks komposit.

---

## Changelog & Perbaikan (`v1.1.0`)

Sebagai bagian dari pembersihan agar repositori ini aman dipelajari publik, beberapa perbaikan telah diterapkan pada `v1.1.0` tanpa mengubah arsitektur MVC aslinya:
- **[Security]** Menghapus logging plaintext password pada `authController.processLogin` dan menambahkan fallback konfigurasi dev pada `config/config.js` + `.env.example`.
- **[Routing]** Memperbaiki urutan middleware 404 agar ditangani oleh `errorMiddleware` (`error.ejs`), serta mengekspor `app` secara modular agar dapat diuji tanpa *port binding* otomatis saat di-import.
- **[Data & Bugfix]** Menghapus duplikasi method `getPurchaseReceiptData` di `purchasesModel.js`, memperbaiki helper `ensureArray` pada order sales/purchases, memperbaiki perhitungan double-count status pembayaran, memvalidasi dropdown limit (`50`), memastikan direktori `temp/` dibuat otomatis sebelum generate PDF, serta melengkapi `totalPages` & daftar partner di controller.
- **[Tooling]** Menambahkan `scripts/schema.sql`, `scripts/init-db.js` (`npm run db:init`), contract test suite (`tests/app.contract.test.js`), serta `scripts/benchmark.js` (`npm run bench`). ESLint (`0 errors`) dan Jest (`8 passed`) terverifikasi hijau.
- **[UI & Privacy]** Memperbaiki layout sidebar penuh sampai bawah (`body:has(.sidebar):not(.toggle-sidebar)::before`), mencegah horizontal overflow pada tampilan wide (`1920×1080`), serta mengganti seluruh nomor telepon contoh menjadi format dummy (`081211111111`).

---

## Ringkasan Benchmark Performa (`npm run bench`)

Pengujian dijalankan pada database SQLite terisolasi dengan **1.200 transaksi penjualan, 350 pembelian, 250 pelanggan, 30 supplier, dan 50 barang** (`Node.js v26.14.0`, `AMD Ryzen 5 5500U`):

| Endpoint / Operasi | Throughput (req/s) | Avg Latency | p95 Latency |
| :--- | :---: | :---: | :---: |
| `GET /login` (EJS statis) | 261,29 | 37,49 ms | 49,48 ms |
| `GET /` (Index Penjualan SSR) | 55,10 | 177,39 ms | 239,58 ms |
| `GET /data?limit=25&page=1` (AJAX Table) | 37,90 | 394,70 ms | 449,14 ms |
| `GET /api` (`LIMIT 1000` + subquery) | 7,11 | **1.402,82 ms** | 1.442,43 ms |
| `GET /details/:id` | 155,00 | 63,06 ms | 91,28 ms |
| `GET /backup` (ExcelJS `.xlsx`) | 5,00 | 600,18 ms | 716,78 ms |
| `GET /nota-preview/:id` (PDFKit) | 135,16 | 36,26 ms | 106,39 ms |

*Memory footprint setelah beban uji: `RSS = 405,59 MB`, `Heap Used = 247,24 MB`.*

---

## Research & Publication

Metodologi rekayasa, analisis kebutuhan, dan evaluasi awal sistem ini telah melalui *peer-review* dan dipublikasikan di **The Indonesian Journal of Computer Science (IJCS)**:

> **Pengembangan Sistem Transaksi Penjualan Toko Uwais Telur Menggunakan Metode Rapid Application Development**
> *Muhammad Naufal Arif, Amalia, Misna Asqia*
> **DOI:** [https://doi.org/10.33022/ijcs.v14i5.4961](https://doi.org/10.33022/ijcs.v14i5.4961)
> **Article URL:** [https://www.ijcs.net/ijcs/index.php/ijcs/article/view/4961](https://www.ijcs.net/ijcs/index.php/ijcs/article/view/4961)

---

## Author & License

- **Developer:** Muhammad Naufal Arif
- **License:** Licensed under the [Creative Commons Attribution-ShareAlike 4.0 International License (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/).
