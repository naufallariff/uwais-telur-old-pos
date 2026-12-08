/**
 * Performance Benchmark Suite — Uwais Telur Legacy (Express.js + EJS + SQLite)
 * Berjalan pada database SQLite terisolasi (tidak menyentuh database produksi).
 */
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { performance } = require('perf_hooks');
const bcrypt = require('bcryptjs');

const tempDbPath = path.join(os.tmpdir(), `uwais-telur-old-bench-${Date.now()}.db`);
process.env.DB_STORAGE = tempDbPath;
process.env.NODE_ENV = 'production';
process.env.SESSION_SECRET = 'benchmark-ephemeral-secret';

const { initializeDatabase } = require('../scripts/init-db');

function percentile(sorted, p) {
    if (sorted.length === 0) return 0;
    const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
    return sorted[idx];
}

function summarize(timesMs) {
    const sorted = [...timesMs].sort((a, b) => a - b);
    const sum = sorted.reduce((acc, v) => acc + v, 0);
    return {
        count: sorted.length,
        minMs: Number(sorted[0].toFixed(2)),
        avgMs: Number((sum / sorted.length).toFixed(2)),
        p50Ms: Number(percentile(sorted, 50).toFixed(2)),
        p95Ms: Number(percentile(sorted, 95).toFixed(2)),
        p99Ms: Number(percentile(sorted, 99).toFixed(2)),
        maxMs: Number(sorted[sorted.length - 1].toFixed(2)),
    };
}

