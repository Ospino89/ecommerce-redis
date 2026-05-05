const pool = require('../config/db');
const redis = require('../config/redis');
const CACHE_KEYS = require('../utils/cacheKeys');

const TTL = Number(process.env.CACHE_TTL) || 60;

const getAllProducts = async () => {
    const cacheKey = CACHE_KEYS.ALL_PRODUCTS;

    const start = Date.now();
    const cached = await redis.get(cacheKey);
    const end = Date.now();
    const duration = end - start;

    if (cached) {
        console.log(`[Cache] HIT  — ${cacheKey} — Duration: ${duration} ms`);
        return { source: 'redis', data: JSON.parse(cached), time: duration };
    }
    console.log(`[Cache] MISS — ${cacheKey} — querying PostgreSQL`);
    
    const startpg = Date.now();
    const { rows } = await pool.query(`
        SELECT p.*, c.name AS category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        ORDER BY p.id ASC
    `);
    const endpg = Date.now();
    const durationpg = endpg - startpg;

    console.log(`[PostgreSQL] Query Duration: ${durationpg} ms`);
    await redis.setex(cacheKey, TTL, JSON.stringify(rows));
    console.log(`[Cache] SET  — ${cacheKey} TTL:${TTL}s`);
    return { source: 'postgresql', data: rows , time: durationpg };
};

const getProductById = async (id) => {
    const cacheKey = CACHE_KEYS.PRODUCT_BY_ID(id);
    const cached = await redis.get(cacheKey);
    if (cached) {
        console.log(`[Cache] HIT  — ${cacheKey}`);
        return { source: 'redis', data: JSON.parse(cached) };
    }
    console.log(`[Cache] MISS — ${cacheKey} — querying PostgreSQL`);
    const { rows } = await pool.query(`
        SELECT p.*, c.name AS category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = $1
    `, [id]);
    if (rows.length === 0) return null;
    await redis.setex(cacheKey, TTL, JSON.stringify(rows[0]));
    console.log(`[Cache] SET  — ${cacheKey} TTL:${TTL}s`);
    return { source: 'postgresql', data: rows[0] };
};

const getProductsByCategory = async (categoryId) => {


    const cacheKey = CACHE_KEYS.PRODUCTS_BY_CAT(categoryId);
    
    const start = Date.now();
    const cached = await redis.get(cacheKey);
    const end = Date.now();
    const duration = end - start;
    if (cached) {
        console.log(`[Cache] HIT  — ${cacheKey} — Duration: ${duration} ms`);
        return { source: 'redis', data: JSON.parse(cached) , time: duration };
    }
    console.log(`[Cache] MISS — ${cacheKey} — querying PostgreSQL`);
    const startpg = Date.now();
    const { rows } = await pool.query(`
        SELECT p.*, c.name AS category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.category_id = $1
        ORDER BY p.id ASC
    `, [categoryId]);
    const endpg = Date.now();
    const durationpg = endpg - startpg;
    console.log(`[PostgreSQL] Query Duration: ${durationpg} ms`);
    await redis.setex(cacheKey, TTL, JSON.stringify(rows));
    console.log(`[Cache] SET  — ${cacheKey} TTL:${TTL}s`);
    return { source: 'postgresql', data: rows, time: durationpg };
};

const createProduct = async ({ name, description, image_url, price, stock, category_id }) => {
    const { rows } = await pool.query(
        `INSERT INTO products (name, description, image_url, price, stock, category_id)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [name, description ?? null, image_url ?? null, price, stock ?? 0, category_id ?? null]
    );
    const keys = [CACHE_KEYS.ALL_PRODUCTS];
    if (category_id) keys.push(CACHE_KEYS.PRODUCTS_BY_CAT(category_id));
    await redis.del(...keys);
    console.log(`[Cache] DEL  — ${keys.join(', ')}`);
    return rows[0];
};

const updateProduct = async (id, { name, description, image_url, price, stock, category_id }) => {
    const fields = [], values = [];
    let counter = 1;
    if (name !== undefined) { fields.push(`name = $${counter++}`); values.push(name); }
    if (description !== undefined) { fields.push(`description = $${counter++}`); values.push(description); }
    if (image_url !== undefined) { fields.push(`image_url = $${counter++}`); values.push(image_url); }
    if (price !== undefined) { fields.push(`price = $${counter++}`); values.push(price); }
    if (stock !== undefined) { fields.push(`stock = $${counter++}`); values.push(stock); }
    if (category_id !== undefined) { fields.push(`category_id = $${counter++}`); values.push(category_id); }

    if (fields.length === 0) {
        const err = new Error('No fields provided for update');
        err.statusCode = 400; throw err;
    }
    values.push(id);
    const { rows } = await pool.query(
        `UPDATE products SET ${fields.join(', ')} WHERE id = $${counter} RETURNING *`,
        values
    );
    if (rows.length === 0) return null;

    const keys = [CACHE_KEYS.PRODUCT_BY_ID(id), CACHE_KEYS.ALL_PRODUCTS];
    if (category_id) keys.push(CACHE_KEYS.PRODUCTS_BY_CAT(category_id));
    await redis.del(...keys);
    console.log(`[Cache] DEL  — ${keys.join(', ')}`);
    return rows[0];
};

const deleteProduct = async (id) => {
    const { rows: found } = await pool.query(
        'SELECT category_id FROM products WHERE id = $1', [id]
    );
    if (found.length === 0) return null;
    const categoryId = found[0].category_id;

    const { rows } = await pool.query(
        'DELETE FROM products WHERE id = $1 RETURNING *', [id]
    );
    const keys = [CACHE_KEYS.PRODUCT_BY_ID(id), CACHE_KEYS.ALL_PRODUCTS];
    if (categoryId) keys.push(CACHE_KEYS.PRODUCTS_BY_CAT(categoryId));
    await redis.del(...keys);
    console.log(`[Cache] DEL  — ${keys.join(', ')}`);
    return rows[0];
};

module.exports = { getAllProducts, getProductById, getProductsByCategory, createProduct, updateProduct, deleteProduct };