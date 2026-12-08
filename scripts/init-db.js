const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { initDb } = require('../config/db');
const { getCurrentTimestampWIB } = require('../utils/time');

async function initializeDatabase(options = {}) {
    const dbPath = options.dbPath || process.env.DB_STORAGE || path.join(__dirname, '../database/uwaistelur.db');
    const seed = Boolean(options.seed);
    const db = await initDb(dbPath);

    const schemaSql = fs.readFileSync(path.join(__dirname, './schema.sql'), 'utf8');
    await db.exec(schemaSql);

    if (seed) {
        const now = getCurrentTimestampWIB();
        const existingAdmin = await db.get('SELECT admin_id FROM admins LIMIT 1');
        if (!existingAdmin) {
            const demoPassword = process.env.DEMO_ADMIN_PASSWORD || 'admin123';
            const hash = await bcrypt.hash(demoPassword, 10);
            await db.run(
                `INSERT INTO admins (admin_id, username, admin_name, password, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                ['A00000001', 'admin', 'Administrator Demo', hash, now, now]
            );
        }

        const existingSupplier = await db.get('SELECT supplier_id FROM suppliers LIMIT 1');
        if (!existingSupplier) {
            await db.run(
                `INSERT INTO suppliers (supplier_id, name, phone_number, address, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                ['S01012501', 'Peternakan Berkah Jaya', '081211111101', 'Blitar, Jawa Timur', now, now]
            );
        }

        const existingItem = await db.get('SELECT item_code FROM items LIMIT 1');
        if (!existingItem) {
            await db.run(
                `INSERT INTO items (item_code, item_type, supplier_id, stock_quantity, purchase_price, selling_price, unit, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                ['ITM001', 'Telur Ayam Negeri', 'S01012501', 250, 26000, 28500, 'kg', now]
            );
        }

        const existingCustomer = await db.get('SELECT customer_id FROM customers LIMIT 1');
        if (!existingCustomer) {
            await db.run(
                `INSERT INTO customers (customer_id, name, phone_number, address, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                ['P01012501', 'Toko Sembako Maju', '081211111102', 'Tambun, Bekasi', now, now]
            );
        }
    }

    return db;
}

if (require.main === module) {
    const withSeed = process.argv.includes('--seed');
    initializeDatabase({ seed: withSeed })
        .then(async (db) => {
            console.log(`Schema SQLite siap${withSeed ? ' (dengan data demo awal)' : ''}.`);
            await db.close();
            process.exit(0);
        })
        .catch((err) => {
            console.error('Gagal inisialisasi database:', err);
            process.exit(1);
        });
}

module.exports = { initializeDatabase };
