/**
 * analytics.routes.js — Integrante 3: Analíticas & Tiempo Real
 *
 * Usa estructuras Redis que no existen en bases de datos relacionales:
 *   Sorted Set   → leaderboard sin ORDER BY ni full scan
 *   HyperLogLog  → conteo de únicos en ≤ 12 KB de memoria
 *   Hash         → métricas globales con HINCRBY atómico
 *
 * Registrado en app.js con:
 *   app.use('/analytics', require('./src/routes/analytics.routes'));
 *
 * Endpoints disponibles:
 *   POST   /analytics/view/:productId         — registrar vista
 *   POST   /analytics/sale/:productId         — registrar venta + comprador único
 *   GET    /analytics/leaderboard/views       — top productos más vistos
 *   GET    /analytics/leaderboard/sales       — top productos más vendidos
 *   GET    /analytics/leaderboard/combined    — ambos rankings en 1 llamada
 *   GET    /analytics/buyers/:productId       — compradores únicos (HyperLogLog)
 *   GET    /analytics/product/:productId      — stats completas de un producto
 *   GET    /analytics/dashboard               — métricas globales en tiempo real
 *   DELETE /analytics/reset                   — limpiar keys (solo dev/tests)
 */

const { Router } = require('express');                              // igual que product.routes.js
const redis = require('../config/redis');                           // cliente ioredis del Integrante 1
const { ANALYTICS_KEYS, trackView, trackSale, trackUniqueBuyer } = require('../utils/tracker');

const router = Router();

// ─── Helper interno ───────────────────────────────────────────────────────────
// ioredis devuelve ZREVRANGE WITHSCORES como array plano: ['id1','42','id2','18',...]
// Esta función lo convierte a objetos con rank, productId y score.
const parseLeaderboard = (flat, startRank = 1) => {
    const result = [];
    for (let i = 0; i < flat.length; i += 2) {
        result.push({
            rank:      startRank + i / 2,
            productId: flat[i],
            score:     Number(flat[i + 1]),
        });
    }
    return result;
};

// ─── POST /analytics/view/:productId ─────────────────────────────────────────
/**
 * Registra una vista de producto.
 *
 * Redis: ZINCRBY leaderboard:views 1 <productId>   O(log N)
 * Sin locks, sin UPDATE, sin cron — el Sorted Set mantiene el orden solo.
 */
router.post('/view/:productId', async (req, res, next) => {
    try {
        const { productId } = req.params;

        await trackView(productId);

        const score = await redis.zscore(ANALYTICS_KEYS.views, productId);

        return res.status(200).json({
            success:    true,
            message:    'Vista registrada',
            productId,
            totalViews: Number(score) || 0,
        });
    } catch (error) {
        next(error);    // delega al error.middleware del Integrante 1
    }
});

// ─── POST /analytics/sale/:productId ─────────────────────────────────────────
/**
 * Registra una venta y (si viene userId) un comprador único.
 *
 * Body JSON (todos opcionales):
 *   { "userId": "user_abc", "quantity": 2 }
 *
 * Redis (pipeline — 1 RTT):
 *   ZINCRBY leaderboard:sales <qty> <productId>   O(log N)
 *   HINCRBY stats:global total_orders 1           O(1)
 *   HINCRBY stats:global total_units_sold <qty>   O(1)
 *   PFADD   hll:buyers:<productId> <userId>       O(1)  ← solo si hay userId
 */
router.post('/sale/:productId', async (req, res, next) => {
    try {
        const { productId } = req.params;
        const { userId, quantity = 1 } = req.body || {};

        await trackSale(productId, quantity);
        if (userId) await trackUniqueBuyer(productId, userId);

        const [salesScore, viewsScore] = await Promise.all([
            redis.zscore(ANALYTICS_KEYS.sales, productId),
            redis.zscore(ANALYTICS_KEYS.views, productId),
        ]);

        return res.status(200).json({
            success:            true,
            message:            'Venta registrada',
            productId,
            totalSales:         Number(salesScore) || 0,
            totalViews:         Number(viewsScore)  || 0,
            uniqueBuyerTracked: !!userId,
        });
    } catch (error) {
        next(error);
    }
});

