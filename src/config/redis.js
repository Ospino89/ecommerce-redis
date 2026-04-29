const Redis = require('ioredis');

const client = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    // Retry strategy: exponential backoff up to 3 attempts
    retryStrategy: (times) => {
        if (times > 3) {
            console.error('[Redis] Max reconnection attempts reached');
            return null; // Stop retrying
        }
        return Math.min(times * 200, 2000);
    },
    lazyConnect: false,
});

client.on('connect', () => console.log('[Redis] Connected successfully'));
client.on('error', (err) => console.error('[Redis] Connection error:', err.message));

module.exports = client;