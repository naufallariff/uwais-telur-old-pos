-- Schema SQLite untuk Uwais Telur (Legacy Express.js + EJS + SQLite)
-- Digunakan untuk inisialisasi database baru saat clone repository.

CREATE TABLE IF NOT EXISTS admins (
    admin_id VARCHAR(10) PRIMARY KEY NOT NULL UNIQUE,
    username TEXT,
    admin_name TEXT NOT NULL DEFAULT 'Admin',
    password TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_admins_username ON admins(username);

CREATE TABLE IF NOT EXISTS customers (
    customer_id VARCHAR(10) PRIMARY KEY NOT NULL UNIQUE,
    name TEXT NOT NULL DEFAULT 'Customer',
    phone_number VARCHAR(15) DEFAULT '-',
    address TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS suppliers (
    supplier_id VARCHAR(10) PRIMARY KEY NOT NULL UNIQUE,
    name TEXT NOT NULL,
    phone_number VARCHAR(15) DEFAULT '-',
    address TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS items (
    item_code VARCHAR(20) PRIMARY KEY NOT NULL UNIQUE,
    item_type TEXT NOT NULL,
    supplier_id VARCHAR(10) NOT NULL,
    stock_quantity INTEGER,
    purchase_price DECIMAL(10,2),
    selling_price DECIMAL(10,2),
    unit TEXT,
    updated_at TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id)
);

CREATE TABLE IF NOT EXISTS sales_transactions (
    sales_transaction_id VARCHAR(20) PRIMARY KEY NOT NULL UNIQUE,
    admin_id VARCHAR(10) NOT NULL,
    customer_id VARCHAR(10) NOT NULL,
    total_amount DECIMAL(10,2),
    transaction_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    status TEXT,
    FOREIGN KEY (admin_id) REFERENCES admins(admin_id),
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

CREATE TABLE IF NOT EXISTS sales_orders (
    sales_order_id VARCHAR(20) PRIMARY KEY NOT NULL UNIQUE,
    sales_transaction_id VARCHAR(20) NOT NULL,
    item_code VARCHAR(20) NOT NULL,
    quantity INTEGER,
    unit_price DECIMAL(10,2),
    subtotal_price DECIMAL(10,2),
    order_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (sales_transaction_id) REFERENCES sales_transactions(sales_transaction_id),
    FOREIGN KEY (item_code) REFERENCES items(item_code)
);

CREATE TABLE IF NOT EXISTS sales_payments (
    sales_payment_id VARCHAR(20) PRIMARY KEY NOT NULL UNIQUE,
    sales_transaction_id VARCHAR(20) NOT NULL,
    payment_amount DECIMAL(10,2) NOT NULL,
    payment_method TEXT,
    payment_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sales_transaction_id) REFERENCES sales_transactions(sales_transaction_id)
);

CREATE TABLE IF NOT EXISTS purchase_transactions (
    purchase_transaction_id VARCHAR(20) PRIMARY KEY NOT NULL UNIQUE,
    admin_id VARCHAR(10) NOT NULL,
    supplier_id VARCHAR(10) NOT NULL,
    total_amount DECIMAL(10,2),
    transaction_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    status TEXT,
    FOREIGN KEY (admin_id) REFERENCES admins(admin_id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id)
);

CREATE TABLE IF NOT EXISTS purchase_orders (
    purchase_order_id VARCHAR(20) PRIMARY KEY NOT NULL UNIQUE,
    purchase_transaction_id VARCHAR(20) NOT NULL,
    item_code VARCHAR(20) NOT NULL,
    quantity INTEGER,
    unit_price DECIMAL(10,2),
    subtotal_price DECIMAL(10,2),
    order_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (purchase_transaction_id) REFERENCES purchase_transactions(purchase_transaction_id),
    FOREIGN KEY (item_code) REFERENCES items(item_code)
);

CREATE TABLE IF NOT EXISTS purchase_payments (
    purchase_payment_id VARCHAR(20) PRIMARY KEY NOT NULL UNIQUE,
    purchase_transaction_id VARCHAR(20) NOT NULL,
    payment_amount DECIMAL(10,2) NOT NULL,
    payment_method TEXT,
    payment_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (purchase_transaction_id) REFERENCES purchase_transactions(purchase_transaction_id)
);
