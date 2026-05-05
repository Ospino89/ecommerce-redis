const { Pool } = require('pg');

// PostgreSQL connection pool
const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

// Test connection on startup
pool.connect((err, client, release) => {
    if (err) {
        console.error('[PostgreSQL] Connection error:', err.message);
        return;
    }
    release();
    console.log('[PostgreSQL] Connected successfully');
});

module.exports = pool;