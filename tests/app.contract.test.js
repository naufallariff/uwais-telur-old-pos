const http = require('http');
const fs = require('fs');
const path = require('path');

// Pastikan NODE_ENV=test dan tidak bergantung pada .env eksternal untuk test unit
describe('Uwais Telur Legacy — Code & Architecture Contracts', () => {
    test('utils/time.js menghasilkan format DD-MM-YYYY HH:mm:ss', () => {
        const { getCurrentTimestampWIB } = require('../utils/time');
        const ts = getCurrentTimestampWIB();
        expect(ts).toMatch(/^\d{2}-\d{2}-\d{4} \d{2}:\d{2}:\d{2}$/);
    });

    test('config/config.js menyediakan fallback session.secret saat env kosong', () => {
        const prevSecret = process.env.SESSION_SECRET;
        delete process.env.SESSION_SECRET;
        jest.resetModules();
        const freshConfig = require('../config/config');
        expect(typeof freshConfig.session.secret).toBe('string');
        expect(freshConfig.session.secret.length).toBeGreaterThan(0);
        if (prevSecret !== undefined) {
            process.env.SESSION_SECRET = prevSecret;
        }
    });

    test('authController.processLogin tidak mencetak password plaintext ke console.log', async () => {
        const authController = require('../backend/controllers/authController');
        const adminsModel = require('../backend/models/adminsModel');

        const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
        jest.spyOn(adminsModel, 'getAdminByUsername').mockResolvedValueOnce(null);

        const req = {
            body: { username: 'tester', password: 'SuperSecretPassword123!' },
            session: {},
        };
        const res = {
            redirect: jest.fn(),
        };

        await authController.processLogin(req, res);

        const loggedText = spy.mock.calls.flat().join(' ');
        expect(loggedText).not.toContain('SuperSecretPassword123!');
        spy.mockRestore();
        jest.restoreAllMocks();
    });

    test('app.js mengekspor Express app dan menangani 404 melalui errorMiddleware (HTML error page)', async () => {
        const app = require('../app');
        expect(typeof app).toBe('function');

        const server = http.createServer(app);
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        const { port } = server.address();

        try {
            const response = await fetch(`http://127.0.0.1:${port}/halaman-tidak-ada-xyz`);
            const body = await response.text();
            expect(response.status).toBe(404);
            expect(body).toContain('Halaman tidak ditemukan');
        } finally {
            await new Promise((resolve) => server.close(resolve));
        }
    });

    test('salesController.addOrderToSales menolak payload kosong tanpa delete_order_id (400)', async () => {
        const salesController = require('../backend/controllers/salesController');
        const salesModel = require('../backend/models/salesModel');

        jest.spyOn(salesModel, 'getSalesOrderIdsByTransaction').mockResolvedValueOnce([]);

        const req = {
            body: {
                sales_transaction_id: 'SELL001010125',
                order_id: '',
                item_code: '',
                quantity: '',
                unit_price: '',
            },
        };
        const json = jest.fn();
        const status = jest.fn(() => ({ json }));
        const res = { status, json };

        await salesController.addOrderToSales(req, res, jest.fn());

        expect(status).toHaveBeenCalledWith(400);
        expect(json).toHaveBeenCalledWith(
            expect.objectContaining({ error: expect.any(String) })
        );
        jest.restoreAllMocks();
    });

    test('purchasesModel.js tidak mendefinisikan duplicate key getPurchaseReceiptData', () => {
        const source = fs.readFileSync(
            path.join(__dirname, '../backend/models/purchasesModel.js'),
            'utf8'
        );
        const matches = source.match(/getPurchaseReceiptData\s*:/g) || [];
        expect(matches.length).toBe(1);
    });

    test('EJS views tidak memiliki option value=50 dengan label/cek 30', () => {
        const files = [
            '../frontend/views/sales/index.ejs',
            '../frontend/views/customers/index.ejs',
            '../frontend/views/suppliers/index.ejs',
        ];
        for (const rel of files) {
            const content = fs.readFileSync(path.join(__dirname, rel), 'utf8');
            expect(content).not.toMatch(/value="50"[^>]*limit==30/);
        }
    });

    test('scripts/init-db.js menginisialisasi 10 tabel SQLite + seed awal secara terisolasi', async () => {
        const os = require('os');
        const tempDb = path.join(os.tmpdir(), `uwais-init-${Date.now()}.db`);
        const { initializeDatabase } = require('../scripts/init-db');
        const db = await initializeDatabase({ dbPath: tempDb, seed: true });
        try {
            const tables = await db.all(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
            );
            expect(tables.length).toBe(10);
            const admin = await db.get('SELECT username FROM admins WHERE admin_id = ?', ['A00000001']);
            expect(admin?.username).toBe('admin');
        } finally {
            await db.close();
            if (fs.existsSync(tempDb)) fs.unlinkSync(tempDb);
        }
    });
});
