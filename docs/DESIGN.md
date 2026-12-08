# Design System & UI Architecture — Uwais Telur Web POS (`v1.x`)

## 1. Visual Foundation

The `v1.x` web interface is built on **NiceAdmin (Bootstrap 5)** customized with **EJS** server-side rendering, **jQuery**, **Bootstrap Icons / RemixIcon / Boxicons**, and **Select2** for searchable partner/item dropdowns.

| Token / Element | Specification |
| :--- | :--- |
| **Canvas Background** | `#f6f9ff` (Light cool slate) |
| **Card & Sidebar Surface** | `#ffffff` with subtle elevation (`0px 0px 20px rgba(1, 41, 112, 0.1)`) |
| **Primary Accent** | `#4154f1` / Bootstrap Primary (`#0d6efd`) |
| **Heading Typography** | `Nunito`, sans-serif (`#012970`) |
| **Body Typography** | `Open Sans`, sans-serif (`#444444`) |

---

## 2. Layout & Navigation Architecture

1. **Fixed Top Navbar (`60px`):** Sidebar toggle button, centered `Uwais Telur` brand mark, and right-aligned administrator profile dropdown (`flex-grow-1 min-w-0` + `flex-shrink-0` to prevent right-edge clipping).
2. **Collapsible Left Sidebar (`300px`):**
   - Grouped into three operational sections: **Transaksi** (*Transaksi*, *Data Pelanggan*), **Pembelian** (*Pembelian*, *Data Supplier*, *Data Barang*), and **Administrator** (*Data Admin*).
   - Uses `body:has(.sidebar):not(.toggle-sidebar)::before` on desktop (`>= 1200px`) so the sidebar backdrop extends full-height to the bottom of tall detail pages while remaining completely absent on standalone pages (`/login`, `/error`).
3. **Responsive Main Workspace (`#main`):** `margin-left: 300px` on wide viewports (`>= 1200px`), `min-width: 0`, and `overflow-x: hidden` on `html, body` to guarantee zero horizontal overflow at `1920×1080`.

---

## 3. Interaction Patterns

- **AJAX Partial Table Updates:** Search inputs, page-size selectors (`5`, `10`, `20`, `50`), and pagination controls fetch `_table.ejs` partials via `req.xhr` without full page reloads.
- **Inline Editable Order Grid:** Transaction detail views (`/details/:id` and `/purchases/details/:id`) support dynamic row addition/removal, live subtotal recalculation, and explicit column `min-width` sizing (`130px` item code, `210px` item name) so labels remain readable.
- **Status Badges:** Semantic color coding (`bg-success` for *Lunas*, `bg-warning text-dark` for *Belum Lunas*, `bg-danger` for *Dibatalkan*).
- **PDF Receipt Layout:** Portrait A4 invoice generated via `PDFKit` featuring store header, customer/supplier block, itemized table, Rupiah totals, payment placeholder instructions, and signature lines.
