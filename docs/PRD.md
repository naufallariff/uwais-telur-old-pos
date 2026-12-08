# Product Requirements Document (PRD) — Uwais Telur Web POS (`v1.x`)

> **Status:** Archived Reference (`v1.1.0` Open-Learning Edition)  
> **Domain:** Micro-Enterprise (UMKM) Egg Wholesale & Retail Point of Sale (POS)  
> **Methodology:** Rapid Application Development (RAD)

---

## 1. Product Overview

**Uwais Telur** is a web-based Point of Sale (POS) and inventory management application designed for egg wholesale and retail distributors. Originally developed as an undergraduate Information Systems thesis project (2025) and peer-reviewed in *The Indonesian Journal of Computer Science (IJCS)*, the system digitizes daily sales, supplier purchasing, stock tracking, customer/supplier directories, and printable transaction receipts.

This `v1.x` edition is preserved and hardened as an open educational reference demonstrating a classic **Model-View-Controller (MVC)** web implementation using **Node.js, Express.js, EJS, and SQLite**.

---

## 2. Target Users & Roles

- **Store Administrator / Cashier:** Records daily sales invoices, updates order line items, logs partial or full payments, prints receipts, and manages customer/supplier/inventory records.
- **Superadmin (`A00000001`):** Protected root administrator account with exclusive immunity from modification or deletion, overseeing cashier/admin account creation and verification.

---

## 3. Core Functional Requirements

| ID | Module | Requirements |
| :-: | :--- | :--- |
| **FR-01** | **Authentication & Admin Control** | Session-based login (`express-session` + `bcryptjs`), active-admin password verification for creating/updating/deleting admin accounts, and Superadmin lock protection. |
| **FR-02** | **Sales Transactions** | Automatic daily invoice ID generation (`SELLxxxDDMMYY`), AJAX search/pagination/limit (`5`/`10`/`20`/`50`), dynamic multi-item order editing, automatic stock deduction & rollback on item/invoice deletion, and automatic payment status (`Lunas` / `Belum Lunas`). |
| **FR-03** | **Purchase Orders** | Automatic PO ID generation (`BUYxxxDDMMYY`), supplier selection, automatic stock replenishment on order entry, stock rollback on deletion, and supplier payment tracking. |
| **FR-04** | **Inventory Management** | CRUD for egg products (`item_code`, `item_type`, `supplier_id`, `stock_quantity`, `purchase_price`, `selling_price`, `unit`) with paginated search. |
| **FR-05** | **Customer & Supplier Directories** | Full CRUD for customers (`PddmmyyXX`) and suppliers (`SddmmyyXX`) with phone validation, address records, and searchable `<Select2>` integration in transaction modals. |
| **FR-06** | **Receipt Preview & Printing** | Server-side A4 PDF invoice generation (`PDFKit`) with store branding, itemized totals, payment details, browser preview (`/nota-preview/:id`), and local printer dispatch (`pdf-to-printer`). |
| **FR-07** | **Excel Reporting & Backup** | Multi-sheet `.xlsx` export (`ExcelJS`) covering Transactions, Order Line Items, and Payment History for both Sales and Purchases. |

---

## 4. Non-Functional Requirements & Known Boundaries (`v1.x`)

- **Security:** Helmet CSP headers, parameterized SQLite queries, `bcryptjs` password hashing, and sanitized dev fallbacks (`.env.example`).
- **Maintainability:** Modular Express MVC layout, ESLint (`0 errors`), Jest contract tests (`tests/app.contract.test.js`), and isolated SQLite schema initialization (`npm run db:init`).
- **Known Architectural Limits (Addressed in `v2.x` Desktop Rewrite):**
  - Relies on local `Node.js` runtime and `MemoryStore` sessions rather than an embedded desktop binary.
  - Uses `PDFKit` + `pdf-to-printer` instead of raw `ESC/P` dot-matrix spooling.
  - Unindexed *correlated subqueries* and `LIMIT 1000` `/api` endpoint exhibit ~`1.4s` latency at 1,200+ sales rows (documented in `npm run bench`), motivating the migration to **Tauri v2 + Rust + React 19**.
