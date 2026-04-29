const pool = require('../config/db');
const redis = require('../config/redis');
const CACHE_KEYS = require('../utils/cacheKeys');

const TTL = Number(process.env.CACHE_TTL) || 60; // seconds

/**
 * Fetches all products implementing the Cache Aside pattern:
 *  1. Look up Redis cache
 *  2. On HIT  → return cached data
 *  3. On MISS → query PostgreSQL → store in Redis → return data
 */
const getAllProducts = async () => {
    const cacheKey = CACHE_KEYS.ALL_PRODUCTS;

    // --- Step 1: Check Redis cache ---
    const cached = await redis.get(cacheKey);

    if (cached) {
        console.log(`[Cache] HIT — key: ${cacheKey}`);
        return {
            source: 'redis',
            data: JSON.parse(cached),
        };
    }

    // --- Step 2: Cache MISS → query PostgreSQL ---
    console.log(`[Cache] MISS — key: ${cacheKey} — querying PostgreSQL`);
    const { rows } = await pool.query('SELECT * FROM products ORDER BY id ASC');

    // --- Step 3: Store result in Redis with TTL ---
    await redis.setex(cacheKey, TTL, JSON.stringify(rows));
    console.log(`[Cache] SET — key: ${cacheKey} — TTL: ${TTL}s`);

    return {
        source: 'postgresql',
        data: rows,
    };
};

module.exports = { getAllProducts };