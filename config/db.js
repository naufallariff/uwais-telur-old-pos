const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const fs = require('fs');
const path = require('path');

/**
 * Inisialisasi koneksi database SQLite secara Promise-based.
 */
async function initDb(customPath) {
    try {
        const dbPath = customPath || process.env.DB_STORAGE || path.join(__dirname, '../database/uwaistelur.db');
        fs.mkdirSync(path.dirname(dbPath), { recursive: true });
        const db = await open({
            filename: dbPath,
            driver: sqlite3.Database
        });
        console.log('Database connected successfully!');
        return db;
    } catch (err) {
        console.error('Failed to connect to DB:', err);
        throw err; // Lempar error agar bisa ditangani di level atas
    }
}

module.exports = initDb(); // Ekspor hasil koneksi database
module.exports.initDb = initDb;