// ─── GET /analytics/leaderboard/views ────────────────────────────────────────
/**
 * Top N productos más vistos.
 * Query param: ?limit=10  (default 10, máx 100)
 *
 * Redis: ZREVRANGE leaderboard:views 0 N-1 WITHSCORES   O(log N + M)
 *
 * ¿Por qué no ORDER BY de PostgreSQL?
 *   ORDER BY hace full scan O(N). ZREVRANGE es O(log N + M) porque el
 *   Sorted Set ya está ordenado — cada ZINCRBY reubica el elemento.
 */
router.get('/leaderboard/views', async (req, res, next) => {
    try {
        const limit = Math.min(parseInt(req.query.limit, 10) || 10, 100);
        const raw   = await redis.zrevrange(ANALYTICS_KEYS.views, 0, limit - 1, 'WITHSCORES');

        return res.status(200).json({
            success:     true,
            type:        'views',
            limit,
            count:       raw.length / 2,
            leaderboard: parseLeaderboard(raw),
        });
    } catch (error) {
        next(error);
    }
});

// ─── GET /analytics/leaderboard/sales ────────────────────────────────────────
/**
 * Top N productos más vendidos.
 * Query param: ?limit=10  (default 10, máx 100)
 *
 * Redis: ZREVRANGE leaderboard:sales 0 N-1 WITHSCORES   O(log N + M)
 */
router.get('/leaderboard/sales', async (req, res, next) => {
    try {
        const limit = Math.min(parseInt(req.query.limit, 10) || 10, 100);
        const raw   = await redis.zrevrange(ANALYTICS_KEYS.sales, 0, limit - 1, 'WITHSCORES');

        return res.status(200).json({
            success:     true,
            type:        'sales',
            limit,
            count:       raw.length / 2,
            leaderboard: parseLeaderboard(raw),
        });
    } catch (error) {
        next(error);
    }
});

// ─── GET /analytics/leaderboard/combined ─────────────────────────────────────
/**
 * Vistas + ventas en una sola llamada HTTP.
 * Ambas consultas van en pipeline → 1 solo RTT a Redis.
 */
router.get('/leaderboard/combined', async (req, res, next) => {
    try {
        const limit = Math.min(parseInt(req.query.limit, 10) || 10, 100);

        const pipeline = redis.pipeline();
        pipeline.zrevrange(ANALYTICS_KEYS.views, 0, limit - 1, 'WITHSCORES');
        pipeline.zrevrange(ANALYTICS_KEYS.sales, 0, limit - 1, 'WITHSCORES');
        const [[, rawViews], [, rawSales]] = await pipeline.exec();

        return res.status(200).json({
            success: true,
            limit,
            views:   parseLeaderboard(rawViews),
            sales:   parseLeaderboard(rawSales),
        });
    } catch (error) {
        next(error);
    }
});

// ─── GET /analytics/buyers/:productId ────────────────────────────────────────
/**
 * Estimación de compradores únicos para un producto.
 *
 * Redis: PFCOUNT hll:buyers:<productId>   O(1)
 *
 * HyperLogLog vs COUNT DISTINCT de PostgreSQL:
 *   COUNT DISTINCT → O(N), escanea toda la tabla
 *   PFCOUNT        → O(1), memoria fija ≤ 12 KB, error < 0.81%
 */
router.get('/buyers/:productId', async (req, res, next) => {
    try {
        const { productId } = req.params;
        const count = await redis.pfcount(ANALYTICS_KEYS.hllBuyers(productId));

        return res.status(200).json({
            success:               true,
            productId,
            estimatedUniqueBuyers: count,
            note:                  'Estimación HyperLogLog — error estándar ≤ 0.81%',
        });
    } catch (error) {
        next(error);
    }
});

// ─── GET /analytics/product/:productId ───────────────────────────────────────
/**
 * Stats completas de un producto: vistas, ventas, compradores únicos y rankings.
 * 5 operaciones Redis en 1 pipeline → 1 solo RTT.
 */
