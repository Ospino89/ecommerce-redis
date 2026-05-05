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
    image_url   TEXT,
    price       NUMERIC(10,2) NOT NULL DEFAULT 0,
    stock       INTEGER NOT NULL DEFAULT 0,
    category_id INTEGER,
    created_at  TIMESTAMP DEFAULT NOW()
);

-- Compatibilidad con bases ya creadas antes de image_url
ALTER TABLE products
    ADD COLUMN IF NOT EXISTS image_url TEXT;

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

INSERT INTO products (name, description, image_url, price, stock, category_id) VALUES
    ('Laptop Pro',       'Laptop 16GB RAM',    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80', 1200.00, 10, 1),
    ('Mouse Inalámbrico','Mouse ergonómico',   'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=80', 25.00, 50, 1),
    ('Camiseta Básica',  'Algodón 100%',       'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80', 15.00, 100, 2),
    ('Lámpara LED',      'Luz cálida 12W',     'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80', 18.00, 30, 3)
ON CONFLICT DO NOTHING;