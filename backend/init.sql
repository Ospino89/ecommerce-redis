-- db/init.sql

CREATE TABLE IF NOT EXISTS categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(200) NOT NULL,
    description TEXT,
    price       NUMERIC(10,2) NOT NULL DEFAULT 0,
    stock       INTEGER NOT NULL DEFAULT 0,
    category_id INTEGER,
    created_at  TIMESTAMP DEFAULT NOW()
);

-- FK separada con ALTER TABLE
ALTER TABLE products
    ADD CONSTRAINT fk_products_category
    FOREIGN KEY (category_id)
    REFERENCES categories(id)
    ON DELETE SET NULL;

-- Datos de prueba
INSERT INTO categories (name, description) VALUES
    ('Electrónica',  'Dispositivos y gadgets'),
    ('Ropa',         'Prendas y accesorios'),
    ('Hogar',        'Artículos para el hogar')
ON CONFLICT DO NOTHING;

INSERT INTO products (name, description, price, stock, category_id) VALUES
    ('Laptop Pro',       'Laptop 16GB RAM',    1200.00, 10, 1),
    ('Mouse Inalámbrico','Mouse ergonómico',     25.00, 50, 1),
    ('Camiseta Básica',  'Algodón 100%',         15.00, 100, 2),
    ('Lámpara LED',      'Luz cálida 12W',        18.00, 30, 3)
ON CONFLICT DO NOTHING;