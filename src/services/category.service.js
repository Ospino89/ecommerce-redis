const pool = require('../config/db');
const redis = require('../config/redis');
const CACHE_KEYS = require('../utils/cacheKeys');

const TTL = Number(process.env.CACHE_TTL) || 60;

// ─────────────────────────────────────────────
// GET ALL CATEGORIES
// ─────────────────────────────────────────────
const getAllCategories = async () => {
    const cacheKey = CACHE_KEYS.ALL_CATEGORIES;
    const cached = await redis.get(cacheKey);

    if (cached) {
        console.log(`[Cache] HIT  — ${cacheKey}`);
        return { source: 'redis', data: JSON.parse(cached) };
    }

    console.log(`[Cache] MISS — ${cacheKey} — querying PostgreSQL`);
    const { rows } = await pool.query(
        'SELECT * FROM categories ORDER BY id ASC'
    );

    await redis.setex(cacheKey, TTL, JSON.stringify(rows));
    console.log(`[Cache] SET  — ${cacheKey} TTL:${TTL}s`);

    return { source: 'postgresql', data: rows };
};

// ─────────────────────────────────────────────
// GET CATEGORY BY ID
// ─────────────────────────────────────────────
const getCategoryById = async (id) => {
    const cacheKey = CACHE_KEYS.CATEGORY_BY_ID(id);
    const cached = await redis.get(cacheKey);

    if (cached) {
        console.log(`[Cache] HIT  — ${cacheKey}`);
        return { source: 'redis', data: JSON.parse(cached) };
    }

    console.log(`[Cache] MISS — ${cacheKey} — querying PostgreSQL`);
    const { rows } = await pool.query(
        'SELECT * FROM categories WHERE id = $1',
        [id]
    );

    if (rows.length === 0) return null;

    await redis.setex(cacheKey, TTL, JSON.stringify(rows[0]));
    console.log(`[Cache] SET  — ${cacheKey} TTL:${TTL}s`);

    return { source: 'postgresql', data: rows[0] };
};

// ─────────────────────────────────────────────
// CREATE CATEGORY
// ─────────────────────────────────────────────
const createCategory = async ({ name, description }) => {
    const { rows } = await pool.query(
        `INSERT INTO categories (name, description)
         VALUES ($1, $2)
         RETURNING *`,
        [name, description ?? null]
    );

    await redis.del(CACHE_KEYS.ALL_CATEGORIES);
    console.log(`[Cache] DEL  — ${CACHE_KEYS.ALL_CATEGORIES}`);

    return rows[0];
};

// ─────────────────────────────────────────────
// UPDATE CATEGORY
// ─────────────────────────────────────────────
const updateCategory = async (id, { name, description }) => {
    const fields = [];
    const values = [];
    let counter = 1;

    if (name !== undefined) { fields.push(`name = $${counter++}`); values.push(name); }
    if (description !== undefined) { fields.push(`description = $${counter++}`); values.push(description); }

    if (fields.length === 0) {
        const err = new Error('No fields provided for update');
        err.statusCode = 400;
        throw err;
    }

    values.push(id);
    const { rows } = await pool.query(
        `UPDATE categories SET ${fields.join(', ')} WHERE id = $${counter} RETURNING *`,
        values
    );

    if (rows.length === 0) return null;

    await redis.del(CACHE_KEYS.CATEGORY_BY_ID(id));
    await redis.del(CACHE_KEYS.ALL_CATEGORIES);
    console.log(`[Cache] DEL  — ${CACHE_KEYS.CATEGORY_BY_ID(id)}, ${CACHE_KEYS.ALL_CATEGORIES}`);

    return rows[0];
};

// ─────────────────────────────────────────────
// DELETE CATEGORY
// ─────────────────────────────────────────────
const deleteCategory = async (id) => {
    // Check if category has products assigned
    const { rows: check } = await pool.query(
        'SELECT COUNT(*) FROM products WHERE category_id = $1',
        [id]
    );

    if (Number(check[0].count) > 0) {
        const err = new Error(
            `Cannot delete category: it has ${check[0].count} product(s) assigned. Reassign them first.`
        );
        err.statusCode = 409;
        throw err;
    }

    const { rows } = await pool.query(
        'DELETE FROM categories WHERE id = $1 RETURNING *',
        [id]
    );

    if (rows.length === 0) return null;

    await redis.del(CACHE_KEYS.CATEGORY_BY_ID(id));
    await redis.del(CACHE_KEYS.ALL_CATEGORIES);
    console.log(`[Cache] DEL  — ${CACHE_KEYS.CATEGORY_BY_ID(id)}, ${CACHE_KEYS.ALL_CATEGORIES}`);

    return rows[0];
};

module.exports = {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
};