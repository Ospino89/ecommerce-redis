require('dotenv').config();
const express = require('express');

const productRoutes   = require('./src/routes/product.routes');
const analyticsRoutes = require('./src/routes/analytics.routes'); // Integrante 3
const errorMiddleware = require('./src/middlewares/error.middleware');

const app = express();

// ── Body parsers ──────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Request logger (lightweight, no extra deps) ───────────────────────────────
app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/products',  productRoutes);
app.use('/analytics', analyticsRoutes); // Integrante 3

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// ── Centralized error handler (must be last) ──────────────────────────────────
app.use(errorMiddleware);

module.exports = app;