router.get('/product/:productId', async (req, res, next) => {
    try {
        const { productId } = req.params;
        const pid = String(productId);

        const pipeline = redis.pipeline();
        pipeline.zscore(ANALYTICS_KEYS.views, pid);        // total vistas
        pipeline.zscore(ANALYTICS_KEYS.sales, pid);        // total ventas
        pipeline.pfcount(ANALYTICS_KEYS.hllBuyers(pid));   // compradores únicos
        pipeline.zrevrank(ANALYTICS_KEYS.views, pid);      // posición ranking vistas
        pipeline.zrevrank(ANALYTICS_KEYS.sales, pid);      // posición ranking ventas

        const results = await pipeline.exec();
        const [views, sales, uniqueBuyers, viewRank, salesRank] =
            results.map(([, val]) => val);

        return res.status(200).json({
            success: true,
            productId,
            stats: {
                totalViews:            Number(views)        || 0,
                totalSales:            Number(sales)        || 0,
                estimatedUniqueBuyers: Number(uniqueBuyers) || 0,
                viewRank:  viewRank  !== null ? viewRank  + 1 : null,
                salesRank: salesRank !== null ? salesRank + 1 : null,
            },
        });
    } catch (error) {
        next(error);
    }
});

// ─── GET /analytics/dashboard ─────────────────────────────────────────────────
/**
 * Dashboard global en tiempo real.
 *
 * Pipeline con 5 operaciones → 1 RTT a Redis:
 *   HGETALL stats:global             — métricas de negocio
 *   ZREVRANGE leaderboard:views 0 4  — top 5 más vistos
 *   ZREVRANGE leaderboard:sales 0 4  — top 5 más vendidos
 *   ZCARD leaderboard:views          — total productos con vistas
 *   ZCARD leaderboard:sales          — total productos con ventas
 */
router.get('/dashboard', async (req, res, next) => {
    try {
        const pipeline = redis.pipeline();
        pipeline.hgetall(ANALYTICS_KEYS.globalStats);
        pipeline.zrevrange(ANALYTICS_KEYS.views, 0, 4, 'WITHSCORES');
        pipeline.zrevrange(ANALYTICS_KEYS.sales, 0, 4, 'WITHSCORES');
        pipeline.zcard(ANALYTICS_KEYS.views);
        pipeline.zcard(ANALYTICS_KEYS.sales);

        const results = await pipeline.exec();
        const [rawStats, rawViews, rawSales, totalWithViews, totalWithSales] =
            results.map(([, val]) => val);

        // El HGETALL devuelve strings — convertir a números
        const globalStats = {};
        if (rawStats) {
            for (const [k, v] of Object.entries(rawStats)) {
                globalStats[k] = Number(v);
            }
        }

        return res.status(200).json({
            success:     true,
            generatedAt: new Date().toISOString(),
            globalStats: {
                totalOrders:            globalStats.total_orders      || 0,
                totalUnitsSold:         globalStats.total_units_sold  || 0,
                totalProductsWithViews: Number(totalWithViews)        || 0,
                totalProductsWithSales: Number(totalWithSales)        || 0,
            },
            topViewed:  parseLeaderboard(rawViews),
            topSelling: parseLeaderboard(rawSales),
        });
    } catch (error) {
        next(error);
    }
});

// ─── DELETE /analytics/reset ──────────────────────────────────────────────────
/**
 * Borra todas las keys de analítica.
 * Usado por el script tests/test_api.sh del Integrante 4 para limpiar entre pruebas.
 * En producción: proteger con requireAuth del Integrante 2.
 */
router.delete('/reset', async (req, res, next) => {
    try {
        const pipeline = redis.pipeline();
        pipeline.del(ANALYTICS_KEYS.views);
        pipeline.del(ANALYTICS_KEYS.sales);
        pipeline.del(ANALYTICS_KEYS.globalStats);
        await pipeline.exec();

        // Borrar todas las keys HyperLogLog (patrón hll:buyers:*)
        const hllKeys = await redis.keys('hll:buyers:*');
        if (hllKeys.length > 0) await redis.del(...hllKeys);

        return res.status(200).json({
            success: true,
            message: 'Keys de analítica eliminadas',
            deleted: [
                ANALYTICS_KEYS.views,
                ANALYTICS_KEYS.sales,
                ANALYTICS_KEYS.globalStats,
                `hll:buyers:* (${hllKeys.length} keys)`,
            ],
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
