<div align="center">

# Uwais Telur — Web POS & Inventory System (`v1.x` Archive)

**A web-based Point of Sale (POS), inventory control, and accounts payable/receivable application for MSME egg distributors — engineered with Node.js, Express.js, EJS, and SQLite using a classic Model-View-Controller (MVC) architecture.**

[![Node.js](https://img.shields.io/badge/Runtime-Node.js%20%3E%3D18-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Backend-Express%204-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![EJS](https://img.shields.io/badge/Frontend-EJS%20%2B%20Bootstrap%205-B4CA65)](https://ejs.co/)
[![SQLite](https://img.shields.io/badge/Database-SQLite%203-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Version](https://img.shields.io/badge/Version-1.1.0-0d6efd.svg)](#release-notes-v110)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC%20BY--SA%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by-sa/4.0/)

</div>

---

## Project Overview

**Uwais Telur (`v1.x`)** is the initial web-based transaction system built for **Toko Uwais Telur** as an Information Systems undergraduate thesis project (2025) following the **Rapid Application Development (RAD)** methodology and peer-reviewed in *The Indonesian Journal of Computer Science (IJCS)*.

This repository is maintained as a clean, **open-learning archive** (`v1.1.0`) for developers and students studying:
1. How a multi-table POS and inventory system is structured using a traditional **Node.js + Express + EJS + SQLite** MVC stack.
2. What real-world performance, printing, and operational bottlenecks emerge at scale — and why the system was subsequently re-engineered into an offline-first desktop ERP powered by **Tauri v2, Rust, and React 19 (`v2.x`)**.

---

## UI Showcase (`1920 × 1080` Wide Viewport)

All screenshots below were captured against an isolated synthetic dataset (no production customer data or real contact details).

| Sales Dashboard (`/`) | Sales Order & Payment Detail (`/details/:id`) |
| :---: | :---: |
| ![Sales Dashboard](docs/screenshots/02-sales-index.png) | ![Sales Detail](docs/screenshots/03-sales-detail.png) |
| **PDF Receipt Preview (`/nota-preview/:id`)** | **Purchase Orders (`/purchases`)** |
| ![PDF Receipt](docs/screenshots/04-sales-receipt-pdf.png) | ![Purchases Index](docs/screenshots/05-purchases-index.png) |

<details>
<summary>View remaining module screenshots (Login, Purchase Detail, Inventory, Customers, Suppliers, Admins)</summary>

| Module | Screenshot |
| :--- | :---: |
| **Administrator Login** (`/login`) | ![Login](docs/screenshots/01-login.png) |
| **Purchase Detail** (`/purchases/details/:id`) | ![Purchase Detail](docs/screenshots/06-purchases-detail.png) |
| **Inventory Stock** (`/items`) | ![Inventory](docs/screenshots/07-items-index.png) |
| **Customers Directory** (`/customers`) | ![Customers](docs/screenshots/08-customers-index.png) |
| **Suppliers Directory** (`/suppliers`) | ![Suppliers](docs/screenshots/09-suppliers-index.png) |
| **Admin Management** (`/admins`) | ![Admins](docs/screenshots/10-admins-index.png) |

</details>

---

## Core Modules

| Module | Key Capabilities |
| :--- | :--- |
| **Authentication & Admin Control** | Session-based authentication (`express-session` + `bcryptjs`), active-admin password verification for account mutations, and protected Superadmin (`A00000001`). |
| **Sales & Accounts Receivable** | Daily sequence ID generation (`SELLxxxDDMMYY`), AJAX search/pagination/limit, inline multi-item order editing, automatic stock deduction & rollback, and partial/full payment tracking. |
| **Purchases & Accounts Payable** | Supplier PO recording (`BUYxxxDDMMYY`), automatic stock replenishment, order rollback on deletion, and supplier payment history. |
| **Inventory & Partner Master** | CRUD for egg products (`items`), customers (`customers`), and suppliers (`suppliers`) with searchable `Select2` modals. |
| **Excel Export & PDF Receipts** | Multi-sheet `.xlsx` reporting (`ExcelJS`) and portrait A4 PDF invoice generation (`PDFKit`) with local print dispatch (`pdf-to-printer`). |

---

## Architecture & Project Structure

The codebase follows a classic **Model-View-Controller (MVC)** structure with server-side rendered EJS templates:

```text
uwais-telur-old/
├── app.js                          # Express entrypoint, global middleware (Helmet, Session, Morgan), routing, error handler
├── config/
│   ├── config.js                   # Environment config (PORT, SESSION_SECRET, DB_STORAGE)
│   ├── db.js                       # Promise-based SQLite connection (sqlite + sqlite3)
│   └── printer-config.json         # Default printer preference
├── backend/
│   ├── middleware/                 # authMiddleware, loggerMiddleware, errorMiddleware
│   ├── routes/                     # Modular Express routers (auth, sales, purchases, items, customers, suppliers, admins)
│   ├── controllers/                # Business logic, PDF/Excel generation, EJS & JSON responses
│   └── models/                     # Parameterized SQLite queries across 10 relational tables
├── frontend/
│   ├── views/                      # EJS templates (NiceAdmin Bootstrap 5, layout partials, AJAX _table partials)
│   └── assets/                     # CSS, client-side JS, Select2, jQuery, and static images
├── scripts/
│   ├── schema.sql                  # SQLite DDL for all 10 relational tables
│   ├── init-db.js                  # Isolated schema initialization & demo seed script
│   └── benchmark.js                # Isolated SQLite query & HTTP load benchmark suite
├── tests/
│   └── app.contract.test.js        # Jest contract & regression test suite
├── docs/
│   ├── PRD.md                      # Product Requirements Document
│   ├── DESIGN.md                   # UI Architecture & Design System summary
│   └── screenshots/                # 1920x1080 wide-screen UI captures
└── utils/
    └── time.js                     # WIB timestamp formatter (DD-MM-YYYY HH:mm:ss)
```

### Relational Database Schema (10 Tables)
- **Master:** `admins`, `customers`, `suppliers`, `items`
- **Sales:** `sales_transactions` -> `sales_orders` & `sales_payments`
- **Purchases:** `purchase_transactions` -> `purchase_orders` & `purchase_payments`

---

## Local Setup & Verification

### Prerequisites
- **Node.js** `>= 18` (verified on `v26.14.0`) and **npm**

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/naufallariff/uwais-telur-old-pos.git
cd uwais-telur-old-pos

# 2. Install dependencies
npm install

# 3. Copy environment template (optional; safe dev fallbacks are built in)
cp .env.example .env

# 4. Initialize SQLite schema & demo seed (demo user: admin / admin123)
npm run db:init

# 5. Start the local server
npm start
```

Open `http://localhost:3000` in your browser.

### Quality, Testing & Benchmark Commands

```bash
# Run ESLint static analysis (0 errors)
npm run lint

# Run Jest contract & regression tests (8 passed)
npm test

# Run isolated performance benchmark (1,200+ transactions)
npm run bench
```

---

## Performance Benchmark Summary (`npm run bench`)

Executed on an isolated SQLite database seeded with **1,200 sales transactions, 350 purchase orders, 250 customers, 30 suppliers, and 50 items** (`Node.js v26.14.0`, `win32 x64`):

| Endpoint / Workload | Concurrency | Throughput (req/s) | Avg Latency | p95 Latency |
| :--- | :---: | :---: | :---: | :---: |
| `GET /login` (Static EJS) | 10 | 261.29 | 37.49 ms | 49.48 ms |
| `GET /` (Sales Index SSR) | 10 | 55.10 | 177.39 ms | 239.58 ms |
| `GET /data?limit=25&page=1` (AJAX Partial) | 15 | 37.90 | 394.70 ms | 449.14 ms |
| `GET /api` (`LIMIT 1000` + correlated subquery) | 10 | **7.11** | **1,402.82 ms** | 1,442.43 ms |
| `GET /details/:id` (Detail + Joins) | 10 | 155.00 | 63.06 ms | 91.28 ms |
| `GET /backup` (ExcelJS `.xlsx` export) | 3 | 5.00 | 600.18 ms | 716.78 ms |
| `GET /nota-preview/:id` (PDFKit A4) | 5 | 135.16 | 36.26 ms | 106.39 ms |

*Process memory footprint under load: `RSS = 405.59 MB`, `Heap Used = 247.24 MB`.*

> For the complete Rust (`v2.0.0`) vs. Node.js (`v1.1.0`) benchmark suite, comparative throughput/latency results, and memory profiling, see the [Performance Report](https://github.com/naufallariff/uwais-telur-releases/blob/main/docs/case-study/PERFORMANCE_REPORT.md) in the official release repository.

---

## Architectural Evolution: From Express.js + EJS (`v1.x`) to Tauri v2 + Rust + React 19 (`v2.x`)

Real-world daily store operations revealed structural constraints in `v1.x` that motivated a ground-up rewrite into **Uwais Telur Desktop ERP (`v2.x`)**:

| Dimension | `v1.x` Web Legacy (This Repo) | `v2.x` Desktop ERP (`Tauri + Rust + React`) |
| :--- | :--- | :--- |
| **Runtime & Distribution** | Local `Node.js` + `Express.js` web server | Offline-first Windows desktop binary (`Tauri v2` + `Rust`) |
| **UI Layer** | Server-Side `EJS` + `Bootstrap 5` + `jQuery` | `React 19` + `TypeScript` + `Tailwind CSS v4` (*Modern Heritage v2.0*) |
| **Backend Architecture** | 2-layer MVC (`routes -> controllers -> models`) | Layered SoC (`commands -> services -> repositories -> db/models`) |
| **Database & Indexing** | Default SQLite journal, 1 index, correlated subqueries | SQLite **WAL Mode**, FK enforcement, **14+ composite indexes**, `VACUUM INTO` auto-backup |
| **Receipt Printing** | `PDFKit` A4 PDF + `pdf-to-printer` | **Raw ESC/P (`winspool.drv`)** for **EPSON LX-310** dot-matrix & 58/80mm thermal + *Visual Receipt Designer* |
| **Data Integrity & Security** | `MemoryStore` sessions, hard-delete payments/orders | `bcrypt` + login rate limiter, RBAC, IDOR guards, mandatory-reason payment *Void* + *Audit Trail* |
| **Query Scalability** | `GET /api` (`LIMIT 1000`) at `1,402.82 ms` avg | Zero unbounded `getAll`, strict SQL pagination, `tokio::task::spawn_blocking` |
| **Domain Capabilities** | Core sales, purchases, single-unit stock | **Multi-UOM** (*pieces <-> kg/crate/tray*), **AR/AP Aging**, credit limits, stock opname, expenses, `i18n` |

### Key Drivers Behind the Migration
1. **Zero-Setup Store Operations:** Cashiers launch a single native desktop executable instead of managing local Node.js terminals or browser tabs.
2. **Dot-Matrix Print Speed & Clarity:** Rasterized PDF printing on 2-ply continuous-form paper via `PDFKit` was slow and blurry; direct `winspool.drv` ESC/P commands in Rust print crisply and instantaneously.
3. **Predictable Latency & Memory:** Eliminating unbounded `LIMIT 1000` correlated subqueries, adding 14+ composite indexes, and moving heavy I/O to `spawn_blocking` resolved the `1.4s` API bottleneck and `405 MB` Node.js RSS overhead.

> For a comprehensive `v1.1.0` vs. `v2.0.0` architectural comparison, Rust vs. Node.js benchmark analysis, and `v2.0.0` UI differences, refer to the official release repository case studies: [Comparison (`v1.1.0` vs `v2.0.0`)](https://github.com/naufallariff/uwais-telur-releases/blob/main/docs/case-study/COMPARISON_V1_VS_V2.md), [Performance Report](https://github.com/naufallariff/uwais-telur-releases/blob/main/docs/case-study/PERFORMANCE_REPORT.md), and [UI Showcase (`v2.0.0`)](https://github.com/naufallariff/uwais-telur-releases/blob/main/docs/case-study/UI_SHOWCASE_V2.md).

---

## Release Notes (`v1.1.0`)

Hardened for public open-learning distribution without altering the original MVC architecture:
- **Security & Privacy:** Removed plaintext password logging in `authController`, added safe dev session fallback + `.env.example`, masked all sample phone numbers (`081211111111`) and receipt bank placeholders, and ignored local agent/database files.
- **Routing & Reliability:** Fixed 404 middleware ordering before `errorMiddleware`, exported `app` cleanly for isolated testing, removed duplicate `getPurchaseReceiptData` definition, fixed `ensureArray` empty payload handling, fixed payment status double-counting, and ensured automatic `temp/` directory creation for PDFs.
- **UI & Responsiveness:** Fixed full-height sidebar backdrop (`body:has(.sidebar):not(.toggle-sidebar)::before`), eliminated horizontal overflow on `1920x1080` wide viewports, widened order item columns, and fixed limit dropdown (`50`) options.
- **Tooling & Docs:** Added `scripts/schema.sql`, `scripts/init-db.js`, `scripts/benchmark.js`, `tests/app.contract.test.js`, [docs/PRD.md](docs/PRD.md), and [docs/DESIGN.md](docs/DESIGN.md).

---

## Related Documentation

- [docs/PRD.md](docs/PRD.md) — Product Requirements Document
- [docs/DESIGN.md](docs/DESIGN.md) — UI Architecture & Design System
- [Comparison (`v1.1.0` vs `v2.0.0`)](https://github.com/naufallariff/uwais-telur-releases/blob/main/docs/case-study/COMPARISON_V1_VS_V2.md) — Full `v1.1.0` vs. `v2.0.0` architectural and feature comparison (official release repository)
- [Performance Report (Rust vs. Node.js)](https://github.com/naufallariff/uwais-telur-releases/blob/main/docs/case-study/PERFORMANCE_REPORT.md) — Complete Rust vs. Node.js benchmark testing and resource profiling (official release repository)
- [UI Showcase (`v2.0.0`)](https://github.com/naufallariff/uwais-telur-releases/blob/main/docs/case-study/UI_SHOWCASE_V2.md) — Visual UI differences and desktop evolution showcase (official release repository)

---

## Research & Publication

The engineering methodology, requirements analysis, and initial system evaluation were peer-reviewed and published in **The Indonesian Journal of Computer Science (IJCS)**:

> **Pengembangan Sistem Transaksi Penjualan Toko Uwais Telur Menggunakan Metode Rapid Application Development**  
> *Muhammad Naufal Arif, Amalia, Misna Asqia*  
> **DOI:** [https://doi.org/10.33022/ijcs.v14i5.4961](https://doi.org/10.33022/ijcs.v14i5.4961)  
> **Article URL:** [https://www.ijcs.net/ijcs/index.php/ijcs/article/view/4961](https://www.ijcs.net/ijcs/index.php/ijcs/article/view/4961)

---

## Author, UI Attribution & Non-Commercial Notice

- **Developer:** Muhammad Naufal Arif
- **Non-Commercial Prototype Notice:** This `v1.x` repository is an **academic and open-learning prototype only** and is **not used for commercial purposes**.
- **UI Template Attribution:** The interface is built using the free [NiceAdmin](https://bootstrapmade.com/demo/NiceAdmin) template by [BootstrapMade](https://bootstrapmade.com/), modified to fit the system's academic prototype requirements. In compliance with BootstrapMade's free-tier license (which prohibits commercial use), this version remains strictly non-commercial.
- **License:** Project source documentation and original code are shared under the [Creative Commons Attribution-ShareAlike 4.0 International License (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/), subject to third-party template terms above.
