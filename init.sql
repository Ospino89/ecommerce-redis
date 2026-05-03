-- ─────────────────────────────────────────────────────────────
-- Store DB — Schema completo
-- Ejecutar: psql -U postgres -d store_db -f init.sql
--           docker exec -i store_postgres psql -U postgres -d store_db < init.sql
-- ─────────────────────────────────────────────────────────────

-- ── CATEGORIES ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100)   NOT NULL UNIQUE,
    description TEXT,
    created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- ── PRODUCTS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(255)   NOT NULL,
    description TEXT,
    price       NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    stock       INTEGER        NOT NULL DEFAULT 0 CHECK (stock >= 0),
    category_id INTEGER        REFERENCES categories(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- ── AUTO updated_at TRIGGER ──────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_categories_updated_at ON categories;
CREATE TRIGGER trg_categories_updated_at
    BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON products;
CREATE TRIGGER trg_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── SEED DATA ────────────────────────────────────────────────
INSERT INTO categories (name, description) VALUES
    ('Computadores',  'Laptops, desktops y accesorios de cómputo'),
    ('Periféricos',   'Teclados, ratones, monitores y más'),
    ('Conectividad',  'Hubs, cables, adaptadores y redes')
ON CONFLICT (name) DO NOTHING;

INSERT INTO products (name, description, price, stock, category_id) VALUES
    ('Laptop Pro 15',       'High-performance laptop',     1299.99, 10, 1),
    ('Mechanical Keyboard', 'RGB tenkeyless keyboard',       89.99, 50, 2),
    ('USB-C Hub 7-in-1',    'Multiport adapter',             39.99,120, 3),
    ('Monitor 4K 27"',      'IPS panel, 144Hz',             499.99, 15, 2),
    ('Mouse Inalámbrico',   'Ergonómico 2.4GHz',             29.99, 80, 2)
ON CONFLICT DO NOTHING;