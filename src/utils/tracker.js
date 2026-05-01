/**
 * tracker.js — Integrante 3: Analíticas & Tiempo Real
 *
 * Funciones reutilizables para registrar eventos en Redis.
 * Importar desde cualquier módulo del proyecto:
 *   const { trackView, trackSale, trackUniqueBuyer } = require('../utils/tracker');
 *
 * Keys Redis que administra este módulo:
 *   leaderboard:views        → Sorted Set  — vistas acumuladas por producto
 *   leaderboard:sales        → Sorted Set  — unidades vendidas por producto
 *   hll:buyers:<productId>   → HyperLogLog — compradores únicos (~12 KB fijo)
 *   stats:global             → Hash        — métricas globales del negocio
 */

const redis = require('../config/redis'); // mismo cliente ioredis del Integrante 1

// ─── Nombres de keys (un solo lugar, como cacheKeys.js) ──────────────────────

const ANALYTICS_KEYS = {
    views:       'leaderboard:views',
    sales:       'leaderboard:sales',
    hllBuyers:   (productId) => `hll:buyers:${productId}`,
    globalStats: 'stats:global',
};

// ─── trackView ────────────────────────────────────────────────────────────────

/**
 * Registra una vista de producto.
 * Llamar desde product.controller.js al hacer GET /products/:id
 *
 * Redis: ZINCRBY leaderboard:views 1 <productId>   O(log N)
 *
 * @param {string|number} productId
 */
const trackView = async (productId) => {
    await redis.zincrby(ANALYTICS_KEYS.views, 1, String(productId));
};

// ─── trackSale ────────────────────────────────────────────────────────────────

/**
 * Registra N unidades vendidas y actualiza métricas globales.
 * Llamar desde el módulo de carrito/checkout del Integrante 1.
 *
 * Redis (pipeline — una sola ida al servidor):
 *   ZINCRBY leaderboard:sales <qty> <productId>
 *   HINCRBY stats:global total_orders 1
 *   HINCRBY stats:global total_units_sold <qty>
 *
 * @param {string|number} productId
 * @param {number}        quantity   (default 1)
 */
const trackSale = async (productId, quantity = 1) => {
    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const pipeline = redis.pipeline();
    pipeline.zincrby(ANALYTICS_KEYS.sales, qty, String(productId));
    pipeline.hincrby(ANALYTICS_KEYS.globalStats, 'total_orders', 1);
    pipeline.hincrby(ANALYTICS_KEYS.globalStats, 'total_units_sold', qty);
    await pipeline.exec();
};

// ─── trackUniqueBuyer ─────────────────────────────────────────────────────────

/**
 * Registra que un usuario compró un producto.
 *
 * Redis: PFADD hll:buyers:<productId> <userId>   O(1), ≤ 12 KB sin importar escala
 *
 * Por qué HyperLogLog y no un Set?
 *   Set con 1M usuarios → ~50 MB de RAM
 *   HyperLogLog         → ≤ 12 KB, error estándar < 0.81%
 *
 * @param {string|number} productId
 * @param {string|number} userId
 */
const trackUniqueBuyer = async (productId, userId) => {
    await redis.pfadd(ANALYTICS_KEYS.hllBuyers(productId), String(userId));
};

// ─── incrementGlobalStat ──────────────────────────────────────────────────────

/**
 * Incrementa cualquier campo del Hash stats:global.
 * Permite que Integrante 1 y 2 extiendan métricas sin modificar este archivo.
 *
 * Ejemplo: await incrementGlobalStat('total_logins', 1)
 *
 * @param {string} field
 * @param {number} amount  (default 1)
 */
const incrementGlobalStat = async (field, amount = 1) => {
    await redis.hincrby(ANALYTICS_KEYS.globalStats, field, amount);
};

module.exports = {
    ANALYTICS_KEYS,
    trackView,
    trackSale,
    trackUniqueBuyer,
    incrementGlobalStat,
};