async function seedBenchmarkDataset(db) {
    const t0 = performance.now();
    const hash = await bcrypt.hash('BenchAdmin123!', 10);
    const now = '19-05-2025 10:00:00';

    await db.exec('BEGIN TRANSACTION');
    try {
        await db.run(
            `INSERT INTO admins (admin_id, username, admin_name, password, created_at, updated_at)
             VALUES ('A00000001', 'benchadmin', 'Benchmark Admin', ?, ?, ?)`,
            [hash, now, now]
        );

        for (let i = 1; i <= 250; i++) {
            const id = `P010525${String(i).padStart(3, '0')}`;
            await db.run(
                `INSERT INTO customers (customer_id, name, phone_number, address, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [id, `Pelanggan Berkah #${i}`, `0821${String(10000000 + i)}`, `Bekasi Sektor ${i % 15}`, now, now]
            );
        }

        for (let i = 1; i <= 30; i++) {
            const id = `S010525${String(i).padStart(3, '0')}`;
            await db.run(
                `INSERT INTO suppliers (supplier_id, name, phone_number, address, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [id, `Peternakan Jaya #${i}`, `0812${String(10000000 + i)}`, `Blitar Area ${i}`, now, now]
            );
        }

        for (let i = 1; i <= 50; i++) {
            const code = `ITM-${String(i).padStart(3, '0')}`;
            const supId = `S010525${String(((i - 1) % 30) + 1).padStart(3, '0')}`;
            await db.run(
                `INSERT INTO items (item_code, item_type, supplier_id, stock_quantity, purchase_price, selling_price, unit, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [code, `Telur Grade ${i}`, supId, 500 + i * 5, 25000 + (i % 5) * 500, 27500 + (i % 5) * 500, 'kg', now]
            );
        }

        let orderSeq = 1;
        for (let i = 1; i <= 1200; i++) {
            const day = String((i % 28) + 1).padStart(2, '0');
            const txId = `SELL${String(i).padStart(4, '0')}${day}0525`;
            const custId = `P010525${String(((i - 1) % 250) + 1).padStart(3, '0')}`;
            const itemCode = `ITM-${String(((i - 1) % 50) + 1).padStart(3, '0')}`;
            const qty = (i % 20) + 5;
            const price = 28000;
            const total = qty * price;
            const status = i % 3 === 0 ? 'Belum Lunas' : 'Lunas';
            const paid = status === 'Lunas' ? total : Math.floor(total * 0.5);
            const txTime = `${day}-05-2025 ${String(8 + (i % 10)).padStart(2, '0')}:15:00`;

            await db.run(
                `INSERT INTO sales_transactions (sales_transaction_id, admin_id, customer_id, total_amount, transaction_time, updated_at, status)
                 VALUES (?, 'A00000001', ?, ?, ?, ?, ?)`,
                [txId, custId, total, txTime, txTime, status]
            );

            await db.run(
                `INSERT INTO sales_orders (sales_order_id, sales_transaction_id, item_code, quantity, unit_price, subtotal_price, order_time)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [`SORD${String(orderSeq++).padStart(6, '0')}`, txId, itemCode, qty, price, total, txTime]
            );

            if (paid > 0) {
                await db.run(
                    `INSERT INTO sales_payments (sales_payment_id, sales_transaction_id, payment_amount, payment_method, payment_time)
                     VALUES (?, ?, ?, ?, ?)`,
                    [`PAY${String(i).padStart(6, '0')}`, txId, paid, i % 2 === 0 ? 'Tunai' : 'Transfer', txTime]
                );
            }
        }

        for (let i = 1; i <= 350; i++) {
            const day = String((i % 28) + 1).padStart(2, '0');
            const poId = `BUY${String(i).padStart(4, '0')}${day}0525`;
            const supId = `S010525${String(((i - 1) % 30) + 1).padStart(3, '0')}`;
            const itemCode = `ITM-${String(((i - 1) % 50) + 1).padStart(3, '0')}`;
            const qty = 50 + (i % 50);
            const price = 25500;
            const total = qty * price;
            const status = i % 4 === 0 ? 'Belum Lunas' : 'Lunas';
            const txTime = `${day}-05-2025 07:30:00`;

            await db.run(
                `INSERT INTO purchase_transactions (purchase_transaction_id, admin_id, supplier_id, total_amount, transaction_time, updated_at, status)
                 VALUES (?, 'A00000001', ?, ?, ?, ?, ?)`,
                [poId, supId, total, txTime, txTime, status]
            );

            await db.run(
                `INSERT INTO purchase_orders (purchase_order_id, purchase_transaction_id, item_code, quantity, unit_price, subtotal_price, order_time)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [`PORD${String(i).padStart(6, '0')}`, poId, itemCode, qty, price, total, txTime]
            );
        }

        await db.exec('COMMIT');
    } catch (err) {
        await db.exec('ROLLBACK');
        throw err;
    }

    return Number((performance.now() - t0).toFixed(2));
}

async function benchRequests(baseUrl, pathAndQuery, { total = 100, concurrency = 10, cookie = '' } = {}) {
    const latencies = [];
    let errors = 0;
    let totalBytes = 0;
    let nextIdx = 0;

    const tStart = performance.now();

    async function worker() {
        while (true) {
            const idx = nextIdx++;
            if (idx >= total) break;
            const t0 = performance.now();
            try {
                const res = await fetch(`${baseUrl}${pathAndQuery}`, {
                    headers: cookie ? { Cookie: cookie } : {},
                    redirect: 'manual',
                });
                const buf = await res.arrayBuffer();
                totalBytes += buf.byteLength;
                if (res.status >= 400) errors++;
                latencies.push(performance.now() - t0);
            } catch (_err) {
                errors++;
                latencies.push(performance.now() - t0);
            }
        }
    }

    await Promise.all(Array.from({ length: concurrency }, () => worker()));
    const elapsedMs = performance.now() - tStart;
    const rps = Number(((total / elapsedMs) * 1000).toFixed(2));

    return {
        endpoint: pathAndQuery,
        totalRequests: total,
        concurrency,
        errors,
        elapsedMs: Number(elapsedMs.toFixed(2)),
        rps,
        avgBytes: Math.round(totalBytes / Math.max(1, total)),
        latency: summarize(latencies),
    };
}

async function run() {
    const db = await initializeDatabase({ dbPath: tempDbPath, seed: false });
    const seedMs = await seedBenchmarkDataset(db);
    await db.close();

    const appStart = performance.now();
    const app = require('../app');
    const salesModel = require('../backend/models/salesModel');
    const purchasesModel = require('../backend/models/purchasesModel');
    const itemsModel = require('../backend/models/itemsModel');
    // Pastikan koneksi DB dari app siap
    await require('../config/db');
    const appBootstrapMs = Number((performance.now() - appStart).toFixed(2));

    // 1. Model / SQLite Query Benchmarks (20 iterasi per kueri)
    const queryBench = {};
    async function measureQuery(name, fn, iterations = 25) {
        const times = [];
        for (let i = 0; i < iterations; i++) {
            const t0 = performance.now();
            await fn();
            times.push(performance.now() - t0);
        }
        queryBench[name] = summarize(times);
    }

    await measureQuery('sales_list_page_25', () => salesModel.getSalesBySearchAndLimit('', 25, 0));
    await measureQuery('sales_count_all', () => salesModel.countSalesBySearch(''));
    await measureQuery('sales_search_lunas_25', () => salesModel.getSalesBySearchAndLimit('lunas', 25, 0));
    await measureQuery('sales_detail_single', () => salesModel.getSalesTransactionDetail('SELL0001020525'));
    await measureQuery('purchases_list_page_25', () => purchasesModel.getPurchasesBySearchAndLimit('', 25, 0));
    await measureQuery('items_paginated_25', () => itemsModel.getItemsPaginated('', 25, 0));

    // 2. Start Ephemeral HTTP Server & Authenticate
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
        const loginRes = await fetch(`${baseUrl}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: 'username=benchadmin&password=BenchAdmin123!',
            redirect: 'manual',
        });
        const setCookie = loginRes.headers.get('set-cookie') || '';
        const sessionCookie = setCookie.split(';')[0];

        if (!sessionCookie) {
            throw new Error('Gagal mendapatkan cookie sesi untuk benchmark HTTP.');
        }

        // Warmup
        await fetch(`${baseUrl}/`, { headers: { Cookie: sessionCookie } });

        // 3. HTTP Endpoint Benchmarks
        const httpBench = [];
        httpBench.push(await benchRequests(baseUrl, '/login', { total: 100, concurrency: 10 }));
        httpBench.push(await benchRequests(baseUrl, '/', { total: 100, concurrency: 10, cookie: sessionCookie }));
        httpBench.push(await benchRequests(baseUrl, '/data?limit=25&page=1', { total: 150, concurrency: 15, cookie: sessionCookie }));
        httpBench.push(await benchRequests(baseUrl, '/api', { total: 60, concurrency: 10, cookie: sessionCookie }));
        httpBench.push(await benchRequests(baseUrl, '/details/SELL0001020525', { total: 100, concurrency: 10, cookie: sessionCookie }));
        httpBench.push(await benchRequests(baseUrl, '/backup', { total: 15, concurrency: 3, cookie: sessionCookie }));
        httpBench.push(await benchRequests(baseUrl, '/nota-preview/SELL0001020525', { total: 20, concurrency: 5, cookie: sessionCookie }));

        const mem = process.memoryUsage();
        const report = {
            timestamp: new Date().toISOString(),
            environment: {
                nodeVersion: process.version,
                platform: `${process.platform} ${process.arch}`,
                cpuModel: os.cpus()[0]?.model || 'unknown',
                cpuCores: os.cpus().length,
            },
            dataset: {
                customers: 250,
                suppliers: 30,
                items: 50,
                salesTransactions: 1200,
                purchaseTransactions: 350,
            },
            startup: {
                seedDatasetMs: seedMs,
                appAndDbBootstrapMs: appBootstrapMs,
            },
            queries: queryBench,
            http: httpBench,
            memoryMB: {
                rss: Number((mem.rss / 1024 / 1024).toFixed(2)),
                heapUsed: Number((mem.heapUsed / 1024 / 1024).toFixed(2)),
                heapTotal: Number((mem.heapTotal / 1024 / 1024).toFixed(2)),
            },
        };

        console.log(JSON.stringify(report, null, 2));
    } finally {
        await new Promise((resolve) => server.close(resolve));
        const dbConn = await require('../config/db');
        await dbConn.close();
        if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
        const notaTemp = path.join(__dirname, '../temp/nota-SELL0001020525.pdf');
        if (fs.existsSync(notaTemp)) fs.unlinkSync(notaTemp);
    }
}

run().catch((err) => {
    console.error('Benchmark failed:', err);
    process.exit(1);
});
